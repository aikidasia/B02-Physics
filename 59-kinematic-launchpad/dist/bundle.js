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

  // ../tmp/pf-build-phaser-shim-XenbbY/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-XenbbY/phaser-global-shim.cjs"(exports, module) {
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
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("shaft_bg", "assets/backgrounds/shaft_bg.png");
      this.load.image("cargo_sled", "assets/sprites/cargo_sled.png");
      this.load.image("catapult_base", "assets/sprites/catapult_base.png");
      this.load.image("elevator_platform", "assets/sprites/elevator_platform.png");
      this.load.image("steam_vent", "assets/sprites/steam_vent.png");
    }
    create() {
      if (!this.textures.exists("particle_glow")) {
        const tex = this.textures.createCanvas("particle_glow", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 16);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.4, "rgba(255,255,255,0.75)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 32, 32);
          tex.refresh();
        }
      }
      if (!this.textures.exists("particle_steam")) {
        const tex = this.textures.createCanvas("particle_steam", 64, 64);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
          grad.addColorStop(0, "rgba(226,242,250,0.85)");
          grad.addColorStop(0.55, "rgba(180,210,226,0.42)");
          grad.addColorStop(1, "rgba(148,185,204,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 64, 64);
          tex.refresh();
        }
      }
      this.scene.start("LaunchScene");
    }
  };

  // src/scenes/LaunchScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var GRAVITY = 9.8;
  var V0_MIN = 6;
  var V0_MAX = 36;
  var A_BOOST_MIN = 0;
  var A_BOOST_MAX = 6.2;
  var SHAFT_LEVELS = [
    {
      index: 0,
      code: "01",
      name: "Calibration Tube",
      targetHeightM: 20,
      defaultV0: 15,
      defaultABoost: 0,
      elevator: {
        amplitudePx: 0,
        periodS: 6,
        phaseOffsetRad: 0,
        widthPx: 168,
        showGhost: true
      },
      vents: [],
      hint: "Match \u0394x_apex to 20.0 m so v = 0 right at the dock."
    },
    {
      index: 1,
      code: "02",
      name: "Drift Rail",
      targetHeightM: 28,
      defaultV0: 20,
      defaultABoost: 1,
      elevator: {
        amplitudePx: 105,
        periodS: 5.4,
        phaseOffsetRad: 0.4,
        widthPx: 156,
        showGhost: true
      },
      vents: [],
      hint: "Watch the cyan ghost marker: launch when it aligns with the center rail."
    },
    {
      index: 2,
      code: "03",
      name: "Thermal Exhaust",
      targetHeightM: 32,
      defaultV0: 22,
      defaultABoost: 1.4,
      elevator: {
        amplitudePx: 112,
        periodS: 5,
        phaseOffsetRad: 1.1,
        widthPx: 148,
        showGhost: true
      },
      vents: [
        {
          id: "v3_1",
          heightM: 16,
          side: "left",
          periodS: 4.2,
          phaseOffsetS: 0,
          telegraphS: 0.85,
          puffS: 0.95,
          gustDv: -4.2,
          gustDx: 72
        }
      ],
      hint: "Avoid steam puffs! Tune v\u2080 and booster a_b to pass between exhaust cycles."
    },
    {
      index: 3,
      code: "04",
      name: "Deep Lift",
      targetHeightM: 42,
      defaultV0: 24,
      defaultABoost: 2,
      elevator: {
        amplitudePx: 120,
        periodS: 4.5,
        phaseOffsetRad: 2,
        widthPx: 144,
        showGhost: true
      },
      vents: [
        {
          id: "v4_1",
          heightM: 22,
          side: "right",
          periodS: 3.8,
          phaseOffsetS: 1,
          telegraphS: 0.8,
          puffS: 0.9,
          gustDv: -4.8,
          gustDx: -76
        }
      ],
      hint: "Higher booster thrust extends hang time without needing extreme v\u2080."
    },
    {
      index: 4,
      code: "05",
      name: "Twin Vents",
      targetHeightM: 40,
      defaultV0: 23,
      defaultABoost: 2.4,
      elevator: {
        amplitudePx: 124,
        periodS: 4.2,
        phaseOffsetRad: 0.7,
        widthPx: 138,
        showGhost: true
      },
      vents: [
        {
          id: "v5_1",
          heightM: 14,
          side: "left",
          periodS: 3.6,
          phaseOffsetS: 0,
          telegraphS: 0.75,
          puffS: 0.85,
          gustDv: -4.4,
          gustDx: 74
        },
        {
          id: "v5_2",
          heightM: 27,
          side: "right",
          periodS: 3.6,
          phaseOffsetS: 1.8,
          telegraphS: 0.75,
          puffS: 0.85,
          gustDv: -4.6,
          gustDx: -74
        }
      ],
      hint: "Staggered vents alternate every 1.8 s. Thread the gap cleanly."
    },
    {
      index: 5,
      code: "06",
      name: "Express Shuttle",
      targetHeightM: 52,
      defaultV0: 26,
      defaultABoost: 3,
      elevator: {
        amplitudePx: 130,
        periodS: 3.7,
        phaseOffsetRad: 1.5,
        widthPx: 132,
        showGhost: true
      },
      vents: [
        {
          id: "v6_1",
          heightM: 19,
          side: "right",
          periodS: 3.4,
          phaseOffsetS: 0.5,
          telegraphS: 0.75,
          puffS: 0.85,
          gustDv: -5,
          gustDx: -78
        },
        {
          id: "v6_2",
          heightM: 36,
          side: "left",
          periodS: 3.9,
          phaseOffsetS: 1.9,
          telegraphS: 0.75,
          puffS: 0.85,
          gustDv: -5,
          gustDx: 78
        }
      ],
      hint: "Fast shuttle rail: use the ghost reticle to time your launch."
    },
    {
      index: 6,
      code: "07",
      name: "Pressure Core",
      targetHeightM: 60,
      defaultV0: 28,
      defaultABoost: 3.4,
      elevator: {
        amplitudePx: 134,
        periodS: 3.4,
        phaseOffsetRad: 0.2,
        widthPx: 128,
        showGhost: true
      },
      vents: [
        {
          id: "v7_1",
          heightM: 16,
          side: "left",
          periodS: 3.5,
          phaseOffsetS: 0,
          telegraphS: 0.7,
          puffS: 0.85,
          gustDv: -5.2,
          gustDx: 80
        },
        {
          id: "v7_2",
          heightM: 32,
          side: "right",
          periodS: 3.5,
          phaseOffsetS: 1.2,
          telegraphS: 0.7,
          puffS: 0.85,
          gustDv: -5.2,
          gustDx: -80
        },
        {
          id: "v7_3",
          heightM: 47,
          side: "left",
          periodS: 3.5,
          phaseOffsetS: 2.4,
          telegraphS: 0.7,
          puffS: 0.85,
          gustDv: -5.2,
          gustDx: 80
        }
      ],
      hint: "Three pressure vents on a 3.5 s wave. Dial in your hang time!"
    },
    {
      index: 7,
      code: "08",
      name: "Apex Spire",
      targetHeightM: 72,
      defaultV0: 30,
      defaultABoost: 3.8,
      elevator: {
        amplitudePx: 138,
        periodS: 3.1,
        phaseOffsetRad: 1,
        widthPx: 122,
        showGhost: true
      },
      vents: [
        {
          id: "v8_1",
          heightM: 20,
          side: "right",
          periodS: 3.2,
          phaseOffsetS: 0.2,
          telegraphS: 0.68,
          puffS: 0.82,
          gustDv: -5.4,
          gustDx: -82
        },
        {
          id: "v8_2",
          heightM: 40,
          side: "left",
          periodS: 3.4,
          phaseOffsetS: 1.5,
          telegraphS: 0.68,
          puffS: 0.82,
          gustDv: -5.4,
          gustDx: 82
        },
        {
          id: "v8_3",
          heightM: 58,
          side: "right",
          periodS: 3.1,
          phaseOffsetS: 2.3,
          telegraphS: 0.68,
          puffS: 0.82,
          gustDv: -5.4,
          gustDx: -82
        }
      ],
      hint: "Maximum depth shaft. Combine high v\u2080 and booster thrust for a 5\xD7 apex lock."
    }
  ];

  // src/physics.ts
  function computePreview(v0, aBoost, g = GRAVITY) {
    const aNet = aBoost - g;
    const decel = Math.max(0.5, -aNet);
    const tApex = v0 / decel;
    const apexHeightM = v0 * v0 / (2 * decel);
    return {
      v0,
      aBoost,
      aNet,
      tApex,
      apexHeightM
    };
  }
  function getElevatorOffsetPx(elevator, worldTimeS) {
    if (elevator.amplitudePx <= 0 || elevator.periodS <= 0) return 0;
    return Math.sin(2 * Math.PI * worldTimeS / elevator.periodS + elevator.phaseOffsetRad) * elevator.amplitudePx;
  }
  function getVentState(vent, worldTimeS) {
    const t = ((worldTimeS + vent.phaseOffsetS) % vent.periodS + vent.periodS) % vent.periodS;
    const idleS = Math.max(0.1, vent.periodS - vent.telegraphS - vent.puffS);
    if (t < idleS) {
      return { phase: "idle", progress: t / idleS, cycleTime: t };
    }
    if (t < idleS + vent.telegraphS) {
      return { phase: "telegraph", progress: (t - idleS) / vent.telegraphS, cycleTime: t };
    }
    return {
      phase: "puff",
      progress: (t - idleS - vent.telegraphS) / Math.max(0.05, vent.puffS),
      cycleTime: t
    };
  }
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }
  function round1(val) {
    return Math.round(val * 10) / 10;
  }

  // src/scenes/LaunchScene.ts
  var PIXELS_PER_METER = 24;
  var SHAFT_WIDTH_PX = 520;
  var WALL_X = 205;
  var LaunchScene = class extends import_phaser2.default.Scene {
    eventsBus;
    audio;
    saveData;
    screen = "title";
    levelIndex = 0;
    score = 0;
    phase = "aiming";
    v0 = 15;
    aBoost = 0;
    // Live sled kinematics state
    sledYM = 0;
    sledV = 0;
    sledX = 0;
    sledVx = 0;
    flightTime = 0;
    worldTime = 0;
    apexReached = false;
    settleTimer = 0;
    hitVents = /* @__PURE__ */ new Set();
    paused = false;
    lastGamepadButtons = [];
    // Visuals
    bgTile;
    markingsGfx;
    trajectoryGfx;
    railGfx;
    catapultSprite;
    catapultGlow;
    elevatorSprite;
    elevatorGhost;
    elevatorGhostCore;
    sledSprite;
    sledThrustGlow;
    sledVelTag;
    apexTag;
    targetTag;
    hintBanner;
    meterLabels = [];
    ventVisuals = [];
    sparkEmitter;
    boosterEmitter;
    steamEmitter;
    // Camera smoothing state
    camTargetY = -240;
    camTargetZoom = 0.85;
    camCurrentY = -240;
    camCurrentZoom = 0.85;
    resizeHandler;
    constructor() {
      super({ key: "LaunchScene" });
    }
    init() {
      this.phase = "aiming";
      this.sledYM = 0;
      this.sledV = 0;
      this.sledX = 0;
      this.sledVx = 0;
      this.flightTime = 0;
      this.apexReached = false;
      this.settleTimer = 0;
      this.hitVents.clear();
      this.meterLabels = [];
      this.ventVisuals = [];
    }
    create() {
      this.eventsBus = this.registry.get("eventsBus");
      this.audio = this.registry.get("audio");
      this.saveData = this.registry.get("saveData");
      this.cameras.main.setBackgroundColor("#060b12");
      this.bgTile = this.add.tileSprite(0, -1100, SHAFT_WIDTH_PX, 3200, "shaft_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.bgTile.setTileScale(SHAFT_WIDTH_PX / 1024, SHAFT_WIDTH_PX / 1024);
      this.markingsGfx = this.add.graphics().setDepth(2);
      this.railGfx = this.add.graphics().setDepth(3);
      this.trajectoryGfx = this.add.graphics().setDepth(5);
      this.catapultGlow = this.add.ellipse(0, 8, 120, 44, 2282478, 0.22).setBlendMode(import_phaser2.default.BlendModes.ADD).setDepth(4);
      this.catapultSprite = this.add.image(0, 18, "catapult_base").setOrigin(0.5, 0.6).setScale(0.46).setDepth(6);
      this.elevatorGhost = this.add.rectangle(0, -480, 150, 18, 2282478, 0.14).setStrokeStyle(2, 2282478, 0.7).setDepth(6);
      this.elevatorGhostCore = this.add.rectangle(0, -480, 34, 6, 2282478, 0.85).setDepth(6);
      this.elevatorSprite = this.add.image(0, -480, "elevator_platform").setOrigin(0.5, 0.5).setDepth(8);
      this.steamEmitter = this.add.particles(0, 0, "particle_steam", {
        emitting: false,
        lifespan: { min: 350, max: 700 },
        scale: { start: 0.35, end: 1.45 },
        alpha: { start: 0.72, end: 0 },
        speed: { min: 140, max: 320 },
        tint: [14412542, 9684477, 16777215]
      }).setDepth(9);
      this.boosterEmitter = this.add.particles(0, 0, "particle_glow", {
        emitting: false,
        lifespan: { min: 140, max: 280 },
        scale: { start: 0.65, end: 0.08 },
        alpha: { start: 0.9, end: 0 },
        speedY: { min: 140, max: 320 },
        speedX: { min: -28, max: 28 },
        tint: [16096779, 16707722, 2282478],
        blendMode: "ADD"
      }).setDepth(9);
      this.sparkEmitter = this.add.particles(0, 0, "particle_glow", {
        emitting: false,
        lifespan: { min: 220, max: 520 },
        scale: { start: 0.55, end: 0.05 },
        alpha: { start: 1, end: 0 },
        speed: { min: 80, max: 290 },
        gravityY: 280,
        tint: [2282478, 16096779, 16777215],
        blendMode: "ADD"
      }).setDepth(12);
      this.sledThrustGlow = this.add.ellipse(0, 0, 50, 26, 16096779, 0).setBlendMode(import_phaser2.default.BlendModes.ADD).setDepth(9);
      this.sledSprite = this.add.image(0, 0, "cargo_sled").setOrigin(0.5, 0.5).setScale(0.27).setDepth(10);
      this.targetTag = this.add.text(WALL_X - 10, -480, "TARGET 20.0 m", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fbbf24",
        backgroundColor: "rgba(8, 16, 26, 0.82)",
        padding: { x: 6, y: 3 }
      }).setOrigin(1, 0.5).setDepth(11);
      this.apexTag = this.add.text(14, -480, "APEX 20.0 m \xB7 v=0", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#22d3ee",
        backgroundColor: "rgba(6, 14, 23, 0.86)",
        padding: { x: 6, y: 3 }
      }).setOrigin(0, 0.5).setDepth(11);
      this.sledVelTag = this.add.text(36, 0, "v = 0.0 m/s", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#e6f1f8",
        backgroundColor: "rgba(6, 14, 23, 0.84)",
        padding: { x: 5, y: 2 }
      }).setOrigin(0, 0.5).setDepth(13).setVisible(false);
      this.hintBanner = this.add.text(0, 82, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#93c5fd",
        align: "center",
        backgroundColor: "rgba(7, 15, 25, 0.78)",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(11);
      this.loadLevel(this.levelIndex, false);
      this.computeCameraTargets();
      this.camCurrentY = this.camTargetY;
      this.camCurrentZoom = this.camTargetZoom;
      this.applyCamera();
      this.resizeHandler = () => {
        this.computeCameraTargets();
        this.applyCamera();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.audio.stopBooster();
      });
      this.eventsBus.emit("scene:ready");
    }
    getCurrentLevel() {
      return SHAFT_LEVELS[this.levelIndex] || SHAFT_LEVELS[0];
    }
    getPreview() {
      return computePreview(this.v0, this.aBoost, GRAVITY);
    }
    startOperations() {
      this.audio.unlock();
      this.screen = "playing";
      this.audio.play("click", 0.55);
      this.emitState();
    }
    setParams(v0, aBoost) {
      this.v0 = round1(clamp(v0, V0_MIN, V0_MAX));
      this.aBoost = round1(clamp(aBoost, A_BOOST_MIN, A_BOOST_MAX));
      this.emitState();
    }
    setPaused(p) {
      this.paused = p;
      if (p) this.audio.stopBooster();
    }
    loadLevel(index, resetScore = false) {
      const safeIdx = clamp(Math.floor(index), 0, SHAFT_LEVELS.length - 1);
      this.levelIndex = safeIdx;
      if (resetScore) this.score = 0;
      const lvl = this.getCurrentLevel();
      this.v0 = lvl.defaultV0;
      this.aBoost = lvl.defaultABoost;
      this.resetToCradle(false);
      this.rebuildShaftVisuals(lvl);
      this.computeCameraTargets();
      this.emitState();
    }
    resetToCradle(playClick = true) {
      this.audio.stopBooster();
      this.phase = "aiming";
      this.sledYM = 0;
      this.sledV = 0;
      this.sledX = 0;
      this.sledVx = 0;
      this.flightTime = 0;
      this.apexReached = false;
      this.settleTimer = 0;
      this.hitVents.clear();
      this.sledSprite.setPosition(0, -18).setAngle(0).clearTint();
      this.sledThrustGlow.setAlpha(0);
      this.sledVelTag.setVisible(false);
      if (playClick) this.audio.play("click", 0.45);
      this.emitState();
    }
    launch() {
      if (this.screen !== "playing") return;
      this.audio.unlock();
      if (this.phase === "launched" || this.phase === "falling_miss") {
        this.resetToCradle(true);
        return;
      }
      if (this.phase === "docked") {
        this.resetToCradle(true);
        return;
      }
      this.phase = "launched";
      this.sledYM = 0;
      this.sledV = this.v0;
      this.sledX = 0;
      this.sledVx = 0;
      this.flightTime = 0;
      this.apexReached = false;
      this.hitVents.clear();
      this.sledVelTag.setVisible(true);
      this.audio.play("launch", 0.72);
      if (this.aBoost > 0.15) {
        this.audio.startBooster(this.aBoost / A_BOOST_MAX);
      }
      this.sparkEmitter.setParticleTint([2282478, 10875900, 16096779]);
      this.sparkEmitter.explode(22, 0, -10);
      this.cameras.main.shake(110, 4e-3);
      if (navigator.vibrate) navigator.vibrate(15);
      this.emitState();
    }
    worldY(heightM) {
      return -heightM * PIXELS_PER_METER;
    }
    rebuildShaftVisuals(lvl) {
      for (const lbl of this.meterLabels) lbl.destroy();
      this.meterLabels = [];
      for (const vv of this.ventVisuals) {
        vv.sprite.destroy();
        vv.ring.destroy();
        vv.jetRect.destroy();
        vv.warningLabel.destroy();
      }
      this.ventVisuals = [];
      const maxM = Math.ceil((lvl.targetHeightM + 18) / 5) * 5;
      this.markingsGfx.clear();
      this.markingsGfx.lineStyle(1, 1981012, 0.55);
      this.markingsGfx.lineBetween(-WALL_X + 6, 40, -WALL_X + 6, this.worldY(maxM));
      this.markingsGfx.lineBetween(WALL_X - 6, 40, WALL_X - 6, this.worldY(maxM));
      for (let m = 0; m <= maxM; m++) {
        const y = this.worldY(m);
        const isMajor = m % 5 === 0;
        if (isMajor) {
          this.markingsGfx.lineStyle(2, 2282478, 0.78);
          this.markingsGfx.lineBetween(-WALL_X, y, -WALL_X + 20, y);
          this.markingsGfx.lineBetween(WALL_X - 20, y, WALL_X, y);
          this.markingsGfx.lineStyle(1, 2282478, 0.09);
          this.markingsGfx.lineBetween(-WALL_X + 22, y, WALL_X - 22, y);
          const lbl = this.add.text(-WALL_X + 24, y, `${m}m`, {
            fontFamily: '"Space Mono", monospace',
            fontSize: "11px",
            fontStyle: "bold",
            color: "#67e8f9"
          }).setOrigin(0, 0.5).setAlpha(0.85).setDepth(3);
          this.meterLabels.push(lbl);
        } else {
          this.markingsGfx.lineStyle(1, 3718648, 0.32);
          this.markingsGfx.lineBetween(-WALL_X, y, -WALL_X + 10, y);
          this.markingsGfx.lineBetween(WALL_X - 10, y, WALL_X, y);
        }
      }
      const targetY = this.worldY(lvl.targetHeightM);
      this.railGfx.clear();
      this.railGfx.lineStyle(4, 1387328, 0.95);
      this.railGfx.lineBetween(-WALL_X, targetY, WALL_X, targetY);
      this.railGfx.lineStyle(1.5, 16096779, 0.7);
      this.railGfx.lineBetween(-WALL_X, targetY - 3, WALL_X, targetY - 3);
      this.railGfx.lineBetween(-WALL_X, targetY + 3, WALL_X, targetY + 3);
      this.railGfx.lineStyle(2, 2282478, 0.85);
      this.railGfx.lineBetween(0, targetY - 12, 0, targetY + 12);
      this.targetTag.setPosition(WALL_X - 8, targetY - 18);
      this.targetTag.setText(`DOCK ${lvl.targetHeightM.toFixed(1)} m`);
      const elevScale = lvl.elevator.widthPx / 384;
      this.elevatorSprite.setScale(elevScale).setY(targetY);
      this.elevatorGhost.setSize(lvl.elevator.widthPx, 16).setY(targetY);
      this.elevatorGhostCore.setY(targetY);
      this.elevatorGhost.setVisible(lvl.elevator.showGhost && lvl.elevator.amplitudePx > 0);
      this.elevatorGhostCore.setVisible(lvl.elevator.showGhost && lvl.elevator.amplitudePx > 0);
      for (const v of lvl.vents) {
        const vy = this.worldY(v.heightM);
        const isLeft = v.side === "left";
        const vx = isLeft ? -WALL_X + 20 : WALL_X - 20;
        const sprite = this.add.image(vx, vy, "steam_vent").setScale(0.24).setFlipX(!isLeft).setDepth(7);
        const ring = this.add.circle(vx + (isLeft ? 18 : -18), vy, 8, 2282478, 0.35).setStrokeStyle(2, 2282478, 0.9).setDepth(8);
        const jetX = isLeft ? -WALL_X + 46 : WALL_X - 46;
        const jetRect = this.add.rectangle(jetX, vy, 310, 26, 14412542, 0).setOrigin(isLeft ? 0 : 1, 0.5).setBlendMode(import_phaser2.default.BlendModes.ADD).setDepth(8);
        const warningLabel = this.add.text(vx + (isLeft ? 36 : -36), vy - 22, "STEAM!", {
          fontFamily: '"Space Mono", monospace',
          fontSize: "10px",
          fontStyle: "bold",
          color: "#fbbf24",
          backgroundColor: "rgba(20, 10, 4, 0.85)",
          padding: { x: 4, y: 2 }
        }).setOrigin(isLeft ? 0 : 1, 0.5).setDepth(11).setVisible(false);
        this.ventVisuals.push({
          cfg: v,
          sprite,
          ring,
          jetRect,
          warningLabel,
          lastPhase: "idle",
          steamEmitAccum: 0
        });
      }
      this.hintBanner.setText(lvl.hint);
    }
    update(_time, deltaMs) {
      if (this.paused) return;
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.stepSimulation(dt);
      this.pollGamepad(dt);
    }
    stepSimulation(dt) {
      const fixedDt = 1 / 120;
      let remaining = Math.max(0, dt);
      while (remaining > 1e-4) {
        const step = Math.min(fixedDt, remaining);
        this.stepPhysics(step);
        remaining -= step;
      }
      this.updateVisuals(dt);
    }
    stepPhysics(dt) {
      this.worldTime += dt;
      const lvl = this.getCurrentLevel();
      const elevX = getElevatorOffsetPx(lvl.elevator, this.worldTime);
      if (this.phase === "launched" || this.phase === "falling_miss") {
        this.flightTime += dt;
        const prevV = this.sledV;
        const accel = this.sledV >= 0 && this.phase === "launched" ? this.aBoost - GRAVITY : -GRAVITY;
        this.sledYM += this.sledV * dt + 0.5 * accel * dt * dt;
        this.sledV += accel * dt;
        this.sledX += this.sledVx * dt;
        this.sledVx *= Math.pow(0.28, dt);
        if (!this.apexReached && prevV > 0 && this.sledV <= 0) {
          this.apexReached = true;
          this.audio.stopBooster();
          this.audio.play("apex_ping", 0.45);
          this.spawnApexRing(this.sledX, this.worldY(this.sledYM));
        }
        for (const v of lvl.vents) {
          if (this.hitVents.has(v.id)) continue;
          const st = getVentState(v, this.worldTime);
          if (st.phase === "puff" && Math.abs(this.sledYM - v.heightM) <= 1.5) {
            this.hitVents.add(v.id);
            this.sledV += v.gustDv;
            this.sledVx += v.gustDx;
            this.audio.play("steam", 0.72);
            this.cameras.main.shake(140, 6e-3);
            this.spawnFloatingCallout(this.sledX, this.worldY(this.sledYM) - 24, "STEAM GUST!", "#f59e0b");
          }
        }
        if (this.phase === "launched") {
          const dyM = Math.abs(this.sledYM - lvl.targetHeightM);
          const dxPx = Math.abs(this.sledX - elevX);
          const aligned = dxPx <= lvl.elevator.widthPx * 0.44;
          if (aligned && dyM <= 1.25) {
            const speed = Math.abs(this.sledV);
            const atApexBand = speed <= 0.75 || prevV > 0 && this.sledV <= 0;
            const hitDeckUp = this.sledV > 0.75 && this.sledYM >= lvl.targetHeightM + 0.25;
            const hitDeckDown = this.sledV < -0.75 && this.sledYM <= lvl.targetHeightM - 0.25;
            if (atApexBand) {
              this.handleDockSuccess(speed, dyM, elevX);
              return;
            } else if (hitDeckUp || hitDeckDown) {
              if (speed <= 2.9) {
                this.handleDockSuccess(speed, dyM, elevX);
                return;
              } else {
                this.phase = "falling_miss";
                this.audio.stopBooster();
                this.audio.play("clang", 0.78);
                this.sledV = -Math.min(8.5, Math.max(3.5, speed * 0.42));
                this.sledVx += (this.sledX >= elevX ? 1 : -1) * 45;
                this.sparkEmitter.setParticleTint([16007006, 16096779, 16777215]);
                this.sparkEmitter.explode(26, this.sledX, this.worldY(this.sledYM));
                this.cameras.main.shake(160, 7e-3);
                const sign = prevV >= 0 ? "+" : "-";
                this.spawnFloatingCallout(
                  this.sledX,
                  this.worldY(this.sledYM) - 28,
                  `TOO FAST (${sign}${speed.toFixed(1)} m/s)`,
                  "#f43f5e"
                );
                this.emitState();
              }
            }
          }
        }
        if (this.sledYM <= 0 && this.sledV < 0) {
          this.sledYM = 0;
          this.sledV = 0;
          this.sledVx = 0;
          this.audio.stopBooster();
          this.audio.play("clang", 0.65);
          this.sparkEmitter.setParticleTint([16096779, 9741240]);
          this.sparkEmitter.explode(14, this.sledX, -6);
          this.cameras.main.shake(90, 4e-3);
          this.phase = "falling_miss";
          this.settleTimer = 0.35;
          this.emitState();
        }
      } else if (this.phase === "docked") {
        this.sledX = elevX;
        this.sledYM = lvl.targetHeightM;
        this.sledV = 0;
      }
      if (this.settleTimer > 0) {
        this.settleTimer -= dt;
        if (this.settleTimer <= 0 && this.phase === "falling_miss") {
          this.resetToCradle(false);
        }
      }
    }
    handleDockSuccess(impactSpeed, heightErrorM, elevX) {
      const lvl = this.getCurrentLevel();
      this.phase = "docked";
      this.audio.stopBooster();
      this.sledYM = lvl.targetHeightM;
      this.sledX = elevX;
      this.sledV = 0;
      this.sledVx = 0;
      let rank = "GOOD DOCK";
      let multiplier = 1.5;
      let stars = 1;
      if (impactSpeed <= 0.75 && heightErrorM <= 0.75) {
        rank = "APEX PERFECT";
        multiplier = 5;
        stars = 3;
        this.audio.play("dock_perfect", 0.85);
        this.sparkEmitter.setParticleTint([16498468, 2282478, 16777215]);
        this.sparkEmitter.explode(42, elevX, this.worldY(lvl.targetHeightM));
        this.spawnFloatingCallout(elevX, this.worldY(lvl.targetHeightM) - 42, "5\xD7 APEX PERFECT!", "#fbbf24");
      } else if (impactSpeed <= 1.75 && heightErrorM <= 1.1) {
        rank = "GREAT DOCK";
        multiplier = 3;
        stars = 2;
        this.audio.play("dock_good", 0.8);
        this.sparkEmitter.setParticleTint([2282478, 3462041, 16777215]);
        this.sparkEmitter.explode(28, elevX, this.worldY(lvl.targetHeightM));
        this.spawnFloatingCallout(elevX, this.worldY(lvl.targetHeightM) - 42, "3\xD7 GREAT DOCK!", "#22d3ee");
      } else {
        rank = "GOOD DOCK";
        multiplier = 1.5;
        stars = 1;
        this.audio.play("dock_good", 0.7);
        this.sparkEmitter.setParticleTint([3718648, 9741240]);
        this.sparkEmitter.explode(18, elevX, this.worldY(lvl.targetHeightM));
        this.spawnFloatingCallout(elevX, this.worldY(lvl.targetHeightM) - 42, "1.5\xD7 DOCKED", "#34d399");
      }
      if (navigator.vibrate) navigator.vibrate([20, 30, 20]);
      const baseScore = 400 + lvl.index * 100;
      const totalAward = Math.round(baseScore * multiplier);
      this.score += totalAward;
      const prevBest = this.saveData.levelBest[lvl.index];
      this.saveData.levelBest[lvl.index] = {
        score: Math.max(prevBest?.score ?? 0, totalAward),
        stars: Math.max(prevBest?.stars ?? 0, stars),
        bestMult: Math.max(prevBest?.bestMult ?? 0, multiplier)
      };
      this.saveData.unlockedLevel = Math.max(
        this.saveData.unlockedLevel,
        Math.min(SHAFT_LEVELS.length - 1, lvl.index + 1)
      );
      this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
      const result = {
        rank,
        multiplier,
        impactSpeed,
        baseScore,
        totalAward,
        stars,
        isFinalShaft: lvl.index >= SHAFT_LEVELS.length - 1
      };
      this.emitState();
      this.eventsBus.emit("dock:success", result);
    }
    spawnApexRing(x, y) {
      const ring = this.add.circle(x, y, 10, 2282478, 0).setStrokeStyle(3, 2282478, 0.95).setDepth(12);
      this.tweens.add({
        targets: ring,
        radius: 44,
        alpha: 0,
        duration: 420,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
    }
    spawnFloatingCallout(x, y, text, color) {
      const t = this.add.text(x, y, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        fontStyle: "bold",
        color,
        stroke: "#040a11",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(14);
      this.tweens.add({
        targets: t,
        y: y - 42,
        alpha: 0,
        duration: 1200,
        ease: "Quad.easeOut",
        onComplete: () => t.destroy()
      });
    }
    updateVisuals(dt) {
      const lvl = this.getCurrentLevel();
      const preview = this.getPreview();
      const elevX = getElevatorOffsetPx(lvl.elevator, this.worldTime);
      const targetY = this.worldY(lvl.targetHeightM);
      this.elevatorSprite.setPosition(elevX, targetY);
      if (lvl.elevator.showGhost && lvl.elevator.amplitudePx > 0) {
        const ghostVisible = this.phase === "aiming";
        this.elevatorGhost.setVisible(ghostVisible);
        this.elevatorGhostCore.setVisible(ghostVisible);
        if (ghostVisible) {
          const ghostX = getElevatorOffsetPx(lvl.elevator, this.worldTime + preview.tApex);
          this.elevatorGhost.setPosition(ghostX, targetY);
          this.elevatorGhostCore.setPosition(ghostX, targetY);
          const aligned = Math.abs(ghostX) <= lvl.elevator.widthPx * 0.38;
          const col = aligned ? 3462041 : 2282478;
          this.elevatorGhost.setStrokeStyle(2, col, aligned ? 0.95 : 0.65);
          this.elevatorGhost.setFillStyle(col, aligned ? 0.28 : 0.12);
          this.elevatorGhostCore.setFillStyle(col, 0.9);
        }
      }
      const chargeNorm = (this.v0 - V0_MIN) / (V0_MAX - V0_MIN);
      const pulse = 0.85 + 0.15 * Math.sin(this.worldTime * 5.5);
      this.catapultGlow.setAlpha((0.18 + chargeNorm * 0.35) * pulse);
      this.catapultGlow.setScale(0.85 + chargeNorm * 0.35, 1);
      const sledWorldY = this.worldY(this.sledYM) - 18;
      this.sledSprite.setPosition(this.sledX, sledWorldY);
      if (this.phase === "launched" && this.sledV > 0) {
        const tilt = clamp(this.sledVx * 0.12, -16, 16);
        this.sledSprite.setAngle(tilt);
        if (this.aBoost > 0.15) {
          this.sledThrustGlow.setPosition(this.sledX, sledWorldY + 30);
          this.sledThrustGlow.setAlpha(0.45 + 0.35 * (this.aBoost / A_BOOST_MAX));
          this.boosterEmitter.emitParticleAt(this.sledX - 8, sledWorldY + 26, 1);
          this.boosterEmitter.emitParticleAt(this.sledX + 8, sledWorldY + 26, 1);
        } else {
          this.sledThrustGlow.setAlpha(0);
        }
      } else if (this.phase === "falling_miss") {
        this.sledSprite.setAngle(clamp(this.sledVx * 0.18, -22, 22));
        this.sledThrustGlow.setAlpha(0);
      } else {
        this.sledSprite.setAngle(0);
        this.sledThrustGlow.setAlpha(0);
      }
      if (this.phase === "launched" || this.phase === "falling_miss") {
        this.sledVelTag.setVisible(true);
        this.sledVelTag.setPosition(this.sledX + 40, sledWorldY);
        const sign = this.sledV >= 0 ? "+" : "";
        this.sledVelTag.setText(`v ${sign}${this.sledV.toFixed(1)} m/s
h ${this.sledYM.toFixed(1)} m`);
        this.sledVelTag.setColor(Math.abs(this.sledV) <= 0.8 ? "#34d399" : "#e6f1f8");
      } else {
        this.sledVelTag.setVisible(false);
      }
      this.drawTrajectory(preview, lvl);
      for (const vv of this.ventVisuals) {
        const st = getVentState(vv.cfg, this.worldTime);
        const isLeft = vv.cfg.side === "left";
        if (st.phase === "idle") {
          vv.ring.setFillStyle(2282478, 0.25).setStrokeStyle(2, 2282478, 0.6);
          vv.jetRect.setAlpha(0);
          vv.warningLabel.setVisible(false);
        } else if (st.phase === "telegraph") {
          const blink = Math.sin(this.worldTime * 28) > 0 ? 1 : 0.35;
          vv.ring.setFillStyle(16096779, 0.7 * blink).setStrokeStyle(2, 16498468, 1);
          vv.jetRect.setAlpha(0.08 * blink);
          vv.warningLabel.setVisible(true).setAlpha(blink);
        } else {
          vv.ring.setFillStyle(16007006, 0.95).setStrokeStyle(2, 16777215, 1);
          vv.jetRect.setAlpha(0.32 + 0.12 * Math.sin(this.worldTime * 40));
          vv.warningLabel.setVisible(false);
          if (vv.lastPhase !== "puff" && this.screen === "playing") {
            this.audio.play("steam", 0.24, 1.05);
          }
          vv.steamEmitAccum += dt;
          if (vv.steamEmitAccum >= 0.035) {
            vv.steamEmitAccum = 0;
            const emitX = isLeft ? -WALL_X + 52 : WALL_X - 52;
            const emitY = this.worldY(vv.cfg.heightM);
            this.steamEmitter.setParticleSpeed(isLeft ? 260 : -260, 0);
            this.steamEmitter.emitParticleAt(emitX, emitY + (Math.random() - 0.5) * 14, 2);
          }
        }
        vv.lastPhase = st.phase;
      }
      this.computeCameraTargets();
      const lerpRate = 1 - Math.exp(-dt * 5.2);
      this.camCurrentY += (this.camTargetY - this.camCurrentY) * lerpRate;
      this.camCurrentZoom += (this.camTargetZoom - this.camCurrentZoom) * lerpRate;
      this.applyCamera();
      if (this.phase === "launched" || this.phase === "falling_miss") {
        this.eventsBus.emit("flight:tick", {
          yM: this.sledYM,
          v: this.sledV,
          t: this.flightTime
        });
      }
    }
    drawTrajectory(preview, lvl) {
      this.trajectoryGfx.clear();
      const apexY = this.worldY(preview.apexHeightM);
      const diff = Math.abs(preview.apexHeightM - lvl.targetHeightM);
      const isMatch = diff <= 0.65;
      const isClose = diff <= 2.2;
      const lineColor = isMatch ? 3462041 : isClose ? 16096779 : 2282478;
      const dashLen = 10;
      const gapLen = 8;
      const startY = -28;
      this.trajectoryGfx.lineStyle(2, lineColor, this.phase === "aiming" ? 0.68 : 0.24);
      for (let y = startY; y > apexY; y -= dashLen + gapLen) {
        const yEnd = Math.max(apexY, y - dashLen);
        this.trajectoryGfx.lineBetween(0, y, 0, yEnd);
      }
      const r = 9;
      this.trajectoryGfx.lineStyle(2, lineColor, this.phase === "aiming" ? 0.95 : 0.4);
      this.trajectoryGfx.strokePoints(
        [
          new import_phaser2.default.Math.Vector2(0, apexY - r),
          new import_phaser2.default.Math.Vector2(r, apexY),
          new import_phaser2.default.Math.Vector2(0, apexY + r),
          new import_phaser2.default.Math.Vector2(-r, apexY)
        ],
        true
      );
      this.trajectoryGfx.lineBetween(-24, apexY, -13, apexY);
      this.trajectoryGfx.lineBetween(13, apexY, 24, apexY);
      this.apexTag.setPosition(18, apexY);
      this.apexTag.setText(`APEX ${preview.apexHeightM.toFixed(1)}m \xB7 ${preview.tApex.toFixed(2)}s`);
      this.apexTag.setColor(isMatch ? "#34d399" : isClose ? "#fbbf24" : "#67e8f9");
    }
    getPlayfieldRect() {
      const w = this.scale.width || 1280;
      const h = this.scale.height || 720;
      if (this.screen === "title") {
        return { viewW: w, viewH: h, offsetX: 0, offsetY: 0 };
      }
      const isPortrait = w <= 720 && h > w;
      if (isPortrait) {
        const consoleH = Math.round(h * 0.42);
        return { viewW: w, viewH: Math.max(240, h - consoleH), offsetX: 0, offsetY: -consoleH * 0.5 };
      }
      const consoleW = h <= 460 ? 290 : 326;
      const availW = Math.max(300, w - consoleW);
      return { viewW: availW, viewH: h, offsetX: -consoleW * 0.5, offsetY: 0 };
    }
    computeCameraTargets() {
      const lvl = this.getCurrentLevel();
      const { viewW, viewH } = this.getPlayfieldRect();
      const topMarginPx = 68;
      const bottomMarginPx = 36;
      const usableH = Math.max(200, viewH - topMarginPx - bottomMarginPx);
      const shaftSpanPx = (lvl.targetHeightM + 10.5) * PIXELS_PER_METER;
      const fitZoomY = usableH / shaftSpanPx;
      const fitZoomX = (viewW - 24) / (SHAFT_WIDTH_PX + 20);
      const overviewZoom = clamp(Math.min(fitZoomY, fitZoomX), 0.44, 1.12);
      if (this.phase === "launched" || this.phase === "falling_miss") {
        const followZoom = clamp(Math.max(overviewZoom, Math.min(fitZoomX, 0.92)), 0.58, 1.12);
        this.camTargetZoom = followZoom;
        const sledWorldY = this.worldY(this.sledYM) - 30;
        const minY = this.worldY(lvl.targetHeightM + 5);
        const maxY = 40;
        this.camTargetY = clamp(sledWorldY, minY, maxY);
      } else if (this.phase === "docked") {
        this.camTargetZoom = clamp(Math.max(overviewZoom, Math.min(fitZoomX, 0.95)), 0.65, 1.12);
        this.camTargetY = this.worldY(lvl.targetHeightM) + 20;
      } else {
        this.camTargetZoom = overviewZoom;
        const midM = (lvl.targetHeightM + 1) * 0.5;
        this.camTargetY = this.worldY(midM);
      }
    }
    applyCamera() {
      const cam = this.cameras.main;
      if (!cam) return;
      const { offsetX, offsetY } = this.getPlayfieldRect();
      cam.setZoom(this.camCurrentZoom);
      const worldCenterX = -offsetX / this.camCurrentZoom;
      const worldCenterY = this.camCurrentY - offsetY / this.camCurrentZoom;
      cam.centerOn(worldCenterX, worldCenterY);
    }
    pollGamepad(dt) {
      if (this.screen !== "playing" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const gp = pads && pads[0];
      if (!gp) return;
      const ly = gp.axes[1] || 0;
      const lx = gp.axes[0] || 0;
      if (this.phase === "aiming") {
        if (Math.abs(ly) > 0.25) {
          this.setParams(this.v0 - ly * 12 * dt, this.aBoost);
        }
        if (Math.abs(lx) > 0.25) {
          this.setParams(this.v0, this.aBoost + lx * 4 * dt);
        }
      }
      const aPressed = Boolean(gp.buttons[0]?.pressed);
      const bPressed = Boolean(gp.buttons[1]?.pressed);
      if (aPressed && !this.lastGamepadButtons[0]) {
        this.launch();
      }
      if (bPressed && !this.lastGamepadButtons[1]) {
        this.resetToCradle(true);
      }
      this.lastGamepadButtons[0] = aPressed;
      this.lastGamepadButtons[1] = bPressed;
    }
    emitState() {
      const lvl = this.getCurrentLevel();
      const preview = this.getPreview();
      this.eventsBus.emit("state:changed", {
        screen: this.screen,
        level: lvl,
        levelIndex: this.levelIndex,
        score: this.score,
        phase: this.phase,
        preview,
        unlockedLevel: this.saveData.unlockedLevel,
        levelBest: this.saveData.levelBest
      });
    }
  };

  // src/audio.ts
  var SFX_URLS = {
    launch: "assets/audio/sfx_launch.wav",
    booster: "assets/audio/sfx_booster.wav",
    dock_perfect: "assets/audio/sfx_dock_perfect.wav",
    dock_good: "assets/audio/sfx_dock_good.wav",
    clang: "assets/audio/sfx_clang.wav",
    steam: "assets/audio/sfx_steam.wav",
    click: "assets/audio/sfx_click.wav",
    apex_ping: "assets/audio/sfx_apex_ping.wav"
  };
  var AudioManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    boosterSource = null;
    boosterGain = null;
    unlocked = false;
    muted = false;
    loadingStarted = false;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
    }
    isMuted() {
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
        this.initBgm();
      }
      this.unlocked = true;
      this.syncBgmPlayback();
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgmEl) {
        this.bgmEl.muted = muted;
        if (!muted && this.unlocked) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
      if (this.boosterGain && this.ctx) {
        this.boosterGain.gain.setTargetAtTime(muted ? 0 : 0.24, this.ctx.currentTime, 0.04);
      }
    }
    initBgm() {
      try {
        const el = new Audio("assets/audio/bgm_shaft.mp3");
        el.loop = true;
        el.volume = 0.28;
        el.muted = this.muted;
        this.bgmEl = el;
      } catch {
        this.bgmEl = null;
      }
    }
    syncBgmPlayback() {
      if (this.bgmEl && !this.muted && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
    preloadSfx() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      Object.keys(SFX_URLS).forEach((key) => {
        fetch(SFX_URLS[key]).then((res) => res.ok ? res.arrayBuffer() : null).then((arr) => arr ? ctx.decodeAudioData(arr) : null).then((buf) => {
          if (buf) this.buffers.set(key, buf);
        }).catch(() => {
        });
      });
    }
    play(key, volume = 0.65, rate = 1) {
      if (this.muted || !this.ctx || !this.unlocked) return;
      const buf = this.buffers.get(key);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = rate;
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
    startBooster(intensity = 1) {
      this.stopBooster();
      if (!this.ctx || !this.unlocked) return;
      const buf = this.buffers.get("booster");
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.playbackRate.value = 0.85 + intensity * 0.35;
        const gain = this.ctx.createGain();
        gain.gain.value = this.muted ? 0 : 0.14 + intensity * 0.18;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
        this.boosterSource = src;
        this.boosterGain = gain;
      } catch {
      }
    }
    stopBooster() {
      if (this.boosterSource) {
        try {
          this.boosterSource.stop();
          this.boosterSource.disconnect();
        } catch {
        }
        this.boosterSource = null;
      }
      if (this.boosterGain) {
        try {
          this.boosterGain.disconnect();
        } catch {
        }
        this.boosterGain = null;
      }
    }
  };

  // src/platform.ts
  var SAVE_KEY = "kinematic_launchpad_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 0,
    bestScore: 0,
    levelBest: {},
    muted: false
  };
  function cloneDefault() {
    return {
      schemaVersion: 1,
      unlockedLevel: 0,
      bestScore: 0,
      levelBest: {},
      muted: false
    };
  }
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") return cloneDefault();
    const obj = raw;
    const levelBest = {};
    if (obj.levelBest && typeof obj.levelBest === "object") {
      for (const [k, v] of Object.entries(obj.levelBest)) {
        const idx = Number(k);
        if (Number.isInteger(idx) && idx >= 0 && v && typeof v === "object") {
          const rec = v;
          levelBest[idx] = {
            score: Number.isFinite(rec.score) ? Number(rec.score) : 0,
            stars: Number.isFinite(rec.stars) ? Number(rec.stars) : 0,
            bestMult: Number.isFinite(rec.bestMult) ? Number(rec.bestMult) : 1
          };
        }
      }
    }
    return {
      schemaVersion: 1,
      unlockedLevel: Number.isFinite(obj.unlockedLevel) ? Math.max(0, Number(obj.unlockedLevel)) : 0,
      bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Number(obj.bestScore)) : 0,
      levelBest,
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const race = Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        const raw = await race;
        return hydrateSave(raw);
      } catch {
        return cloneDefault();
      }
    }
    try {
      const rawStr = window.localStorage.getItem(SAVE_KEY);
      if (rawStr) return hydrateSave(JSON.parse(rawStr));
    } catch {
    }
    return hydrateSave(memoryFallback.get(SAVE_KEY));
  }
  function persistSaveData(data) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(SAVE_KEY, data).catch(() => {
      });
      return;
    }
    memoryFallback.set(SAVE_KEY, data);
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12e3 });
    }
    return () => {
    };
  }

  // src/ui.ts
  var GameUI = class {
    eventsBus;
    audio;
    getScene;
    saveData;
    titleOverlay;
    topHud;
    consolePanel;
    resultOverlay;
    shaftModal;
    hudShaft;
    hudTarget;
    hudScore;
    statusPill;
    valV0;
    valAb;
    valAnet;
    sliderV0;
    sliderAb;
    telVel;
    telApex;
    telTime;
    btnLaunch;
    btnMute;
    resRank;
    resSub;
    resScore;
    resMult;
    btnNext;
    shaftGrid;
    latestState = null;
    constructor(eventsBus, audio, saveData, getScene) {
      this.eventsBus = eventsBus;
      this.audio = audio;
      this.saveData = saveData;
      this.getScene = getScene;
      this.titleOverlay = document.getElementById("title-overlay");
      this.topHud = document.getElementById("top-hud");
      this.consolePanel = document.getElementById("console-panel");
      this.resultOverlay = document.getElementById("result-overlay");
      this.shaftModal = document.getElementById("shaft-modal");
      this.hudShaft = document.getElementById("hud-shaft");
      this.hudTarget = document.getElementById("hud-target");
      this.hudScore = document.getElementById("hud-score");
      this.statusPill = document.getElementById("status-pill");
      this.valV0 = document.getElementById("val-v0");
      this.valAb = document.getElementById("val-ab");
      this.valAnet = document.getElementById("val-anet");
      this.sliderV0 = document.getElementById("slider-v0");
      this.sliderAb = document.getElementById("slider-ab");
      this.telVel = document.getElementById("tel-vel");
      this.telApex = document.getElementById("tel-apex");
      this.telTime = document.getElementById("tel-time");
      this.btnLaunch = document.getElementById("btn-launch");
      this.btnMute = document.getElementById("btn-mute");
      this.resRank = document.getElementById("res-rank");
      this.resSub = document.getElementById("res-sub");
      this.resScore = document.getElementById("res-score");
      this.resMult = document.getElementById("res-mult");
      this.btnNext = document.getElementById("btn-next");
      this.shaftGrid = document.getElementById("shaft-grid");
      this.sliderV0.min = String(V0_MIN);
      this.sliderV0.max = String(V0_MAX);
      this.sliderAb.min = String(A_BOOST_MIN);
      this.sliderAb.max = String(A_BOOST_MAX);
      this.bindDom();
      this.bindEvents();
      this.updateMuteLabel();
    }
    bindDom() {
      const startAction = () => {
        const scene = this.getScene();
        if (!scene) return;
        scene.startOperations();
      };
      document.getElementById("btn-start")?.addEventListener("click", startAction);
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) startAction();
      });
      this.sliderV0.addEventListener("input", () => {
        const scene = this.getScene();
        if (!scene) return;
        this.audio.unlock();
        scene.setParams(parseFloat(this.sliderV0.value), scene.aBoost);
      });
      this.sliderAb.addEventListener("input", () => {
        const scene = this.getScene();
        if (!scene) return;
        this.audio.unlock();
        scene.setParams(scene.v0, parseFloat(this.sliderAb.value));
      });
      document.getElementById("v0-dec")?.addEventListener("click", (e) => {
        const scene = this.getScene();
        if (!scene) return;
        this.audio.unlock();
        this.audio.play("click", 0.35);
        const step = e.shiftKey ? 0.1 : 0.5;
        scene.setParams(scene.v0 - step, scene.aBoost);
      });
      document.getElementById("v0-inc")?.addEventListener("click", (e) => {
        const scene = this.getScene();
        if (!scene) return;
        this.audio.unlock();
        this.audio.play("click", 0.35);
        const step = e.shiftKey ? 0.1 : 0.5;
        scene.setParams(scene.v0 + step, scene.aBoost);
      });
      document.getElementById("ab-dec")?.addEventListener("click", (e) => {
        const scene = this.getScene();
        if (!scene) return;
        this.audio.unlock();
        this.audio.play("click", 0.35);
        const step = e.shiftKey ? 0.1 : 0.2;
        scene.setParams(scene.v0, scene.aBoost - step);
      });
      document.getElementById("ab-inc")?.addEventListener("click", (e) => {
        const scene = this.getScene();
        if (!scene) return;
        this.audio.unlock();
        this.audio.play("click", 0.35);
        const step = e.shiftKey ? 0.1 : 0.2;
        scene.setParams(scene.v0, scene.aBoost + step);
      });
      this.btnLaunch.addEventListener("click", () => {
        const scene = this.getScene();
        if (!scene) return;
        this.resultOverlay.classList.add("hidden");
        scene.launch();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlock();
        const next = !this.audio.isMuted();
        this.audio.setMuted(next);
        this.saveData.muted = next;
        persistSaveData(this.saveData);
        this.updateMuteLabel();
      });
      document.getElementById("btn-shafts")?.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("click", 0.45);
        this.renderShaftGrid();
        this.shaftModal.classList.remove("hidden");
      });
      document.getElementById("btn-close-shafts")?.addEventListener("click", () => {
        this.audio.play("click", 0.4);
        this.shaftModal.classList.add("hidden");
      });
      document.getElementById("btn-replay")?.addEventListener("click", () => {
        const scene = this.getScene();
        if (!scene) return;
        this.resultOverlay.classList.add("hidden");
        scene.resetToCradle(true);
      });
      this.btnNext.addEventListener("click", () => {
        const scene = this.getScene();
        if (!scene) return;
        this.resultOverlay.classList.add("hidden");
        this.audio.play("click", 0.5);
        const nextIdx = scene.levelIndex + 1 < SHAFT_LEVELS.length ? scene.levelIndex + 1 : 0;
        scene.loadLevel(nextIdx, false);
      });
      window.addEventListener("keydown", (e) => {
        const scene = this.getScene();
        if (!scene) return;
        if (scene.screen === "title") {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            scene.startOperations();
          }
          return;
        }
        if (!this.shaftModal.classList.contains("hidden")) {
          if (e.code === "Escape") this.shaftModal.classList.add("hidden");
          return;
        }
        if (!this.resultOverlay.classList.contains("hidden")) {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.btnNext.click();
          } else if (e.code === "KeyR") {
            e.preventDefault();
            this.resultOverlay.classList.add("hidden");
            scene.resetToCradle(true);
          }
          return;
        }
        const fine = e.shiftKey;
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          scene.launch();
        } else if (e.code === "KeyR") {
          e.preventDefault();
          scene.resetToCradle(true);
        } else if (e.code === "ArrowUp" || e.code === "KeyW") {
          e.preventDefault();
          scene.setParams(scene.v0 + (fine ? 0.1 : 0.5), scene.aBoost);
        } else if (e.code === "ArrowDown" || e.code === "KeyS") {
          e.preventDefault();
          scene.setParams(scene.v0 - (fine ? 0.1 : 0.5), scene.aBoost);
        } else if (e.code === "ArrowRight" || e.code === "KeyD") {
          e.preventDefault();
          scene.setParams(scene.v0, scene.aBoost + (fine ? 0.1 : 0.2));
        } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
          e.preventDefault();
          scene.setParams(scene.v0, scene.aBoost - (fine ? 0.1 : 0.2));
        }
      });
    }
    bindEvents() {
      this.eventsBus.on("state:changed", (payload) => {
        this.latestState = payload;
        this.renderState(payload);
      });
      this.eventsBus.on("flight:tick", (tick) => {
        const sign = tick.v >= 0 ? "+" : "";
        this.telVel.textContent = `v = ${sign}${tick.v.toFixed(1)} m/s`;
        this.telTime.textContent = `t = ${tick.t.toFixed(2)} s`;
      });
      this.eventsBus.on("dock:success", (res) => {
        persistSaveData(this.saveData);
        this.resRank.textContent = `${res.rank} \xB7 ${res.multiplier}\xD7`;
        this.resRank.classList.toggle("perfect", res.rank === "APEX PERFECT");
        this.resSub.textContent = `Magnetic lock at |v| = ${res.impactSpeed.toFixed(2)} m/s`;
        this.resScore.textContent = `+${res.totalAward.toLocaleString()}`;
        this.resMult.textContent = `${"\u2605".repeat(res.stars)}${"\u2606".repeat(3 - res.stars)} (${res.multiplier}\xD7)`;
        this.btnNext.textContent = res.isFinalShaft ? "Restart Cycle" : "Next Shaft";
        this.resultOverlay.classList.remove("hidden");
      });
    }
    renderState(s) {
      const isPlaying = s.screen === "playing";
      this.titleOverlay.classList.toggle("hidden", isPlaying);
      this.topHud.classList.toggle("hidden", !isPlaying);
      this.consolePanel.classList.toggle("hidden", !isPlaying);
      if (s.phase !== "docked") {
        this.resultOverlay.classList.add("hidden");
      }
      this.hudShaft.textContent = `${s.level.code} \xB7 ${s.level.name}`;
      this.hudTarget.textContent = `${s.level.targetHeightM.toFixed(1)} m`;
      this.hudScore.textContent = s.score.toLocaleString();
      this.valV0.textContent = `${s.preview.v0.toFixed(1)} m/s`;
      this.valAb.textContent = `${s.preview.aBoost.toFixed(1)} m/s\xB2`;
      this.valAnet.textContent = `Net a = ${s.preview.aNet.toFixed(1)} m/s\xB2`;
      this.sliderV0.value = String(s.preview.v0);
      this.sliderAb.value = String(s.preview.aBoost);
      const diff = Math.abs(s.preview.apexHeightM - s.level.targetHeightM);
      this.telApex.textContent = `${s.preview.apexHeightM.toFixed(1)} m`;
      this.telApex.className = "eq-val " + (diff <= 0.65 ? "match" : diff <= 2.2 ? "close" : "off");
      if (s.phase === "aiming") {
        this.telVel.textContent = "v = 0.0 m/s @ apex";
        this.telTime.textContent = `${s.preview.tApex.toFixed(2)} s`;
        this.statusPill.textContent = "READY";
        this.statusPill.className = "status-pill";
        this.btnLaunch.textContent = "LAUNCH SLED";
        this.btnLaunch.classList.remove("retry-mode");
      } else if (s.phase === "launched") {
        this.statusPill.textContent = "IN FLIGHT";
        this.statusPill.className = "status-pill flight";
        this.btnLaunch.textContent = "QUICK RETRY";
        this.btnLaunch.classList.add("retry-mode");
      } else if (s.phase === "falling_miss") {
        this.statusPill.textContent = "MISSED";
        this.statusPill.className = "status-pill miss";
        this.btnLaunch.textContent = "QUICK RETRY";
        this.btnLaunch.classList.add("retry-mode");
      } else if (s.phase === "docked") {
        this.statusPill.textContent = "LOCKED";
        this.statusPill.className = "status-pill docked";
        this.btnLaunch.textContent = "RELAUNCH";
        this.btnLaunch.classList.remove("retry-mode");
      }
    }
    renderShaftGrid() {
      const unlocked = this.latestState?.unlockedLevel ?? this.saveData.unlockedLevel;
      const currentIdx = this.latestState?.levelIndex ?? 0;
      const bestMap = this.saveData.levelBest;
      this.shaftGrid.innerHTML = "";
      for (const lvl of SHAFT_LEVELS) {
        const isLocked = lvl.index > unlocked;
        const best = bestMap[lvl.index];
        const card = document.createElement("button");
        card.type = "button";
        card.className = "shaft-card" + (isLocked ? " locked" : "") + (lvl.index === currentIdx ? " active" : "");
        card.disabled = isLocked;
        const starsStr = best ? "\u2605".repeat(best.stars) + "\u2606".repeat(3 - best.stars) : "\u2606\u2606\u2606";
        card.innerHTML = `
        <div class="shaft-card-top">
          <span>SHAFT ${lvl.code}</span>
          <span>${isLocked ? "LOCKED" : starsStr}</span>
        </div>
        <div class="shaft-card-name">${lvl.name}</div>
        <div class="shaft-card-meta">Target ${lvl.targetHeightM.toFixed(0)} m \xB7 ${lvl.vents.length} Vent${lvl.vents.length === 1 ? "" : "s"}</div>
      `;
        if (!isLocked) {
          card.addEventListener("click", () => {
            const scene = this.getScene();
            if (!scene) return;
            this.audio.play("click", 0.45);
            this.resultOverlay.classList.add("hidden");
            this.shaftModal.classList.add("hidden");
            scene.loadLevel(lvl.index, false);
          });
        }
        this.shaftGrid.appendChild(card);
      }
    }
    updateMuteLabel() {
      this.btnMute.textContent = this.audio.isMuted() ? "Audio: OFF" : "Audio: ON";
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser3.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser3.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const eventsBus = new eventemitter3_default();
    const saveData = { ...DEFAULT_SAVE, levelBest: {} };
    const audio = new AudioManager(false);
    loadSaveData().then((loaded) => {
      Object.assign(saveData, loaded);
      audio.setMuted(saveData.muted);
      const scene = getLaunchScene();
      if (scene) scene.emitState();
    });
    registerAutoSave(() => saveData);
    const host = document.getElementById("game-canvas-host");
    const game = new import_phaser3.default.Game({
      type: import_phaser3.default.AUTO,
      parent: host,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#060b12",
      scale: {
        mode: import_phaser3.default.Scale.RESIZE,
        autoCenter: import_phaser3.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (g) => {
          enableTileSpriteHardwareRepeat(g);
          const canvas = g.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      },
      scene: [BootScene, LaunchScene]
    });
    game.registry.set("eventsBus", eventsBus);
    game.registry.set("audio", audio);
    game.registry.set("saveData", saveData);
    const getLaunchScene = () => {
      const sc = game.scene.getScene("LaunchScene");
      return sc && sc.sys?.isActive() ? sc : null;
    };
    new GameUI(eventsBus, audio, saveData, getLaunchScene);
    const unlockOnce = () => {
      audio.unlock();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    const handle = {
      get state() {
        const sc = getLaunchScene();
        if (!sc) {
          return {
            screen: "title",
            score: 0,
            lives: 1,
            levelIndex: 0,
            phase: "aiming",
            v0: 15,
            aBoost: 0,
            apexHeightM: 11.5,
            targetHeightM: 20,
            player: { yM: 0, v: 0, xOffsetPx: 0 }
          };
        }
        const prev = sc.getPreview();
        return {
          screen: sc.screen,
          score: sc.score,
          lives: 1,
          levelIndex: sc.levelIndex,
          phase: sc.phase,
          v0: sc.v0,
          aBoost: sc.aBoost,
          apexHeightM: Math.round(prev.apexHeightM * 100) / 100,
          targetHeightM: sc.getCurrentLevel().targetHeightM,
          player: {
            yM: Math.round(sc.sledYM * 100) / 100,
            v: Math.round(sc.sledV * 100) / 100,
            xOffsetPx: Math.round(sc.sledX * 10) / 10
          }
        };
      },
      sim(seconds) {
        const sc = getLaunchScene();
        if (sc) sc.stepSimulation(seconds);
      },
      pause() {
        const sc = getLaunchScene();
        if (sc) sc.setPaused(true);
      },
      resume() {
        const sc = getLaunchScene();
        if (sc) sc.setPaused(false);
      },
      startGame() {
        const sc = getLaunchScene();
        if (sc) sc.startOperations();
      },
      setParams(v0, aBoost) {
        const sc = getLaunchScene();
        if (sc) sc.setParams(v0, aBoost);
      },
      launch() {
        const sc = getLaunchScene();
        if (sc) sc.launch();
      },
      retry() {
        const sc = getLaunchScene();
        if (sc) sc.resetToCradle(false);
      },
      selectLevel(index) {
        const sc = getLaunchScene();
        if (sc) sc.loadLevel(index, false);
      }
    };
    window.game = handle;
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVhlbmJiWS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvTGF1bmNoU2NlbmUudHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvcGh5c2ljcy50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBMYXVuY2hTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0xhdW5jaFNjZW5lJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgR2FtZVVJIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgeyBERUZBVUxUX1NBVkUsIGxvYWRTYXZlRGF0YSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgR2FtZUhhbmRsZSwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gYW55IH0gfSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIEVuc3VyZSBvZmZsaW5lIEBmb250LWZhY2UgZm9udHMgYXJlIHJlYWR5IGJlZm9yZSBQaGFzZXIgcmVuZGVycyB0ZXh0XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgY29uc3QgZXZlbnRzQnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuICBjb25zdCBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSwgbGV2ZWxCZXN0OiB7fSB9O1xuICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIoZmFsc2UpO1xuXG4gIC8vIEh5ZHJhdGUgcGVyc2lzdGVudCBzYXZlIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICBPYmplY3QuYXNzaWduKHNhdmVEYXRhLCBsb2FkZWQpO1xuICAgIGF1ZGlvLnNldE11dGVkKHNhdmVEYXRhLm11dGVkKTtcbiAgICBjb25zdCBzY2VuZSA9IGdldExhdW5jaFNjZW5lKCk7XG4gICAgaWYgKHNjZW5lKSBzY2VuZS5lbWl0U3RhdGUoKTtcbiAgfSk7XG5cbiAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiBzYXZlRGF0YSk7XG5cbiAgY29uc3QgaG9zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcy1ob3N0JykhO1xuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6IGhvc3QsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjBiMTInLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogKGcpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGcpO1xuICAgICAgICBjb25zdCBjYW52YXMgPSBnLmNhbnZhcztcbiAgICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9LFxuICAgIHNjZW5lOiBbQm9vdFNjZW5lLCBMYXVuY2hTY2VuZV0sXG4gIH0pO1xuXG4gIGdhbWUucmVnaXN0cnkuc2V0KCdldmVudHNCdXMnLCBldmVudHNCdXMpO1xuICBnYW1lLnJlZ2lzdHJ5LnNldCgnYXVkaW8nLCBhdWRpbyk7XG4gIGdhbWUucmVnaXN0cnkuc2V0KCdzYXZlRGF0YScsIHNhdmVEYXRhKTtcblxuICBjb25zdCBnZXRMYXVuY2hTY2VuZSA9ICgpOiBMYXVuY2hTY2VuZSB8IG51bGwgPT4ge1xuICAgIGNvbnN0IHNjID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnTGF1bmNoU2NlbmUnKSBhcyBMYXVuY2hTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICByZXR1cm4gc2MgJiYgc2Muc3lzPy5pc0FjdGl2ZSgpID8gc2MgOiBudWxsO1xuICB9O1xuXG4gIG5ldyBHYW1lVUkoZXZlbnRzQnVzLCBhdWRpbywgc2F2ZURhdGEsIGdldExhdW5jaFNjZW5lKTtcblxuICAvLyBVbmxvY2sgYXVkaW8gb24gZmlyc3QgdXNlciBnZXN0dXJlIGFueXdoZXJlXG4gIGNvbnN0IHVubG9ja09uY2UgPSAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrKCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlKTtcbiAgfTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9ja09uY2UsIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgaW5zcGVjdGlvblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3Qgc2MgPSBnZXRMYXVuY2hTY2VuZSgpO1xuICAgICAgaWYgKCFzYykge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHNjcmVlbjogJ3RpdGxlJyBhcyBjb25zdCxcbiAgICAgICAgICBzY29yZTogMCxcbiAgICAgICAgICBsaXZlczogMSxcbiAgICAgICAgICBsZXZlbEluZGV4OiAwLFxuICAgICAgICAgIHBoYXNlOiAnYWltaW5nJyBhcyBjb25zdCxcbiAgICAgICAgICB2MDogMTUsXG4gICAgICAgICAgYUJvb3N0OiAwLFxuICAgICAgICAgIGFwZXhIZWlnaHRNOiAxMS41LFxuICAgICAgICAgIHRhcmdldEhlaWdodE06IDIwLFxuICAgICAgICAgIHBsYXllcjogeyB5TTogMCwgdjogMCwgeE9mZnNldFB4OiAwIH0sXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgICBjb25zdCBwcmV2ID0gc2MuZ2V0UHJldmlldygpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzYy5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzYy5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDEsXG4gICAgICAgIGxldmVsSW5kZXg6IHNjLmxldmVsSW5kZXgsXG4gICAgICAgIHBoYXNlOiBzYy5waGFzZSxcbiAgICAgICAgdjA6IHNjLnYwLFxuICAgICAgICBhQm9vc3Q6IHNjLmFCb29zdCxcbiAgICAgICAgYXBleEhlaWdodE06IE1hdGgucm91bmQocHJldi5hcGV4SGVpZ2h0TSAqIDEwMCkgLyAxMDAsXG4gICAgICAgIHRhcmdldEhlaWdodE06IHNjLmdldEN1cnJlbnRMZXZlbCgpLnRhcmdldEhlaWdodE0sXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHlNOiBNYXRoLnJvdW5kKHNjLnNsZWRZTSAqIDEwMCkgLyAxMDAsXG4gICAgICAgICAgdjogTWF0aC5yb3VuZChzYy5zbGVkViAqIDEwMCkgLyAxMDAsXG4gICAgICAgICAgeE9mZnNldFB4OiBNYXRoLnJvdW5kKHNjLnNsZWRYICogMTApIC8gMTAsXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc2MgPSBnZXRMYXVuY2hTY2VuZSgpO1xuICAgICAgaWYgKHNjKSBzYy5zdGVwU2ltdWxhdGlvbihzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgY29uc3Qgc2MgPSBnZXRMYXVuY2hTY2VuZSgpO1xuICAgICAgaWYgKHNjKSBzYy5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBjb25zdCBzYyA9IGdldExhdW5jaFNjZW5lKCk7XG4gICAgICBpZiAoc2MpIHNjLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBjb25zdCBzYyA9IGdldExhdW5jaFNjZW5lKCk7XG4gICAgICBpZiAoc2MpIHNjLnN0YXJ0T3BlcmF0aW9ucygpO1xuICAgIH0sXG4gICAgc2V0UGFyYW1zKHYwOiBudW1iZXIsIGFCb29zdDogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzYyA9IGdldExhdW5jaFNjZW5lKCk7XG4gICAgICBpZiAoc2MpIHNjLnNldFBhcmFtcyh2MCwgYUJvb3N0KTtcbiAgICB9LFxuICAgIGxhdW5jaCgpIHtcbiAgICAgIGNvbnN0IHNjID0gZ2V0TGF1bmNoU2NlbmUoKTtcbiAgICAgIGlmIChzYykgc2MubGF1bmNoKCk7XG4gICAgfSxcbiAgICByZXRyeSgpIHtcbiAgICAgIGNvbnN0IHNjID0gZ2V0TGF1bmNoU2NlbmUoKTtcbiAgICAgIGlmIChzYykgc2MucmVzZXRUb0NyYWRsZShmYWxzZSk7XG4gICAgfSxcbiAgICBzZWxlY3RMZXZlbChpbmRleDogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzYyA9IGdldExhdW5jaFNjZW5lKCk7XG4gICAgICBpZiAoc2MpIHNjLmxvYWRMZXZlbChpbmRleCwgZmFsc2UpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbmJvb3QoKTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NoYWZ0X2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zaGFmdF9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NhcmdvX3NsZWQnLCAnYXNzZXRzL3Nwcml0ZXMvY2FyZ29fc2xlZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NhdGFwdWx0X2Jhc2UnLCAnYXNzZXRzL3Nwcml0ZXMvY2F0YXB1bHRfYmFzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2VsZXZhdG9yX3BsYXRmb3JtJywgJ2Fzc2V0cy9zcHJpdGVzL2VsZXZhdG9yX3BsYXRmb3JtLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RlYW1fdmVudCcsICdhc3NldHMvc3ByaXRlcy9zdGVhbV92ZW50LnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBHZW5lcmF0ZSBjcmlzcCBwcm9jZWR1cmFsIGdsb3cvc3BhcmsgYW5kIHNvZnQgc3RlYW0gdGV4dHVyZXMgb25jZVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3BhcnRpY2xlX2dsb3cnKSkge1xuICAgICAgY29uc3QgdGV4ID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ3BhcnRpY2xlX2dsb3cnLCAzMiwgMzIpO1xuICAgICAgaWYgKHRleCkge1xuICAgICAgICBjb25zdCBjdHggPSB0ZXguZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDE2LCAxNiwgMSwgMTYsIDE2LCAxNik7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwyNTUsMjU1LDEpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNCwgJ3JnYmEoMjU1LDI1NSwyNTUsMC43NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LDI1NSwyNTUsMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCAzMiwgMzIpO1xuICAgICAgICB0ZXgucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3BhcnRpY2xlX3N0ZWFtJykpIHtcbiAgICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdwYXJ0aWNsZV9zdGVhbScsIDY0LCA2NCk7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMzIsIDMyLCA0LCAzMiwgMzIsIDMwKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjI2LDI0MiwyNTAsMC44NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMTgwLDIxMCwyMjYsMC40MiknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTQ4LDE4NSwyMDQsMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCA2NCwgNjQpO1xuICAgICAgICB0ZXgucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0xhdW5jaFNjZW5lJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgRG9ja1Jlc3VsdCxcbiAgRmxpZ2h0UGhhc2UsXG4gIEdhbWVTY3JlZW4sXG4gIEtpbmVtYXRpY3NQcmV2aWV3LFxuICBTYXZlRGF0YSxcbiAgU2hhZnRMZXZlbCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgQV9CT09TVF9NQVgsXG4gIEFfQk9PU1RfTUlOLFxuICBHUkFWSVRZLFxuICBTSEFGVF9MRVZFTFMsXG4gIFYwX01BWCxcbiAgVjBfTUlOLFxufSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHtcbiAgY2xhbXAsXG4gIGNvbXB1dGVQcmV2aWV3LFxuICBnZXRFbGV2YXRvck9mZnNldFB4LFxuICBnZXRWZW50U3RhdGUsXG4gIHJvdW5kMSxcbn0gZnJvbSAnLi4vcGh5c2ljcyc7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBjb25zdCBQSVhFTFNfUEVSX01FVEVSID0gMjQ7XG5jb25zdCBTSEFGVF9XSURUSF9QWCA9IDUyMDtcbmNvbnN0IFdBTExfWCA9IDIwNTtcblxuaW50ZXJmYWNlIFZlbnRWaXN1YWwge1xuICBjZmc6IFNoYWZ0TGV2ZWxbJ3ZlbnRzJ11bbnVtYmVyXTtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGpldFJlY3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHdhcm5pbmdMYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGxhc3RQaGFzZTogJ2lkbGUnIHwgJ3RlbGVncmFwaCcgfCAncHVmZic7XG4gIHN0ZWFtRW1pdEFjY3VtOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBMYXVuY2hTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyBldmVudHNCdXMhOiBFdmVudEVtaXR0ZXI7XG4gIHB1YmxpYyBhdWRpbyE6IEF1ZGlvTWFuYWdlcjtcbiAgcHVibGljIHNhdmVEYXRhITogU2F2ZURhdGE7XG5cbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBsZXZlbEluZGV4ID0gMDtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIHBoYXNlOiBGbGlnaHRQaGFzZSA9ICdhaW1pbmcnO1xuXG4gIHB1YmxpYyB2MCA9IDE1LjA7XG4gIHB1YmxpYyBhQm9vc3QgPSAwLjA7XG5cbiAgLy8gTGl2ZSBzbGVkIGtpbmVtYXRpY3Mgc3RhdGVcbiAgcHVibGljIHNsZWRZTSA9IDA7XG4gIHB1YmxpYyBzbGVkViA9IDA7XG4gIHB1YmxpYyBzbGVkWCA9IDA7XG4gIHB1YmxpYyBzbGVkVnggPSAwO1xuICBwdWJsaWMgZmxpZ2h0VGltZSA9IDA7XG5cbiAgcHJpdmF0ZSB3b3JsZFRpbWUgPSAwO1xuICBwcml2YXRlIGFwZXhSZWFjaGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc2V0dGxlVGltZXIgPSAwO1xuICBwcml2YXRlIGhpdFZlbnRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdEdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICAvLyBWaXN1YWxzXG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgbWFya2luZ3NHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJhamVjdG9yeUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByYWlsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNhdGFwdWx0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNhdGFwdWx0R2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBwcml2YXRlIGVsZXZhdG9yU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGVsZXZhdG9yR2hvc3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGVsZXZhdG9yR2hvc3RDb3JlITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBzbGVkU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNsZWRUaHJ1c3RHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG4gIHByaXZhdGUgc2xlZFZlbFRhZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFwZXhUYWchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0YXJnZXRUYWchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaW50QmFubmVyITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbWV0ZXJMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSB2ZW50VmlzdWFsczogVmVudFZpc3VhbFtdID0gW107XG5cbiAgcHJpdmF0ZSBzcGFya0VtaXR0ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcjtcbiAgcHJpdmF0ZSBib29zdGVyRW1pdHRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5QYXJ0aWNsZXMuUGFydGljbGVFbWl0dGVyO1xuICBwcml2YXRlIHN0ZWFtRW1pdHRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5QYXJ0aWNsZXMuUGFydGljbGVFbWl0dGVyO1xuXG4gIC8vIENhbWVyYSBzbW9vdGhpbmcgc3RhdGVcbiAgcHJpdmF0ZSBjYW1UYXJnZXRZID0gLTI0MDtcbiAgcHJpdmF0ZSBjYW1UYXJnZXRab29tID0gMC44NTtcbiAgcHJpdmF0ZSBjYW1DdXJyZW50WSA9IC0yNDA7XG4gIHByaXZhdGUgY2FtQ3VycmVudFpvb20gPSAwLjg1O1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdMYXVuY2hTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzIGNsZWFubHkgb24gcmVzdGFydFxuICAgIHRoaXMucGhhc2UgPSAnYWltaW5nJztcbiAgICB0aGlzLnNsZWRZTSA9IDA7XG4gICAgdGhpcy5zbGVkViA9IDA7XG4gICAgdGhpcy5zbGVkWCA9IDA7XG4gICAgdGhpcy5zbGVkVnggPSAwO1xuICAgIHRoaXMuZmxpZ2h0VGltZSA9IDA7XG4gICAgdGhpcy5hcGV4UmVhY2hlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2V0dGxlVGltZXIgPSAwO1xuICAgIHRoaXMuaGl0VmVudHMuY2xlYXIoKTtcbiAgICB0aGlzLm1ldGVyTGFiZWxzID0gW107XG4gICAgdGhpcy52ZW50VmlzdWFscyA9IFtdO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmV2ZW50c0J1cyA9IHRoaXMucmVnaXN0cnkuZ2V0KCdldmVudHNCdXMnKSBhcyBFdmVudEVtaXR0ZXI7XG4gICAgdGhpcy5hdWRpbyA9IHRoaXMucmVnaXN0cnkuZ2V0KCdhdWRpbycpIGFzIEF1ZGlvTWFuYWdlcjtcbiAgICB0aGlzLnNhdmVEYXRhID0gdGhpcy5yZWdpc3RyeS5nZXQoJ3NhdmVEYXRhJykgYXMgU2F2ZURhdGE7XG5cbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMwNjBiMTInKTtcblxuICAgIC8vIFJlcGVhdGluZyBzaGFmdCBiYWNrZ3JvdW5kXG4gICAgdGhpcy5iZ1RpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgLTExMDAsIFNIQUZUX1dJRFRIX1BYLCAzMjAwLCAnc2hhZnRfYmcnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgwKTtcbiAgICAvLyBTY2FsZSB0aWxlIHRleHR1cmUgaG9yaXpvbnRhbGx5IHNvIDEwMjRweCBpbWFnZSBtYXBzIGNsZWFubHkgb250byA1MjBweCBzaGFmdFxuICAgIHRoaXMuYmdUaWxlLnNldFRpbGVTY2FsZShTSEFGVF9XSURUSF9QWCAvIDEwMjQsIFNIQUZUX1dJRFRIX1BYIC8gMTAyNCk7XG5cbiAgICAvLyBHcmFwaGljcyBsYXllcnNcbiAgICB0aGlzLm1hcmtpbmdzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLnJhaWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuICAgIHRoaXMudHJhamVjdG9yeUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyBDYXRhcHVsdCBiYXNlIGF0IHkgPSAwIG1cbiAgICB0aGlzLmNhdGFwdWx0R2xvdyA9IHRoaXMuYWRkXG4gICAgICAuZWxsaXBzZSgwLCA4LCAxMjAsIDQ0LCAweDIyZDNlZSwgMC4yMilcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldERlcHRoKDQpO1xuICAgIHRoaXMuY2F0YXB1bHRTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDE4LCAnY2F0YXB1bHRfYmFzZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC42KVxuICAgICAgLnNldFNjYWxlKDAuNDYpXG4gICAgICAuc2V0RGVwdGgoNik7XG5cbiAgICAvLyBFbGV2YXRvciBnaG9zdCBtYXJrZXIgKHNob3dzIHByZWRpY3RlZCBwb3NpdGlvbiBhdCB0X2FwZXgpXG4gICAgdGhpcy5lbGV2YXRvckdob3N0ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgLTQ4MCwgMTUwLCAxOCwgMHgyMmQzZWUsIDAuMTQpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgyMmQzZWUsIDAuNylcbiAgICAgIC5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmVsZXZhdG9yR2hvc3RDb3JlID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgLTQ4MCwgMzQsIDYsIDB4MjJkM2VlLCAwLjg1KVxuICAgICAgLnNldERlcHRoKDYpO1xuXG4gICAgLy8gRWxldmF0b3IgcGxhdGZvcm0gc3ByaXRlXG4gICAgdGhpcy5lbGV2YXRvclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgLTQ4MCwgJ2VsZXZhdG9yX3BsYXRmb3JtJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyBQYXJ0aWNsZXNcbiAgICB0aGlzLnN0ZWFtRW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcygwLCAwLCAncGFydGljbGVfc3RlYW0nLCB7XG4gICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgICBsaWZlc3BhbjogeyBtaW46IDM1MCwgbWF4OiA3MDAgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjM1LCBlbmQ6IDEuNDUgfSxcbiAgICAgIGFscGhhOiB7IHN0YXJ0OiAwLjcyLCBlbmQ6IDAgfSxcbiAgICAgIHNwZWVkOiB7IG1pbjogMTQwLCBtYXg6IDMyMCB9LFxuICAgICAgdGludDogWzB4ZGJlYWZlLCAweDkzYzVmZCwgMHhmZmZmZmZdLFxuICAgIH0pLnNldERlcHRoKDkpO1xuXG4gICAgdGhpcy5ib29zdGVyRW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcygwLCAwLCAncGFydGljbGVfZ2xvdycsIHtcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICAgIGxpZmVzcGFuOiB7IG1pbjogMTQwLCBtYXg6IDI4MCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuNjUsIGVuZDogMC4wOCB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDAuOSwgZW5kOiAwIH0sXG4gICAgICBzcGVlZFk6IHsgbWluOiAxNDAsIG1heDogMzIwIH0sXG4gICAgICBzcGVlZFg6IHsgbWluOiAtMjgsIG1heDogMjggfSxcbiAgICAgIHRpbnQ6IFsweGY1OWUwYiwgMHhmZWYwOGEsIDB4MjJkM2VlXSxcbiAgICAgIGJsZW5kTW9kZTogJ0FERCcsXG4gICAgfSkuc2V0RGVwdGgoOSk7XG5cbiAgICB0aGlzLnNwYXJrRW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcygwLCAwLCAncGFydGljbGVfZ2xvdycsIHtcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICAgIGxpZmVzcGFuOiB7IG1pbjogMjIwLCBtYXg6IDUyMCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuNTUsIGVuZDogMC4wNSB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDEsIGVuZDogMCB9LFxuICAgICAgc3BlZWQ6IHsgbWluOiA4MCwgbWF4OiAyOTAgfSxcbiAgICAgIGdyYXZpdHlZOiAyODAsXG4gICAgICB0aW50OiBbMHgyMmQzZWUsIDB4ZjU5ZTBiLCAweGZmZmZmZl0sXG4gICAgICBibGVuZE1vZGU6ICdBREQnLFxuICAgIH0pLnNldERlcHRoKDEyKTtcblxuICAgIC8vIENhcmdvIHNsZWRcbiAgICB0aGlzLnNsZWRUaHJ1c3RHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5lbGxpcHNlKDAsIDAsIDUwLCAyNiwgMHhmNTllMGIsIDApXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXREZXB0aCg5KTtcbiAgICB0aGlzLnNsZWRTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdjYXJnb19zbGVkJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0U2NhbGUoMC4yNylcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyBJbi13b3JsZCBmbG9hdGluZyBsYWJlbHNcbiAgICB0aGlzLnRhcmdldFRhZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChXQUxMX1ggLSAxMCwgLTQ4MCwgJ1RBUkdFVCAyMC4wIG0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoOCwgMTYsIDI2LCAwLjgyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KVxuICAgICAgLnNldERlcHRoKDExKTtcblxuICAgIHRoaXMuYXBleFRhZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxNCwgLTQ4MCwgJ0FQRVggMjAuMCBtIFx1MDBCNyB2PTAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzIyZDNlZScsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNiwgMTQsIDIzLCAwLjg2KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDExKTtcblxuICAgIHRoaXMuc2xlZFZlbFRhZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgzNiwgMCwgJ3YgPSAwLjAgbS9zJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlNmYxZjgnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDYsIDE0LCAyMywgMC44NCknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMylcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFN1YnRsZSBpbi13b3JsZCBoaW50IGJhbm5lciBhdCBib3R0b20gb2Ygc2hhZnQgKHdvcmxkIHNwYWNlIGJlbG93IGNhdGFwdWx0KVxuICAgIHRoaXMuaGludEJhbm5lciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA4MiwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOTNjNWZkJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDcsIDE1LCAyNSwgMC43OCknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMSk7XG5cbiAgICAvLyBMb2FkIGluaXRpYWwgc2hhZnRcbiAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgsIGZhbHNlKTtcblxuICAgIC8vIFNuYXAgY2FtZXJhIGltbWVkaWF0ZWx5IG9uIGZpcnN0IGxvYWRcbiAgICB0aGlzLmNvbXB1dGVDYW1lcmFUYXJnZXRzKCk7XG4gICAgdGhpcy5jYW1DdXJyZW50WSA9IHRoaXMuY2FtVGFyZ2V0WTtcbiAgICB0aGlzLmNhbUN1cnJlbnRab29tID0gdGhpcy5jYW1UYXJnZXRab29tO1xuICAgIHRoaXMuYXBwbHlDYW1lcmEoKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgcmVzaXplIGxpc3RlbmVyIChjbGVhbmVkIHVwIG9uIHNodXRkb3duKVxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHtcbiAgICAgIHRoaXMuY29tcHV0ZUNhbWVyYVRhcmdldHMoKTtcbiAgICAgIHRoaXMuYXBwbHlDYW1lcmEoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpby5zdG9wQm9vc3RlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnc2NlbmU6cmVhZHknKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50TGV2ZWwoKTogU2hhZnRMZXZlbCB7XG4gICAgcmV0dXJuIFNIQUZUX0xFVkVMU1t0aGlzLmxldmVsSW5kZXhdIHx8IFNIQUZUX0xFVkVMU1swXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQcmV2aWV3KCk6IEtpbmVtYXRpY3NQcmV2aWV3IHtcbiAgICByZXR1cm4gY29tcHV0ZVByZXZpZXcodGhpcy52MCwgdGhpcy5hQm9vc3QsIEdSQVZJVFkpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0T3BlcmF0aW9ucygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjU1KTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNldFBhcmFtcyh2MDogbnVtYmVyLCBhQm9vc3Q6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudjAgPSByb3VuZDEoY2xhbXAodjAsIFYwX01JTiwgVjBfTUFYKSk7XG4gICAgdGhpcy5hQm9vc3QgPSByb3VuZDEoY2xhbXAoYUJvb3N0LCBBX0JPT1NUX01JTiwgQV9CT09TVF9NQVgpKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICAgIGlmIChwKSB0aGlzLmF1ZGlvLnN0b3BCb29zdGVyKCk7XG4gIH1cblxuICBwdWJsaWMgbG9hZExldmVsKGluZGV4OiBudW1iZXIsIHJlc2V0U2NvcmUgPSBmYWxzZSk6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVJZHggPSBjbGFtcChNYXRoLmZsb29yKGluZGV4KSwgMCwgU0hBRlRfTEVWRUxTLmxlbmd0aCAtIDEpO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IHNhZmVJZHg7XG4gICAgaWYgKHJlc2V0U2NvcmUpIHRoaXMuc2NvcmUgPSAwO1xuXG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICB0aGlzLnYwID0gbHZsLmRlZmF1bHRWMDtcbiAgICB0aGlzLmFCb29zdCA9IGx2bC5kZWZhdWx0QUJvb3N0O1xuICAgIHRoaXMucmVzZXRUb0NyYWRsZShmYWxzZSk7XG5cbiAgICAvLyBSZWJ1aWxkIHN0YXRpYyBzaGFmdCBtZXRlciBtYXJraW5ncyBhbmQgdmVudHNcbiAgICB0aGlzLnJlYnVpbGRTaGFmdFZpc3VhbHMobHZsKTtcblxuICAgIHRoaXMuY29tcHV0ZUNhbWVyYVRhcmdldHMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0VG9DcmFkbGUocGxheUNsaWNrID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uc3RvcEJvb3N0ZXIoKTtcbiAgICB0aGlzLnBoYXNlID0gJ2FpbWluZyc7XG4gICAgdGhpcy5zbGVkWU0gPSAwO1xuICAgIHRoaXMuc2xlZFYgPSAwO1xuICAgIHRoaXMuc2xlZFggPSAwO1xuICAgIHRoaXMuc2xlZFZ4ID0gMDtcbiAgICB0aGlzLmZsaWdodFRpbWUgPSAwO1xuICAgIHRoaXMuYXBleFJlYWNoZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNldHRsZVRpbWVyID0gMDtcbiAgICB0aGlzLmhpdFZlbnRzLmNsZWFyKCk7XG4gICAgdGhpcy5zbGVkU3ByaXRlLnNldFBvc2l0aW9uKDAsIC0xOCkuc2V0QW5nbGUoMCkuY2xlYXJUaW50KCk7XG4gICAgdGhpcy5zbGVkVGhydXN0R2xvdy5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLnNsZWRWZWxUYWcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgaWYgKHBsYXlDbGljaykgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNDUpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgbGF1bmNoKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnbGF1bmNoZWQnIHx8IHRoaXMucGhhc2UgPT09ICdmYWxsaW5nX21pc3MnKSB7XG4gICAgICB0aGlzLnJlc2V0VG9DcmFkbGUodHJ1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnZG9ja2VkJykge1xuICAgICAgdGhpcy5yZXNldFRvQ3JhZGxlKHRydWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucGhhc2UgPSAnbGF1bmNoZWQnO1xuICAgIHRoaXMuc2xlZFlNID0gMDtcbiAgICB0aGlzLnNsZWRWID0gdGhpcy52MDtcbiAgICB0aGlzLnNsZWRYID0gMDtcbiAgICB0aGlzLnNsZWRWeCA9IDA7XG4gICAgdGhpcy5mbGlnaHRUaW1lID0gMDtcbiAgICB0aGlzLmFwZXhSZWFjaGVkID0gZmFsc2U7XG4gICAgdGhpcy5oaXRWZW50cy5jbGVhcigpO1xuICAgIHRoaXMuc2xlZFZlbFRhZy5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5KCdsYXVuY2gnLCAwLjcyKTtcbiAgICBpZiAodGhpcy5hQm9vc3QgPiAwLjE1KSB7XG4gICAgICB0aGlzLmF1ZGlvLnN0YXJ0Qm9vc3Rlcih0aGlzLmFCb29zdCAvIEFfQk9PU1RfTUFYKTtcbiAgICB9XG5cbiAgICAvLyBMYXVuY2ggY29pbCBzcGFyayBidXJzdFxuICAgIHRoaXMuc3BhcmtFbWl0dGVyLnNldFBhcnRpY2xlVGludChbMHgyMmQzZWUsIDB4YTVmM2ZjLCAweGY1OWUwYl0pO1xuICAgIHRoaXMuc3BhcmtFbWl0dGVyLmV4cGxvZGUoMjIsIDAsIC0xMCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTEwLCAwLjAwNCk7XG4gICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgxNSk7XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB3b3JsZFkoaGVpZ2h0TTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICByZXR1cm4gLWhlaWdodE0gKiBQSVhFTFNfUEVSX01FVEVSO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkU2hhZnRWaXN1YWxzKGx2bDogU2hhZnRMZXZlbCk6IHZvaWQge1xuICAgIC8vIENsZWFyIG9sZCBtZXRlciBsYWJlbHMgJiB2ZW50c1xuICAgIGZvciAoY29uc3QgbGJsIG9mIHRoaXMubWV0ZXJMYWJlbHMpIGxibC5kZXN0cm95KCk7XG4gICAgdGhpcy5tZXRlckxhYmVscyA9IFtdO1xuICAgIGZvciAoY29uc3QgdnYgb2YgdGhpcy52ZW50VmlzdWFscykge1xuICAgICAgdnYuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIHZ2LnJpbmcuZGVzdHJveSgpO1xuICAgICAgdnYuamV0UmVjdC5kZXN0cm95KCk7XG4gICAgICB2di53YXJuaW5nTGFiZWwuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnZlbnRWaXN1YWxzID0gW107XG5cbiAgICBjb25zdCBtYXhNID0gTWF0aC5jZWlsKChsdmwudGFyZ2V0SGVpZ2h0TSArIDE4KSAvIDUpICogNTtcbiAgICB0aGlzLm1hcmtpbmdzR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBEcmF3IHN1YnRsZSB2ZXJ0aWNhbCBndWlkZSByYWlsIGxpbmVzXG4gICAgdGhpcy5tYXJraW5nc0dmeC5saW5lU3R5bGUoMSwgMHgxZTNhNTQsIDAuNTUpO1xuICAgIHRoaXMubWFya2luZ3NHZngubGluZUJldHdlZW4oLVdBTExfWCArIDYsIDQwLCAtV0FMTF9YICsgNiwgdGhpcy53b3JsZFkobWF4TSkpO1xuICAgIHRoaXMubWFya2luZ3NHZngubGluZUJldHdlZW4oV0FMTF9YIC0gNiwgNDAsIFdBTExfWCAtIDYsIHRoaXMud29ybGRZKG1heE0pKTtcblxuICAgIC8vIERyYXcgMW0gbWlub3IgdGlja3MgYW5kIDVtIG1ham9yIGdsb3dpbmcgdGlja3MgKyBsYWJlbHNcbiAgICBmb3IgKGxldCBtID0gMDsgbSA8PSBtYXhNOyBtKyspIHtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLndvcmxkWShtKTtcbiAgICAgIGNvbnN0IGlzTWFqb3IgPSBtICUgNSA9PT0gMDtcbiAgICAgIGlmIChpc01ham9yKSB7XG4gICAgICAgIHRoaXMubWFya2luZ3NHZngubGluZVN0eWxlKDIsIDB4MjJkM2VlLCAwLjc4KTtcbiAgICAgICAgdGhpcy5tYXJraW5nc0dmeC5saW5lQmV0d2VlbigtV0FMTF9YLCB5LCAtV0FMTF9YICsgMjAsIHkpO1xuICAgICAgICB0aGlzLm1hcmtpbmdzR2Z4LmxpbmVCZXR3ZWVuKFdBTExfWCAtIDIwLCB5LCBXQUxMX1gsIHkpO1xuICAgICAgICAvLyBTdWJ0bGUgaG9yaXpvbnRhbCBkYXR1bSB3aXJlXG4gICAgICAgIHRoaXMubWFya2luZ3NHZngubGluZVN0eWxlKDEsIDB4MjJkM2VlLCAwLjA5KTtcbiAgICAgICAgdGhpcy5tYXJraW5nc0dmeC5saW5lQmV0d2VlbigtV0FMTF9YICsgMjIsIHksIFdBTExfWCAtIDIyLCB5KTtcblxuICAgICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KC1XQUxMX1ggKyAyNCwgeSwgYCR7bX1tYCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6ICcjNjdlOGY5JyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgICAgIC5zZXRBbHBoYSgwLjg1KVxuICAgICAgICAgIC5zZXREZXB0aCgzKTtcbiAgICAgICAgdGhpcy5tZXRlckxhYmVscy5wdXNoKGxibCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm1hcmtpbmdzR2Z4LmxpbmVTdHlsZSgxLCAweDM4YmRmOCwgMC4zMik7XG4gICAgICAgIHRoaXMubWFya2luZ3NHZngubGluZUJldHdlZW4oLVdBTExfWCwgeSwgLVdBTExfWCArIDEwLCB5KTtcbiAgICAgICAgdGhpcy5tYXJraW5nc0dmeC5saW5lQmV0d2VlbihXQUxMX1ggLSAxMCwgeSwgV0FMTF9YLCB5KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUYXJnZXQgZWxldmF0b3IgcmFpbCAmIGhpZ2hsaWdodFxuICAgIGNvbnN0IHRhcmdldFkgPSB0aGlzLndvcmxkWShsdmwudGFyZ2V0SGVpZ2h0TSk7XG4gICAgdGhpcy5yYWlsR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5yYWlsR2Z4LmxpbmVTdHlsZSg0LCAweDE1MmI0MCwgMC45NSk7XG4gICAgdGhpcy5yYWlsR2Z4LmxpbmVCZXR3ZWVuKC1XQUxMX1gsIHRhcmdldFksIFdBTExfWCwgdGFyZ2V0WSk7XG4gICAgdGhpcy5yYWlsR2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZjU5ZTBiLCAwLjcpO1xuICAgIHRoaXMucmFpbEdmeC5saW5lQmV0d2VlbigtV0FMTF9YLCB0YXJnZXRZIC0gMywgV0FMTF9YLCB0YXJnZXRZIC0gMyk7XG4gICAgdGhpcy5yYWlsR2Z4LmxpbmVCZXR3ZWVuKC1XQUxMX1gsIHRhcmdldFkgKyAzLCBXQUxMX1gsIHRhcmdldFkgKyAzKTtcblxuICAgIC8vIENlbnRlciBhbGlnbm1lbnQgbm90Y2ggb24gcmFpbFxuICAgIHRoaXMucmFpbEdmeC5saW5lU3R5bGUoMiwgMHgyMmQzZWUsIDAuODUpO1xuICAgIHRoaXMucmFpbEdmeC5saW5lQmV0d2VlbigwLCB0YXJnZXRZIC0gMTIsIDAsIHRhcmdldFkgKyAxMik7XG5cbiAgICB0aGlzLnRhcmdldFRhZy5zZXRQb3NpdGlvbihXQUxMX1ggLSA4LCB0YXJnZXRZIC0gMTgpO1xuICAgIHRoaXMudGFyZ2V0VGFnLnNldFRleHQoYERPQ0sgJHtsdmwudGFyZ2V0SGVpZ2h0TS50b0ZpeGVkKDEpfSBtYCk7XG5cbiAgICAvLyBTaXplIGVsZXZhdG9yIHNwcml0ZSBwcm9wb3J0aW9uYWxseSB1c2luZyBib2R5IHdpZHRoICgzODRweCBpbiA1MTJweCB0ZXh0dXJlKVxuICAgIGNvbnN0IGVsZXZTY2FsZSA9IGx2bC5lbGV2YXRvci53aWR0aFB4IC8gMzg0O1xuICAgIHRoaXMuZWxldmF0b3JTcHJpdGUuc2V0U2NhbGUoZWxldlNjYWxlKS5zZXRZKHRhcmdldFkpO1xuICAgIHRoaXMuZWxldmF0b3JHaG9zdC5zZXRTaXplKGx2bC5lbGV2YXRvci53aWR0aFB4LCAxNikuc2V0WSh0YXJnZXRZKTtcbiAgICB0aGlzLmVsZXZhdG9yR2hvc3RDb3JlLnNldFkodGFyZ2V0WSk7XG4gICAgdGhpcy5lbGV2YXRvckdob3N0LnNldFZpc2libGUobHZsLmVsZXZhdG9yLnNob3dHaG9zdCAmJiBsdmwuZWxldmF0b3IuYW1wbGl0dWRlUHggPiAwKTtcbiAgICB0aGlzLmVsZXZhdG9yR2hvc3RDb3JlLnNldFZpc2libGUobHZsLmVsZXZhdG9yLnNob3dHaG9zdCAmJiBsdmwuZWxldmF0b3IuYW1wbGl0dWRlUHggPiAwKTtcblxuICAgIC8vIEJ1aWxkIHN0ZWFtIHZlbnRzXG4gICAgZm9yIChjb25zdCB2IG9mIGx2bC52ZW50cykge1xuICAgICAgY29uc3QgdnkgPSB0aGlzLndvcmxkWSh2LmhlaWdodE0pO1xuICAgICAgY29uc3QgaXNMZWZ0ID0gdi5zaWRlID09PSAnbGVmdCc7XG4gICAgICBjb25zdCB2eCA9IGlzTGVmdCA/IC1XQUxMX1ggKyAyMCA6IFdBTExfWCAtIDIwO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHZ4LCB2eSwgJ3N0ZWFtX3ZlbnQnKVxuICAgICAgICAuc2V0U2NhbGUoMC4yNClcbiAgICAgICAgLnNldEZsaXBYKCFpc0xlZnQpXG4gICAgICAgIC5zZXREZXB0aCg3KTtcbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKHZ4ICsgKGlzTGVmdCA/IDE4IDogLTE4KSwgdnksIDgsIDB4MjJkM2VlLCAwLjM1KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgyMmQzZWUsIDAuOSlcbiAgICAgICAgLnNldERlcHRoKDgpO1xuICAgICAgY29uc3QgamV0WCA9IGlzTGVmdCA/IC1XQUxMX1ggKyA0NiA6IFdBTExfWCAtIDQ2O1xuICAgICAgY29uc3QgamV0UmVjdCA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoamV0WCwgdnksIDMxMCwgMjYsIDB4ZGJlYWZlLCAwKVxuICAgICAgICAuc2V0T3JpZ2luKGlzTGVmdCA/IDAgOiAxLCAwLjUpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgICAuc2V0RGVwdGgoOCk7XG4gICAgICBjb25zdCB3YXJuaW5nTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh2eCArIChpc0xlZnQgPyAzNiA6IC0zNiksIHZ5IC0gMjIsICdTVEVBTSEnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDIwLCAxMCwgNCwgMC44NSknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNCwgeTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKGlzTGVmdCA/IDAgOiAxLCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxMSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICB0aGlzLnZlbnRWaXN1YWxzLnB1c2goe1xuICAgICAgICBjZmc6IHYsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgcmluZyxcbiAgICAgICAgamV0UmVjdCxcbiAgICAgICAgd2FybmluZ0xhYmVsLFxuICAgICAgICBsYXN0UGhhc2U6ICdpZGxlJyxcbiAgICAgICAgc3RlYW1FbWl0QWNjdW06IDAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmhpbnRCYW5uZXIuc2V0VGV4dChsdmwuaGludCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGFNcyAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucG9sbEdhbWVwYWQoZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBmaXhlZER0ID0gMSAvIDEyMDtcbiAgICBsZXQgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgZHQpO1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwLjAwMDEpIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSBNYXRoLm1pbihmaXhlZER0LCByZW1haW5pbmcpO1xuICAgICAgdGhpcy5zdGVwUGh5c2ljcyhzdGVwKTtcbiAgICAgIHJlbWFpbmluZyAtPSBzdGVwO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZVZpc3VhbHMoZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwUGh5c2ljcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53b3JsZFRpbWUgKz0gZHQ7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBlbGV2WCA9IGdldEVsZXZhdG9yT2Zmc2V0UHgobHZsLmVsZXZhdG9yLCB0aGlzLndvcmxkVGltZSk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2xhdW5jaGVkJyB8fCB0aGlzLnBoYXNlID09PSAnZmFsbGluZ19taXNzJykge1xuICAgICAgdGhpcy5mbGlnaHRUaW1lICs9IGR0O1xuICAgICAgY29uc3QgcHJldlYgPSB0aGlzLnNsZWRWO1xuXG4gICAgICAvLyBFeGFjdCAxRCB1bmlmb3JtIGFjY2VsZXJhdGlvbiBvbiBhc2NlbnQgKHYgPj0gMCksIHB1cmUgZ3Jhdml0eSBvbiBkZXNjZW50XG4gICAgICBjb25zdCBhY2NlbCA9IHRoaXMuc2xlZFYgPj0gMCAmJiB0aGlzLnBoYXNlID09PSAnbGF1bmNoZWQnID8gdGhpcy5hQm9vc3QgLSBHUkFWSVRZIDogLUdSQVZJVFk7XG4gICAgICB0aGlzLnNsZWRZTSArPSB0aGlzLnNsZWRWICogZHQgKyAwLjUgKiBhY2NlbCAqIGR0ICogZHQ7XG4gICAgICB0aGlzLnNsZWRWICs9IGFjY2VsICogZHQ7XG5cbiAgICAgIC8vIExhdGVyYWwgZHJpZnQgZnJvbSBzdGVhbSBndXN0IChkYW1wZWQgc2xpZ2h0bHkpXG4gICAgICB0aGlzLnNsZWRYICs9IHRoaXMuc2xlZFZ4ICogZHQ7XG4gICAgICB0aGlzLnNsZWRWeCAqPSBNYXRoLnBvdygwLjI4LCBkdCk7XG5cbiAgICAgIC8vIEFwZXggemVybyBjcm9zc2luZyBjaGVja1xuICAgICAgaWYgKCF0aGlzLmFwZXhSZWFjaGVkICYmIHByZXZWID4gMCAmJiB0aGlzLnNsZWRWIDw9IDApIHtcbiAgICAgICAgdGhpcy5hcGV4UmVhY2hlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8uc3RvcEJvb3N0ZXIoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdhcGV4X3BpbmcnLCAwLjQ1KTtcbiAgICAgICAgdGhpcy5zcGF3bkFwZXhSaW5nKHRoaXMuc2xlZFgsIHRoaXMud29ybGRZKHRoaXMuc2xlZFlNKSk7XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIHN0ZWFtIHZlbnQgY29sbGlzaW9ucyBkdXJpbmcgYXNjZW50L2Rlc2NlbnRcbiAgICAgIGZvciAoY29uc3QgdiBvZiBsdmwudmVudHMpIHtcbiAgICAgICAgaWYgKHRoaXMuaGl0VmVudHMuaGFzKHYuaWQpKSBjb250aW51ZTtcbiAgICAgICAgY29uc3Qgc3QgPSBnZXRWZW50U3RhdGUodiwgdGhpcy53b3JsZFRpbWUpO1xuICAgICAgICBpZiAoc3QucGhhc2UgPT09ICdwdWZmJyAmJiBNYXRoLmFicyh0aGlzLnNsZWRZTSAtIHYuaGVpZ2h0TSkgPD0gMS41KSB7XG4gICAgICAgICAgdGhpcy5oaXRWZW50cy5hZGQodi5pZCk7XG4gICAgICAgICAgdGhpcy5zbGVkViArPSB2Lmd1c3REdjtcbiAgICAgICAgICB0aGlzLnNsZWRWeCArPSB2Lmd1c3REeDtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3N0ZWFtJywgMC43Mik7XG4gICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTQwLCAwLjAwNik7XG4gICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nQ2FsbG91dCh0aGlzLnNsZWRYLCB0aGlzLndvcmxkWSh0aGlzLnNsZWRZTSkgLSAyNCwgJ1NURUFNIEdVU1QhJywgJyNmNTllMGInKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBlbGV2YXRvciByZW5kZXp2b3VzIGRvY2tpbmcgKG9ubHkgd2hpbGUgbGF1bmNoZWQsIG5vdCBhZnRlciBjbGFuZylcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnbGF1bmNoZWQnKSB7XG4gICAgICAgIGNvbnN0IGR5TSA9IE1hdGguYWJzKHRoaXMuc2xlZFlNIC0gbHZsLnRhcmdldEhlaWdodE0pO1xuICAgICAgICBjb25zdCBkeFB4ID0gTWF0aC5hYnModGhpcy5zbGVkWCAtIGVsZXZYKTtcbiAgICAgICAgY29uc3QgYWxpZ25lZCA9IGR4UHggPD0gbHZsLmVsZXZhdG9yLndpZHRoUHggKiAwLjQ0O1xuICAgICAgICBpZiAoYWxpZ25lZCAmJiBkeU0gPD0gMS4yNSkge1xuICAgICAgICAgIGNvbnN0IHNwZWVkID0gTWF0aC5hYnModGhpcy5zbGVkVik7XG4gICAgICAgICAgY29uc3QgYXRBcGV4QmFuZCA9IHNwZWVkIDw9IDAuNzUgfHwgKHByZXZWID4gMCAmJiB0aGlzLnNsZWRWIDw9IDApO1xuICAgICAgICAgIGNvbnN0IGhpdERlY2tVcCA9IHRoaXMuc2xlZFYgPiAwLjc1ICYmIHRoaXMuc2xlZFlNID49IGx2bC50YXJnZXRIZWlnaHRNICsgMC4yNTtcbiAgICAgICAgICBjb25zdCBoaXREZWNrRG93biA9IHRoaXMuc2xlZFYgPCAtMC43NSAmJiB0aGlzLnNsZWRZTSA8PSBsdmwudGFyZ2V0SGVpZ2h0TSAtIDAuMjU7XG5cbiAgICAgICAgICBpZiAoYXRBcGV4QmFuZCkge1xuICAgICAgICAgICAgdGhpcy5oYW5kbGVEb2NrU3VjY2VzcyhzcGVlZCwgZHlNLCBlbGV2WCk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfSBlbHNlIGlmIChoaXREZWNrVXAgfHwgaGl0RGVja0Rvd24pIHtcbiAgICAgICAgICAgIGlmIChzcGVlZCA8PSAyLjkpIHtcbiAgICAgICAgICAgICAgdGhpcy5oYW5kbGVEb2NrU3VjY2VzcyhzcGVlZCwgZHlNLCBlbGV2WCk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIC8vIEFycml2ZWQgdG9vIGZhc3QgKGVhcmx5IHVwd2FyZCBvciBwbHVtbWV0aW5nKSAtPiBjbGFuZyAmIGRyb3AhXG4gICAgICAgICAgICAgIHRoaXMucGhhc2UgPSAnZmFsbGluZ19taXNzJztcbiAgICAgICAgICAgICAgdGhpcy5hdWRpby5zdG9wQm9vc3RlcigpO1xuICAgICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsYW5nJywgMC43OCk7XG4gICAgICAgICAgICAgIHRoaXMuc2xlZFYgPSAtTWF0aC5taW4oOC41LCBNYXRoLm1heCgzLjUsIHNwZWVkICogMC40MikpO1xuICAgICAgICAgICAgICB0aGlzLnNsZWRWeCArPSAodGhpcy5zbGVkWCA+PSBlbGV2WCA/IDEgOiAtMSkgKiA0NTtcbiAgICAgICAgICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuc2V0UGFydGljbGVUaW50KFsweGY0M2Y1ZSwgMHhmNTllMGIsIDB4ZmZmZmZmXSk7XG4gICAgICAgICAgICAgIHRoaXMuc3BhcmtFbWl0dGVyLmV4cGxvZGUoMjYsIHRoaXMuc2xlZFgsIHRoaXMud29ybGRZKHRoaXMuc2xlZFlNKSk7XG4gICAgICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE2MCwgMC4wMDcpO1xuICAgICAgICAgICAgICBjb25zdCBzaWduID0gcHJldlYgPj0gMCA/ICcrJyA6ICctJztcbiAgICAgICAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nQ2FsbG91dChcbiAgICAgICAgICAgICAgICB0aGlzLnNsZWRYLFxuICAgICAgICAgICAgICAgIHRoaXMud29ybGRZKHRoaXMuc2xlZFlNKSAtIDI4LFxuICAgICAgICAgICAgICAgIGBUT08gRkFTVCAoJHtzaWdufSR7c3BlZWQudG9GaXhlZCgxKX0gbS9zKWAsXG4gICAgICAgICAgICAgICAgJyNmNDNmNWUnXG4gICAgICAgICAgICAgICk7XG4gICAgICAgICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIHJldHVybiB0byBjYXRhcHVsdCBjcmFkbGVcbiAgICAgIGlmICh0aGlzLnNsZWRZTSA8PSAwICYmIHRoaXMuc2xlZFYgPCAwKSB7XG4gICAgICAgIHRoaXMuc2xlZFlNID0gMDtcbiAgICAgICAgdGhpcy5zbGVkViA9IDA7XG4gICAgICAgIHRoaXMuc2xlZFZ4ID0gMDtcbiAgICAgICAgdGhpcy5hdWRpby5zdG9wQm9vc3RlcigpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsYW5nJywgMC42NSk7XG4gICAgICAgIHRoaXMuc3BhcmtFbWl0dGVyLnNldFBhcnRpY2xlVGludChbMHhmNTllMGIsIDB4OTRhM2I4XSk7XG4gICAgICAgIHRoaXMuc3BhcmtFbWl0dGVyLmV4cGxvZGUoMTQsIHRoaXMuc2xlZFgsIC02KTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoOTAsIDAuMDA0KTtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdmYWxsaW5nX21pc3MnO1xuICAgICAgICB0aGlzLnNldHRsZVRpbWVyID0gMC4zNTtcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdkb2NrZWQnKSB7XG4gICAgICAvLyBSaWRlIHNtb290aGx5IG9uIHRoZSBlbGV2YXRvciBwbGF0Zm9ybVxuICAgICAgdGhpcy5zbGVkWCA9IGVsZXZYO1xuICAgICAgdGhpcy5zbGVkWU0gPSBsdmwudGFyZ2V0SGVpZ2h0TTtcbiAgICAgIHRoaXMuc2xlZFYgPSAwO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNldHRsZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zZXR0bGVUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnNldHRsZVRpbWVyIDw9IDAgJiYgdGhpcy5waGFzZSA9PT0gJ2ZhbGxpbmdfbWlzcycpIHtcbiAgICAgICAgdGhpcy5yZXNldFRvQ3JhZGxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZURvY2tTdWNjZXNzKGltcGFjdFNwZWVkOiBudW1iZXIsIGhlaWdodEVycm9yTTogbnVtYmVyLCBlbGV2WDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICB0aGlzLnBoYXNlID0gJ2RvY2tlZCc7XG4gICAgdGhpcy5hdWRpby5zdG9wQm9vc3RlcigpO1xuICAgIHRoaXMuc2xlZFlNID0gbHZsLnRhcmdldEhlaWdodE07XG4gICAgdGhpcy5zbGVkWCA9IGVsZXZYO1xuICAgIHRoaXMuc2xlZFYgPSAwO1xuICAgIHRoaXMuc2xlZFZ4ID0gMDtcblxuICAgIGxldCByYW5rOiBEb2NrUmVzdWx0WydyYW5rJ10gPSAnR09PRCBET0NLJztcbiAgICBsZXQgbXVsdGlwbGllciA9IDEuNTtcbiAgICBsZXQgc3RhcnM6IDEgfCAyIHwgMyA9IDE7XG5cbiAgICBpZiAoaW1wYWN0U3BlZWQgPD0gMC43NSAmJiBoZWlnaHRFcnJvck0gPD0gMC43NSkge1xuICAgICAgcmFuayA9ICdBUEVYIFBFUkZFQ1QnO1xuICAgICAgbXVsdGlwbGllciA9IDU7XG4gICAgICBzdGFycyA9IDM7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2RvY2tfcGVyZmVjdCcsIDAuODUpO1xuICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuc2V0UGFydGljbGVUaW50KFsweGZiYmYyNCwgMHgyMmQzZWUsIDB4ZmZmZmZmXSk7XG4gICAgICB0aGlzLnNwYXJrRW1pdHRlci5leHBsb2RlKDQyLCBlbGV2WCwgdGhpcy53b3JsZFkobHZsLnRhcmdldEhlaWdodE0pKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0NhbGxvdXQoZWxldlgsIHRoaXMud29ybGRZKGx2bC50YXJnZXRIZWlnaHRNKSAtIDQyLCAnNVx1MDBENyBBUEVYIFBFUkZFQ1QhJywgJyNmYmJmMjQnKTtcbiAgICB9IGVsc2UgaWYgKGltcGFjdFNwZWVkIDw9IDEuNzUgJiYgaGVpZ2h0RXJyb3JNIDw9IDEuMSkge1xuICAgICAgcmFuayA9ICdHUkVBVCBET0NLJztcbiAgICAgIG11bHRpcGxpZXIgPSAzO1xuICAgICAgc3RhcnMgPSAyO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdkb2NrX2dvb2QnLCAwLjgpO1xuICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuc2V0UGFydGljbGVUaW50KFsweDIyZDNlZSwgMHgzNGQzOTksIDB4ZmZmZmZmXSk7XG4gICAgICB0aGlzLnNwYXJrRW1pdHRlci5leHBsb2RlKDI4LCBlbGV2WCwgdGhpcy53b3JsZFkobHZsLnRhcmdldEhlaWdodE0pKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0NhbGxvdXQoZWxldlgsIHRoaXMud29ybGRZKGx2bC50YXJnZXRIZWlnaHRNKSAtIDQyLCAnM1x1MDBENyBHUkVBVCBET0NLIScsICcjMjJkM2VlJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJhbmsgPSAnR09PRCBET0NLJztcbiAgICAgIG11bHRpcGxpZXIgPSAxLjU7XG4gICAgICBzdGFycyA9IDE7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2RvY2tfZ29vZCcsIDAuNyk7XG4gICAgICB0aGlzLnNwYXJrRW1pdHRlci5zZXRQYXJ0aWNsZVRpbnQoWzB4MzhiZGY4LCAweDk0YTNiOF0pO1xuICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuZXhwbG9kZSgxOCwgZWxldlgsIHRoaXMud29ybGRZKGx2bC50YXJnZXRIZWlnaHRNKSk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdDYWxsb3V0KGVsZXZYLCB0aGlzLndvcmxkWShsdmwudGFyZ2V0SGVpZ2h0TSkgLSA0MiwgJzEuNVx1MDBENyBET0NLRUQnLCAnIzM0ZDM5OScpO1xuICAgIH1cblxuICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkgbmF2aWdhdG9yLnZpYnJhdGUoWzIwLCAzMCwgMjBdKTtcblxuICAgIGNvbnN0IGJhc2VTY29yZSA9IDQwMCArIGx2bC5pbmRleCAqIDEwMDtcbiAgICBjb25zdCB0b3RhbEF3YXJkID0gTWF0aC5yb3VuZChiYXNlU2NvcmUgKiBtdWx0aXBsaWVyKTtcbiAgICB0aGlzLnNjb3JlICs9IHRvdGFsQXdhcmQ7XG5cbiAgICAvLyBVcGRhdGUgcGVyc2lzdGVudCBzYXZlIGRhdGFcbiAgICBjb25zdCBwcmV2QmVzdCA9IHRoaXMuc2F2ZURhdGEubGV2ZWxCZXN0W2x2bC5pbmRleF07XG4gICAgdGhpcy5zYXZlRGF0YS5sZXZlbEJlc3RbbHZsLmluZGV4XSA9IHtcbiAgICAgIHNjb3JlOiBNYXRoLm1heChwcmV2QmVzdD8uc2NvcmUgPz8gMCwgdG90YWxBd2FyZCksXG4gICAgICBzdGFyczogTWF0aC5tYXgocHJldkJlc3Q/LnN0YXJzID8/IDAsIHN0YXJzKSxcbiAgICAgIGJlc3RNdWx0OiBNYXRoLm1heChwcmV2QmVzdD8uYmVzdE11bHQgPz8gMCwgbXVsdGlwbGllciksXG4gICAgfTtcbiAgICB0aGlzLnNhdmVEYXRhLnVubG9ja2VkTGV2ZWwgPSBNYXRoLm1heChcbiAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCxcbiAgICAgIE1hdGgubWluKFNIQUZUX0xFVkVMUy5sZW5ndGggLSAxLCBsdmwuaW5kZXggKyAxKVxuICAgICk7XG4gICAgdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSwgdGhpcy5zY29yZSk7XG5cbiAgICBjb25zdCByZXN1bHQ6IERvY2tSZXN1bHQgPSB7XG4gICAgICByYW5rLFxuICAgICAgbXVsdGlwbGllcixcbiAgICAgIGltcGFjdFNwZWVkLFxuICAgICAgYmFzZVNjb3JlLFxuICAgICAgdG90YWxBd2FyZCxcbiAgICAgIHN0YXJzLFxuICAgICAgaXNGaW5hbFNoYWZ0OiBsdmwuaW5kZXggPj0gU0hBRlRfTEVWRUxTLmxlbmd0aCAtIDEsXG4gICAgfTtcblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnZG9jazpzdWNjZXNzJywgcmVzdWx0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25BcGV4UmluZyh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgMTAsIDB4MjJkM2VlLCAwKS5zZXRTdHJva2VTdHlsZSgzLCAweDIyZDNlZSwgMC45NSkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiByaW5nLFxuICAgICAgcmFkaXVzOiA0NCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDQyMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHJpbmcuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nQ2FsbG91dCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDQwYTExJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTQpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHQsXG4gICAgICB5OiB5IC0gNDIsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAxMjAwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVmlzdWFscyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBwcmV2aWV3ID0gdGhpcy5nZXRQcmV2aWV3KCk7XG5cbiAgICAvLyBVcGRhdGUgZWxldmF0b3IgcG9zaXRpb25cbiAgICBjb25zdCBlbGV2WCA9IGdldEVsZXZhdG9yT2Zmc2V0UHgobHZsLmVsZXZhdG9yLCB0aGlzLndvcmxkVGltZSk7XG4gICAgY29uc3QgdGFyZ2V0WSA9IHRoaXMud29ybGRZKGx2bC50YXJnZXRIZWlnaHRNKTtcbiAgICB0aGlzLmVsZXZhdG9yU3ByaXRlLnNldFBvc2l0aW9uKGVsZXZYLCB0YXJnZXRZKTtcblxuICAgIC8vIFVwZGF0ZSBlbGV2YXRvciBnaG9zdCBtYXJrZXIgKHByZWRpY3RlZCBwb3NpdGlvbiBhdCB0X2FwZXggaWYgbGF1bmNoZWQgbm93KVxuICAgIGlmIChsdmwuZWxldmF0b3Iuc2hvd0dob3N0ICYmIGx2bC5lbGV2YXRvci5hbXBsaXR1ZGVQeCA+IDApIHtcbiAgICAgIGNvbnN0IGdob3N0VmlzaWJsZSA9IHRoaXMucGhhc2UgPT09ICdhaW1pbmcnO1xuICAgICAgdGhpcy5lbGV2YXRvckdob3N0LnNldFZpc2libGUoZ2hvc3RWaXNpYmxlKTtcbiAgICAgIHRoaXMuZWxldmF0b3JHaG9zdENvcmUuc2V0VmlzaWJsZShnaG9zdFZpc2libGUpO1xuICAgICAgaWYgKGdob3N0VmlzaWJsZSkge1xuICAgICAgICBjb25zdCBnaG9zdFggPSBnZXRFbGV2YXRvck9mZnNldFB4KGx2bC5lbGV2YXRvciwgdGhpcy53b3JsZFRpbWUgKyBwcmV2aWV3LnRBcGV4KTtcbiAgICAgICAgdGhpcy5lbGV2YXRvckdob3N0LnNldFBvc2l0aW9uKGdob3N0WCwgdGFyZ2V0WSk7XG4gICAgICAgIHRoaXMuZWxldmF0b3JHaG9zdENvcmUuc2V0UG9zaXRpb24oZ2hvc3RYLCB0YXJnZXRZKTtcbiAgICAgICAgY29uc3QgYWxpZ25lZCA9IE1hdGguYWJzKGdob3N0WCkgPD0gbHZsLmVsZXZhdG9yLndpZHRoUHggKiAwLjM4O1xuICAgICAgICBjb25zdCBjb2wgPSBhbGlnbmVkID8gMHgzNGQzOTkgOiAweDIyZDNlZTtcbiAgICAgICAgdGhpcy5lbGV2YXRvckdob3N0LnNldFN0cm9rZVN0eWxlKDIsIGNvbCwgYWxpZ25lZCA/IDAuOTUgOiAwLjY1KTtcbiAgICAgICAgdGhpcy5lbGV2YXRvckdob3N0LnNldEZpbGxTdHlsZShjb2wsIGFsaWduZWQgPyAwLjI4IDogMC4xMik7XG4gICAgICAgIHRoaXMuZWxldmF0b3JHaG9zdENvcmUuc2V0RmlsbFN0eWxlKGNvbCwgMC45KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDYXRhcHVsdCBjaGFyZ2UgZ2xvdyBwdWxzZXMgd2l0aCB2MFxuICAgIGNvbnN0IGNoYXJnZU5vcm0gPSAodGhpcy52MCAtIFYwX01JTikgLyAoVjBfTUFYIC0gVjBfTUlOKTtcbiAgICBjb25zdCBwdWxzZSA9IDAuODUgKyAwLjE1ICogTWF0aC5zaW4odGhpcy53b3JsZFRpbWUgKiA1LjUpO1xuICAgIHRoaXMuY2F0YXB1bHRHbG93LnNldEFscGhhKCgwLjE4ICsgY2hhcmdlTm9ybSAqIDAuMzUpICogcHVsc2UpO1xuICAgIHRoaXMuY2F0YXB1bHRHbG93LnNldFNjYWxlKDAuODUgKyBjaGFyZ2VOb3JtICogMC4zNSwgMSk7XG5cbiAgICAvLyBVcGRhdGUgc2xlZCBzcHJpdGUgJiB0aHJ1c3RlciBmbGFtZXNcbiAgICBjb25zdCBzbGVkV29ybGRZID0gdGhpcy53b3JsZFkodGhpcy5zbGVkWU0pIC0gMTg7XG4gICAgdGhpcy5zbGVkU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuc2xlZFgsIHNsZWRXb3JsZFkpO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdsYXVuY2hlZCcgJiYgdGhpcy5zbGVkViA+IDApIHtcbiAgICAgIGNvbnN0IHRpbHQgPSBjbGFtcCh0aGlzLnNsZWRWeCAqIDAuMTIsIC0xNiwgMTYpO1xuICAgICAgdGhpcy5zbGVkU3ByaXRlLnNldEFuZ2xlKHRpbHQpO1xuICAgICAgaWYgKHRoaXMuYUJvb3N0ID4gMC4xNSkge1xuICAgICAgICB0aGlzLnNsZWRUaHJ1c3RHbG93LnNldFBvc2l0aW9uKHRoaXMuc2xlZFgsIHNsZWRXb3JsZFkgKyAzMCk7XG4gICAgICAgIHRoaXMuc2xlZFRocnVzdEdsb3cuc2V0QWxwaGEoMC40NSArIDAuMzUgKiAodGhpcy5hQm9vc3QgLyBBX0JPT1NUX01BWCkpO1xuICAgICAgICB0aGlzLmJvb3N0ZXJFbWl0dGVyLmVtaXRQYXJ0aWNsZUF0KHRoaXMuc2xlZFggLSA4LCBzbGVkV29ybGRZICsgMjYsIDEpO1xuICAgICAgICB0aGlzLmJvb3N0ZXJFbWl0dGVyLmVtaXRQYXJ0aWNsZUF0KHRoaXMuc2xlZFggKyA4LCBzbGVkV29ybGRZICsgMjYsIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zbGVkVGhydXN0R2xvdy5zZXRBbHBoYSgwKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdmYWxsaW5nX21pc3MnKSB7XG4gICAgICB0aGlzLnNsZWRTcHJpdGUuc2V0QW5nbGUoY2xhbXAodGhpcy5zbGVkVnggKiAwLjE4LCAtMjIsIDIyKSk7XG4gICAgICB0aGlzLnNsZWRUaHJ1c3RHbG93LnNldEFscGhhKDApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNsZWRTcHJpdGUuc2V0QW5nbGUoMCk7XG4gICAgICB0aGlzLnNsZWRUaHJ1c3RHbG93LnNldEFscGhhKDApO1xuICAgIH1cblxuICAgIC8vIExpdmUgc2xlZCB2ZWxvY2l0eSB0ZWxlbWV0cnkgdGFnXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdsYXVuY2hlZCcgfHwgdGhpcy5waGFzZSA9PT0gJ2ZhbGxpbmdfbWlzcycpIHtcbiAgICAgIHRoaXMuc2xlZFZlbFRhZy5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5zbGVkVmVsVGFnLnNldFBvc2l0aW9uKHRoaXMuc2xlZFggKyA0MCwgc2xlZFdvcmxkWSk7XG4gICAgICBjb25zdCBzaWduID0gdGhpcy5zbGVkViA+PSAwID8gJysnIDogJyc7XG4gICAgICB0aGlzLnNsZWRWZWxUYWcuc2V0VGV4dChgdiAke3NpZ259JHt0aGlzLnNsZWRWLnRvRml4ZWQoMSl9IG0vc1xcbmggJHt0aGlzLnNsZWRZTS50b0ZpeGVkKDEpfSBtYCk7XG4gICAgICB0aGlzLnNsZWRWZWxUYWcuc2V0Q29sb3IoTWF0aC5hYnModGhpcy5zbGVkVikgPD0gMC44ID8gJyMzNGQzOTknIDogJyNlNmYxZjgnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zbGVkVmVsVGFnLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIERyYXcgcHJlZGljdGVkIHRyYWplY3RvcnkgYmVhbSAmIGFwZXggcmV0aWNsZVxuICAgIHRoaXMuZHJhd1RyYWplY3RvcnkocHJldmlldywgbHZsKTtcblxuICAgIC8vIFVwZGF0ZSBzdGVhbSB2ZW50c1xuICAgIGZvciAoY29uc3QgdnYgb2YgdGhpcy52ZW50VmlzdWFscykge1xuICAgICAgY29uc3Qgc3QgPSBnZXRWZW50U3RhdGUodnYuY2ZnLCB0aGlzLndvcmxkVGltZSk7XG4gICAgICBjb25zdCBpc0xlZnQgPSB2di5jZmcuc2lkZSA9PT0gJ2xlZnQnO1xuICAgICAgaWYgKHN0LnBoYXNlID09PSAnaWRsZScpIHtcbiAgICAgICAgdnYucmluZy5zZXRGaWxsU3R5bGUoMHgyMmQzZWUsIDAuMjUpLnNldFN0cm9rZVN0eWxlKDIsIDB4MjJkM2VlLCAwLjYpO1xuICAgICAgICB2di5qZXRSZWN0LnNldEFscGhhKDApO1xuICAgICAgICB2di53YXJuaW5nTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9IGVsc2UgaWYgKHN0LnBoYXNlID09PSAndGVsZWdyYXBoJykge1xuICAgICAgICBjb25zdCBibGluayA9IE1hdGguc2luKHRoaXMud29ybGRUaW1lICogMjgpID4gMCA/IDEgOiAwLjM1O1xuICAgICAgICB2di5yaW5nLnNldEZpbGxTdHlsZSgweGY1OWUwYiwgMC43ICogYmxpbmspLnNldFN0cm9rZVN0eWxlKDIsIDB4ZmJiZjI0LCAxKTtcbiAgICAgICAgdnYuamV0UmVjdC5zZXRBbHBoYSgwLjA4ICogYmxpbmspO1xuICAgICAgICB2di53YXJuaW5nTGFiZWwuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYShibGluayk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2di5yaW5nLnNldEZpbGxTdHlsZSgweGY0M2Y1ZSwgMC45NSkuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmZmZmZmYsIDEpO1xuICAgICAgICB2di5qZXRSZWN0LnNldEFscGhhKDAuMzIgKyAwLjEyICogTWF0aC5zaW4odGhpcy53b3JsZFRpbWUgKiA0MCkpO1xuICAgICAgICB2di53YXJuaW5nTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGlmICh2di5sYXN0UGhhc2UgIT09ICdwdWZmJyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzdGVhbScsIDAuMjQsIDEuMDUpO1xuICAgICAgICB9XG4gICAgICAgIHZ2LnN0ZWFtRW1pdEFjY3VtICs9IGR0O1xuICAgICAgICBpZiAodnYuc3RlYW1FbWl0QWNjdW0gPj0gMC4wMzUpIHtcbiAgICAgICAgICB2di5zdGVhbUVtaXRBY2N1bSA9IDA7XG4gICAgICAgICAgY29uc3QgZW1pdFggPSBpc0xlZnQgPyAtV0FMTF9YICsgNTIgOiBXQUxMX1ggLSA1MjtcbiAgICAgICAgICBjb25zdCBlbWl0WSA9IHRoaXMud29ybGRZKHZ2LmNmZy5oZWlnaHRNKTtcbiAgICAgICAgICB0aGlzLnN0ZWFtRW1pdHRlci5zZXRQYXJ0aWNsZVNwZWVkKGlzTGVmdCA/IDI2MCA6IC0yNjAsIDApO1xuICAgICAgICAgIHRoaXMuc3RlYW1FbWl0dGVyLmVtaXRQYXJ0aWNsZUF0KGVtaXRYLCBlbWl0WSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LCAyKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdnYubGFzdFBoYXNlID0gc3QucGhhc2U7XG4gICAgfVxuXG4gICAgLy8gU21vb3RoIGNhbWVyYSB0cmFja2luZ1xuICAgIHRoaXMuY29tcHV0ZUNhbWVyYVRhcmdldHMoKTtcbiAgICBjb25zdCBsZXJwUmF0ZSA9IDEgLSBNYXRoLmV4cCgtZHQgKiA1LjIpO1xuICAgIHRoaXMuY2FtQ3VycmVudFkgKz0gKHRoaXMuY2FtVGFyZ2V0WSAtIHRoaXMuY2FtQ3VycmVudFkpICogbGVycFJhdGU7XG4gICAgdGhpcy5jYW1DdXJyZW50Wm9vbSArPSAodGhpcy5jYW1UYXJnZXRab29tIC0gdGhpcy5jYW1DdXJyZW50Wm9vbSkgKiBsZXJwUmF0ZTtcbiAgICB0aGlzLmFwcGx5Q2FtZXJhKCk7XG5cbiAgICAvLyBFbWl0IGxpdmUgdGVsZW1ldHJ5IHRpY2sgZHVyaW5nIGZsaWdodFxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnbGF1bmNoZWQnIHx8IHRoaXMucGhhc2UgPT09ICdmYWxsaW5nX21pc3MnKSB7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdmbGlnaHQ6dGljaycsIHtcbiAgICAgICAgeU06IHRoaXMuc2xlZFlNLFxuICAgICAgICB2OiB0aGlzLnNsZWRWLFxuICAgICAgICB0OiB0aGlzLmZsaWdodFRpbWUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdUcmFqZWN0b3J5KHByZXZpZXc6IEtpbmVtYXRpY3NQcmV2aWV3LCBsdmw6IFNoYWZ0TGV2ZWwpOiB2b2lkIHtcbiAgICB0aGlzLnRyYWplY3RvcnlHZnguY2xlYXIoKTtcbiAgICBjb25zdCBhcGV4WSA9IHRoaXMud29ybGRZKHByZXZpZXcuYXBleEhlaWdodE0pO1xuICAgIGNvbnN0IGRpZmYgPSBNYXRoLmFicyhwcmV2aWV3LmFwZXhIZWlnaHRNIC0gbHZsLnRhcmdldEhlaWdodE0pO1xuICAgIGNvbnN0IGlzTWF0Y2ggPSBkaWZmIDw9IDAuNjU7XG4gICAgY29uc3QgaXNDbG9zZSA9IGRpZmYgPD0gMi4yO1xuICAgIGNvbnN0IGxpbmVDb2xvciA9IGlzTWF0Y2ggPyAweDM0ZDM5OSA6IGlzQ2xvc2UgPyAweGY1OWUwYiA6IDB4MjJkM2VlO1xuXG4gICAgLy8gRGFzaGVkIHZlcnRpY2FsIHRyYWplY3RvcnkgbGluZSBmcm9tIGNyYWRsZSB0byBwcmVkaWN0ZWQgYXBleFxuICAgIGNvbnN0IGRhc2hMZW4gPSAxMDtcbiAgICBjb25zdCBnYXBMZW4gPSA4O1xuICAgIGNvbnN0IHN0YXJ0WSA9IC0yODtcbiAgICB0aGlzLnRyYWplY3RvcnlHZngubGluZVN0eWxlKDIsIGxpbmVDb2xvciwgdGhpcy5waGFzZSA9PT0gJ2FpbWluZycgPyAwLjY4IDogMC4yNCk7XG4gICAgZm9yIChsZXQgeSA9IHN0YXJ0WTsgeSA+IGFwZXhZOyB5IC09IGRhc2hMZW4gKyBnYXBMZW4pIHtcbiAgICAgIGNvbnN0IHlFbmQgPSBNYXRoLm1heChhcGV4WSwgeSAtIGRhc2hMZW4pO1xuICAgICAgdGhpcy50cmFqZWN0b3J5R2Z4LmxpbmVCZXR3ZWVuKDAsIHksIDAsIHlFbmQpO1xuICAgIH1cblxuICAgIC8vIEFwZXggZGlhbW9uZCByZXRpY2xlXG4gICAgY29uc3QgciA9IDk7XG4gICAgdGhpcy50cmFqZWN0b3J5R2Z4LmxpbmVTdHlsZSgyLCBsaW5lQ29sb3IsIHRoaXMucGhhc2UgPT09ICdhaW1pbmcnID8gMC45NSA6IDAuNCk7XG4gICAgdGhpcy50cmFqZWN0b3J5R2Z4LnN0cm9rZVBvaW50cyhcbiAgICAgIFtcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoMCwgYXBleFkgLSByKSxcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIociwgYXBleFkpLFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMigwLCBhcGV4WSArIHIpLFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMigtciwgYXBleFkpLFxuICAgICAgXSxcbiAgICAgIHRydWVcbiAgICApO1xuXG4gICAgLy8gSG9yaXpvbnRhbCBhbGlnbm1lbnQgdGlja3MgYXQgYXBleFxuICAgIHRoaXMudHJhamVjdG9yeUdmeC5saW5lQmV0d2VlbigtMjQsIGFwZXhZLCAtMTMsIGFwZXhZKTtcbiAgICB0aGlzLnRyYWplY3RvcnlHZngubGluZUJldHdlZW4oMTMsIGFwZXhZLCAyNCwgYXBleFkpO1xuXG4gICAgdGhpcy5hcGV4VGFnLnNldFBvc2l0aW9uKDE4LCBhcGV4WSk7XG4gICAgdGhpcy5hcGV4VGFnLnNldFRleHQoYEFQRVggJHtwcmV2aWV3LmFwZXhIZWlnaHRNLnRvRml4ZWQoMSl9bSBcdTAwQjcgJHtwcmV2aWV3LnRBcGV4LnRvRml4ZWQoMil9c2ApO1xuICAgIHRoaXMuYXBleFRhZy5zZXRDb2xvcihpc01hdGNoID8gJyMzNGQzOTknIDogaXNDbG9zZSA/ICcjZmJiZjI0JyA6ICcjNjdlOGY5Jyk7XG4gIH1cblxuICBwcml2YXRlIGdldFBsYXlmaWVsZFJlY3QoKTogeyB2aWV3VzogbnVtYmVyOyB2aWV3SDogbnVtYmVyOyBvZmZzZXRYOiBudW1iZXI7IG9mZnNldFk6IG51bWJlciB9IHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aCB8fCAxMjgwO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodCB8fCA3MjA7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICByZXR1cm4geyB2aWV3Vzogdywgdmlld0g6IGgsIG9mZnNldFg6IDAsIG9mZnNldFk6IDAgfTtcbiAgICB9XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHcgPD0gNzIwICYmIGggPiB3O1xuICAgIGlmIChpc1BvcnRyYWl0KSB7XG4gICAgICBjb25zdCBjb25zb2xlSCA9IE1hdGgucm91bmQoaCAqIDAuNDIpO1xuICAgICAgcmV0dXJuIHsgdmlld1c6IHcsIHZpZXdIOiBNYXRoLm1heCgyNDAsIGggLSBjb25zb2xlSCksIG9mZnNldFg6IDAsIG9mZnNldFk6IC1jb25zb2xlSCAqIDAuNSB9O1xuICAgIH1cbiAgICBjb25zdCBjb25zb2xlVyA9IGggPD0gNDYwID8gMjkwIDogMzI2O1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDMwMCwgdyAtIGNvbnNvbGVXKTtcbiAgICByZXR1cm4geyB2aWV3VzogYXZhaWxXLCB2aWV3SDogaCwgb2Zmc2V0WDogLWNvbnNvbGVXICogMC41LCBvZmZzZXRZOiAwIH07XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVDYW1lcmFUYXJnZXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgeyB2aWV3Vywgdmlld0ggfSA9IHRoaXMuZ2V0UGxheWZpZWxkUmVjdCgpO1xuICAgIGNvbnN0IHRvcE1hcmdpblB4ID0gNjg7XG4gICAgY29uc3QgYm90dG9tTWFyZ2luUHggPSAzNjtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoMjAwLCB2aWV3SCAtIHRvcE1hcmdpblB4IC0gYm90dG9tTWFyZ2luUHgpO1xuXG4gICAgY29uc3Qgc2hhZnRTcGFuUHggPSAobHZsLnRhcmdldEhlaWdodE0gKyAxMC41KSAqIFBJWEVMU19QRVJfTUVURVI7XG4gICAgY29uc3QgZml0Wm9vbVkgPSB1c2FibGVIIC8gc2hhZnRTcGFuUHg7XG4gICAgY29uc3QgZml0Wm9vbVggPSAodmlld1cgLSAyNCkgLyAoU0hBRlRfV0lEVEhfUFggKyAyMCk7XG4gICAgY29uc3Qgb3ZlcnZpZXdab29tID0gY2xhbXAoTWF0aC5taW4oZml0Wm9vbVksIGZpdFpvb21YKSwgMC40NCwgMS4xMik7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2xhdW5jaGVkJyB8fCB0aGlzLnBoYXNlID09PSAnZmFsbGluZ19taXNzJykge1xuICAgICAgY29uc3QgZm9sbG93Wm9vbSA9IGNsYW1wKE1hdGgubWF4KG92ZXJ2aWV3Wm9vbSwgTWF0aC5taW4oZml0Wm9vbVgsIDAuOTIpKSwgMC41OCwgMS4xMik7XG4gICAgICB0aGlzLmNhbVRhcmdldFpvb20gPSBmb2xsb3dab29tO1xuICAgICAgY29uc3Qgc2xlZFdvcmxkWSA9IHRoaXMud29ybGRZKHRoaXMuc2xlZFlNKSAtIDMwO1xuICAgICAgY29uc3QgbWluWSA9IHRoaXMud29ybGRZKGx2bC50YXJnZXRIZWlnaHRNICsgNSk7XG4gICAgICBjb25zdCBtYXhZID0gNDA7XG4gICAgICB0aGlzLmNhbVRhcmdldFkgPSBjbGFtcChzbGVkV29ybGRZLCBtaW5ZLCBtYXhZKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdkb2NrZWQnKSB7XG4gICAgICB0aGlzLmNhbVRhcmdldFpvb20gPSBjbGFtcChNYXRoLm1heChvdmVydmlld1pvb20sIE1hdGgubWluKGZpdFpvb21YLCAwLjk1KSksIDAuNjUsIDEuMTIpO1xuICAgICAgdGhpcy5jYW1UYXJnZXRZID0gdGhpcy53b3JsZFkobHZsLnRhcmdldEhlaWdodE0pICsgMjA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FtVGFyZ2V0Wm9vbSA9IG92ZXJ2aWV3Wm9vbTtcbiAgICAgIC8vIEZyYW1lIG1pZHBvaW50IGJldHdlZW4gLTNtIChjYXRhcHVsdCkgYW5kIHRhcmdldEhlaWdodE0gKyA0bVxuICAgICAgY29uc3QgbWlkTSA9IChsdmwudGFyZ2V0SGVpZ2h0TSArIDEuMCkgKiAwLjU7XG4gICAgICB0aGlzLmNhbVRhcmdldFkgPSB0aGlzLndvcmxkWShtaWRNKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5Q2FtZXJhKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGlmICghY2FtKSByZXR1cm47XG4gICAgY29uc3QgeyBvZmZzZXRYLCBvZmZzZXRZIH0gPSB0aGlzLmdldFBsYXlmaWVsZFJlY3QoKTtcbiAgICBjYW0uc2V0Wm9vbSh0aGlzLmNhbUN1cnJlbnRab29tKTtcbiAgICAvLyBTaGlmdCBjYW1lcmEgY2VudGVyIHNvIHdvcmxkIHg9MCBzaXRzIGNlbnRlcmVkIGluc2lkZSB0aGUgb3BlbiBwbGF5ZmllbGRcbiAgICBjb25zdCB3b3JsZENlbnRlclggPSAtb2Zmc2V0WCAvIHRoaXMuY2FtQ3VycmVudFpvb207XG4gICAgY29uc3Qgd29ybGRDZW50ZXJZID0gdGhpcy5jYW1DdXJyZW50WSAtIG9mZnNldFkgLyB0aGlzLmNhbUN1cnJlbnRab29tO1xuICAgIGNhbS5jZW50ZXJPbih3b3JsZENlbnRlclgsIHdvcmxkQ2VudGVyWSk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IGdwID0gcGFkcyAmJiBwYWRzWzBdO1xuICAgIGlmICghZ3ApIHJldHVybjtcblxuICAgIGNvbnN0IGx5ID0gZ3AuYXhlc1sxXSB8fCAwO1xuICAgIGNvbnN0IGx4ID0gZ3AuYXhlc1swXSB8fCAwO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnYWltaW5nJykge1xuICAgICAgaWYgKE1hdGguYWJzKGx5KSA+IDAuMjUpIHtcbiAgICAgICAgdGhpcy5zZXRQYXJhbXModGhpcy52MCAtIGx5ICogMTIgKiBkdCwgdGhpcy5hQm9vc3QpO1xuICAgICAgfVxuICAgICAgaWYgKE1hdGguYWJzKGx4KSA+IDAuMjUpIHtcbiAgICAgICAgdGhpcy5zZXRQYXJhbXModGhpcy52MCwgdGhpcy5hQm9vc3QgKyBseCAqIDQgKiBkdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgYVByZXNzZWQgPSBCb29sZWFuKGdwLmJ1dHRvbnNbMF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGJQcmVzc2VkID0gQm9vbGVhbihncC5idXR0b25zWzFdPy5wcmVzc2VkKTtcbiAgICBpZiAoYVByZXNzZWQgJiYgIXRoaXMubGFzdEdhbWVwYWRCdXR0b25zWzBdKSB7XG4gICAgICB0aGlzLmxhdW5jaCgpO1xuICAgIH1cbiAgICBpZiAoYlByZXNzZWQgJiYgIXRoaXMubGFzdEdhbWVwYWRCdXR0b25zWzFdKSB7XG4gICAgICB0aGlzLnJlc2V0VG9DcmFkbGUodHJ1ZSk7XG4gICAgfVxuICAgIHRoaXMubGFzdEdhbWVwYWRCdXR0b25zWzBdID0gYVByZXNzZWQ7XG4gICAgdGhpcy5sYXN0R2FtZXBhZEJ1dHRvbnNbMV0gPSBiUHJlc3NlZDtcbiAgfVxuXG4gIHB1YmxpYyBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBwcmV2aWV3ID0gdGhpcy5nZXRQcmV2aWV3KCk7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnc3RhdGU6Y2hhbmdlZCcsIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBsZXZlbDogbHZsLFxuICAgICAgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHByZXZpZXcsXG4gICAgICB1bmxvY2tlZExldmVsOiB0aGlzLnNhdmVEYXRhLnVubG9ja2VkTGV2ZWwsXG4gICAgICBsZXZlbEJlc3Q6IHRoaXMuc2F2ZURhdGEubGV2ZWxCZXN0LFxuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU2hhZnRMZXZlbCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR1JBVklUWSA9IDkuODsgLy8gbS9zXHUwMEIyIGRvd253YXJkXG5leHBvcnQgY29uc3QgVjBfTUlOID0gNi4wO1xuZXhwb3J0IGNvbnN0IFYwX01BWCA9IDM2LjA7XG5leHBvcnQgY29uc3QgQV9CT09TVF9NSU4gPSAwLjA7XG5leHBvcnQgY29uc3QgQV9CT09TVF9NQVggPSA2LjI7XG5cbmV4cG9ydCBjb25zdCBTSEFGVF9MRVZFTFM6IFNoYWZ0TGV2ZWxbXSA9IFtcbiAge1xuICAgIGluZGV4OiAwLFxuICAgIGNvZGU6ICcwMScsXG4gICAgbmFtZTogJ0NhbGlicmF0aW9uIFR1YmUnLFxuICAgIHRhcmdldEhlaWdodE06IDIwLjAsXG4gICAgZGVmYXVsdFYwOiAxNS4wLFxuICAgIGRlZmF1bHRBQm9vc3Q6IDAuMCxcbiAgICBlbGV2YXRvcjoge1xuICAgICAgYW1wbGl0dWRlUHg6IDAsXG4gICAgICBwZXJpb2RTOiA2LjAsXG4gICAgICBwaGFzZU9mZnNldFJhZDogMCxcbiAgICAgIHdpZHRoUHg6IDE2OCxcbiAgICAgIHNob3dHaG9zdDogdHJ1ZSxcbiAgICB9LFxuICAgIHZlbnRzOiBbXSxcbiAgICBoaW50OiAnTWF0Y2ggXHUwMzk0eF9hcGV4IHRvIDIwLjAgbSBzbyB2ID0gMCByaWdodCBhdCB0aGUgZG9jay4nLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDEsXG4gICAgY29kZTogJzAyJyxcbiAgICBuYW1lOiAnRHJpZnQgUmFpbCcsXG4gICAgdGFyZ2V0SGVpZ2h0TTogMjguMCxcbiAgICBkZWZhdWx0VjA6IDIwLjAsXG4gICAgZGVmYXVsdEFCb29zdDogMS4wLFxuICAgIGVsZXZhdG9yOiB7XG4gICAgICBhbXBsaXR1ZGVQeDogMTA1LFxuICAgICAgcGVyaW9kUzogNS40LFxuICAgICAgcGhhc2VPZmZzZXRSYWQ6IDAuNCxcbiAgICAgIHdpZHRoUHg6IDE1NixcbiAgICAgIHNob3dHaG9zdDogdHJ1ZSxcbiAgICB9LFxuICAgIHZlbnRzOiBbXSxcbiAgICBoaW50OiAnV2F0Y2ggdGhlIGN5YW4gZ2hvc3QgbWFya2VyOiBsYXVuY2ggd2hlbiBpdCBhbGlnbnMgd2l0aCB0aGUgY2VudGVyIHJhaWwuJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAyLFxuICAgIGNvZGU6ICcwMycsXG4gICAgbmFtZTogJ1RoZXJtYWwgRXhoYXVzdCcsXG4gICAgdGFyZ2V0SGVpZ2h0TTogMzIuMCxcbiAgICBkZWZhdWx0VjA6IDIyLjAsXG4gICAgZGVmYXVsdEFCb29zdDogMS40LFxuICAgIGVsZXZhdG9yOiB7XG4gICAgICBhbXBsaXR1ZGVQeDogMTEyLFxuICAgICAgcGVyaW9kUzogNS4wLFxuICAgICAgcGhhc2VPZmZzZXRSYWQ6IDEuMSxcbiAgICAgIHdpZHRoUHg6IDE0OCxcbiAgICAgIHNob3dHaG9zdDogdHJ1ZSxcbiAgICB9LFxuICAgIHZlbnRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndjNfMScsXG4gICAgICAgIGhlaWdodE06IDE2LjAsXG4gICAgICAgIHNpZGU6ICdsZWZ0JyxcbiAgICAgICAgcGVyaW9kUzogNC4yLFxuICAgICAgICBwaGFzZU9mZnNldFM6IDAuMCxcbiAgICAgICAgdGVsZWdyYXBoUzogMC44NSxcbiAgICAgICAgcHVmZlM6IDAuOTUsXG4gICAgICAgIGd1c3REdjogLTQuMixcbiAgICAgICAgZ3VzdER4OiA3MixcbiAgICAgIH0sXG4gICAgXSxcbiAgICBoaW50OiAnQXZvaWQgc3RlYW0gcHVmZnMhIFR1bmUgdlx1MjA4MCBhbmQgYm9vc3RlciBhX2IgdG8gcGFzcyBiZXR3ZWVuIGV4aGF1c3QgY3ljbGVzLicsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICBjb2RlOiAnMDQnLFxuICAgIG5hbWU6ICdEZWVwIExpZnQnLFxuICAgIHRhcmdldEhlaWdodE06IDQyLjAsXG4gICAgZGVmYXVsdFYwOiAyNC4wLFxuICAgIGRlZmF1bHRBQm9vc3Q6IDIuMCxcbiAgICBlbGV2YXRvcjoge1xuICAgICAgYW1wbGl0dWRlUHg6IDEyMCxcbiAgICAgIHBlcmlvZFM6IDQuNSxcbiAgICAgIHBoYXNlT2Zmc2V0UmFkOiAyLjAsXG4gICAgICB3aWR0aFB4OiAxNDQsXG4gICAgICBzaG93R2hvc3Q6IHRydWUsXG4gICAgfSxcbiAgICB2ZW50czogW1xuICAgICAge1xuICAgICAgICBpZDogJ3Y0XzEnLFxuICAgICAgICBoZWlnaHRNOiAyMi4wLFxuICAgICAgICBzaWRlOiAncmlnaHQnLFxuICAgICAgICBwZXJpb2RTOiAzLjgsXG4gICAgICAgIHBoYXNlT2Zmc2V0UzogMS4wLFxuICAgICAgICB0ZWxlZ3JhcGhTOiAwLjgsXG4gICAgICAgIHB1ZmZTOiAwLjksXG4gICAgICAgIGd1c3REdjogLTQuOCxcbiAgICAgICAgZ3VzdER4OiAtNzYsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaGludDogJ0hpZ2hlciBib29zdGVyIHRocnVzdCBleHRlbmRzIGhhbmcgdGltZSB3aXRob3V0IG5lZWRpbmcgZXh0cmVtZSB2XHUyMDgwLicsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogNCxcbiAgICBjb2RlOiAnMDUnLFxuICAgIG5hbWU6ICdUd2luIFZlbnRzJyxcbiAgICB0YXJnZXRIZWlnaHRNOiA0MC4wLFxuICAgIGRlZmF1bHRWMDogMjMuMCxcbiAgICBkZWZhdWx0QUJvb3N0OiAyLjQsXG4gICAgZWxldmF0b3I6IHtcbiAgICAgIGFtcGxpdHVkZVB4OiAxMjQsXG4gICAgICBwZXJpb2RTOiA0LjIsXG4gICAgICBwaGFzZU9mZnNldFJhZDogMC43LFxuICAgICAgd2lkdGhQeDogMTM4LFxuICAgICAgc2hvd0dob3N0OiB0cnVlLFxuICAgIH0sXG4gICAgdmVudHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2NV8xJyxcbiAgICAgICAgaGVpZ2h0TTogMTQuMCxcbiAgICAgICAgc2lkZTogJ2xlZnQnLFxuICAgICAgICBwZXJpb2RTOiAzLjYsXG4gICAgICAgIHBoYXNlT2Zmc2V0UzogMC4wLFxuICAgICAgICB0ZWxlZ3JhcGhTOiAwLjc1LFxuICAgICAgICBwdWZmUzogMC44NSxcbiAgICAgICAgZ3VzdER2OiAtNC40LFxuICAgICAgICBndXN0RHg6IDc0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2NV8yJyxcbiAgICAgICAgaGVpZ2h0TTogMjcuMCxcbiAgICAgICAgc2lkZTogJ3JpZ2h0JyxcbiAgICAgICAgcGVyaW9kUzogMy42LFxuICAgICAgICBwaGFzZU9mZnNldFM6IDEuOCxcbiAgICAgICAgdGVsZWdyYXBoUzogMC43NSxcbiAgICAgICAgcHVmZlM6IDAuODUsXG4gICAgICAgIGd1c3REdjogLTQuNixcbiAgICAgICAgZ3VzdER4OiAtNzQsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaGludDogJ1N0YWdnZXJlZCB2ZW50cyBhbHRlcm5hdGUgZXZlcnkgMS44IHMuIFRocmVhZCB0aGUgZ2FwIGNsZWFubHkuJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiA1LFxuICAgIGNvZGU6ICcwNicsXG4gICAgbmFtZTogJ0V4cHJlc3MgU2h1dHRsZScsXG4gICAgdGFyZ2V0SGVpZ2h0TTogNTIuMCxcbiAgICBkZWZhdWx0VjA6IDI2LjAsXG4gICAgZGVmYXVsdEFCb29zdDogMy4wLFxuICAgIGVsZXZhdG9yOiB7XG4gICAgICBhbXBsaXR1ZGVQeDogMTMwLFxuICAgICAgcGVyaW9kUzogMy43LFxuICAgICAgcGhhc2VPZmZzZXRSYWQ6IDEuNSxcbiAgICAgIHdpZHRoUHg6IDEzMixcbiAgICAgIHNob3dHaG9zdDogdHJ1ZSxcbiAgICB9LFxuICAgIHZlbnRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAndjZfMScsXG4gICAgICAgIGhlaWdodE06IDE5LjAsXG4gICAgICAgIHNpZGU6ICdyaWdodCcsXG4gICAgICAgIHBlcmlvZFM6IDMuNCxcbiAgICAgICAgcGhhc2VPZmZzZXRTOiAwLjUsXG4gICAgICAgIHRlbGVncmFwaFM6IDAuNzUsXG4gICAgICAgIHB1ZmZTOiAwLjg1LFxuICAgICAgICBndXN0RHY6IC01LjAsXG4gICAgICAgIGd1c3REeDogLTc4LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2Nl8yJyxcbiAgICAgICAgaGVpZ2h0TTogMzYuMCxcbiAgICAgICAgc2lkZTogJ2xlZnQnLFxuICAgICAgICBwZXJpb2RTOiAzLjksXG4gICAgICAgIHBoYXNlT2Zmc2V0UzogMS45LFxuICAgICAgICB0ZWxlZ3JhcGhTOiAwLjc1LFxuICAgICAgICBwdWZmUzogMC44NSxcbiAgICAgICAgZ3VzdER2OiAtNS4wLFxuICAgICAgICBndXN0RHg6IDc4LFxuICAgICAgfSxcbiAgICBdLFxuICAgIGhpbnQ6ICdGYXN0IHNodXR0bGUgcmFpbDogdXNlIHRoZSBnaG9zdCByZXRpY2xlIHRvIHRpbWUgeW91ciBsYXVuY2guJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiA2LFxuICAgIGNvZGU6ICcwNycsXG4gICAgbmFtZTogJ1ByZXNzdXJlIENvcmUnLFxuICAgIHRhcmdldEhlaWdodE06IDYwLjAsXG4gICAgZGVmYXVsdFYwOiAyOC4wLFxuICAgIGRlZmF1bHRBQm9vc3Q6IDMuNCxcbiAgICBlbGV2YXRvcjoge1xuICAgICAgYW1wbGl0dWRlUHg6IDEzNCxcbiAgICAgIHBlcmlvZFM6IDMuNCxcbiAgICAgIHBoYXNlT2Zmc2V0UmFkOiAwLjIsXG4gICAgICB3aWR0aFB4OiAxMjgsXG4gICAgICBzaG93R2hvc3Q6IHRydWUsXG4gICAgfSxcbiAgICB2ZW50czogW1xuICAgICAge1xuICAgICAgICBpZDogJ3Y3XzEnLFxuICAgICAgICBoZWlnaHRNOiAxNi4wLFxuICAgICAgICBzaWRlOiAnbGVmdCcsXG4gICAgICAgIHBlcmlvZFM6IDMuNSxcbiAgICAgICAgcGhhc2VPZmZzZXRTOiAwLjAsXG4gICAgICAgIHRlbGVncmFwaFM6IDAuNyxcbiAgICAgICAgcHVmZlM6IDAuODUsXG4gICAgICAgIGd1c3REdjogLTUuMixcbiAgICAgICAgZ3VzdER4OiA4MCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndjdfMicsXG4gICAgICAgIGhlaWdodE06IDMyLjAsXG4gICAgICAgIHNpZGU6ICdyaWdodCcsXG4gICAgICAgIHBlcmlvZFM6IDMuNSxcbiAgICAgICAgcGhhc2VPZmZzZXRTOiAxLjIsXG4gICAgICAgIHRlbGVncmFwaFM6IDAuNyxcbiAgICAgICAgcHVmZlM6IDAuODUsXG4gICAgICAgIGd1c3REdjogLTUuMixcbiAgICAgICAgZ3VzdER4OiAtODAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Y3XzMnLFxuICAgICAgICBoZWlnaHRNOiA0Ny4wLFxuICAgICAgICBzaWRlOiAnbGVmdCcsXG4gICAgICAgIHBlcmlvZFM6IDMuNSxcbiAgICAgICAgcGhhc2VPZmZzZXRTOiAyLjQsXG4gICAgICAgIHRlbGVncmFwaFM6IDAuNyxcbiAgICAgICAgcHVmZlM6IDAuODUsXG4gICAgICAgIGd1c3REdjogLTUuMixcbiAgICAgICAgZ3VzdER4OiA4MCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBoaW50OiAnVGhyZWUgcHJlc3N1cmUgdmVudHMgb24gYSAzLjUgcyB3YXZlLiBEaWFsIGluIHlvdXIgaGFuZyB0aW1lIScsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogNyxcbiAgICBjb2RlOiAnMDgnLFxuICAgIG5hbWU6ICdBcGV4IFNwaXJlJyxcbiAgICB0YXJnZXRIZWlnaHRNOiA3Mi4wLFxuICAgIGRlZmF1bHRWMDogMzAuMCxcbiAgICBkZWZhdWx0QUJvb3N0OiAzLjgsXG4gICAgZWxldmF0b3I6IHtcbiAgICAgIGFtcGxpdHVkZVB4OiAxMzgsXG4gICAgICBwZXJpb2RTOiAzLjEsXG4gICAgICBwaGFzZU9mZnNldFJhZDogMS4wLFxuICAgICAgd2lkdGhQeDogMTIyLFxuICAgICAgc2hvd0dob3N0OiB0cnVlLFxuICAgIH0sXG4gICAgdmVudHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2OF8xJyxcbiAgICAgICAgaGVpZ2h0TTogMjAuMCxcbiAgICAgICAgc2lkZTogJ3JpZ2h0JyxcbiAgICAgICAgcGVyaW9kUzogMy4yLFxuICAgICAgICBwaGFzZU9mZnNldFM6IDAuMixcbiAgICAgICAgdGVsZWdyYXBoUzogMC42OCxcbiAgICAgICAgcHVmZlM6IDAuODIsXG4gICAgICAgIGd1c3REdjogLTUuNCxcbiAgICAgICAgZ3VzdER4OiAtODIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Y4XzInLFxuICAgICAgICBoZWlnaHRNOiA0MC4wLFxuICAgICAgICBzaWRlOiAnbGVmdCcsXG4gICAgICAgIHBlcmlvZFM6IDMuNCxcbiAgICAgICAgcGhhc2VPZmZzZXRTOiAxLjUsXG4gICAgICAgIHRlbGVncmFwaFM6IDAuNjgsXG4gICAgICAgIHB1ZmZTOiAwLjgyLFxuICAgICAgICBndXN0RHY6IC01LjQsXG4gICAgICAgIGd1c3REeDogODIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Y4XzMnLFxuICAgICAgICBoZWlnaHRNOiA1OC4wLFxuICAgICAgICBzaWRlOiAncmlnaHQnLFxuICAgICAgICBwZXJpb2RTOiAzLjEsXG4gICAgICAgIHBoYXNlT2Zmc2V0UzogMi4zLFxuICAgICAgICB0ZWxlZ3JhcGhTOiAwLjY4LFxuICAgICAgICBwdWZmUzogMC44MixcbiAgICAgICAgZ3VzdER2OiAtNS40LFxuICAgICAgICBndXN0RHg6IC04MixcbiAgICAgIH0sXG4gICAgXSxcbiAgICBoaW50OiAnTWF4aW11bSBkZXB0aCBzaGFmdC4gQ29tYmluZSBoaWdoIHZcdTIwODAgYW5kIGJvb3N0ZXIgdGhydXN0IGZvciBhIDVcdTAwRDcgYXBleCBsb2NrLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IEVsZXZhdG9yQ29uZmlnLCBLaW5lbWF0aWNzUHJldmlldywgU3RlYW1WZW50Q29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBHUkFWSVRZIH0gZnJvbSAnLi9sZXZlbHMnO1xuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVByZXZpZXcodjA6IG51bWJlciwgYUJvb3N0OiBudW1iZXIsIGc6IG51bWJlciA9IEdSQVZJVFkpOiBLaW5lbWF0aWNzUHJldmlldyB7XG4gIGNvbnN0IGFOZXQgPSBhQm9vc3QgLSBnOyAvLyBzdHJpY3RseSBuZWdhdGl2ZSBzaW5jZSBhQm9vc3QgPD0gNi4yIDwgOS44XG4gIGNvbnN0IGRlY2VsID0gTWF0aC5tYXgoMC41LCAtYU5ldCk7XG4gIGNvbnN0IHRBcGV4ID0gdjAgLyBkZWNlbDtcbiAgY29uc3QgYXBleEhlaWdodE0gPSAodjAgKiB2MCkgLyAoMiAqIGRlY2VsKTtcbiAgcmV0dXJuIHtcbiAgICB2MCxcbiAgICBhQm9vc3QsXG4gICAgYU5ldCxcbiAgICB0QXBleCxcbiAgICBhcGV4SGVpZ2h0TSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhbXBsZUtpbmVtYXRpY3ModjA6IG51bWJlciwgYU5ldDogbnVtYmVyLCB0OiBudW1iZXIpOiB7IHlNOiBudW1iZXI7IHY6IG51bWJlciB9IHtcbiAgY29uc3QgeU0gPSB2MCAqIHQgKyAwLjUgKiBhTmV0ICogdCAqIHQ7XG4gIGNvbnN0IHYgPSB2MCArIGFOZXQgKiB0O1xuICByZXR1cm4geyB5TSwgdiB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0RWxldmF0b3JPZmZzZXRQeChlbGV2YXRvcjogRWxldmF0b3JDb25maWcsIHdvcmxkVGltZVM6IG51bWJlcik6IG51bWJlciB7XG4gIGlmIChlbGV2YXRvci5hbXBsaXR1ZGVQeCA8PSAwIHx8IGVsZXZhdG9yLnBlcmlvZFMgPD0gMCkgcmV0dXJuIDA7XG4gIHJldHVybiBNYXRoLnNpbigoMiAqIE1hdGguUEkgKiB3b3JsZFRpbWVTKSAvIGVsZXZhdG9yLnBlcmlvZFMgKyBlbGV2YXRvci5waGFzZU9mZnNldFJhZCkgKiBlbGV2YXRvci5hbXBsaXR1ZGVQeDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBWZW50Q3ljbGVTdGF0ZSB7XG4gIHBoYXNlOiAnaWRsZScgfCAndGVsZWdyYXBoJyB8ICdwdWZmJztcbiAgcHJvZ3Jlc3M6IG51bWJlcjsgLy8gMC4uMSB3aXRoaW4gY3VycmVudCBwaGFzZVxuICBjeWNsZVRpbWU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFZlbnRTdGF0ZSh2ZW50OiBTdGVhbVZlbnRDb25maWcsIHdvcmxkVGltZVM6IG51bWJlcik6IFZlbnRDeWNsZVN0YXRlIHtcbiAgY29uc3QgdCA9ICgod29ybGRUaW1lUyArIHZlbnQucGhhc2VPZmZzZXRTKSAlIHZlbnQucGVyaW9kUyArIHZlbnQucGVyaW9kUykgJSB2ZW50LnBlcmlvZFM7XG4gIGNvbnN0IGlkbGVTID0gTWF0aC5tYXgoMC4xLCB2ZW50LnBlcmlvZFMgLSB2ZW50LnRlbGVncmFwaFMgLSB2ZW50LnB1ZmZTKTtcbiAgaWYgKHQgPCBpZGxlUykge1xuICAgIHJldHVybiB7IHBoYXNlOiAnaWRsZScsIHByb2dyZXNzOiB0IC8gaWRsZVMsIGN5Y2xlVGltZTogdCB9O1xuICB9XG4gIGlmICh0IDwgaWRsZVMgKyB2ZW50LnRlbGVncmFwaFMpIHtcbiAgICByZXR1cm4geyBwaGFzZTogJ3RlbGVncmFwaCcsIHByb2dyZXNzOiAodCAtIGlkbGVTKSAvIHZlbnQudGVsZWdyYXBoUywgY3ljbGVUaW1lOiB0IH07XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBwaGFzZTogJ3B1ZmYnLFxuICAgIHByb2dyZXNzOiAodCAtIGlkbGVTIC0gdmVudC50ZWxlZ3JhcGhTKSAvIE1hdGgubWF4KDAuMDUsIHZlbnQucHVmZlMpLFxuICAgIGN5Y2xlVGltZTogdCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNsYW1wKHZhbDogbnVtYmVyLCBtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5tYXgobWluLCBNYXRoLm1pbihtYXgsIHZhbCkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcm91bmQxKHZhbDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgucm91bmQodmFsICogMTApIC8gMTA7XG59XG4iLCAiZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnbGF1bmNoJ1xuICB8ICdib29zdGVyJ1xuICB8ICdkb2NrX3BlcmZlY3QnXG4gIHwgJ2RvY2tfZ29vZCdcbiAgfCAnY2xhbmcnXG4gIHwgJ3N0ZWFtJ1xuICB8ICdjbGljaydcbiAgfCAnYXBleF9waW5nJztcblxuY29uc3QgU0ZYX1VSTFM6IFJlY29yZDxTZnhLZXksIHN0cmluZz4gPSB7XG4gIGxhdW5jaDogJ2Fzc2V0cy9hdWRpby9zZnhfbGF1bmNoLndhdicsXG4gIGJvb3N0ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X2Jvb3N0ZXIud2F2JyxcbiAgZG9ja19wZXJmZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9kb2NrX3BlcmZlY3Qud2F2JyxcbiAgZG9ja19nb29kOiAnYXNzZXRzL2F1ZGlvL3NmeF9kb2NrX2dvb2Qud2F2JyxcbiAgY2xhbmc6ICdhc3NldHMvYXVkaW8vc2Z4X2NsYW5nLndhdicsXG4gIHN0ZWFtOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGVhbS53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgYXBleF9waW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF9hcGV4X3Bpbmcud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4S2V5LCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBiZ21FbDogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJvb3N0ZXJTb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJvb3N0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkaW5nU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5sb2FkaW5nU3RhcnRlZCkge1xuICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLnByZWxvYWRTZngoKTtcbiAgICAgIHRoaXMuaW5pdEJnbSgpO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLnN5bmNCZ21QbGF5YmFjaygpO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICB0aGlzLmJnbUVsLm11dGVkID0gbXV0ZWQ7XG4gICAgICBpZiAoIW11dGVkICYmIHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5ib29zdGVyR2FpbiAmJiB0aGlzLmN0eCkge1xuICAgICAgdGhpcy5ib29zdGVyR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZShtdXRlZCA/IDAgOiAwLjI0LCB0aGlzLmN0eC5jdXJyZW50VGltZSwgMC4wNCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpbml0QmdtKCk6IHZvaWQge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBlbCA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2JnbV9zaGFmdC5tcDMnKTtcbiAgICAgIGVsLmxvb3AgPSB0cnVlO1xuICAgICAgZWwudm9sdW1lID0gMC4yODtcbiAgICAgIGVsLm11dGVkID0gdGhpcy5tdXRlZDtcbiAgICAgIHRoaXMuYmdtRWwgPSBlbDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtRWwgPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY0JnbVBsYXliYWNrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbUVsICYmICF0aGlzLm11dGVkICYmIHRoaXMuYmdtRWwucGF1c2VkKSB7XG4gICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkU2Z4KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICAoT2JqZWN0LmtleXMoU0ZYX1VSTFMpIGFzIFNmeEtleVtdKS5mb3JFYWNoKChrZXkpID0+IHtcbiAgICAgIGZldGNoKFNGWF9VUkxTW2tleV0pXG4gICAgICAgIC50aGVuKChyZXMpID0+IChyZXMub2sgPyByZXMuYXJyYXlCdWZmZXIoKSA6IG51bGwpKVxuICAgICAgICAudGhlbigoYXJyKSA9PiAoYXJyID8gY3R4LmRlY29kZUF1ZGlvRGF0YShhcnIpIDogbnVsbCkpXG4gICAgICAgIC50aGVuKChidWYpID0+IHtcbiAgICAgICAgICBpZiAoYnVmKSB0aGlzLmJ1ZmZlcnMuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjY1LCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4IHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldChrZXkpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcbiAgICAgIHNyYy5wbGF5YmFja1JhdGUudmFsdWUgPSByYXRlO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBhdWRpbyBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRCb29zdGVyKGludGVuc2l0eSA9IDEuMCk6IHZvaWQge1xuICAgIHRoaXMuc3RvcEJvb3N0ZXIoKTtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldCgnYm9vc3RlcicpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcbiAgICAgIHNyYy5sb29wID0gdHJ1ZTtcbiAgICAgIHNyYy5wbGF5YmFja1JhdGUudmFsdWUgPSAwLjg1ICsgaW50ZW5zaXR5ICogMC4zNTtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSB0aGlzLm11dGVkID8gMCA6IDAuMTQgKyBpbnRlbnNpdHkgKiAwLjE4O1xuICAgICAgc3JjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgc3JjLnN0YXJ0KDApO1xuICAgICAgdGhpcy5ib29zdGVyU291cmNlID0gc3JjO1xuICAgICAgdGhpcy5ib29zdGVyR2FpbiA9IGdhaW47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RvcEJvb3N0ZXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYm9vc3RlclNvdXJjZSkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5ib29zdGVyU291cmNlLnN0b3AoKTtcbiAgICAgICAgdGhpcy5ib29zdGVyU291cmNlLmRpc2Nvbm5lY3QoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBpZ25vcmVcbiAgICAgIH1cbiAgICAgIHRoaXMuYm9vc3RlclNvdXJjZSA9IG51bGw7XG4gICAgfVxuICAgIGlmICh0aGlzLmJvb3N0ZXJHYWluKSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmJvb3N0ZXJHYWluLmRpc2Nvbm5lY3QoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBpZ25vcmVcbiAgICAgIH1cbiAgICAgIHRoaXMuYm9vc3RlckdhaW4gPSBudWxsO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2tpbmVtYXRpY19sYXVuY2hwYWRfc2F2ZV92MSc7XG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdW5sb2NrZWRMZXZlbDogMCxcbiAgYmVzdFNjb3JlOiAwLFxuICBsZXZlbEJlc3Q6IHt9LFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBjbG9uZURlZmF1bHQoKTogU2F2ZURhdGEge1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgdW5sb2NrZWRMZXZlbDogMCxcbiAgICBiZXN0U2NvcmU6IDAsXG4gICAgbGV2ZWxCZXN0OiB7fSxcbiAgICBtdXRlZDogZmFsc2UsXG4gIH07XG59XG5cbmZ1bmN0aW9uIGh5ZHJhdGVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHJldHVybiBjbG9uZURlZmF1bHQoKTtcbiAgY29uc3Qgb2JqID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICBjb25zdCBsZXZlbEJlc3Q6IFNhdmVEYXRhWydsZXZlbEJlc3QnXSA9IHt9O1xuICBpZiAob2JqLmxldmVsQmVzdCAmJiB0eXBlb2Ygb2JqLmxldmVsQmVzdCA9PT0gJ29iamVjdCcpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhvYmoubGV2ZWxCZXN0IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGspO1xuICAgICAgaWYgKE51bWJlci5pc0ludGVnZXIoaWR4KSAmJiBpZHggPj0gMCAmJiB2ICYmIHR5cGVvZiB2ID09PSAnb2JqZWN0Jykge1xuICAgICAgICBjb25zdCByZWMgPSB2IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICAgICAgICBsZXZlbEJlc3RbaWR4XSA9IHtcbiAgICAgICAgICBzY29yZTogTnVtYmVyLmlzRmluaXRlKHJlYy5zY29yZSkgPyBOdW1iZXIocmVjLnNjb3JlKSA6IDAsXG4gICAgICAgICAgc3RhcnM6IE51bWJlci5pc0Zpbml0ZShyZWMuc3RhcnMpID8gTnVtYmVyKHJlYy5zdGFycykgOiAwLFxuICAgICAgICAgIGJlc3RNdWx0OiBOdW1iZXIuaXNGaW5pdGUocmVjLmJlc3RNdWx0KSA/IE51bWJlcihyZWMuYmVzdE11bHQpIDogMSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHVubG9ja2VkTGV2ZWw6IE51bWJlci5pc0Zpbml0ZShvYmoudW5sb2NrZWRMZXZlbCkgPyBNYXRoLm1heCgwLCBOdW1iZXIob2JqLnVubG9ja2VkTGV2ZWwpKSA6IDAsXG4gICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIob2JqLmJlc3RTY29yZSkpIDogMCxcbiAgICBsZXZlbEJlc3QsXG4gICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmFjZSA9IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0PHVua25vd24+KFNBVkVfS0VZLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IHJhY2U7XG4gICAgICByZXR1cm4gaHlkcmF0ZVNhdmUocmF3KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBjbG9uZURlZmF1bHQoKTtcbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBjb25zdCByYXdTdHIgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oU0FWRV9LRVkpO1xuICAgIGlmIChyYXdTdHIpIHJldHVybiBoeWRyYXRlU2F2ZShKU09OLnBhcnNlKHJhd1N0cikpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBzYW5kYm94ZWQgaWZyYW1lIHdpdGhvdXQgcGlsbG93Zm9ydC5zdG9yYWdlXG4gIH1cbiAgcmV0dXJuIGh5ZHJhdGVTYXZlKG1lbW9yeUZhbGxiYWNrLmdldChTQVZFX0tFWSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICBzdG9yYWdlLnNldChTQVZFX0tFWSwgZGF0YSkuY2F0Y2goKCkgPT4ge30pO1xuICAgIHJldHVybjtcbiAgfVxuICBtZW1vcnlGYWxsYmFjay5zZXQoU0FWRV9LRVksIGRhdGEpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTQVZFX0tFWSwgSlNPTi5zdHJpbmdpZnkoZGF0YSkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBpZ25vcmVcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoKCkgPT4gKHsgW1NBVkVfS0VZXTogZ2V0U25hcHNob3QoKSB9KSwgeyBpbnRlcnZhbE1zOiAxMjAwMCB9KTtcbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IERvY2tSZXN1bHQsIEdhbWVTY3JlZW4sIEtpbmVtYXRpY3NQcmV2aWV3LCBTYXZlRGF0YSwgU2hhZnRMZXZlbCwgRmxpZ2h0UGhhc2UgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFNIQUZUX0xFVkVMUywgVjBfTUlOLCBWMF9NQVgsIEFfQk9PU1RfTUlOLCBBX0JPT1NUX01BWCB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgTGF1bmNoU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9MYXVuY2hTY2VuZSc7XG5pbXBvcnQgeyBwZXJzaXN0U2F2ZURhdGEgfSBmcm9tICcuL3BsYXRmb3JtJztcblxuaW50ZXJmYWNlIFN0YXRlUGF5bG9hZCB7XG4gIHNjcmVlbjogR2FtZVNjcmVlbjtcbiAgbGV2ZWw6IFNoYWZ0TGV2ZWw7XG4gIGxldmVsSW5kZXg6IG51bWJlcjtcbiAgc2NvcmU6IG51bWJlcjtcbiAgcGhhc2U6IEZsaWdodFBoYXNlO1xuICBwcmV2aWV3OiBLaW5lbWF0aWNzUHJldmlldztcbiAgdW5sb2NrZWRMZXZlbDogbnVtYmVyO1xuICBsZXZlbEJlc3Q6IFNhdmVEYXRhWydsZXZlbEJlc3QnXTtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVVSSB7XG4gIHByaXZhdGUgZXZlbnRzQnVzOiBFdmVudEVtaXR0ZXI7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBnZXRTY2VuZTogKCkgPT4gTGF1bmNoU2NlbmUgfCBudWxsO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YTtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9wSHVkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb25zb2xlUGFuZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdE92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNoYWZ0TW9kYWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkU2hhZnQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFRhcmdldDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXR1c1BpbGw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdmFsVjA6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZhbEFiOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2YWxBbmV0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJWMDogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJBYjogSFRNTElucHV0RWxlbWVudDtcblxuICBwcml2YXRlIHRlbFZlbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGVsQXBleDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGVsVGltZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTGF1bmNoOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlc1Jhbms6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc1N1YjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc011bHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNoYWZ0R3JpZDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBsYXRlc3RTdGF0ZTogU3RhdGVQYXlsb2FkIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgZXZlbnRzQnVzOiBFdmVudEVtaXR0ZXIsXG4gICAgYXVkaW86IEF1ZGlvTWFuYWdlcixcbiAgICBzYXZlRGF0YTogU2F2ZURhdGEsXG4gICAgZ2V0U2NlbmU6ICgpID0+IExhdW5jaFNjZW5lIHwgbnVsbFxuICApIHtcbiAgICB0aGlzLmV2ZW50c0J1cyA9IGV2ZW50c0J1cztcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5zYXZlRGF0YSA9IHNhdmVEYXRhO1xuICAgIHRoaXMuZ2V0U2NlbmUgPSBnZXRTY2VuZTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy50b3BIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9wLWh1ZCcpITtcbiAgICB0aGlzLmNvbnNvbGVQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25zb2xlLXBhbmVsJykhO1xuICAgIHRoaXMucmVzdWx0T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtb3ZlcmxheScpITtcbiAgICB0aGlzLnNoYWZ0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hhZnQtbW9kYWwnKSE7XG5cbiAgICB0aGlzLmh1ZFNoYWZ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zaGFmdCcpITtcbiAgICB0aGlzLmh1ZFRhcmdldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGFyZ2V0JykhO1xuICAgIHRoaXMuaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMuc3RhdHVzUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtcGlsbCcpITtcblxuICAgIHRoaXMudmFsVjAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXYwJykhO1xuICAgIHRoaXMudmFsQWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWFiJykhO1xuICAgIHRoaXMudmFsQW5ldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtYW5ldCcpITtcbiAgICB0aGlzLnNsaWRlclYwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci12MCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgdGhpcy5zbGlkZXJBYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItYWInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuXG4gICAgdGhpcy50ZWxWZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsLXZlbCcpITtcbiAgICB0aGlzLnRlbEFwZXggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsLWFwZXgnKSE7XG4gICAgdGhpcy50ZWxUaW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbC10aW1lJykhO1xuICAgIHRoaXMuYnRuTGF1bmNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1sYXVuY2gnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMucmVzUmFuayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtcmFuaycpITtcbiAgICB0aGlzLnJlc1N1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtc3ViJykhO1xuICAgIHRoaXMucmVzU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXNjb3JlJykhO1xuICAgIHRoaXMucmVzTXVsdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtbXVsdCcpITtcbiAgICB0aGlzLmJ0bk5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnNoYWZ0R3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaGFmdC1ncmlkJykhO1xuXG4gICAgdGhpcy5zbGlkZXJWMC5taW4gPSBTdHJpbmcoVjBfTUlOKTtcbiAgICB0aGlzLnNsaWRlclYwLm1heCA9IFN0cmluZyhWMF9NQVgpO1xuICAgIHRoaXMuc2xpZGVyQWIubWluID0gU3RyaW5nKEFfQk9PU1RfTUlOKTtcbiAgICB0aGlzLnNsaWRlckFiLm1heCA9IFN0cmluZyhBX0JPT1NUX01BWCk7XG5cbiAgICB0aGlzLmJpbmREb20oKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRG9tKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QWN0aW9uID0gKCkgPT4ge1xuICAgICAgY29uc3Qgc2NlbmUgPSB0aGlzLmdldFNjZW5lKCk7XG4gICAgICBpZiAoIXNjZW5lKSByZXR1cm47XG4gICAgICBzY2VuZS5zdGFydE9wZXJhdGlvbnMoKTtcbiAgICB9O1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0QWN0aW9uKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSBzdGFydEFjdGlvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJWMC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHNjZW5lID0gdGhpcy5nZXRTY2VuZSgpO1xuICAgICAgaWYgKCFzY2VuZSkgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHNjZW5lLnNldFBhcmFtcyhwYXJzZUZsb2F0KHRoaXMuc2xpZGVyVjAudmFsdWUpLCBzY2VuZS5hQm9vc3QpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJBYi5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHNjZW5lID0gdGhpcy5nZXRTY2VuZSgpO1xuICAgICAgaWYgKCFzY2VuZSkgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHNjZW5lLnNldFBhcmFtcyhzY2VuZS52MCwgcGFyc2VGbG9hdCh0aGlzLnNsaWRlckFiLnZhbHVlKSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndjAtZGVjJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHNjZW5lID0gdGhpcy5nZXRTY2VuZSgpO1xuICAgICAgaWYgKCFzY2VuZSkgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjM1KTtcbiAgICAgIGNvbnN0IHN0ZXAgPSAoZSBhcyBNb3VzZUV2ZW50KS5zaGlmdEtleSA/IDAuMSA6IDAuNTtcbiAgICAgIHNjZW5lLnNldFBhcmFtcyhzY2VuZS52MCAtIHN0ZXAsIHNjZW5lLmFCb29zdCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndjAtaW5jJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHNjZW5lID0gdGhpcy5nZXRTY2VuZSgpO1xuICAgICAgaWYgKCFzY2VuZSkgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjM1KTtcbiAgICAgIGNvbnN0IHN0ZXAgPSAoZSBhcyBNb3VzZUV2ZW50KS5zaGlmdEtleSA/IDAuMSA6IDAuNTtcbiAgICAgIHNjZW5lLnNldFBhcmFtcyhzY2VuZS52MCArIHN0ZXAsIHNjZW5lLmFCb29zdCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWItZGVjJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHNjZW5lID0gdGhpcy5nZXRTY2VuZSgpO1xuICAgICAgaWYgKCFzY2VuZSkgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjM1KTtcbiAgICAgIGNvbnN0IHN0ZXAgPSAoZSBhcyBNb3VzZUV2ZW50KS5zaGlmdEtleSA/IDAuMSA6IDAuMjtcbiAgICAgIHNjZW5lLnNldFBhcmFtcyhzY2VuZS52MCwgc2NlbmUuYUJvb3N0IC0gc3RlcCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWItaW5jJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IHNjZW5lID0gdGhpcy5nZXRTY2VuZSgpO1xuICAgICAgaWYgKCFzY2VuZSkgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjM1KTtcbiAgICAgIGNvbnN0IHN0ZXAgPSAoZSBhcyBNb3VzZUV2ZW50KS5zaGlmdEtleSA/IDAuMSA6IDAuMjtcbiAgICAgIHNjZW5lLnNldFBhcmFtcyhzY2VuZS52MCwgc2NlbmUuYUJvb3N0ICsgc3RlcCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkxhdW5jaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IHNjZW5lID0gdGhpcy5nZXRTY2VuZSgpO1xuICAgICAgaWYgKCFzY2VuZSkgcmV0dXJuO1xuICAgICAgdGhpcy5yZXN1bHRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgc2NlbmUubGF1bmNoKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgY29uc3QgbmV4dCA9ICF0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQobmV4dCk7XG4gICAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbmV4dDtcbiAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNoYWZ0cycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC40NSk7XG4gICAgICB0aGlzLnJlbmRlclNoYWZ0R3JpZCgpO1xuICAgICAgdGhpcy5zaGFmdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1zaGFmdHMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC40KTtcbiAgICAgIHRoaXMuc2hhZnRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3Qgc2NlbmUgPSB0aGlzLmdldFNjZW5lKCk7XG4gICAgICBpZiAoIXNjZW5lKSByZXR1cm47XG4gICAgICB0aGlzLnJlc3VsdE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBzY2VuZS5yZXNldFRvQ3JhZGxlKHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3Qgc2NlbmUgPSB0aGlzLmdldFNjZW5lKCk7XG4gICAgICBpZiAoIXNjZW5lKSByZXR1cm47XG4gICAgICB0aGlzLnJlc3VsdE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC41KTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSBzY2VuZS5sZXZlbEluZGV4ICsgMSA8IFNIQUZUX0xFVkVMUy5sZW5ndGggPyBzY2VuZS5sZXZlbEluZGV4ICsgMSA6IDA7XG4gICAgICBzY2VuZS5sb2FkTGV2ZWwobmV4dElkeCwgZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgY29udHJvbHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBjb25zdCBzY2VuZSA9IHRoaXMuZ2V0U2NlbmUoKTtcbiAgICAgIGlmICghc2NlbmUpIHJldHVybjtcblxuICAgICAgaWYgKHNjZW5lLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBzY2VuZS5zdGFydE9wZXJhdGlvbnMoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICghdGhpcy5zaGFmdE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ0VzY2FwZScpIHRoaXMuc2hhZnRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoIXRoaXMucmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYnRuTmV4dC5jbGljaygpO1xuICAgICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVInKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMucmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgICBzY2VuZS5yZXNldFRvQ3JhZGxlKHRydWUpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZmluZSA9IGUuc2hpZnRLZXk7XG4gICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNjZW5lLmxhdW5jaCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlSJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNjZW5lLnJlc2V0VG9DcmFkbGUodHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93VXAnIHx8IGUuY29kZSA9PT0gJ0tleVcnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2NlbmUuc2V0UGFyYW1zKHNjZW5lLnYwICsgKGZpbmUgPyAwLjEgOiAwLjUpLCBzY2VuZS5hQm9vc3QpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd0Rvd24nIHx8IGUuY29kZSA9PT0gJ0tleVMnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2NlbmUuc2V0UGFyYW1zKHNjZW5lLnYwIC0gKGZpbmUgPyAwLjEgOiAwLjUpLCBzY2VuZS5hQm9vc3QpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmNvZGUgPT09ICdLZXlEJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNjZW5lLnNldFBhcmFtcyhzY2VuZS52MCwgc2NlbmUuYUJvb3N0ICsgKGZpbmUgPyAwLjEgOiAwLjIpKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dMZWZ0JyB8fCBlLmNvZGUgPT09ICdLZXlBJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNjZW5lLnNldFBhcmFtcyhzY2VuZS52MCwgc2NlbmUuYUJvb3N0IC0gKGZpbmUgPyAwLjEgOiAwLjIpKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmV2ZW50c0J1cy5vbignc3RhdGU6Y2hhbmdlZCcsIChwYXlsb2FkOiBTdGF0ZVBheWxvYWQpID0+IHtcbiAgICAgIHRoaXMubGF0ZXN0U3RhdGUgPSBwYXlsb2FkO1xuICAgICAgdGhpcy5yZW5kZXJTdGF0ZShwYXlsb2FkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZXZlbnRzQnVzLm9uKCdmbGlnaHQ6dGljaycsICh0aWNrOiB7IHlNOiBudW1iZXI7IHY6IG51bWJlcjsgdDogbnVtYmVyIH0pID0+IHtcbiAgICAgIGNvbnN0IHNpZ24gPSB0aWNrLnYgPj0gMCA/ICcrJyA6ICcnO1xuICAgICAgdGhpcy50ZWxWZWwudGV4dENvbnRlbnQgPSBgdiA9ICR7c2lnbn0ke3RpY2sudi50b0ZpeGVkKDEpfSBtL3NgO1xuICAgICAgdGhpcy50ZWxUaW1lLnRleHRDb250ZW50ID0gYHQgPSAke3RpY2sudC50b0ZpeGVkKDIpfSBzYDtcbiAgICB9KTtcblxuICAgIHRoaXMuZXZlbnRzQnVzLm9uKCdkb2NrOnN1Y2Nlc3MnLCAocmVzOiBEb2NrUmVzdWx0KSA9PiB7XG4gICAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG4gICAgICB0aGlzLnJlc1JhbmsudGV4dENvbnRlbnQgPSBgJHtyZXMucmFua30gXHUwMEI3ICR7cmVzLm11bHRpcGxpZXJ9XHUwMEQ3YDtcbiAgICAgIHRoaXMucmVzUmFuay5jbGFzc0xpc3QudG9nZ2xlKCdwZXJmZWN0JywgcmVzLnJhbmsgPT09ICdBUEVYIFBFUkZFQ1QnKTtcbiAgICAgIHRoaXMucmVzU3ViLnRleHRDb250ZW50ID0gYE1hZ25ldGljIGxvY2sgYXQgfHZ8ID0gJHtyZXMuaW1wYWN0U3BlZWQudG9GaXhlZCgyKX0gbS9zYDtcbiAgICAgIHRoaXMucmVzU2NvcmUudGV4dENvbnRlbnQgPSBgKyR7cmVzLnRvdGFsQXdhcmQudG9Mb2NhbGVTdHJpbmcoKX1gO1xuICAgICAgdGhpcy5yZXNNdWx0LnRleHRDb250ZW50ID0gYCR7J1x1MjYwNScucmVwZWF0KHJlcy5zdGFycyl9JHsnXHUyNjA2Jy5yZXBlYXQoMyAtIHJlcy5zdGFycyl9ICgke3Jlcy5tdWx0aXBsaWVyfVx1MDBENylgO1xuICAgICAgdGhpcy5idG5OZXh0LnRleHRDb250ZW50ID0gcmVzLmlzRmluYWxTaGFmdCA/ICdSZXN0YXJ0IEN5Y2xlJyA6ICdOZXh0IFNoYWZ0JztcbiAgICAgIHRoaXMucmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3RhdGUoczogU3RhdGVQYXlsb2FkKTogdm9pZCB7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gcy5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1BsYXlpbmcpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIHRoaXMuY29uc29sZVBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIGlmIChzLnBoYXNlICE9PSAnZG9ja2VkJykge1xuICAgICAgdGhpcy5yZXN1bHRPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIHRoaXMuaHVkU2hhZnQudGV4dENvbnRlbnQgPSBgJHtzLmxldmVsLmNvZGV9IFx1MDBCNyAke3MubGV2ZWwubmFtZX1gO1xuICAgIHRoaXMuaHVkVGFyZ2V0LnRleHRDb250ZW50ID0gYCR7cy5sZXZlbC50YXJnZXRIZWlnaHRNLnRvRml4ZWQoMSl9IG1gO1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBzLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG5cbiAgICB0aGlzLnZhbFYwLnRleHRDb250ZW50ID0gYCR7cy5wcmV2aWV3LnYwLnRvRml4ZWQoMSl9IG0vc2A7XG4gICAgdGhpcy52YWxBYi50ZXh0Q29udGVudCA9IGAke3MucHJldmlldy5hQm9vc3QudG9GaXhlZCgxKX0gbS9zXHUwMEIyYDtcbiAgICB0aGlzLnZhbEFuZXQudGV4dENvbnRlbnQgPSBgTmV0IGEgPSAke3MucHJldmlldy5hTmV0LnRvRml4ZWQoMSl9IG0vc1x1MDBCMmA7XG4gICAgdGhpcy5zbGlkZXJWMC52YWx1ZSA9IFN0cmluZyhzLnByZXZpZXcudjApO1xuICAgIHRoaXMuc2xpZGVyQWIudmFsdWUgPSBTdHJpbmcocy5wcmV2aWV3LmFCb29zdCk7XG5cbiAgICBjb25zdCBkaWZmID0gTWF0aC5hYnMocy5wcmV2aWV3LmFwZXhIZWlnaHRNIC0gcy5sZXZlbC50YXJnZXRIZWlnaHRNKTtcbiAgICB0aGlzLnRlbEFwZXgudGV4dENvbnRlbnQgPSBgJHtzLnByZXZpZXcuYXBleEhlaWdodE0udG9GaXhlZCgxKX0gbWA7XG4gICAgdGhpcy50ZWxBcGV4LmNsYXNzTmFtZSA9ICdlcS12YWwgJyArIChkaWZmIDw9IDAuNjUgPyAnbWF0Y2gnIDogZGlmZiA8PSAyLjIgPyAnY2xvc2UnIDogJ29mZicpO1xuXG4gICAgaWYgKHMucGhhc2UgPT09ICdhaW1pbmcnKSB7XG4gICAgICB0aGlzLnRlbFZlbC50ZXh0Q29udGVudCA9ICd2ID0gMC4wIG0vcyBAIGFwZXgnO1xuICAgICAgdGhpcy50ZWxUaW1lLnRleHRDb250ZW50ID0gYCR7cy5wcmV2aWV3LnRBcGV4LnRvRml4ZWQoMil9IHNgO1xuICAgICAgdGhpcy5zdGF0dXNQaWxsLnRleHRDb250ZW50ID0gJ1JFQURZJztcbiAgICAgIHRoaXMuc3RhdHVzUGlsbC5jbGFzc05hbWUgPSAnc3RhdHVzLXBpbGwnO1xuICAgICAgdGhpcy5idG5MYXVuY2gudGV4dENvbnRlbnQgPSAnTEFVTkNIIFNMRUQnO1xuICAgICAgdGhpcy5idG5MYXVuY2guY2xhc3NMaXN0LnJlbW92ZSgncmV0cnktbW9kZScpO1xuICAgIH0gZWxzZSBpZiAocy5waGFzZSA9PT0gJ2xhdW5jaGVkJykge1xuICAgICAgdGhpcy5zdGF0dXNQaWxsLnRleHRDb250ZW50ID0gJ0lOIEZMSUdIVCc7XG4gICAgICB0aGlzLnN0YXR1c1BpbGwuY2xhc3NOYW1lID0gJ3N0YXR1cy1waWxsIGZsaWdodCc7XG4gICAgICB0aGlzLmJ0bkxhdW5jaC50ZXh0Q29udGVudCA9ICdRVUlDSyBSRVRSWSc7XG4gICAgICB0aGlzLmJ0bkxhdW5jaC5jbGFzc0xpc3QuYWRkKCdyZXRyeS1tb2RlJyk7XG4gICAgfSBlbHNlIGlmIChzLnBoYXNlID09PSAnZmFsbGluZ19taXNzJykge1xuICAgICAgdGhpcy5zdGF0dXNQaWxsLnRleHRDb250ZW50ID0gJ01JU1NFRCc7XG4gICAgICB0aGlzLnN0YXR1c1BpbGwuY2xhc3NOYW1lID0gJ3N0YXR1cy1waWxsIG1pc3MnO1xuICAgICAgdGhpcy5idG5MYXVuY2gudGV4dENvbnRlbnQgPSAnUVVJQ0sgUkVUUlknO1xuICAgICAgdGhpcy5idG5MYXVuY2guY2xhc3NMaXN0LmFkZCgncmV0cnktbW9kZScpO1xuICAgIH0gZWxzZSBpZiAocy5waGFzZSA9PT0gJ2RvY2tlZCcpIHtcbiAgICAgIHRoaXMuc3RhdHVzUGlsbC50ZXh0Q29udGVudCA9ICdMT0NLRUQnO1xuICAgICAgdGhpcy5zdGF0dXNQaWxsLmNsYXNzTmFtZSA9ICdzdGF0dXMtcGlsbCBkb2NrZWQnO1xuICAgICAgdGhpcy5idG5MYXVuY2gudGV4dENvbnRlbnQgPSAnUkVMQVVOQ0gnO1xuICAgICAgdGhpcy5idG5MYXVuY2guY2xhc3NMaXN0LnJlbW92ZSgncmV0cnktbW9kZScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2hhZnRHcmlkKCk6IHZvaWQge1xuICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5sYXRlc3RTdGF0ZT8udW5sb2NrZWRMZXZlbCA/PyB0aGlzLnNhdmVEYXRhLnVubG9ja2VkTGV2ZWw7XG4gICAgY29uc3QgY3VycmVudElkeCA9IHRoaXMubGF0ZXN0U3RhdGU/LmxldmVsSW5kZXggPz8gMDtcbiAgICBjb25zdCBiZXN0TWFwID0gdGhpcy5zYXZlRGF0YS5sZXZlbEJlc3Q7XG5cbiAgICB0aGlzLnNoYWZ0R3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGx2bCBvZiBTSEFGVF9MRVZFTFMpIHtcbiAgICAgIGNvbnN0IGlzTG9ja2VkID0gbHZsLmluZGV4ID4gdW5sb2NrZWQ7XG4gICAgICBjb25zdCBiZXN0ID0gYmVzdE1hcFtsdmwuaW5kZXhdO1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2FyZC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdzaGFmdC1jYXJkJyArIChpc0xvY2tlZCA/ICcgbG9ja2VkJyA6ICcnKSArIChsdmwuaW5kZXggPT09IGN1cnJlbnRJZHggPyAnIGFjdGl2ZScgOiAnJyk7XG4gICAgICBjYXJkLmRpc2FibGVkID0gaXNMb2NrZWQ7XG5cbiAgICAgIGNvbnN0IHN0YXJzU3RyID0gYmVzdCA/ICdcdTI2MDUnLnJlcGVhdChiZXN0LnN0YXJzKSArICdcdTI2MDYnLnJlcGVhdCgzIC0gYmVzdC5zdGFycykgOiAnXHUyNjA2XHUyNjA2XHUyNjA2JztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic2hhZnQtY2FyZC10b3BcIj5cbiAgICAgICAgICA8c3Bhbj5TSEFGVCAke2x2bC5jb2RlfTwvc3Bhbj5cbiAgICAgICAgICA8c3Bhbj4ke2lzTG9ja2VkID8gJ0xPQ0tFRCcgOiBzdGFyc1N0cn08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic2hhZnQtY2FyZC1uYW1lXCI+JHtsdmwubmFtZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNoYWZ0LWNhcmQtbWV0YVwiPlRhcmdldCAke2x2bC50YXJnZXRIZWlnaHRNLnRvRml4ZWQoMCl9IG0gXHUwMEI3ICR7bHZsLnZlbnRzLmxlbmd0aH0gVmVudCR7bHZsLnZlbnRzLmxlbmd0aCA9PT0gMSA/ICcnIDogJ3MnfTwvZGl2PlxuICAgICAgYDtcbiAgICAgIGlmICghaXNMb2NrZWQpIHtcbiAgICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBjb25zdCBzY2VuZSA9IHRoaXMuZ2V0U2NlbmUoKTtcbiAgICAgICAgICBpZiAoIXNjZW5lKSByZXR1cm47XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNDUpO1xuICAgICAgICAgIHRoaXMucmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgICB0aGlzLnNoYWZ0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgc2NlbmUubG9hZExldmVsKGx2bC5pbmRleCwgZmFsc2UpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2hhZnRHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ0F1ZGlvOiBPRkYnIDogJ0F1ZGlvOiBPTic7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJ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UUFBUSxFQUFFLElBQUk7QUFBQSxVQUN6QztBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sS0FBSyxlQUFlO0FBQzFCLFlBQUksR0FBSSxJQUFHLGVBQWUsT0FBTztBQUFBLE1BQ25DO0FBQUEsTUFDQSxRQUFRO0FBQ04sY0FBTSxLQUFLLGVBQWU7QUFDMUIsWUFBSSxHQUFJLElBQUcsVUFBVSxJQUFJO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFNBQVM7QUFDUCxjQUFNLEtBQUssZUFBZTtBQUMxQixZQUFJLEdBQUksSUFBRyxVQUFVLEtBQUs7QUFBQSxNQUM1QjtBQUFBLE1BQ0EsWUFBWTtBQUNWLGNBQU0sS0FBSyxlQUFlO0FBQzFCLFlBQUksR0FBSSxJQUFHLGdCQUFnQjtBQUFBLE1BQzdCO0FBQUEsTUFDQSxVQUFVLElBQVksUUFBZ0I7QUFDcEMsY0FBTSxLQUFLLGVBQWU7QUFDMUIsWUFBSSxHQUFJLElBQUcsVUFBVSxJQUFJLE1BQU07QUFBQSxNQUNqQztBQUFBLE1BQ0EsU0FBUztBQUNQLGNBQU0sS0FBSyxlQUFlO0FBQzFCLFlBQUksR0FBSSxJQUFHLE9BQU87QUFBQSxNQUNwQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGNBQU0sS0FBSyxlQUFlO0FBQzFCLFlBQUksR0FBSSxJQUFHLGNBQWMsS0FBSztBQUFBLE1BQ2hDO0FBQUEsTUFDQSxZQUFZLE9BQWU7QUFDekIsY0FBTSxLQUFLLGVBQWU7QUFDMUIsWUFBSSxHQUFJLElBQUcsVUFBVSxPQUFPLEtBQUs7QUFBQSxNQUNuQztBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFBQSxFQUNoQjtBQUVBLE9BQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
