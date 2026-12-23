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

  // ../tmp/pf-build-phaser-shim-ibsfa2/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ibsfa2/phaser-global-shim.cjs"(exports, module) {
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
  var SFX_URLS = {
    ratchet: "assets/audio/sfx_ratchet.wav",
    launch: "assets/audio/sfx_launch.wav",
    splash: "assets/audio/sfx_splash.wav",
    stone_thud: "assets/audio/sfx_stone_thud.wav",
    rock_hit: "assets/audio/sfx_rock_hit.wav",
    victory: "assets/audio/sfx_victory.wav",
    ui_click: "assets/audio/sfx_ui_click.wav"
  };
  var AudioManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgm = null;
    unlocked = false;
    muted = false;
    lastRatchetMs = 0;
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
          this.preloadSfx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.bgm) {
        const audio = new Audio("assets/audio/bgm_renaissance.mp3");
        audio.loop = true;
        audio.volume = 0.28;
        this.bgm = audio;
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
      Object.keys(SFX_URLS).forEach((key) => {
        fetch(SFX_URLS[key]).then((res) => res.arrayBuffer()).then((arr) => ctx.decodeAudioData(arr)).then((buf) => {
          this.buffers.set(key, buf);
        }).catch(() => {
        });
      });
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgm) {
        if (muted) {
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
    playSfx(key, volume = 0.75, pitchRate = 1) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      if (key === "ratchet") {
        const now = performance.now();
        if (now - this.lastRatchetMs < 65) return;
        this.lastRatchetMs = now;
      }
      const buffer = this.buffers.get(key);
      if (!buffer) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = pitchRate;
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
  };

  // src/hud.ts
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing HUD element #${id}`);
    return el;
  }
  var HudController = class {
    scene;
    audio;
    showHint = true;
    hudTop = byId("hud-top");
    hudBottom = byId("hud-bottom");
    hintBanner = byId("hint-banner");
    titleOverlay = byId("title-overlay");
    resultOverlay = byId("result-overlay");
    levelNameEl = byId("hud-level-name");
    scoreEl = byId("hud-score");
    shotsEl = byId("hud-shots");
    valAngle = byId("val-angle");
    valSpeed = byId("val-speed");
    valVx = byId("val-vx");
    valVy = byId("val-vy");
    valTime = byId("val-time");
    sliderAngle = byId("slider-angle");
    sliderSpeed = byId("slider-speed");
    btnLaunch = byId("btn-launch");
    btnReset = byId("btn-reset");
    btnMute = byId("btn-mute");
    btnHint = byId("btn-hint");
    btnToggleVectors = byId("btn-toggle-vectors");
    btnToggleComp = byId("btn-toggle-comp");
    btnToggleRelease = byId("btn-toggle-release");
    resultTitle = byId("result-title");
    resultLevelScore = byId("result-level-score");
    resultTotalScore = byId("result-total-score");
    resultFlightTime = byId("result-flight-time");
    resultInsight = byId("result-insight");
    btnResultNext = byId("btn-result-next");
    constructor(scene, audio) {
      this.scene = scene;
      this.audio = audio;
      this.updateDevicePrompt();
      this.bindDomEvents();
      this.bindSceneEvents();
    }
    updateDevicePrompt() {
      const note = document.getElementById("title-controls-note");
      if (!note) return;
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      note.textContent = isCoarse ? "Drag trebuchet handle or adjust sliders \u2022 Tap LAUNCH to fire" : "Drag trebuchet handle or use sliders \u2022 Press Space to Launch";
    }
    bindDomEvents() {
      const btnStart = byId("btn-start");
      btnStart.addEventListener("click", () => this.handleStart());
      byId("btn-prev-level").addEventListener("click", () => {
        this.audio.unlock();
        this.resultOverlay.classList.remove("visible");
        this.scene.loadLevel(this.scene.levelIndex - 1);
      });
      byId("btn-next-level-nav").addEventListener("click", () => {
        this.audio.unlock();
        this.resultOverlay.classList.remove("visible");
        this.scene.loadLevel(this.scene.levelIndex + 1);
      });
      this.sliderAngle.addEventListener("input", () => {
        this.audio.unlock();
        this.scene.setAim(parseFloat(this.sliderAngle.value), this.scene.speed, true);
      });
      this.sliderSpeed.addEventListener("input", () => {
        this.audio.unlock();
        this.scene.setAim(this.scene.angleDeg, parseFloat(this.sliderSpeed.value), true);
      });
      byId("btn-angle-dec").addEventListener("click", () => {
        this.audio.unlock();
        this.scene.setAim(this.scene.angleDeg - 1, this.scene.speed, true);
      });
      byId("btn-angle-inc").addEventListener("click", () => {
        this.audio.unlock();
        this.scene.setAim(this.scene.angleDeg + 1, this.scene.speed, true);
      });
      byId("btn-speed-dec").addEventListener("click", () => {
        this.audio.unlock();
        this.scene.setAim(this.scene.angleDeg, this.scene.speed - 0.5, true);
      });
      byId("btn-speed-inc").addEventListener("click", () => {
        this.audio.unlock();
        this.scene.setAim(this.scene.angleDeg, this.scene.speed + 0.5, true);
      });
      byId("btn-flip-comp").addEventListener("click", () => {
        this.scene.flipComplementaryAngle();
      });
      this.btnToggleVectors.addEventListener("click", () => this.scene.toggleLiveVectors());
      this.btnToggleComp.addEventListener("click", () => this.scene.toggleCompArc());
      this.btnToggleRelease.addEventListener("click", () => this.scene.toggleReleaseToLaunch());
      this.btnMute.addEventListener("click", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "\u266A Off" : "\u266A On";
        this.btnMute.classList.toggle("active", !muted);
      });
      this.btnHint.addEventListener("click", () => {
        this.audio.unlock();
        this.showHint = !this.showHint;
        this.btnHint.classList.toggle("active", this.showHint);
        this.hintBanner.classList.toggle("visible", this.showHint && this.scene.screenState === "playing");
        this.audio.playSfx("ui_click", 0.5);
      });
      this.btnLaunch.addEventListener("click", () => this.scene.launch());
      this.btnReset.addEventListener("click", () => this.scene.resetShot());
      byId("btn-result-replay").addEventListener("click", () => {
        this.resultOverlay.classList.remove("visible");
        this.scene.screenState = "playing";
        this.scene.loadLevel(this.scene.levelIndex);
      });
      this.btnResultNext.addEventListener("click", () => {
        this.resultOverlay.classList.remove("visible");
        this.scene.screenState = "playing";
        if (this.scene.levelIndex >= 4) {
          this.scene.score = 0;
          this.scene.loadLevel(0);
        } else {
          this.scene.loadLevel(this.scene.levelIndex + 1);
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.scene.screenState === "title") {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.handleStart();
          }
          return;
        }
        if (this.scene.screenState === "level_complete") {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.btnResultNext.click();
          }
          return;
        }
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          this.scene.launch();
        } else if (e.code === "KeyR") {
          this.scene.resetShot();
        } else if (e.code === "KeyC") {
          this.scene.flipComplementaryAngle();
        } else if (e.code === "ArrowUp" || e.code === "KeyW") {
          e.preventDefault();
          this.scene.setAim(this.scene.angleDeg + 1, this.scene.speed, true);
        } else if (e.code === "ArrowDown" || e.code === "KeyS") {
          e.preventDefault();
          this.scene.setAim(this.scene.angleDeg - 1, this.scene.speed, true);
        } else if (e.code === "ArrowRight" || e.code === "KeyD") {
          e.preventDefault();
          this.scene.setAim(this.scene.angleDeg, this.scene.speed + 0.5, true);
        } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
          e.preventDefault();
          this.scene.setAim(this.scene.angleDeg, this.scene.speed - 0.5, true);
        }
      });
    }
    handleStart() {
      this.titleOverlay.classList.add("hidden");
      this.hudTop.classList.add("visible");
      this.hudBottom.classList.add("visible");
      this.hintBanner.classList.toggle("visible", this.showHint);
      this.scene.startGame();
    }
    bindSceneEvents() {
      this.scene.eventsBus.on("telemetry", (t) => {
        this.levelNameEl.textContent = `Lv ${t.levelIndex + 1}/${t.levelCount}: ${t.levelName}`;
        this.scoreEl.textContent = String(t.score);
        this.shotsEl.textContent = String(t.shots);
        this.valAngle.textContent = `${t.angleDeg.toFixed(1)}\xB0`;
        this.valSpeed.textContent = `${t.speed.toFixed(1)}`;
        this.valVx.textContent = `${t.vx.toFixed(1)}`;
        this.valVy.textContent = `${t.vy.toFixed(1)}`;
        this.valTime.textContent = `${t.flightTime.toFixed(2)}s`;
        this.sliderAngle.value = String(t.angleDeg);
        this.sliderSpeed.value = String(t.speed);
        this.btnLaunch.disabled = t.inFlight;
        this.btnLaunch.textContent = t.inFlight ? "FLYING" : "LAUNCH";
        this.btnToggleVectors.classList.toggle("active", t.showLiveVectors);
        this.btnToggleComp.classList.toggle("active", t.showCompArc);
        this.btnToggleRelease.classList.toggle("active", t.releaseToLaunch);
        this.hintBanner.textContent = t.hint;
      });
      this.scene.eventsBus.on("level_complete", (res) => {
        this.resultTitle.textContent = res.isFinalLevel ? "Grand Siege Mastered!" : "Supply Delivered!";
        this.resultLevelScore.textContent = `+${res.levelScore}`;
        this.resultTotalScore.textContent = String(res.totalScore);
        this.resultFlightTime.textContent = `${res.flightTime.toFixed(2)}s`;
        this.resultInsight.textContent = res.insight;
        this.btnResultNext.textContent = res.isFinalLevel ? "Play Again" : "Next Level";
        this.resultOverlay.classList.add("visible");
      });
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "trebuchet_arc_master_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    bestScore: 0,
    unlockedLevel: 0,
    muted: false
  };
  async function readRaw(key) {
    const pf = window.pillowfort?.storage;
    if (pf?.getItem) {
      try {
        const result = await Promise.race([
          pf.getItem(key),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return result;
      } catch {
        return memoryStore.get(key) ?? null;
      }
    }
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  async function writeRaw(key, value) {
    memoryStore.set(key, value);
    const pf = window.pillowfort?.storage;
    if (pf?.setItem) {
      try {
        await pf.setItem(key, value);
        return;
      } catch {
      }
    }
    try {
      window.localStorage.setItem(key, value);
    } catch {
    }
  }
  async function loadSaveData() {
    const raw = await readRaw(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    try {
      const parsed = JSON.parse(raw);
      return {
        bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
        unlockedLevel: typeof parsed.unlockedLevel === "number" ? parsed.unlockedLevel : 0,
        muted: typeof parsed.muted === "boolean" ? parsed.muted : false
      };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  async function persistSaveData(data) {
    await writeRaw(STORAGE_KEY, JSON.stringify(data));
  }

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/levels.ts
  var WORLD_W = 1400;
  var WORLD_H = 760;
  var LAUNCH_X = 195;
  var LAUNCH_Y = 530;
  var CLIFF_TOP_Y = 612;
  var CLIFF_END_X = 285;
  var PX_PER_M = 12;
  var GRAVITY = 9.81;
  var LEVELS = [
    {
      id: 1,
      name: "Canyon Wall",
      subtitle: "Complementary Angles & Flat Range",
      hint: "30\xB0 hits the wall! Try its complementary angle 60\xB0 (90\xB0 \u2212 30\xB0) \u2014 same speed & flat range, taller arc.",
      insight: "Complementary angles (like 30\xB0 and 60\xB0) produce the exact same flat horizontal range R = v\xB2 sin(2\u03B8) / g, while the steeper angle trades horizontal speed vx for greater vertical speed vy and longer flight time to clear tall obstacles!",
      defaultAngle: 30,
      defaultSpeed: 28,
      waterY: 556,
      waterStartX: 645,
      walls: [
        {
          x: 565,
          width: 82,
          topY: 325,
          bottomY: WORLD_H,
          hasBattlements: true
        }
      ],
      raft: {
        startX: 1025,
        // 830px = 69.2m from LAUNCH_X (exact flat range for v=28 at 30° and 60°!)
        minX: 1025,
        maxX: 1025,
        deckY: 530,
        // Exact same elevation as LAUNCH_Y for pure complementary-angle range!
        speed: 0,
        width: 146
      }
    },
    {
      id: 2,
      name: "Castle Moat",
      subtitle: "Leading a Moving Raft",
      hint: "Watch the flight time t and constant vx \u2014 launch early so the moving raft meets your bundle!",
      insight: "Because horizontal velocity vx = v cos \u03B8 stays constant throughout flight (no horizontal acceleration), you can predict exactly where a moving raft will be after flight time t!",
      defaultAngle: 52,
      defaultSpeed: 29,
      waterY: 608,
      waterStartX: 612,
      walls: [
        {
          x: 520,
          width: 92,
          topY: 355,
          bottomY: WORLD_H,
          hasBattlements: true
        }
      ],
      raft: {
        startX: 960,
        minX: 770,
        maxX: 1185,
        deckY: 582,
        speed: 78,
        width: 142
      }
    },
    {
      id: 3,
      name: "Rising Elevator",
      subtitle: "Timing Over Moving Barriers",
      hint: "The siege elevator raises and lowers the wall height. Time your shot or choose a higher vy arc!",
      insight: "Increasing launch angle \u03B8 raises vertical velocity vy = v sin \u03B8, giving higher peak altitude H = vy\xB2 / (2g) and longer flight time to arc safely over moving vertical barriers.",
      defaultAngle: 58,
      defaultSpeed: 30,
      waterY: 608,
      waterStartX: 695,
      walls: [
        {
          x: 602,
          width: 94,
          topY: 505,
          bottomY: WORLD_H,
          hasBattlements: false
        }
      ],
      elevator: {
        x: 610,
        width: 78,
        minTopY: 225,
        maxTopY: 460,
        periodSec: 5.2,
        phaseOffset: 0.4
      },
      raft: {
        startX: 1045,
        minX: 930,
        maxX: 1170,
        deckY: 582,
        speed: 55,
        width: 140
      }
    },
    {
      id: 4,
      name: "Rockfall Gorge",
      subtitle: "Dodging Falling Boulders",
      hint: "Falling boulders knock bundles off course! Adjust flight time or launch between rockfalls.",
      insight: "Lower launch angles have larger vx and shorter flight time t, letting your bundle dart through tight timing windows before hazards arrive!",
      defaultAngle: 50,
      defaultSpeed: 31,
      waterY: 608,
      waterStartX: 575,
      walls: [
        {
          x: 492,
          width: 84,
          topY: 385,
          bottomY: WORLD_H,
          hasBattlements: true
        }
      ],
      rockSpawners: [
        {
          x: 745,
          intervalSec: 3.1,
          initialDelaySec: 0.6,
          fallSpeed: 125,
          radius: 28
        },
        {
          x: 920,
          intervalSec: 3.7,
          initialDelaySec: 2,
          fallSpeed: 135,
          radius: 26
        }
      ],
      raft: {
        startX: 1060,
        minX: 910,
        maxX: 1210,
        deckY: 582,
        speed: 72,
        width: 138
      }
    },
    {
      id: 5,
      name: "Grand Siege",
      subtitle: "Master of the Trebuchet",
      hint: "Combine angle mastery and timing to clear the castle wall, rising elevator, and falling boulders!",
      insight: "You mastered 2D projectile motion! By decomposing launch velocity into independent horizontal (vx = v cos \u03B8) and vertical (vy = v sin \u03B8 \u2212 gt) components, every obstacle can be solved.",
      defaultAngle: 62,
      defaultSpeed: 32,
      waterY: 608,
      waterStartX: 540,
      walls: [
        {
          x: 455,
          width: 85,
          topY: 360,
          bottomY: WORLD_H,
          hasBattlements: true
        },
        {
          x: 702,
          width: 84,
          topY: 515,
          bottomY: WORLD_H,
          hasBattlements: false
        }
      ],
      elevator: {
        x: 708,
        width: 72,
        minTopY: 235,
        maxTopY: 465,
        periodSec: 4.8,
        phaseOffset: 1.1
      },
      rockSpawners: [
        {
          x: 885,
          intervalSec: 3,
          initialDelaySec: 1,
          fallSpeed: 140,
          radius: 27
        }
      ],
      raft: {
        startX: 1095,
        minX: 965,
        maxX: 1235,
        deckY: 582,
        speed: 86,
        width: 136
      }
    }
  ];

  // src/physics.ts
  function degToRad(deg) {
    return deg * Math.PI / 180;
  }
  function radToDeg(rad) {
    return rad * 180 / Math.PI;
  }
  function decomposeVelocity(speed, angleDeg) {
    const rad = degToRad(angleDeg);
    return {
      vx: speed * Math.cos(rad),
      vy: speed * Math.sin(rad)
    };
  }
  function complementaryAngle(angleDeg) {
    return Math.max(5, Math.min(85, 90 - angleDeg));
  }
  function flatFlightTime(speed, angleDeg) {
    const { vy } = decomposeVelocity(speed, angleDeg);
    return Math.max(0, 2 * vy / GRAVITY);
  }
  function flightTimeToElevation(speed, angleDeg, launchY, targetY) {
    const { vy } = decomposeVelocity(speed, angleDeg);
    const deltaY = (launchY - targetY) / PX_PER_M;
    const disc = vy * vy - 2 * GRAVITY * deltaY;
    if (disc < 0) return flatFlightTime(speed, angleDeg);
    return (vy + Math.sqrt(disc)) / GRAVITY;
  }
  function flatRangePx(speed, angleDeg) {
    const rad = degToRad(angleDeg);
    const rangeM = speed * speed * Math.sin(2 * rad) / GRAVITY;
    return rangeM * PX_PER_M;
  }
  function sampleTrajectory(launchX, launchY, speed, angleDeg, dtStep = 0.12, maxTime = 9) {
    const { vx, vy } = decomposeVelocity(speed, angleDeg);
    const pts = [];
    for (let t = dtStep; t <= maxTime; t += dtStep) {
      const x = launchX + vx * t * PX_PER_M;
      const y = launchY - (vy * t - 0.5 * GRAVITY * t * t) * PX_PER_M;
      pts.push({ x, y, t });
      if (x > WORLD_W + 60 || y > WORLD_H + 40) break;
    }
    return pts;
  }
  function circleIntersectsRect(cx, cy, radius, rx, ry, rw, rh) {
    const closestX = Math.max(rx, Math.min(cx, rx + rw));
    const closestY = Math.max(ry, Math.min(cy, ry + rh));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= radius * radius;
  }

  // src/scenes/GameScene.ts
  var VEC_SCALE = 4.6;
  var LIVE_VEC_SCALE = 3.2;
  var BUNDLE_RADIUS = 17;
  var GameScene = class extends import_phaser.default.Scene {
    eventsBus = new eventemitter3_default();
    audio;
    // Game state
    screenState = "title";
    levelIndex = 0;
    score = 0;
    shots = 0;
    angleDeg = 30;
    speed = 28;
    showLiveVectors = true;
    showCompArc = true;
    releaseToLaunch = false;
    isPaused = false;
    // World & time
    level;
    simTime = 0;
    raftX = 1e3;
    raftDir = 1;
    elevatorTopY = 400;
    spawnerTimers = [];
    rocks = [];
    particles = [];
    // Trebuchet swing state
    swingState = "idle";
    swingProgress = 0;
    // 0..1
    // Projectile state
    projActive = false;
    projLanded = false;
    projLandOffsetX = 0;
    projX = LAUNCH_X;
    projY = LAUNCH_Y;
    projVx = 0;
    // m/s
    projVy = 0;
    // m/s (Y-up)
    projFlightTime = 0;
    projDeflected = false;
    projTrail = [];
    projTrailAccum = 0;
    launchAngleSnapshot = 30;
    launchSpeedSnapshot = 28;
    // Input / dragging
    isDragging = false;
    lastRatchetAngle = 30;
    lastRatchetSpeed = 28;
    padCooldown = 0;
    // Display objects
    bgSky;
    worldGroup;
    cliffTile;
    trebuchetBase;
    engineerSprite;
    engineerBaseY = CLIFF_TOP_Y;
    engineerJumpT = 0;
    raftSprite;
    bundleSprite;
    wallObjects = [];
    elevatorTile = null;
    elevatorCapGfx = null;
    waterGfx;
    trebuchetArmGfx;
    arcGfx;
    vectorGfx;
    particleGfx;
    aimHandleGfx;
    // Crisp vector labels
    lblV;
    lblVx;
    lblVy;
    lblTheta;
    lblComp;
    lblLiveVx;
    lblLiveVy;
    resizeHandler;
    constructor() {
      super("GameScene");
    }
    setAudioManager(audio) {
      this.audio = audio;
    }
    init() {
      this.isDragging = false;
      this.projActive = false;
      this.projLanded = false;
      this.swingState = "idle";
      this.swingProgress = 0;
      this.rocks = [];
      this.particles = [];
      this.wallObjects = [];
    }
    preload() {
      this.load.image("canyon_sky", "assets/backgrounds/canyon_sky.png");
      this.load.image("stone_wall_tile", "assets/sprites/stone_wall_tile.png");
      this.load.image("canyon_ground_tile", "assets/sprites/canyon_ground_tile.png");
      this.load.image("engineer", "assets/sprites/engineer.png");
      this.load.image("trebuchet_base", "assets/sprites/trebuchet_base.png");
      this.load.image("supply_bundle", "assets/sprites/supply_bundle.png");
      this.load.image("raft", "assets/sprites/raft.png");
      this.load.image("falling_rock", "assets/sprites/falling_rock.png");
    }
    create() {
      this.worldGroup = this.add.container(0, 0);
      this.bgSky = this.add.image(WORLD_W / 2, WORLD_H / 2, "canyon_sky").setDisplaySize(WORLD_W + 240, WORLD_H + 140).setDepth(0);
      this.add.tileSprite(CLIFF_END_X - 4, CLIFF_TOP_Y + 24, 420, WORLD_H - CLIFF_TOP_Y + 60, "canyon_ground_tile").setOrigin(0, 0).setTileScale(0.3, 0.3).setTint(10187346).setDepth(2.5);
      this.cliffTile = this.add.tileSprite(0, CLIFF_TOP_Y, CLIFF_END_X, WORLD_H - CLIFF_TOP_Y + 80, "canyon_ground_tile").setOrigin(0, 0).setTileScale(0.32, 0.32).setDepth(3);
      const cliffRim = this.add.graphics().setDepth(4);
      cliffRim.fillStyle(8163139, 1);
      cliffRim.fillRoundedRect(-10, CLIFF_TOP_Y - 5, CLIFF_END_X + 12, 12, 4);
      cliffRim.lineStyle(3, 3875603, 1);
      cliffRim.strokeRect(-10, CLIFF_TOP_Y, CLIFF_END_X + 10, WORLD_H - CLIFF_TOP_Y + 80);
      this.waterGfx = this.add.graphics().setDepth(5);
      this.engineerBaseY = CLIFF_TOP_Y + 2;
      this.engineerSprite = this.add.image(66, this.engineerBaseY, "engineer").setOrigin(0.5, 1).setScale(0.36).setDepth(7);
      this.trebuchetArmGfx = this.add.graphics().setDepth(8);
      this.trebuchetBase = this.add.image(168, CLIFF_TOP_Y + 4, "trebuchet_base").setOrigin(0.5, 0.96).setScale(0.46).setDepth(9);
      this.raftSprite = this.add.image(1e3, 560, "raft").setOrigin(0.5, 0.65).setScale(0.42).setDepth(10);
      this.bundleSprite = this.add.image(LAUNCH_X, LAUNCH_Y, "supply_bundle").setOrigin(0.5, 0.5).setScale(0.145).setDepth(12);
      this.arcGfx = this.add.graphics().setDepth(13);
      this.vectorGfx = this.add.graphics().setDepth(14);
      this.aimHandleGfx = this.add.graphics().setDepth(15);
      this.particleGfx = this.add.graphics().setDepth(16);
      const makeLabel = (color, bg = "rgba(250, 242, 223, 0.9)") => this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color,
        backgroundColor: bg,
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5).setDepth(18);
      this.lblV = makeLabel("#8a5200");
      this.lblVx = makeLabel("#1a5599");
      this.lblVy = makeLabel("#a8281e");
      this.lblTheta = makeLabel("#3b2313");
      this.lblComp = makeLabel("#136962", "rgba(235, 250, 248, 0.92)");
      this.lblLiveVx = makeLabel("#1a5599");
      this.lblLiveVy = makeLabel("#a8281e");
      this.loadLevel(0, false);
      this.setupPointerControls();
      this.updateCameraLayout();
      this.resizeHandler = () => this.updateCameraLayout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.eventsBus.emit("scene_ready");
    }
    updateCameraLayout() {
      const cam = this.cameras.main;
      if (!cam) return;
      const vw = this.scale.width;
      const vh = this.scale.height;
      if (vw <= 0 || vh <= 0) return;
      const zoomX = vw / WORLD_W;
      const zoomY = vh / WORLD_H;
      const zoom = Math.min(zoomX, zoomY);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_W / 2, WORLD_H / 2 + 12);
    }
    setupPointerControls() {
      this.input.on("pointerdown", (pointer) => {
        if (this.screenState !== "playing" || this.projActive || this.swingState !== "idle") return;
        this.audio?.unlock();
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const { vx, vy } = decomposeVelocity(this.speed, this.angleDeg);
        const handleX = LAUNCH_X + vx * VEC_SCALE;
        const handleY = LAUNCH_Y - vy * VEC_SCALE;
        const distToHandle = import_phaser.default.Math.Distance.Between(worldPt.x, worldPt.y, handleX, handleY);
        const distToLaunch = import_phaser.default.Math.Distance.Between(worldPt.x, worldPt.y, LAUNCH_X, LAUNCH_Y);
        if (distToHandle < 95 || distToLaunch < 260) {
          this.isDragging = true;
          this.updateAimFromWorldPoint(worldPt.x, worldPt.y);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDragging || !pointer.isDown) return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.updateAimFromWorldPoint(worldPt.x, worldPt.y);
      });
      this.input.on("pointerup", () => {
        if (!this.isDragging) return;
        this.isDragging = false;
        if (this.releaseToLaunch && this.screenState === "playing" && !this.projActive) {
          this.launch();
        }
      });
    }
    updateAimFromWorldPoint(wx, wy) {
      const dx = Math.max(14, wx - LAUNCH_X);
      const dy = Math.max(10, LAUNCH_Y - wy);
      const angle = import_phaser.default.Math.Clamp(radToDeg(Math.atan2(dy, dx)), 5, 85);
      const dist = Math.hypot(dx, dy);
      const spd = import_phaser.default.Math.Clamp(dist / VEC_SCALE, 12, 38);
      const snappedAngle = Math.round(angle * 2) / 2;
      const snappedSpeed = Math.round(spd * 2) / 2;
      this.setAim(snappedAngle, snappedSpeed, true);
    }
    startGame() {
      this.audio?.unlock();
      this.audio?.playSfx("ui_click", 0.7);
      this.screenState = "playing";
      this.score = 0;
      this.loadLevel(0, false);
      this.emitTelemetry();
    }
    loadLevel(index, playClick = true) {
      this.levelIndex = (index % LEVELS.length + LEVELS.length) % LEVELS.length;
      this.level = LEVELS[this.levelIndex];
      this.shots = 0;
      this.angleDeg = this.level.defaultAngle;
      this.speed = this.level.defaultSpeed;
      this.lastRatchetAngle = this.angleDeg;
      this.lastRatchetSpeed = this.speed;
      this.raftX = this.level.raft.startX;
      this.raftDir = 1;
      this.simTime = 0;
      this.elevatorTopY = this.level.elevator ? this.level.elevator.maxTopY : 450;
      this.wallObjects.forEach((obj) => obj.destroy());
      this.wallObjects = [];
      if (this.elevatorTile) {
        this.elevatorTile.destroy();
        this.elevatorTile = null;
      }
      if (this.elevatorCapGfx) {
        this.elevatorCapGfx.destroy();
        this.elevatorCapGfx = null;
      }
      this.rocks.forEach((r) => r.sprite.destroy());
      this.rocks = [];
      this.spawnerTimers = (this.level.rockSpawners ?? []).map((s) => s.initialDelaySec);
      for (const w of this.level.walls) {
        const h = w.bottomY - w.topY;
        const tile = this.add.tileSprite(w.x, w.topY, w.width, h, "stone_wall_tile").setOrigin(0, 0).setTileScale(0.24, 0.24).setDepth(6);
        this.wallObjects.push(tile);
        const frame = this.add.graphics().setDepth(6.5);
        frame.lineStyle(3, 3875603, 1);
        frame.strokeRect(w.x, w.topY, w.width, h);
        frame.fillStyle(15254660, 1);
        frame.fillRect(w.x - 4, w.topY - 6, w.width + 8, 10);
        frame.lineStyle(2.5, 3875603, 1);
        frame.strokeRect(w.x - 4, w.topY - 6, w.width + 8, 10);
        if (w.hasBattlements) {
          const merlonW = 20;
          const count = Math.max(2, Math.floor(w.width / 28));
          const spacing = (w.width - count * merlonW) / Math.max(1, count - 1);
          for (let i = 0; i < count; i++) {
            const mx = w.x + i * (merlonW + spacing);
            frame.fillStyle(14529390, 1);
            frame.fillRect(mx, w.topY - 22, merlonW, 16);
            frame.strokeRect(mx, w.topY - 22, merlonW, 16);
          }
        }
        this.wallObjects.push(frame);
      }
      if (this.level.elevator) {
        const elev = this.level.elevator;
        const guide = this.add.graphics().setDepth(5.5);
        guide.lineStyle(4, 6044193, 0.65);
        guide.lineBetween(elev.x + 8, elev.minTopY - 26, elev.x + 8, WORLD_H);
        guide.lineBetween(elev.x + elev.width - 8, elev.minTopY - 26, elev.x + elev.width - 8, WORLD_H);
        guide.fillStyle(7225891, 1);
        guide.fillRect(elev.x - 6, elev.minTopY - 34, elev.width + 12, 12);
        guide.lineStyle(2, 3875603, 1);
        guide.strokeRect(elev.x - 6, elev.minTopY - 34, elev.width + 12, 12);
        this.wallObjects.push(guide);
        this.elevatorTile = this.add.tileSprite(elev.x, this.elevatorTopY, elev.width, WORLD_H - this.elevatorTopY, "stone_wall_tile").setOrigin(0, 0).setTileScale(0.22, 0.22).setTint(14206112).setDepth(6.2);
        this.elevatorCapGfx = this.add.graphics().setDepth(6.7);
      }
      this.resetShot(false);
      if (playClick) {
        this.audio?.playSfx("ui_click", 0.6);
      }
      this.emitTelemetry();
    }
    setAim(angleDeg, speed, playRatchet = true) {
      const nextAngle = import_phaser.default.Math.Clamp(Math.round(angleDeg * 2) / 2, 5, 85);
      const nextSpeed = import_phaser.default.Math.Clamp(Math.round(speed * 2) / 2, 12, 38);
      if (nextAngle === this.angleDeg && nextSpeed === this.speed) return;
      this.angleDeg = nextAngle;
      this.speed = nextSpeed;
      if (playRatchet && (Math.abs(this.angleDeg - this.lastRatchetAngle) >= 1.5 || Math.abs(this.speed - this.lastRatchetSpeed) >= 1)) {
        this.lastRatchetAngle = this.angleDeg;
        this.lastRatchetSpeed = this.speed;
        const pitch = 0.85 + (this.angleDeg + this.speed) / 130 * 0.35;
        this.audio?.playSfx("ratchet", 0.45, pitch);
      }
      this.emitTelemetry();
    }
    flipComplementaryAngle() {
      if (this.projActive || this.swingState !== "idle") return;
      this.audio?.unlock();
      const comp = complementaryAngle(this.angleDeg);
      this.setAim(comp, this.speed, false);
      this.audio?.playSfx("ratchet", 0.65, 1.15);
    }
    toggleLiveVectors() {
      this.showLiveVectors = !this.showLiveVectors;
      this.audio?.playSfx("ui_click", 0.5);
      this.emitTelemetry();
    }
    toggleCompArc() {
      this.showCompArc = !this.showCompArc;
      this.audio?.playSfx("ui_click", 0.5);
      this.emitTelemetry();
    }
    toggleReleaseToLaunch() {
      this.releaseToLaunch = !this.releaseToLaunch;
      this.audio?.playSfx("ui_click", 0.5);
      this.emitTelemetry();
    }
    launch() {
      if (this.screenState !== "playing" || this.projActive || this.swingState !== "idle") return;
      this.audio?.unlock();
      this.audio?.playSfx("launch", 0.82);
      this.shots += 1;
      this.projLanded = false;
      this.projDeflected = false;
      this.projTrail = [];
      this.projTrailAccum = 0;
      this.launchAngleSnapshot = this.angleDeg;
      this.launchSpeedSnapshot = this.speed;
      this.swingState = "swinging";
      this.swingProgress = 0;
      this.emitTelemetry();
    }
    resetShot(playSound = true) {
      this.projActive = false;
      this.projLanded = false;
      this.projDeflected = false;
      this.projFlightTime = 0;
      this.projX = LAUNCH_X;
      this.projY = LAUNCH_Y;
      this.projVx = 0;
      this.projVy = 0;
      this.projTrail = [];
      this.swingState = "idle";
      this.swingProgress = 0;
      this.bundleSprite.setVisible(true).setRotation(0);
      if (this.screenState === "level_complete") {
        this.screenState = "playing";
      }
      if (playSound) {
        this.audio?.playSfx("ui_click", 0.55);
      }
      this.emitTelemetry();
    }
    update(_time, delta) {
      if (this.isPaused) return;
      const clampedDt = Math.min(delta / 1e3, 0.05);
      this.pollHardwareGamepad(clampedDt);
      this.stepSimulation(clampedDt);
    }
    stepSimulation(totalSeconds) {
      const fixedDt = 1 / 60;
      let remaining = totalSeconds;
      while (remaining > 1e-4) {
        const dt = Math.min(remaining, fixedDt);
        this.stepFixed(dt);
        remaining -= dt;
      }
      this.renderFrame();
    }
    stepFixed(dt) {
      this.simTime += dt;
      const raftCfg = this.level.raft;
      if (raftCfg.speed > 0 && raftCfg.maxX > raftCfg.minX) {
        this.raftX += this.raftDir * raftCfg.speed * dt;
        if (this.raftX >= raftCfg.maxX) {
          this.raftX = raftCfg.maxX;
          this.raftDir = -1;
        } else if (this.raftX <= raftCfg.minX) {
          this.raftX = raftCfg.minX;
          this.raftDir = 1;
        }
      }
      if (this.level.elevator) {
        const elev = this.level.elevator;
        const mid = (elev.minTopY + elev.maxTopY) / 2;
        const amp = (elev.maxTopY - elev.minTopY) / 2;
        const phase = this.simTime / elev.periodSec * Math.PI * 2 + (elev.phaseOffset ?? 0);
        this.elevatorTopY = mid + Math.sin(phase) * amp;
      }
      if (this.level.rockSpawners && this.screenState !== "title") {
        this.level.rockSpawners.forEach((spawner, idx) => {
          this.spawnerTimers[idx] -= dt;
          if (this.spawnerTimers[idx] <= 0) {
            this.spawnerTimers[idx] = spawner.intervalSec;
            this.spawnRock(spawner.x, spawner.fallSpeed, spawner.radius);
          }
        });
      }
      for (let i = this.rocks.length - 1; i >= 0; i--) {
        const rock = this.rocks[i];
        rock.vy += GRAVITY * PX_PER_M * 0.55 * dt;
        rock.y += rock.vy * dt;
        rock.sprite.setPosition(rock.x, rock.y);
        rock.sprite.rotation += rock.rotSpeed * dt;
        if (this.projActive && !rock.hitBundle) {
          const dist = import_phaser.default.Math.Distance.Between(this.projX, this.projY, rock.x, rock.y);
          if (dist < rock.radius + BUNDLE_RADIUS) {
            rock.hitBundle = true;
            this.projDeflected = true;
            this.projVx = this.projVx * 0.35 - 5.5;
            this.projVy = Math.min(this.projVy, 2) - 8.5;
            this.audio?.playSfx("rock_hit", 0.85);
            this.spawnBurst(this.projX, this.projY, 13139268, 16, 170);
            this.cameras.main.shake(160, 6e-3);
          }
        }
        if (rock.y >= this.level.waterY + 12) {
          this.spawnBurst(rock.x, this.level.waterY, 9230830, 10, 120);
          rock.sprite.destroy();
          this.rocks.splice(i, 1);
        }
      }
      if (this.swingState === "swinging") {
        this.swingProgress += dt / 0.22;
        if (this.swingProgress >= 1) {
          this.swingProgress = 1;
          this.swingState = "followthrough";
          this.releaseProjectile();
        }
      } else if (this.swingState === "followthrough") {
        this.swingProgress = Math.max(0, this.swingProgress - dt * 1.4);
        if (this.swingProgress <= 0 && !this.projActive) {
          this.swingState = "idle";
        }
      }
      if (this.projActive) {
        const prevY = this.projY;
        this.projFlightTime += dt;
        this.projVy -= GRAVITY * dt;
        this.projX += this.projVx * PX_PER_M * dt;
        this.projY -= this.projVy * PX_PER_M * dt;
        this.bundleSprite.rotation += 4.2 * dt;
        this.projTrailAccum += dt;
        if (this.projTrailAccum >= 0.07) {
          this.projTrailAccum = 0;
          this.projTrail.push({ x: this.projX, y: this.projY });
          if (this.projTrail.length > 140) this.projTrail.shift();
        }
        this.checkProjectileCollisions(prevY);
        this.emitTelemetry();
      } else if (this.projLanded) {
        this.projX = this.raftX + this.projLandOffsetX;
        this.projY = this.level.raft.deckY - BUNDLE_RADIUS + Math.sin(this.simTime * 3.2) * 2.5;
      }
      if (this.engineerJumpT > 0) {
        this.engineerJumpT = Math.max(0, this.engineerJumpT - dt);
        const jumpArc = Math.sin(this.engineerJumpT / 0.55 * Math.PI);
        this.engineerSprite.setY(this.engineerBaseY - Math.max(0, jumpArc) * 24);
      } else {
        this.engineerSprite.setY(this.engineerBaseY);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }
    releaseProjectile() {
      const { vx, vy } = decomposeVelocity(this.launchSpeedSnapshot, this.launchAngleSnapshot);
      this.projActive = true;
      this.projX = LAUNCH_X;
      this.projY = LAUNCH_Y;
      this.projVx = vx;
      this.projVy = vy;
      this.projFlightTime = 0;
      this.projTrail = [{ x: LAUNCH_X, y: LAUNCH_Y }];
      this.spawnBurst(LAUNCH_X, LAUNCH_Y, 15915424, 8, 90);
      this.emitTelemetry();
    }
    checkProjectileCollisions(prevY) {
      const raft = this.level.raft;
      const deckLeft = this.raftX - raft.width / 2;
      const deckRight = this.raftX + raft.width / 2;
      const deckSurfaceY = raft.deckY - BUNDLE_RADIUS + 4;
      if (this.projVy <= 0 && this.projX >= deckLeft - 4 && this.projX <= deckRight + 4 && prevY <= deckSurfaceY + 18 && this.projY >= deckSurfaceY - 4 && this.projY <= deckSurfaceY + 34) {
        this.handleRaftLanding();
        return;
      }
      for (const w of this.level.walls) {
        if (circleIntersectsRect(this.projX, this.projY, BUNDLE_RADIUS, w.x, w.topY, w.width, w.bottomY - w.topY)) {
          this.handleMiss("stone_thud", 14201980);
          return;
        }
      }
      if (this.level.elevator) {
        const elev = this.level.elevator;
        if (circleIntersectsRect(
          this.projX,
          this.projY,
          BUNDLE_RADIUS,
          elev.x,
          this.elevatorTopY,
          elev.width,
          WORLD_H - this.elevatorTopY
        )) {
          this.handleMiss("stone_thud", 13212770);
          return;
        }
      }
      if (this.projX >= this.level.waterStartX - 10 && this.projY >= this.level.waterY) {
        this.handleMiss("splash", 8377579);
        return;
      }
      if (this.projX < this.level.waterStartX && this.projY >= CLIFF_TOP_Y - BUNDLE_RADIUS && this.projFlightTime > 0.25 || this.projY > WORLD_H + 30 || this.projX > WORLD_W + 60 || this.projX < -40) {
        this.handleMiss("stone_thud", 13141072);
      }
    }
    handleRaftLanding() {
      this.projActive = false;
      this.projLanded = true;
      this.projLandOffsetX = import_phaser.default.Math.Clamp(
        this.projX - this.raftX,
        -this.level.raft.width * 0.36,
        this.level.raft.width * 0.36
      );
      this.bundleSprite.setRotation(0);
      this.engineerJumpT = 0.55;
      this.audio?.playSfx("victory", 0.85);
      this.spawnBurst(this.projX, this.level.raft.deckY - 12, 15909449, 22, 200);
      this.spawnBurst(this.projX, this.level.raft.deckY - 12, 14239287, 14, 180);
      const centerAccuracy = Math.max(0, 1 - Math.abs(this.projLandOffsetX) / (this.level.raft.width / 2));
      const shotBonus = Math.max(100, 450 - (this.shots - 1) * 75);
      const levelScore = Math.round(shotBonus + centerAccuracy * 150);
      this.score += levelScore;
      this.screenState = "level_complete";
      const result = {
        levelIndex: this.levelIndex,
        isFinalLevel: this.levelIndex >= LEVELS.length - 1,
        levelScore,
        totalScore: this.score,
        flightTime: this.projFlightTime,
        insight: this.level.insight,
        angleDeg: this.launchAngleSnapshot,
        speed: this.launchSpeedSnapshot
      };
      this.emitTelemetry();
      this.eventsBus.emit("level_complete", result);
    }
    handleMiss(sfx, color) {
      this.projActive = false;
      this.audio?.playSfx(sfx, 0.8);
      this.spawnBurst(this.projX, Math.min(this.projY, this.level.waterY), color, 18, 175);
      this.bundleSprite.setVisible(false);
      this.cameras.main.shake(120, 4e-3);
      this.emitTelemetry();
    }
    spawnRock(x, fallSpeed, radius) {
      const sprite = this.add.image(x, -30, "falling_rock").setScale(radius * 2 / 245).setDepth(11);
      this.rocks.push({
        sprite,
        x,
        y: -30,
        vy: fallSpeed,
        radius,
        rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 1.4),
        hitBundle: false
      });
      this.spawnBurst(x, 12, 14198899, 8, 70);
    }
    spawnBurst(x, y, color, count, speedMax) {
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI * Math.random();
        const spd = 45 + Math.random() * speedMax;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          size: 3 + Math.random() * 4.5,
          color,
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9,
          gravity: 340
        });
      }
    }
    pollHardwareGamepad(dt) {
      if (this.screenState !== "playing") return;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad) return;
      this.padCooldown = Math.max(0, this.padCooldown - dt);
      const axisX = pad.axes[0] ?? 0;
      const axisY = pad.axes[1] ?? 0;
      if (Math.abs(axisY) > 0.25 && !this.projActive) {
        this.setAim(this.angleDeg - axisY * 32 * dt, this.speed, true);
      }
      if (Math.abs(axisX) > 0.25 && !this.projActive) {
        this.setAim(this.angleDeg, this.speed + axisX * 14 * dt, true);
      }
      if (pad.buttons[0]?.pressed && this.padCooldown <= 0) {
        this.padCooldown = 0.35;
        this.launch();
      } else if (pad.buttons[1]?.pressed && this.padCooldown <= 0) {
        this.padCooldown = 0.35;
        this.resetShot();
      } else if (pad.buttons[2]?.pressed && this.padCooldown <= 0) {
        this.padCooldown = 0.35;
        this.flipComplementaryAngle();
      }
    }
    renderFrame() {
      this.drawWater();
      this.drawElevator();
      this.drawTrebuchetArm();
      this.updateRaftAndBundle();
      this.drawArcsAndVectors();
      this.drawParticles();
    }
    drawWater() {
      const g = this.waterGfx;
      g.clear();
      const wy = this.level.waterY;
      const wx = this.level.waterStartX;
      const ww = WORLD_W - wx + 120;
      g.lineStyle(2.5, 3875603, 0.7);
      g.lineBetween(CLIFF_END_X, CLIFF_TOP_Y + 24, wx, CLIFF_TOP_Y + 24);
      g.fillStyle(2652310, 0.92);
      g.fillRect(wx, wy, ww, WORLD_H - wy + 90);
      g.fillStyle(3841464, 0.78);
      g.fillRect(wx, wy, ww, 32);
      g.lineStyle(2.5, 12119799, 0.72);
      for (let row = 0; row < 4; row++) {
        const ry = wy + 12 + row * 28;
        const offset = (this.simTime * (22 + row * 8) + row * 55) % 90;
        for (let x = wx + 10 + offset; x < WORLD_W + 40; x += 90) {
          g.beginPath();
          g.moveTo(x, ry);
          g.lineTo(x + 34, ry + Math.sin(this.simTime * 2.5 + x * 0.03) * 2);
          g.strokePath();
        }
      }
      g.lineStyle(3, 14415868, 0.9);
      g.beginPath();
      for (let x = wx; x <= WORLD_W + 60; x += 24) {
        const sy = wy + Math.sin(this.simTime * 3 + x * 0.04) * 2.5;
        if (x === wx) g.moveTo(x, sy);
        else g.lineTo(x, sy);
      }
      g.strokePath();
    }
    drawElevator() {
      if (!this.level.elevator || !this.elevatorTile || !this.elevatorCapGfx) return;
      const elev = this.level.elevator;
      const topY = this.elevatorTopY;
      this.elevatorTile.setPosition(elev.x, topY);
      this.elevatorTile.setSize(elev.width, WORLD_H - topY + 40);
      const g = this.elevatorCapGfx;
      g.clear();
      g.lineStyle(3, 3875603, 1);
      g.strokeRect(elev.x, topY, elev.width, WORLD_H - topY);
      g.fillStyle(9328171, 1);
      g.fillRect(elev.x - 5, topY - 8, elev.width + 10, 14);
      g.strokeRect(elev.x - 5, topY - 8, elev.width + 10, 14);
      g.lineStyle(2.5, 6044193, 0.9);
      g.lineBetween(elev.x + 14, elev.minTopY - 22, elev.x + 14, topY - 8);
      g.lineBetween(elev.x + elev.width - 14, elev.minTopY - 22, elev.x + elev.width - 14, topY - 8);
    }
    drawTrebuchetArm() {
      const g = this.trebuchetArmGfx;
      g.clear();
      const pivotX = 168;
      const pivotY = CLIFF_TOP_Y - 102;
      const restArmDeg = -148 + (this.angleDeg - 45) * 0.25;
      const fireArmDeg = -32;
      const armDeg = import_phaser.default.Math.Linear(restArmDeg, fireArmDeg, this.swingProgress);
      const armRad = degToRad(armDeg);
      const longLen = 88;
      const shortLen = 36;
      const tailX = pivotX + Math.cos(armRad) * longLen;
      const tailY = pivotY + Math.sin(armRad) * longLen;
      const headX = pivotX - Math.cos(armRad) * shortLen;
      const headY = pivotY - Math.sin(armRad) * shortLen;
      const cwDrop = 26;
      const cwX = headX;
      const cwY = headY + cwDrop;
      g.lineStyle(3, 3875603, 1);
      g.lineBetween(headX, headY, cwX, cwY - 10);
      g.fillStyle(7225891, 1);
      g.fillRoundedRect(cwX - 16, cwY - 10, 32, 28, 4);
      g.strokeRoundedRect(cwX - 16, cwY - 10, 32, 28, 4);
      g.fillStyle(4933444, 1);
      g.fillRect(cwX - 16, cwY - 2, 32, 5);
      g.fillRect(cwX - 16, cwY + 8, 32, 5);
      g.lineStyle(11, 3875603, 1);
      g.lineBetween(headX, headY, tailX, tailY);
      g.lineStyle(7, 12089917, 1);
      g.lineBetween(headX, headY, tailX, tailY);
      g.fillStyle(5393480, 1);
      g.fillCircle(pivotX, pivotY, 8);
      g.lineStyle(2, 2759184, 1);
      g.strokeCircle(pivotX, pivotY, 8);
      if (!this.projActive && !this.projLanded && this.bundleSprite.visible) {
        const slingX = import_phaser.default.Math.Linear(tailX + 8, LAUNCH_X, this.swingProgress);
        const slingY = import_phaser.default.Math.Linear(tailY + 20, LAUNCH_Y, this.swingProgress);
        g.lineStyle(2.5, 6044193, 0.95);
        g.lineBetween(tailX, tailY, slingX, slingY);
        this.bundleSprite.setPosition(slingX, slingY);
      }
    }
    updateRaftAndBundle() {
      const bob = Math.sin(this.simTime * 3.2) * 2.5;
      this.raftSprite.setPosition(this.raftX, this.level.raft.deckY + 8 + bob);
      if (this.projActive || this.projLanded) {
        this.bundleSprite.setPosition(this.projX, this.projY);
      }
    }
    drawArcsAndVectors() {
      const arc = this.arcGfx;
      const vec = this.vectorGfx;
      const handle = this.aimHandleGfx;
      arc.clear();
      vec.clear();
      handle.clear();
      const showAimGuides = !this.projActive && !this.projLanded && this.swingState === "idle";
      const isPlaying = this.screenState === "playing";
      arc.lineStyle(1.5, 3875603, 0.22);
      for (let x = LAUNCH_X; x < WORLD_W - 60; x += 18) {
        arc.lineBetween(x, LAUNCH_Y, x + 9, LAUNCH_Y);
      }
      const bob = Math.sin(this.simTime * 3.2) * 2.5;
      const targetY = this.level.raft.deckY + bob;
      arc.lineStyle(2.5, 12858923, 0.85);
      arc.strokeEllipse(this.raftX, targetY, 44, 11);
      arc.fillStyle(16182228, 0.9);
      arc.fillEllipse(this.raftX, targetY, 20, 6);
      arc.fillStyle(12858923, 0.95);
      arc.fillEllipse(this.raftX, targetY, 8, 3);
      const compDeg = complementaryAngle(this.angleDeg);
      if (showAimGuides && this.showCompArc && Math.abs(compDeg - this.angleDeg) >= 2) {
        const compPts = sampleTrajectory(LAUNCH_X, LAUNCH_Y, this.speed, compDeg, 0.14);
        arc.fillStyle(1869181, 0.55);
        for (const p of compPts) {
          if (p.y > this.level.waterY + 12) break;
          arc.fillCircle(p.x, p.y, 3.3);
        }
        const rangeX = LAUNCH_X + flatRangePx(this.speed, this.angleDeg);
        if (rangeX < WORLD_W - 40) {
          arc.fillStyle(1869181, 0.92);
          arc.lineStyle(2, 16446175, 0.95);
          arc.fillCircle(rangeX, LAUNCH_Y, 6);
          arc.strokeCircle(rangeX, LAUNCH_Y, 6);
        }
        const peakPt = compPts.reduce((best, p) => p.y < best.y ? p : best, compPts[0]);
        if (peakPt && peakPt.y > 46 && isPlaying) {
          this.lblComp.setText(`90\xB0\u2212\u03B8 = ${compDeg.toFixed(1)}\xB0`).setPosition(import_phaser.default.Math.Clamp(peakPt.x, 120, WORLD_W - 120), Math.max(46, peakPt.y - 22)).setVisible(true);
        } else {
          this.lblComp.setVisible(false);
        }
      } else {
        this.lblComp.setVisible(false);
      }
      if (showAimGuides) {
        const pts = sampleTrajectory(LAUNCH_X, LAUNCH_Y, this.speed, this.angleDeg, 0.12);
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          let blocked = false;
          for (const w of this.level.walls) {
            if (circleIntersectsRect(p.x, p.y, 8, w.x, w.topY, w.width, w.bottomY - w.topY)) {
              blocked = true;
              break;
            }
          }
          if (blocked) {
            arc.lineStyle(3, 12858923, 0.95);
            arc.lineBetween(p.x - 8, p.y - 8, p.x + 8, p.y + 8);
            arc.lineBetween(p.x + 8, p.y - 8, p.x - 8, p.y + 8);
            break;
          }
          if (p.y > this.level.waterY + 10) break;
          const alpha = Math.max(0.28, 0.95 - i * 0.012);
          arc.fillStyle(3875603, alpha * 0.75);
          arc.fillCircle(p.x, p.y, 5.2);
          arc.fillStyle(16774880, alpha);
          arc.fillCircle(p.x, p.y, 3.4);
        }
      }
      if (this.projTrail.length > 1) {
        for (let i = 0; i < this.projTrail.length; i++) {
          const pt = this.projTrail[i];
          arc.fillStyle(16774614, 0.85);
          arc.lineStyle(1.5, 3875603, 0.65);
          arc.fillCircle(pt.x, pt.y, 3.2);
          arc.strokeCircle(pt.x, pt.y, 3.2);
        }
      }
      if (showAimGuides && isPlaying) {
        const { vx, vy } = decomposeVelocity(this.speed, this.angleDeg);
        const dx = vx * VEC_SCALE;
        const dy = vy * VEC_SCALE;
        const cornerX = LAUNCH_X + dx;
        const cornerY = LAUNCH_Y;
        const tipX = cornerX;
        const tipY = LAUNCH_Y - dy;
        vec.fillStyle(16446175, 0.28);
        vec.fillTriangle(LAUNCH_X, LAUNCH_Y, cornerX, cornerY, tipX, tipY);
        const sq = Math.min(12, Math.abs(dx) * 0.35, Math.abs(dy) * 0.35);
        if (sq > 4) {
          vec.lineStyle(2, 3875603, 0.75);
          vec.strokeRect(cornerX - sq, cornerY - sq, sq, sq);
        }
        const arcR = Math.min(38, Math.hypot(dx, dy) * 0.42);
        vec.lineStyle(2.5, 3875603, 0.8);
        vec.beginPath();
        vec.arc(LAUNCH_X, LAUNCH_Y, arcR, -degToRad(this.angleDeg), 0, false);
        vec.strokePath();
        this.drawArrow(vec, LAUNCH_X, LAUNCH_Y, cornerX, cornerY, 2057909, 4);
        this.drawArrow(vec, cornerX, cornerY, tipX, tipY, 12858923, 4);
        this.drawArrow(vec, LAUNCH_X, LAUNCH_Y, tipX, tipY, 14258718, 4.5);
        handle.fillStyle(this.isDragging ? 16507812 : 15317328, 1);
        handle.lineStyle(3, 3875603, 1);
        handle.fillCircle(tipX, tipY, this.isDragging ? 13 : 10.5);
        handle.strokeCircle(tipX, tipY, this.isDragging ? 13 : 10.5);
        handle.fillStyle(3875603, 1);
        handle.fillCircle(tipX, tipY, 3);
        this.lblVx.setText(`vx = ${vx.toFixed(1)}`).setPosition(LAUNCH_X + dx * 0.5, LAUNCH_Y + 20).setVisible(dx > 28);
        this.lblVy.setText(`vy = ${vy.toFixed(1)}`).setPosition(cornerX + 44, LAUNCH_Y - dy * 0.5).setVisible(dy > 24);
        this.lblV.setText(`v = ${this.speed.toFixed(1)}`).setPosition(LAUNCH_X + dx * 0.42 - 36, LAUNCH_Y - dy * 0.58 - 14).setVisible(true);
        this.lblTheta.setText(`${this.angleDeg.toFixed(0)}\xB0`).setPosition(LAUNCH_X + arcR + 20, LAUNCH_Y - 14).setVisible(this.angleDeg >= 14);
      } else {
        this.lblV.setVisible(false);
        this.lblVx.setVisible(false);
        this.lblVy.setVisible(false);
        this.lblTheta.setVisible(false);
      }
      if (this.projActive && this.showLiveVectors) {
        const vxEnd = this.projX + this.projVx * LIVE_VEC_SCALE;
        const vyEnd = this.projY - this.projVy * LIVE_VEC_SCALE;
        this.drawArrow(vec, this.projX, this.projY, vxEnd, this.projY, 2057909, 3.5);
        if (Math.abs(this.projVy) > 0.6) {
          this.drawArrow(vec, this.projX, this.projY, this.projX, vyEnd, 12858923, 3.5);
        }
        this.lblLiveVx.setText(`vx ${this.projVx.toFixed(1)}`).setPosition(vxEnd + (this.projVx >= 0 ? 34 : -34), this.projY).setVisible(true);
        this.lblLiveVy.setText(`vy ${this.projVy.toFixed(1)}`).setPosition(this.projX, vyEnd + (this.projVy >= 0 ? -16 : 16)).setVisible(Math.abs(this.projVy) > 1.2);
      } else {
        this.lblLiveVx.setVisible(false);
        this.lblLiveVy.setVisible(false);
      }
    }
    drawArrow(g, x1, y1, x2, y2, color, thickness) {
      const len = import_phaser.default.Math.Distance.Between(x1, y1, x2, y2);
      if (len < 6) return;
      const ang = Math.atan2(y2 - y1, x2 - x1);
      const headLen = Math.min(13, len * 0.42);
      g.lineStyle(thickness + 3, 2955789, 0.65);
      g.lineBetween(x1, y1, x2, y2);
      g.lineStyle(thickness, color, 1);
      g.lineBetween(x1, y1, x2, y2);
      const p1x = x2 - headLen * Math.cos(ang - 0.45);
      const p1y = y2 - headLen * Math.sin(ang - 0.45);
      const p2x = x2 - headLen * Math.cos(ang + 0.45);
      const p2y = y2 - headLen * Math.sin(ang + 0.45);
      g.fillStyle(color, 1);
      g.lineStyle(1.5, 2955789, 0.85);
      g.fillTriangle(x2, y2, p1x, p1y, p2x, p2y);
      g.strokeTriangle(x2, y2, p1x, p1y, p2x, p2y);
    }
    drawParticles() {
      const g = this.particleGfx;
      g.clear();
      for (const p of this.particles) {
        const alpha = import_phaser.default.Math.Clamp(p.life / p.maxLife, 0, 1);
        g.fillStyle(p.color, alpha);
        g.fillCircle(p.x, p.y, p.size);
      }
    }
    getTelemetry() {
      const { vx, vy } = this.projActive ? { vx: this.projVx, vy: this.projVy } : decomposeVelocity(this.speed, this.angleDeg);
      const estTime = this.projActive || this.projLanded ? this.projFlightTime : flightTimeToElevation(this.speed, this.angleDeg, LAUNCH_Y, this.level.raft.deckY);
      return {
        levelIndex: this.levelIndex,
        levelCount: LEVELS.length,
        levelName: this.level.name,
        hint: this.level.hint,
        score: this.score,
        shots: this.shots,
        angleDeg: this.angleDeg,
        speed: this.speed,
        vx,
        vy,
        flightTime: estTime,
        inFlight: this.projActive || this.swingState === "swinging",
        showLiveVectors: this.showLiveVectors,
        showCompArc: this.showCompArc,
        releaseToLaunch: this.releaseToLaunch
      };
    }
    getDebugState() {
      const t = this.getTelemetry();
      return {
        screen: this.screenState,
        score: this.score,
        lives: 3,
        level: this.levelIndex + 1,
        shots: this.shots,
        angle: this.angleDeg,
        speed: this.speed,
        vx: Number(t.vx.toFixed(2)),
        vy: Number(t.vy.toFixed(2)),
        inFlight: this.projActive,
        player: { x: Math.round(this.projX), y: Math.round(this.projY) },
        raft: { x: Math.round(this.raftX), y: Math.round(this.level.raft.deckY) }
      };
    }
    emitTelemetry() {
      this.eventsBus.emit("telemetry", this.getTelemetry());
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
    }
    const audio = new AudioManager(false);
    const gameScene = new GameScene();
    gameScene.setAudioManager(audio);
    const hud = new HudController(gameScene, audio);
    let bestScore = 0;
    let unlockedLevel = 0;
    loadSaveData().then((save) => {
      bestScore = save.bestScore;
      unlockedLevel = save.unlockedLevel;
      if (save.muted) {
        audio.setMuted(true);
        const muteBtn = document.getElementById("btn-mute");
        if (muteBtn) muteBtn.textContent = "\u266A Off";
      }
    });
    gameScene.eventsBus.on("level_complete", (res) => {
      bestScore = Math.max(bestScore, res.totalScore);
      unlockedLevel = Math.max(unlockedLevel, res.levelIndex + 1);
      persistSaveData({ bestScore, unlockedLevel, muted: audio.isMuted() });
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#d8a66c",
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
          game.canvas.addEventListener("webglcontextlost", (ev) => {
            ev.preventDefault();
          });
        }
      },
      scene: [gameScene]
    };
    new import_phaser2.default.Game(config);
    window.game = {
      get state() {
        return gameScene.getDebugState();
      },
      sim(seconds) {
        gameScene.stepSimulation(seconds);
      },
      pause() {
        gameScene.isPaused = true;
      },
      resume() {
        gameScene.isPaused = false;
      },
      startGame() {
        hud.handleStart();
      },
      launch() {
        gameScene.launch();
      },
      resetShot() {
        gameScene.resetShot(false);
      },
      setAngle(deg) {
        gameScene.setAim(deg, gameScene.speed, false);
      },
      setSpeed(speed) {
        gameScene.setAim(gameScene.angleDeg, speed, false);
      },
      loadLevel(index) {
        gameScene.loadLevel(index, false);
      }
    };
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWlic2ZhMi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2h1ZC50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9waHlzaWNzLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL2h1ZCc7XG5pbXBvcnQgeyBsb2FkU2F2ZURhdGEsIHBlcnNpc3RTYXZlRGF0YSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcbmltcG9ydCB7IExldmVsUmVzdWx0RGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/KG5hbWU6IHN0cmluZyk6IGFueSB9IH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzIHNvIENhbnZhcyB0ZXh0IHJlbmRlcnMgd2l0aCBTcGVjdHJhbC9NZWRpZXZhbFNoYXJwXG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW2RvY3VtZW50LmZvbnRzLnJlYWR5LCBuZXcgUHJvbWlzZSgocikgPT4gc2V0VGltZW91dChyLCA4MDApKV0pO1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKGZhbHNlKTtcbiAgY29uc3QgZ2FtZVNjZW5lID0gbmV3IEdhbWVTY2VuZSgpO1xuICBnYW1lU2NlbmUuc2V0QXVkaW9NYW5hZ2VyKGF1ZGlvKTtcbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoZ2FtZVNjZW5lLCBhdWRpbyk7XG5cbiAgLy8gSHlkcmF0ZSBzYXZlZCBzdGF0ZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgbGV0IGJlc3RTY29yZSA9IDA7XG4gIGxldCB1bmxvY2tlZExldmVsID0gMDtcbiAgbG9hZFNhdmVEYXRhKCkudGhlbigoc2F2ZSkgPT4ge1xuICAgIGJlc3RTY29yZSA9IHNhdmUuYmVzdFNjb3JlO1xuICAgIHVubG9ja2VkTGV2ZWwgPSBzYXZlLnVubG9ja2VkTGV2ZWw7XG4gICAgaWYgKHNhdmUubXV0ZWQpIHtcbiAgICAgIGF1ZGlvLnNldE11dGVkKHRydWUpO1xuICAgICAgY29uc3QgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpO1xuICAgICAgaWYgKG11dGVCdG4pIG11dGVCdG4udGV4dENvbnRlbnQgPSAnXHUyNjZBIE9mZic7XG4gICAgfVxuICB9KTtcblxuICBnYW1lU2NlbmUuZXZlbnRzQnVzLm9uKCdsZXZlbF9jb21wbGV0ZScsIChyZXM6IExldmVsUmVzdWx0RGF0YSkgPT4ge1xuICAgIGJlc3RTY29yZSA9IE1hdGgubWF4KGJlc3RTY29yZSwgcmVzLnRvdGFsU2NvcmUpO1xuICAgIHVubG9ja2VkTGV2ZWwgPSBNYXRoLm1heCh1bmxvY2tlZExldmVsLCByZXMubGV2ZWxJbmRleCArIDEpO1xuICAgIHBlcnNpc3RTYXZlRGF0YSh7IGJlc3RTY29yZSwgdW5sb2NrZWRMZXZlbCwgbXV0ZWQ6IGF1ZGlvLmlzTXV0ZWQoKSB9KTtcbiAgfSk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2Q4YTY2YycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZ2FtZSkgPT4ge1xuICAgICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZSk7XG4gICAgICAgIGdhbWUuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW2dhbWVTY2VuZV0sXG4gIH07XG5cbiAgbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgaGFuZGxlIG9uIHdpbmRvdy5nYW1lIGZvciBwbGF5dGVzdGluZyAmIGRlYnVnZ2luZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gZ2FtZVNjZW5lLmdldERlYnVnU3RhdGUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGdhbWVTY2VuZS5zdGVwU2ltdWxhdGlvbihzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZVNjZW5lLmlzUGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWVTY2VuZS5pc1BhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgaHVkLmhhbmRsZVN0YXJ0KCk7XG4gICAgfSxcbiAgICBsYXVuY2goKSB7XG4gICAgICBnYW1lU2NlbmUubGF1bmNoKCk7XG4gICAgfSxcbiAgICByZXNldFNob3QoKSB7XG4gICAgICBnYW1lU2NlbmUucmVzZXRTaG90KGZhbHNlKTtcbiAgICB9LFxuICAgIHNldEFuZ2xlKGRlZzogbnVtYmVyKSB7XG4gICAgICBnYW1lU2NlbmUuc2V0QWltKGRlZywgZ2FtZVNjZW5lLnNwZWVkLCBmYWxzZSk7XG4gICAgfSxcbiAgICBzZXRTcGVlZChzcGVlZDogbnVtYmVyKSB7XG4gICAgICBnYW1lU2NlbmUuc2V0QWltKGdhbWVTY2VuZS5hbmdsZURlZywgc3BlZWQsIGZhbHNlKTtcbiAgICB9LFxuICAgIGxvYWRMZXZlbChpbmRleDogbnVtYmVyKSB7XG4gICAgICBnYW1lU2NlbmUubG9hZExldmVsKGluZGV4LCBmYWxzZSk7XG4gICAgfSxcbiAgfTtcbn1cblxuYm9vdCgpO1xuIiwgImV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3JhdGNoZXQnXG4gIHwgJ2xhdW5jaCdcbiAgfCAnc3BsYXNoJ1xuICB8ICdzdG9uZV90aHVkJ1xuICB8ICdyb2NrX2hpdCdcbiAgfCAndmljdG9yeSdcbiAgfCAndWlfY2xpY2snO1xuXG5jb25zdCBTRlhfVVJMUzogUmVjb3JkPFNmeEtleSwgc3RyaW5nPiA9IHtcbiAgcmF0Y2hldDogJ2Fzc2V0cy9hdWRpby9zZnhfcmF0Y2hldC53YXYnLFxuICBsYXVuY2g6ICdhc3NldHMvYXVkaW8vc2Z4X2xhdW5jaC53YXYnLFxuICBzcGxhc2g6ICdhc3NldHMvYXVkaW8vc2Z4X3NwbGFzaC53YXYnLFxuICBzdG9uZV90aHVkOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdG9uZV90aHVkLndhdicsXG4gIHJvY2tfaGl0OiAnYXNzZXRzL2F1ZGlvL3NmeF9yb2NrX2hpdC53YXYnLFxuICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF91aV9jbGljay53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBidWZmZXJzID0gbmV3IE1hcDxTZnhLZXksIEF1ZGlvQnVmZmVyPigpO1xuICBwcml2YXRlIGJnbTogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0UmF0Y2hldE1zID0gMDtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgICAgdGhpcy5wcmVsb2FkU2Z4KCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuYmdtKSB7XG4gICAgICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2JnbV9yZW5haXNzYW5jZS5tcDMnKTtcbiAgICAgIGF1ZGlvLmxvb3AgPSB0cnVlO1xuICAgICAgYXVkaW8udm9sdW1lID0gMC4yODtcbiAgICAgIHRoaXMuYmdtID0gYXVkaW87XG4gICAgfVxuXG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtLnBhdXNlZCkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHByZWxvYWRTZngoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIChPYmplY3Qua2V5cyhTRlhfVVJMUykgYXMgU2Z4S2V5W10pLmZvckVhY2goKGtleSkgPT4ge1xuICAgICAgZmV0Y2goU0ZYX1VSTFNba2V5XSlcbiAgICAgICAgLnRoZW4oKHJlcykgPT4gcmVzLmFycmF5QnVmZmVyKCkpXG4gICAgICAgIC50aGVuKChhcnIpID0+IGN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyKSlcbiAgICAgICAgLnRoZW4oKGJ1ZikgPT4ge1xuICAgICAgICAgIHRoaXMuYnVmZmVycy5zZXQoa2V5LCBidWYpO1xuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAgIC8vIEdyYWNlZnVsIGZhbGxiYWNrIGlmIGF1ZGlvIHVuYXZhaWxhYmxlXG4gICAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgaWYgKG11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBhdXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjc1LCBwaXRjaFJhdGUgPSAxLjApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcblxuICAgIGlmIChrZXkgPT09ICdyYXRjaGV0Jykge1xuICAgICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICBpZiAobm93IC0gdGhpcy5sYXN0UmF0Y2hldE1zIDwgNjUpIHJldHVybjtcbiAgICAgIHRoaXMubGFzdFJhdGNoZXRNcyA9IG5vdztcbiAgICB9XG5cbiAgICBjb25zdCBidWZmZXIgPSB0aGlzLmJ1ZmZlcnMuZ2V0KGtleSk7XG4gICAgaWYgKCFidWZmZXIpIHJldHVybjtcblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBzcmMgPSB0aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNyYy5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzcmMucGxheWJhY2tSYXRlLnZhbHVlID0gcGl0Y2hSYXRlO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBkZWNvZGUvc3RhcnQgcmFjZVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcbmltcG9ydCB7IExldmVsUmVzdWx0RGF0YSwgVGVsZW1ldHJ5RGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBieUlkPFQgZXh0ZW5kcyBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQge1xuICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIEhVRCBlbGVtZW50ICMke2lkfWApO1xuICByZXR1cm4gZWwgYXMgVDtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNjZW5lOiBHYW1lU2NlbmU7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBzaG93SGludCA9IHRydWU7XG5cbiAgcHJpdmF0ZSBodWRUb3AgPSBieUlkPEhUTUxEaXZFbGVtZW50PignaHVkLXRvcCcpO1xuICBwcml2YXRlIGh1ZEJvdHRvbSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdodWQtYm90dG9tJyk7XG4gIHByaXZhdGUgaGludEJhbm5lciA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdoaW50LWJhbm5lcicpO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCd0aXRsZS1vdmVybGF5Jyk7XG4gIHByaXZhdGUgcmVzdWx0T3ZlcmxheSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdyZXN1bHQtb3ZlcmxheScpO1xuXG4gIHByaXZhdGUgbGV2ZWxOYW1lRWwgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2h1ZC1sZXZlbC1uYW1lJyk7XG4gIHByaXZhdGUgc2NvcmVFbCA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdodWQtc2NvcmUnKTtcbiAgcHJpdmF0ZSBzaG90c0VsID0gYnlJZDxIVE1MRWxlbWVudD4oJ2h1ZC1zaG90cycpO1xuICBwcml2YXRlIHZhbEFuZ2xlID0gYnlJZDxIVE1MRWxlbWVudD4oJ3ZhbC1hbmdsZScpO1xuICBwcml2YXRlIHZhbFNwZWVkID0gYnlJZDxIVE1MRWxlbWVudD4oJ3ZhbC1zcGVlZCcpO1xuICBwcml2YXRlIHZhbFZ4ID0gYnlJZDxIVE1MRWxlbWVudD4oJ3ZhbC12eCcpO1xuICBwcml2YXRlIHZhbFZ5ID0gYnlJZDxIVE1MRWxlbWVudD4oJ3ZhbC12eScpO1xuICBwcml2YXRlIHZhbFRpbWUgPSBieUlkPEhUTUxFbGVtZW50PigndmFsLXRpbWUnKTtcblxuICBwcml2YXRlIHNsaWRlckFuZ2xlID0gYnlJZDxIVE1MSW5wdXRFbGVtZW50Pignc2xpZGVyLWFuZ2xlJyk7XG4gIHByaXZhdGUgc2xpZGVyU3BlZWQgPSBieUlkPEhUTUxJbnB1dEVsZW1lbnQ+KCdzbGlkZXItc3BlZWQnKTtcbiAgcHJpdmF0ZSBidG5MYXVuY2ggPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWxhdW5jaCcpO1xuICBwcml2YXRlIGJ0blJlc2V0ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1yZXNldCcpO1xuICBwcml2YXRlIGJ0bk11dGUgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcbiAgcHJpdmF0ZSBidG5IaW50ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1oaW50Jyk7XG4gIHByaXZhdGUgYnRuVG9nZ2xlVmVjdG9ycyA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tdG9nZ2xlLXZlY3RvcnMnKTtcbiAgcHJpdmF0ZSBidG5Ub2dnbGVDb21wID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi10b2dnbGUtY29tcCcpO1xuICBwcml2YXRlIGJ0blRvZ2dsZVJlbGVhc2UgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXRvZ2dsZS1yZWxlYXNlJyk7XG5cbiAgcHJpdmF0ZSByZXN1bHRUaXRsZSA9IGJ5SWQ8SFRNTEhlYWRpbmdFbGVtZW50PigncmVzdWx0LXRpdGxlJyk7XG4gIHByaXZhdGUgcmVzdWx0TGV2ZWxTY29yZSA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdyZXN1bHQtbGV2ZWwtc2NvcmUnKTtcbiAgcHJpdmF0ZSByZXN1bHRUb3RhbFNjb3JlID0gYnlJZDxIVE1MRWxlbWVudD4oJ3Jlc3VsdC10b3RhbC1zY29yZScpO1xuICBwcml2YXRlIHJlc3VsdEZsaWdodFRpbWUgPSBieUlkPEhUTUxFbGVtZW50PigncmVzdWx0LWZsaWdodC10aW1lJyk7XG4gIHByaXZhdGUgcmVzdWx0SW5zaWdodCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdyZXN1bHQtaW5zaWdodCcpO1xuICBwcml2YXRlIGJ0blJlc3VsdE5leHQgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXJlc3VsdC1uZXh0Jyk7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IEdhbWVTY2VuZSwgYXVkaW86IEF1ZGlvTWFuYWdlcikge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy51cGRhdGVEZXZpY2VQcm9tcHQoKTtcbiAgICB0aGlzLmJpbmREb21FdmVudHMoKTtcbiAgICB0aGlzLmJpbmRTY2VuZUV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEZXZpY2VQcm9tcHQoKTogdm9pZCB7XG4gICAgY29uc3Qgbm90ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9scy1ub3RlJyk7XG4gICAgaWYgKCFub3RlKSByZXR1cm47XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzO1xuICAgIG5vdGUudGV4dENvbnRlbnQgPSBpc0NvYXJzZVxuICAgICAgPyAnRHJhZyB0cmVidWNoZXQgaGFuZGxlIG9yIGFkanVzdCBzbGlkZXJzIFx1MjAyMiBUYXAgTEFVTkNIIHRvIGZpcmUnXG4gICAgICA6ICdEcmFnIHRyZWJ1Y2hldCBoYW5kbGUgb3IgdXNlIHNsaWRlcnMgXHUyMDIyIFByZXNzIFNwYWNlIHRvIExhdW5jaCc7XG4gIH1cblxuICBwcml2YXRlIGJpbmREb21FdmVudHMoKTogdm9pZCB7XG4gICAgLy8gVGl0bGUgU3RhcnQgYnV0dG9uIChhbHNvIGFsbG93IGNsaWNraW5nIGFueXdoZXJlIG9uIHRpdGxlIG92ZXJsYXkgYnV0dG9uKVxuICAgIGNvbnN0IGJ0blN0YXJ0ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFydCcpO1xuICAgIGJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVTdGFydCgpKTtcblxuICAgIC8vIExldmVsIG5hdlxuICAgIGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcHJldi1sZXZlbCcpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMucmVzdWx0T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLnNjZW5lLmxvYWRMZXZlbCh0aGlzLnNjZW5lLmxldmVsSW5kZXggLSAxKTtcbiAgICB9KTtcbiAgICBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW5leHQtbGV2ZWwtbmF2JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5yZXN1bHRPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuc2NlbmUubG9hZExldmVsKHRoaXMuc2NlbmUubGV2ZWxJbmRleCArIDEpO1xuICAgIH0pO1xuXG4gICAgLy8gQW5nbGUgJiBTcGVlZCBzbGlkZXJzICsgc3RlcCBidXR0b25zXG4gICAgdGhpcy5zbGlkZXJBbmdsZS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLnNjZW5lLnNldEFpbShwYXJzZUZsb2F0KHRoaXMuc2xpZGVyQW5nbGUudmFsdWUpLCB0aGlzLnNjZW5lLnNwZWVkLCB0cnVlKTtcbiAgICB9KTtcbiAgICB0aGlzLnNsaWRlclNwZWVkLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuc2NlbmUuc2V0QWltKHRoaXMuc2NlbmUuYW5nbGVEZWcsIHBhcnNlRmxvYXQodGhpcy5zbGlkZXJTcGVlZC52YWx1ZSksIHRydWUpO1xuICAgIH0pO1xuXG4gICAgYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1hbmdsZS1kZWMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLnNjZW5lLnNldEFpbSh0aGlzLnNjZW5lLmFuZ2xlRGVnIC0gMSwgdGhpcy5zY2VuZS5zcGVlZCwgdHJ1ZSk7XG4gICAgfSk7XG4gICAgYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1hbmdsZS1pbmMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLnNjZW5lLnNldEFpbSh0aGlzLnNjZW5lLmFuZ2xlRGVnICsgMSwgdGhpcy5zY2VuZS5zcGVlZCwgdHJ1ZSk7XG4gICAgfSk7XG4gICAgYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zcGVlZC1kZWMnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLnNjZW5lLnNldEFpbSh0aGlzLnNjZW5lLmFuZ2xlRGVnLCB0aGlzLnNjZW5lLnNwZWVkIC0gMC41LCB0cnVlKTtcbiAgICB9KTtcbiAgICBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXNwZWVkLWluYycpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuc2NlbmUuc2V0QWltKHRoaXMuc2NlbmUuYW5nbGVEZWcsIHRoaXMuc2NlbmUuc3BlZWQgKyAwLjUsIHRydWUpO1xuICAgIH0pO1xuICAgIGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZmxpcC1jb21wJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLmZsaXBDb21wbGVtZW50YXJ5QW5nbGUoKTtcbiAgICB9KTtcblxuICAgIC8vIFRvZ2dsZXNcbiAgICB0aGlzLmJ0blRvZ2dsZVZlY3RvcnMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLnRvZ2dsZUxpdmVWZWN0b3JzKCkpO1xuICAgIHRoaXMuYnRuVG9nZ2xlQ29tcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2NlbmUudG9nZ2xlQ29tcEFyYygpKTtcbiAgICB0aGlzLmJ0blRvZ2dsZVJlbGVhc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLnRvZ2dsZVJlbGVhc2VUb0xhdW5jaCgpKTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHUyNjZBIE9mZicgOiAnXHUyNjZBIE9uJztcbiAgICAgIHRoaXMuYnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCAhbXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IaW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuc2hvd0hpbnQgPSAhdGhpcy5zaG93SGludDtcbiAgICAgIHRoaXMuYnRuSGludC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0aGlzLnNob3dIaW50KTtcbiAgICAgIHRoaXMuaGludEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgdGhpcy5zaG93SGludCAmJiB0aGlzLnNjZW5lLnNjcmVlblN0YXRlID09PSAncGxheWluZycpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNSk7XG4gICAgfSk7XG5cbiAgICAvLyBQcmltYXJ5IExhdW5jaCAmIFJlc2V0XG4gICAgdGhpcy5idG5MYXVuY2guYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLmxhdW5jaCgpKTtcbiAgICB0aGlzLmJ0blJlc2V0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zY2VuZS5yZXNldFNob3QoKSk7XG5cbiAgICAvLyBSZXN1bHQgTW9kYWwgYWN0aW9uc1xuICAgIGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcmVzdWx0LXJlcGxheScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZXN1bHRPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuc2NlbmUuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgICB0aGlzLnNjZW5lLmxvYWRMZXZlbCh0aGlzLnNjZW5lLmxldmVsSW5kZXgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXN1bHROZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZXN1bHRPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuc2NlbmUuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgICBpZiAodGhpcy5zY2VuZS5sZXZlbEluZGV4ID49IDQpIHtcbiAgICAgICAgdGhpcy5zY2VuZS5zY29yZSA9IDA7XG4gICAgICAgIHRoaXMuc2NlbmUubG9hZExldmVsKDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zY2VuZS5sb2FkTGV2ZWwodGhpcy5zY2VuZS5sZXZlbEluZGV4ICsgMSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY2VuZS5zY3JlZW5TdGF0ZSA9PT0gJ3RpdGxlJykge1xuICAgICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmhhbmRsZVN0YXJ0KCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NlbmUuc2NyZWVuU3RhdGUgPT09ICdsZXZlbF9jb21wbGV0ZScpIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5idG5SZXN1bHROZXh0LmNsaWNrKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNjZW5lLmxhdW5jaCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlSJykge1xuICAgICAgICB0aGlzLnNjZW5lLnJlc2V0U2hvdCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlDJykge1xuICAgICAgICB0aGlzLnNjZW5lLmZsaXBDb21wbGVtZW50YXJ5QW5nbGUoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dVcCcgfHwgZS5jb2RlID09PSAnS2V5VycpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNjZW5lLnNldEFpbSh0aGlzLnNjZW5lLmFuZ2xlRGVnICsgMSwgdGhpcy5zY2VuZS5zcGVlZCwgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93RG93bicgfHwgZS5jb2RlID09PSAnS2V5UycpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNjZW5lLnNldEFpbSh0aGlzLnNjZW5lLmFuZ2xlRGVnIC0gMSwgdGhpcy5zY2VuZS5zcGVlZCwgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUuY29kZSA9PT0gJ0tleUQnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRBaW0odGhpcy5zY2VuZS5hbmdsZURlZywgdGhpcy5zY2VuZS5zcGVlZCArIDAuNSwgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5jb2RlID09PSAnS2V5QScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNjZW5lLnNldEFpbSh0aGlzLnNjZW5lLmFuZ2xlRGVnLCB0aGlzLnNjZW5lLnNwZWVkIC0gMC41LCB0cnVlKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVTdGFydCgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHRoaXMuaGludEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgdGhpcy5zaG93SGludCk7XG4gICAgdGhpcy5zY2VuZS5zdGFydEdhbWUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNjZW5lRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2NlbmUuZXZlbnRzQnVzLm9uKCd0ZWxlbWV0cnknLCAodDogVGVsZW1ldHJ5RGF0YSkgPT4ge1xuICAgICAgdGhpcy5sZXZlbE5hbWVFbC50ZXh0Q29udGVudCA9IGBMdiAke3QubGV2ZWxJbmRleCArIDF9LyR7dC5sZXZlbENvdW50fTogJHt0LmxldmVsTmFtZX1gO1xuICAgICAgdGhpcy5zY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHQuc2NvcmUpO1xuICAgICAgdGhpcy5zaG90c0VsLnRleHRDb250ZW50ID0gU3RyaW5nKHQuc2hvdHMpO1xuXG4gICAgICB0aGlzLnZhbEFuZ2xlLnRleHRDb250ZW50ID0gYCR7dC5hbmdsZURlZy50b0ZpeGVkKDEpfVx1MDBCMGA7XG4gICAgICB0aGlzLnZhbFNwZWVkLnRleHRDb250ZW50ID0gYCR7dC5zcGVlZC50b0ZpeGVkKDEpfWA7XG4gICAgICB0aGlzLnZhbFZ4LnRleHRDb250ZW50ID0gYCR7dC52eC50b0ZpeGVkKDEpfWA7XG4gICAgICB0aGlzLnZhbFZ5LnRleHRDb250ZW50ID0gYCR7dC52eS50b0ZpeGVkKDEpfWA7XG4gICAgICB0aGlzLnZhbFRpbWUudGV4dENvbnRlbnQgPSBgJHt0LmZsaWdodFRpbWUudG9GaXhlZCgyKX1zYDtcblxuICAgICAgdGhpcy5zbGlkZXJBbmdsZS52YWx1ZSA9IFN0cmluZyh0LmFuZ2xlRGVnKTtcbiAgICAgIHRoaXMuc2xpZGVyU3BlZWQudmFsdWUgPSBTdHJpbmcodC5zcGVlZCk7XG4gICAgICB0aGlzLmJ0bkxhdW5jaC5kaXNhYmxlZCA9IHQuaW5GbGlnaHQ7XG4gICAgICB0aGlzLmJ0bkxhdW5jaC50ZXh0Q29udGVudCA9IHQuaW5GbGlnaHQgPyAnRkxZSU5HJyA6ICdMQVVOQ0gnO1xuXG4gICAgICB0aGlzLmJ0blRvZ2dsZVZlY3RvcnMuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdC5zaG93TGl2ZVZlY3RvcnMpO1xuICAgICAgdGhpcy5idG5Ub2dnbGVDb21wLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHQuc2hvd0NvbXBBcmMpO1xuICAgICAgdGhpcy5idG5Ub2dnbGVSZWxlYXNlLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHQucmVsZWFzZVRvTGF1bmNoKTtcblxuICAgICAgdGhpcy5oaW50QmFubmVyLnRleHRDb250ZW50ID0gdC5oaW50O1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5ldmVudHNCdXMub24oJ2xldmVsX2NvbXBsZXRlJywgKHJlczogTGV2ZWxSZXN1bHREYXRhKSA9PiB7XG4gICAgICB0aGlzLnJlc3VsdFRpdGxlLnRleHRDb250ZW50ID0gcmVzLmlzRmluYWxMZXZlbCA/ICdHcmFuZCBTaWVnZSBNYXN0ZXJlZCEnIDogJ1N1cHBseSBEZWxpdmVyZWQhJztcbiAgICAgIHRoaXMucmVzdWx0TGV2ZWxTY29yZS50ZXh0Q29udGVudCA9IGArJHtyZXMubGV2ZWxTY29yZX1gO1xuICAgICAgdGhpcy5yZXN1bHRUb3RhbFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHJlcy50b3RhbFNjb3JlKTtcbiAgICAgIHRoaXMucmVzdWx0RmxpZ2h0VGltZS50ZXh0Q29udGVudCA9IGAke3Jlcy5mbGlnaHRUaW1lLnRvRml4ZWQoMil9c2A7XG4gICAgICB0aGlzLnJlc3VsdEluc2lnaHQudGV4dENvbnRlbnQgPSByZXMuaW5zaWdodDtcbiAgICAgIHRoaXMuYnRuUmVzdWx0TmV4dC50ZXh0Q29udGVudCA9IHJlcy5pc0ZpbmFsTGV2ZWwgPyAnUGxheSBBZ2FpbicgOiAnTmV4dCBMZXZlbCc7XG4gICAgICB0aGlzLnJlc3VsdE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiY29uc3QgU1RPUkFHRV9LRVkgPSAndHJlYnVjaGV0X2FyY19tYXN0ZXJfdjEnO1xuY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNhdmVEYXRhIHtcbiAgYmVzdFNjb3JlOiBudW1iZXI7XG4gIHVubG9ja2VkTGV2ZWw6IG51bWJlcjtcbiAgbXV0ZWQ6IGJvb2xlYW47XG59XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIGJlc3RTY29yZTogMCxcbiAgdW5sb2NrZWRMZXZlbDogMCxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gcmVhZFJhdyhrZXk6IHN0cmluZyk6IFByb21pc2U8c3RyaW5nIHwgbnVsbD4ge1xuICBjb25zdCBwZiA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAocGY/LmdldEl0ZW0pIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgcGYuZ2V0SXRlbShrZXkpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBtZW1vcnlTdG9yZS5nZXQoa2V5KSA/PyBudWxsO1xuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeVN0b3JlLmdldChrZXkpID8/IG51bGw7XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gd3JpdGVSYXcoa2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgbWVtb3J5U3RvcmUuc2V0KGtleSwgdmFsdWUpO1xuICBjb25zdCBwZiA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAocGY/LnNldEl0ZW0pIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgcGYuc2V0SXRlbShrZXksIHZhbHVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGZhbGwgdGhyb3VnaFxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHZhbHVlKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gc2FuZGJveGVkIGlmcmFtZSBmYWxsYmFjayBhbHJlYWR5IHN0b3JlZCBpbiBtZW1vcnlTdG9yZVxuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCByZWFkUmF3KFNUT1JBR0VfS0VZKTtcbiAgaWYgKCFyYXcpIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB0cnkge1xuICAgIGNvbnN0IHBhcnNlZCA9IEpTT04ucGFyc2UocmF3KSBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgICByZXR1cm4ge1xuICAgICAgYmVzdFNjb3JlOiB0eXBlb2YgcGFyc2VkLmJlc3RTY29yZSA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdFNjb3JlIDogMCxcbiAgICAgIHVubG9ja2VkTGV2ZWw6IHR5cGVvZiBwYXJzZWQudW5sb2NrZWRMZXZlbCA9PT0gJ251bWJlcicgPyBwYXJzZWQudW5sb2NrZWRMZXZlbCA6IDAsXG4gICAgICBtdXRlZDogdHlwZW9mIHBhcnNlZC5tdXRlZCA9PT0gJ2Jvb2xlYW4nID8gcGFyc2VkLm11dGVkIDogZmFsc2UsXG4gICAgfTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCB3cml0ZVJhdyhTVE9SQUdFX0tFWSwgSlNPTi5zdHJpbmdpZnkoZGF0YSkpO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBDTElGRl9FTkRfWCxcbiAgQ0xJRkZfVE9QX1ksXG4gIEdSQVZJVFksXG4gIExBVU5DSF9YLFxuICBMQVVOQ0hfWSxcbiAgTEVWRUxTLFxuICBQWF9QRVJfTSxcbiAgV09STERfSCxcbiAgV09STERfVyxcbn0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7XG4gIGNpcmNsZUludGVyc2VjdHNSZWN0LFxuICBjb21wbGVtZW50YXJ5QW5nbGUsXG4gIGRlY29tcG9zZVZlbG9jaXR5LFxuICBkZWdUb1JhZCxcbiAgZmxhdFJhbmdlUHgsXG4gIGZsaWdodFRpbWVUb0VsZXZhdGlvbixcbiAgcmFkVG9EZWcsXG4gIHNhbXBsZVRyYWplY3RvcnksXG59IGZyb20gJy4uL3BoeXNpY3MnO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgTGV2ZWxDb25maWcsIExldmVsUmVzdWx0RGF0YSwgU2NyZWVuU3RhdGUsIFRlbGVtZXRyeURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBGYWxsaW5nUm9jayB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdnk6IG51bWJlcjsgLy8gcHgvcyBkb3dud2FyZFxuICByYWRpdXM6IG51bWJlcjtcbiAgcm90U3BlZWQ6IG51bWJlcjtcbiAgaGl0QnVuZGxlOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgQnVyc3RQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBncmF2aXR5OiBudW1iZXI7XG59XG5cbmNvbnN0IFZFQ19TQ0FMRSA9IDQuNjsgLy8gcHggcGVyIG0vcyBmb3IgbGF1bmNoIHZlY3RvciB0cmlhbmdsZVxuY29uc3QgTElWRV9WRUNfU0NBTEUgPSAzLjI7IC8vIHB4IHBlciBtL3MgZm9yIGluLWZsaWdodCB2ZWN0b3JzXG5jb25zdCBCVU5ETEVfUkFESVVTID0gMTc7XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgZXZlbnRzQnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHVibGljIHNjcmVlblN0YXRlOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHB1YmxpYyBsZXZlbEluZGV4ID0gMDtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIHNob3RzID0gMDtcbiAgcHVibGljIGFuZ2xlRGVnID0gMzA7XG4gIHB1YmxpYyBzcGVlZCA9IDI4O1xuICBwdWJsaWMgc2hvd0xpdmVWZWN0b3JzID0gdHJ1ZTtcbiAgcHVibGljIHNob3dDb21wQXJjID0gdHJ1ZTtcbiAgcHVibGljIHJlbGVhc2VUb0xhdW5jaCA9IGZhbHNlO1xuICBwdWJsaWMgaXNQYXVzZWQgPSBmYWxzZTtcblxuICAvLyBXb3JsZCAmIHRpbWVcbiAgcHJpdmF0ZSBsZXZlbCE6IExldmVsQ29uZmlnO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIHJhZnRYID0gMTAwMDtcbiAgcHJpdmF0ZSByYWZ0RGlyID0gMTtcbiAgcHJpdmF0ZSBlbGV2YXRvclRvcFkgPSA0MDA7XG4gIHByaXZhdGUgc3Bhd25lclRpbWVyczogbnVtYmVyW10gPSBbXTtcbiAgcHJpdmF0ZSByb2NrczogRmFsbGluZ1JvY2tbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogQnVyc3RQYXJ0aWNsZVtdID0gW107XG5cbiAgLy8gVHJlYnVjaGV0IHN3aW5nIHN0YXRlXG4gIHByaXZhdGUgc3dpbmdTdGF0ZTogJ2lkbGUnIHwgJ3N3aW5naW5nJyB8ICdmb2xsb3d0aHJvdWdoJyA9ICdpZGxlJztcbiAgcHJpdmF0ZSBzd2luZ1Byb2dyZXNzID0gMDsgLy8gMC4uMVxuXG4gIC8vIFByb2plY3RpbGUgc3RhdGVcbiAgcHJpdmF0ZSBwcm9qQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgcHJvakxhbmRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHByb2pMYW5kT2Zmc2V0WCA9IDA7XG4gIHByaXZhdGUgcHJvalggPSBMQVVOQ0hfWDtcbiAgcHJpdmF0ZSBwcm9qWSA9IExBVU5DSF9ZO1xuICBwcml2YXRlIHByb2pWeCA9IDA7IC8vIG0vc1xuICBwcml2YXRlIHByb2pWeSA9IDA7IC8vIG0vcyAoWS11cClcbiAgcHJpdmF0ZSBwcm9qRmxpZ2h0VGltZSA9IDA7XG4gIHByaXZhdGUgcHJvakRlZmxlY3RlZCA9IGZhbHNlO1xuICBwcml2YXRlIHByb2pUcmFpbDogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIHByb2pUcmFpbEFjY3VtID0gMDtcbiAgcHJpdmF0ZSBsYXVuY2hBbmdsZVNuYXBzaG90ID0gMzA7XG4gIHByaXZhdGUgbGF1bmNoU3BlZWRTbmFwc2hvdCA9IDI4O1xuXG4gIC8vIElucHV0IC8gZHJhZ2dpbmdcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFJhdGNoZXRBbmdsZSA9IDMwO1xuICBwcml2YXRlIGxhc3RSYXRjaGV0U3BlZWQgPSAyODtcbiAgcHJpdmF0ZSBwYWRDb29sZG93biA9IDA7XG5cbiAgLy8gRGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdTa3khOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgd29ybGRHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2xpZmZUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgdHJlYnVjaGV0QmFzZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBlbmdpbmVlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBlbmdpbmVlckJhc2VZID0gQ0xJRkZfVE9QX1k7XG4gIHByaXZhdGUgZW5naW5lZXJKdW1wVCA9IDA7XG4gIHByaXZhdGUgcmFmdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBidW5kbGVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSB3YWxsT2JqZWN0czogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtdO1xuICBwcml2YXRlIGVsZXZhdG9yVGlsZTogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBlbGV2YXRvckNhcEdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSB3YXRlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmVidWNoZXRBcm1HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYXJjR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHZlY3RvckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwYXJ0aWNsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhaW1IYW5kbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gQ3Jpc3AgdmVjdG9yIGxhYmVsc1xuICBwcml2YXRlIGxibFYhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYmxWeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxibFZ5ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGJsVGhldGEhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsYmxDb21wITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGJsTGl2ZVZ4ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGJsTGl2ZVZ5ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignR2FtZVNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0QXVkaW9NYW5hZ2VyKGF1ZGlvOiBBdWRpb01hbmFnZXIpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnByb2pBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnByb2pMYW5kZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN3aW5nU3RhdGUgPSAnaWRsZSc7XG4gICAgdGhpcy5zd2luZ1Byb2dyZXNzID0gMDtcbiAgICB0aGlzLnJvY2tzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLndhbGxPYmplY3RzID0gW107XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nhbnlvbl9za3knLCAnYXNzZXRzL2JhY2tncm91bmRzL2Nhbnlvbl9za3kucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdG9uZV93YWxsX3RpbGUnLCAnYXNzZXRzL3Nwcml0ZXMvc3RvbmVfd2FsbF90aWxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FueW9uX2dyb3VuZF90aWxlJywgJ2Fzc2V0cy9zcHJpdGVzL2Nhbnlvbl9ncm91bmRfdGlsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2VuZ2luZWVyJywgJ2Fzc2V0cy9zcHJpdGVzL2VuZ2luZWVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHJlYnVjaGV0X2Jhc2UnLCAnYXNzZXRzL3Nwcml0ZXMvdHJlYnVjaGV0X2Jhc2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdXBwbHlfYnVuZGxlJywgJ2Fzc2V0cy9zcHJpdGVzL3N1cHBseV9idW5kbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyYWZ0JywgJ2Fzc2V0cy9zcHJpdGVzL3JhZnQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmYWxsaW5nX3JvY2snLCAnYXNzZXRzL3Nwcml0ZXMvZmFsbGluZ19yb2NrLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLndvcmxkR3JvdXAgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICAvLyAxLiBTa3kgYmFja2Ryb3AgY292ZXJpbmcgZnVsbCB3b3JsZFxuICAgIHRoaXMuYmdTa3kgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKFdPUkxEX1cgLyAyLCBXT1JMRF9IIC8gMiwgJ2Nhbnlvbl9za3knKVxuICAgICAgLnNldERpc3BsYXlTaXplKFdPUkxEX1cgKyAyNDAsIFdPUkxEX0ggKyAxNDApXG4gICAgICAuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBUZXh0dXJlZCBnb3JnZSBmbG9vciAocmVwbGFjZXMgZmxhdCBmaWxsIGJldHdlZW4gY2xpZmYgYW5kIG1vYXQpXG4gICAgdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKENMSUZGX0VORF9YIC0gNCwgQ0xJRkZfVE9QX1kgKyAyNCwgNDIwLCBXT1JMRF9IIC0gQ0xJRkZfVE9QX1kgKyA2MCwgJ2Nhbnlvbl9ncm91bmRfdGlsZScpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0VGlsZVNjYWxlKDAuMywgMC4zKVxuICAgICAgLnNldFRpbnQoMHg5YjcyNTIpXG4gICAgICAuc2V0RGVwdGgoMi41KTtcblxuICAgIC8vIDJiLiBMZWZ0IGxhdW5jaCBjbGlmZiBwbGF0ZWF1ICh0aWxlZCBjYW55b24gc2FuZHN0b25lICsgc3VubGl0IHJpbSlcbiAgICB0aGlzLmNsaWZmVGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCBDTElGRl9UT1BfWSwgQ0xJRkZfRU5EX1gsIFdPUkxEX0ggLSBDTElGRl9UT1BfWSArIDgwLCAnY2FueW9uX2dyb3VuZF90aWxlJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRUaWxlU2NhbGUoMC4zMiwgMC4zMilcbiAgICAgIC5zZXREZXB0aCgzKTtcblxuICAgIGNvbnN0IGNsaWZmUmltID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICBjbGlmZlJpbS5maWxsU3R5bGUoMHg3YzhmNDMsIDEpO1xuICAgIGNsaWZmUmltLmZpbGxSb3VuZGVkUmVjdCgtMTAsIENMSUZGX1RPUF9ZIC0gNSwgQ0xJRkZfRU5EX1ggKyAxMiwgMTIsIDQpO1xuICAgIGNsaWZmUmltLmxpbmVTdHlsZSgzLCAweDNiMjMxMywgMSk7XG4gICAgY2xpZmZSaW0uc3Ryb2tlUmVjdCgtMTAsIENMSUZGX1RPUF9ZLCBDTElGRl9FTkRfWCArIDEwLCBXT1JMRF9IIC0gQ0xJRkZfVE9QX1kgKyA4MCk7XG5cbiAgICAvLyAzLiBXYXRlciBtb2F0IGdyYXBoaWNzIGxheWVyXG4gICAgdGhpcy53YXRlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyA0LiBTaWVnZSBlbmdpbmVlciBzdGFuZGluZyBiZWhpbmQgdGhlIHRyZWJ1Y2hldFxuICAgIHRoaXMuZW5naW5lZXJCYXNlWSA9IENMSUZGX1RPUF9ZICsgMjtcbiAgICB0aGlzLmVuZ2luZWVyU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSg2NiwgdGhpcy5lbmdpbmVlckJhc2VZLCAnZW5naW5lZXInKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0U2NhbGUoMC4zNilcbiAgICAgIC5zZXREZXB0aCg3KTtcblxuICAgIC8vIDUuIFRyZWJ1Y2hldCB3b29kZW4gQS1mcmFtZSBiYXNlICYgYXJ0aWN1bGF0ZWQgYXJtIGdyYXBoaWNzXG4gICAgdGhpcy50cmVidWNoZXRBcm1HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuICAgIHRoaXMudHJlYnVjaGV0QmFzZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMTY4LCBDTElGRl9UT1BfWSArIDQsICd0cmVidWNoZXRfYmFzZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC45NilcbiAgICAgIC5zZXRTY2FsZSgwLjQ2KVxuICAgICAgLnNldERlcHRoKDkpO1xuXG4gICAgLy8gNi4gV29vZGVuIFJhZnRcbiAgICB0aGlzLnJhZnRTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDEwMDAsIDU2MCwgJ3JhZnQnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNjUpXG4gICAgICAuc2V0U2NhbGUoMC40MilcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyA3LiBTdXBwbHkgQnVuZGxlIHByb2plY3RpbGVcbiAgICB0aGlzLmJ1bmRsZVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoTEFVTkNIX1gsIExBVU5DSF9ZLCAnc3VwcGx5X2J1bmRsZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldFNjYWxlKDAuMTQ1KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIC8vIDguIFRyYWplY3RvcnkgYXJjcywgdmVjdG9yIHRyaWFuZ2xlcywgYWltIGhhbmRsZSwgcGFydGljbGVzXG4gICAgdGhpcy5hcmNHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEzKTtcbiAgICB0aGlzLnZlY3RvckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTQpO1xuICAgIHRoaXMuYWltSGFuZGxlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5wYXJ0aWNsZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTYpO1xuXG4gICAgLy8gOS4gQ3Jpc3AgdmVjdG9yIGxhYmVsc1xuICAgIGNvbnN0IG1ha2VMYWJlbCA9IChjb2xvcjogc3RyaW5nLCBiZyA9ICdyZ2JhKDI1MCwgMjQyLCAyMjMsIDAuOSknKSA9PlxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogYmcsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTgpO1xuXG4gICAgdGhpcy5sYmxWID0gbWFrZUxhYmVsKCcjOGE1MjAwJyk7XG4gICAgdGhpcy5sYmxWeCA9IG1ha2VMYWJlbCgnIzFhNTU5OScpO1xuICAgIHRoaXMubGJsVnkgPSBtYWtlTGFiZWwoJyNhODI4MWUnKTtcbiAgICB0aGlzLmxibFRoZXRhID0gbWFrZUxhYmVsKCcjM2IyMzEzJyk7XG4gICAgdGhpcy5sYmxDb21wID0gbWFrZUxhYmVsKCcjMTM2OTYyJywgJ3JnYmEoMjM1LCAyNTAsIDI0OCwgMC45MiknKTtcbiAgICB0aGlzLmxibExpdmVWeCA9IG1ha2VMYWJlbCgnIzFhNTU5OScpO1xuICAgIHRoaXMubGJsTGl2ZVZ5ID0gbWFrZUxhYmVsKCcjYTgyODFlJyk7XG5cbiAgICAvLyBMb2FkIExldmVsIDEgYmVoaW5kIHRpdGxlIHNjcmVlbiBzbyB0aXRsZSBmbG9hdHMgb3ZlciBsaXZlIGFuaW1hdGVkIHdvcmxkXG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgZmFsc2UpO1xuXG4gICAgLy8gUG9pbnRlciBkcmFnIGFpbWluZ1xuICAgIHRoaXMuc2V0dXBQb2ludGVyQ29udHJvbHMoKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgY2FtZXJhIGZyYW1pbmdcbiAgICB0aGlzLnVwZGF0ZUNhbWVyYUxheW91dCgpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdzY2VuZV9yZWFkeScpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYW1lcmFMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICBjb25zdCB2dyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgdmggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBpZiAodncgPD0gMCB8fCB2aCA8PSAwKSByZXR1cm47XG5cbiAgICAvLyBGaXQgdGhlIGZ1bGwgMTQwMHg3NjAgY2FueW9uIHdvcmxkIGNsZWFubHkgd2l0aCBicmVhdGhpbmcgcm9vbSBmb3IgdG9wL2JvdHRvbSBIVURcbiAgICBjb25zdCB6b29tWCA9IHZ3IC8gV09STERfVztcbiAgICBjb25zdCB6b29tWSA9IHZoIC8gV09STERfSDtcbiAgICBjb25zdCB6b29tID0gTWF0aC5taW4oem9vbVgsIHpvb21ZKTtcbiAgICBjYW0uc2V0Wm9vbSh6b29tKTtcbiAgICBjYW0uY2VudGVyT24oV09STERfVyAvIDIsIFdPUkxEX0ggLyAyICsgMTIpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cFBvaW50ZXJDb250cm9scygpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnByb2pBY3RpdmUgfHwgdGhpcy5zd2luZ1N0YXRlICE9PSAnaWRsZScpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuXG4gICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBjb25zdCB7IHZ4LCB2eSB9ID0gZGVjb21wb3NlVmVsb2NpdHkodGhpcy5zcGVlZCwgdGhpcy5hbmdsZURlZyk7XG4gICAgICBjb25zdCBoYW5kbGVYID0gTEFVTkNIX1ggKyB2eCAqIFZFQ19TQ0FMRTtcbiAgICAgIGNvbnN0IGhhbmRsZVkgPSBMQVVOQ0hfWSAtIHZ5ICogVkVDX1NDQUxFO1xuXG4gICAgICBjb25zdCBkaXN0VG9IYW5kbGUgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHdvcmxkUHQueCwgd29ybGRQdC55LCBoYW5kbGVYLCBoYW5kbGVZKTtcbiAgICAgIGNvbnN0IGRpc3RUb0xhdW5jaCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4od29ybGRQdC54LCB3b3JsZFB0LnksIExBVU5DSF9YLCBMQVVOQ0hfWSk7XG5cbiAgICAgIGlmIChkaXN0VG9IYW5kbGUgPCA5NSB8fCBkaXN0VG9MYXVuY2ggPCAyNjApIHtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgICAgdGhpcy51cGRhdGVBaW1Gcm9tV29ybGRQb2ludCh3b3JsZFB0LngsIHdvcmxkUHQueSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcgfHwgIXBvaW50ZXIuaXNEb3duKSByZXR1cm47XG4gICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLnVwZGF0ZUFpbUZyb21Xb3JsZFBvaW50KHdvcmxkUHQueCwgd29ybGRQdC55KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc0RyYWdnaW5nKSByZXR1cm47XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIGlmICh0aGlzLnJlbGVhc2VUb0xhdW5jaCAmJiB0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycgJiYgIXRoaXMucHJvakFjdGl2ZSkge1xuICAgICAgICB0aGlzLmxhdW5jaCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBaW1Gcm9tV29ybGRQb2ludCh3eDogbnVtYmVyLCB3eTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHggPSBNYXRoLm1heCgxNCwgd3ggLSBMQVVOQ0hfWCk7XG4gICAgY29uc3QgZHkgPSBNYXRoLm1heCgxMCwgTEFVTkNIX1kgLSB3eSk7XG4gICAgY29uc3QgYW5nbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChyYWRUb0RlZyhNYXRoLmF0YW4yKGR5LCBkeCkpLCA1LCA4NSk7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBjb25zdCBzcGQgPSBQaGFzZXIuTWF0aC5DbGFtcChkaXN0IC8gVkVDX1NDQUxFLCAxMiwgMzgpO1xuXG4gICAgY29uc3Qgc25hcHBlZEFuZ2xlID0gTWF0aC5yb3VuZChhbmdsZSAqIDIpIC8gMjtcbiAgICBjb25zdCBzbmFwcGVkU3BlZWQgPSBNYXRoLnJvdW5kKHNwZCAqIDIpIC8gMjtcbiAgICB0aGlzLnNldEFpbShzbmFwcGVkQW5nbGUsIHNuYXBwZWRTcGVlZCwgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ3VpX2NsaWNrJywgMC43KTtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubG9hZExldmVsKDAsIGZhbHNlKTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlciwgcGxheUNsaWNrID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9ICgoaW5kZXggJSBMRVZFTFMubGVuZ3RoKSArIExFVkVMUy5sZW5ndGgpICUgTEVWRUxTLmxlbmd0aDtcbiAgICB0aGlzLmxldmVsID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgdGhpcy5zaG90cyA9IDA7XG4gICAgdGhpcy5hbmdsZURlZyA9IHRoaXMubGV2ZWwuZGVmYXVsdEFuZ2xlO1xuICAgIHRoaXMuc3BlZWQgPSB0aGlzLmxldmVsLmRlZmF1bHRTcGVlZDtcbiAgICB0aGlzLmxhc3RSYXRjaGV0QW5nbGUgPSB0aGlzLmFuZ2xlRGVnO1xuICAgIHRoaXMubGFzdFJhdGNoZXRTcGVlZCA9IHRoaXMuc3BlZWQ7XG5cbiAgICB0aGlzLnJhZnRYID0gdGhpcy5sZXZlbC5yYWZ0LnN0YXJ0WDtcbiAgICB0aGlzLnJhZnREaXIgPSAxO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5lbGV2YXRvclRvcFkgPSB0aGlzLmxldmVsLmVsZXZhdG9yID8gdGhpcy5sZXZlbC5lbGV2YXRvci5tYXhUb3BZIDogNDUwO1xuXG4gICAgLy8gQ2xlYXIgcHJldmlvdXMgbGV2ZWwgb2JqZWN0c1xuICAgIHRoaXMud2FsbE9iamVjdHMuZm9yRWFjaCgob2JqKSA9PiBvYmouZGVzdHJveSgpKTtcbiAgICB0aGlzLndhbGxPYmplY3RzID0gW107XG4gICAgaWYgKHRoaXMuZWxldmF0b3JUaWxlKSB7XG4gICAgICB0aGlzLmVsZXZhdG9yVGlsZS5kZXN0cm95KCk7XG4gICAgICB0aGlzLmVsZXZhdG9yVGlsZSA9IG51bGw7XG4gICAgfVxuICAgIGlmICh0aGlzLmVsZXZhdG9yQ2FwR2Z4KSB7XG4gICAgICB0aGlzLmVsZXZhdG9yQ2FwR2Z4LmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuZWxldmF0b3JDYXBHZnggPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLnJvY2tzLmZvckVhY2goKHIpID0+IHIuc3ByaXRlLmRlc3Ryb3koKSk7XG4gICAgdGhpcy5yb2NrcyA9IFtdO1xuICAgIHRoaXMuc3Bhd25lclRpbWVycyA9ICh0aGlzLmxldmVsLnJvY2tTcGF3bmVycyA/PyBbXSkubWFwKChzKSA9PiBzLmluaXRpYWxEZWxheVNlYyk7XG5cbiAgICAvLyBCdWlsZCBzdGF0aWMgc3RvbmUgd2FsbHNcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy5sZXZlbC53YWxscykge1xuICAgICAgY29uc3QgaCA9IHcuYm90dG9tWSAtIHcudG9wWTtcbiAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLmFkZFxuICAgICAgICAudGlsZVNwcml0ZSh3LngsIHcudG9wWSwgdy53aWR0aCwgaCwgJ3N0b25lX3dhbGxfdGlsZScpXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgICAgLnNldFRpbGVTY2FsZSgwLjI0LCAwLjI0KVxuICAgICAgICAuc2V0RGVwdGgoNik7XG4gICAgICB0aGlzLndhbGxPYmplY3RzLnB1c2godGlsZSk7XG5cbiAgICAgIGNvbnN0IGZyYW1lID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2LjUpO1xuICAgICAgZnJhbWUubGluZVN0eWxlKDMsIDB4M2IyMzEzLCAxKTtcbiAgICAgIGZyYW1lLnN0cm9rZVJlY3Qody54LCB3LnRvcFksIHcud2lkdGgsIGgpO1xuXG4gICAgICAvLyBTdW5saXQgc3RvbmUgY2FwIC8gYmF0dGxlbWVudHNcbiAgICAgIGZyYW1lLmZpbGxTdHlsZSgweGU4YzQ4NCwgMSk7XG4gICAgICBmcmFtZS5maWxsUmVjdCh3LnggLSA0LCB3LnRvcFkgLSA2LCB3LndpZHRoICsgOCwgMTApO1xuICAgICAgZnJhbWUubGluZVN0eWxlKDIuNSwgMHgzYjIzMTMsIDEpO1xuICAgICAgZnJhbWUuc3Ryb2tlUmVjdCh3LnggLSA0LCB3LnRvcFkgLSA2LCB3LndpZHRoICsgOCwgMTApO1xuXG4gICAgICBpZiAody5oYXNCYXR0bGVtZW50cykge1xuICAgICAgICBjb25zdCBtZXJsb25XID0gMjA7XG4gICAgICAgIGNvbnN0IGNvdW50ID0gTWF0aC5tYXgoMiwgTWF0aC5mbG9vcih3LndpZHRoIC8gMjgpKTtcbiAgICAgICAgY29uc3Qgc3BhY2luZyA9ICh3LndpZHRoIC0gY291bnQgKiBtZXJsb25XKSAvIE1hdGgubWF4KDEsIGNvdW50IC0gMSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICAgIGNvbnN0IG14ID0gdy54ICsgaSAqIChtZXJsb25XICsgc3BhY2luZyk7XG4gICAgICAgICAgZnJhbWUuZmlsbFN0eWxlKDB4ZGRiMzZlLCAxKTtcbiAgICAgICAgICBmcmFtZS5maWxsUmVjdChteCwgdy50b3BZIC0gMjIsIG1lcmxvblcsIDE2KTtcbiAgICAgICAgICBmcmFtZS5zdHJva2VSZWN0KG14LCB3LnRvcFkgLSAyMiwgbWVybG9uVywgMTYpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLndhbGxPYmplY3RzLnB1c2goZnJhbWUpO1xuICAgIH1cblxuICAgIC8vIEJ1aWxkIHJpc2luZyBlbGV2YXRvciBzaGFmdCAmIHBsYXRmb3JtIGlmIHByZXNlbnRcbiAgICBpZiAodGhpcy5sZXZlbC5lbGV2YXRvcikge1xuICAgICAgY29uc3QgZWxldiA9IHRoaXMubGV2ZWwuZWxldmF0b3I7XG4gICAgICBjb25zdCBndWlkZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNS41KTtcbiAgICAgIGd1aWRlLmxpbmVTdHlsZSg0LCAweDVjM2EyMSwgMC42NSk7XG4gICAgICBndWlkZS5saW5lQmV0d2VlbihlbGV2LnggKyA4LCBlbGV2Lm1pblRvcFkgLSAyNiwgZWxldi54ICsgOCwgV09STERfSCk7XG4gICAgICBndWlkZS5saW5lQmV0d2VlbihlbGV2LnggKyBlbGV2LndpZHRoIC0gOCwgZWxldi5taW5Ub3BZIC0gMjYsIGVsZXYueCArIGVsZXYud2lkdGggLSA4LCBXT1JMRF9IKTtcbiAgICAgIC8vIFRvcCBjcm9zc2JhciAmIHB1bGxleVxuICAgICAgZ3VpZGUuZmlsbFN0eWxlKDB4NmU0MjIzLCAxKTtcbiAgICAgIGd1aWRlLmZpbGxSZWN0KGVsZXYueCAtIDYsIGVsZXYubWluVG9wWSAtIDM0LCBlbGV2LndpZHRoICsgMTIsIDEyKTtcbiAgICAgIGd1aWRlLmxpbmVTdHlsZSgyLCAweDNiMjMxMywgMSk7XG4gICAgICBndWlkZS5zdHJva2VSZWN0KGVsZXYueCAtIDYsIGVsZXYubWluVG9wWSAtIDM0LCBlbGV2LndpZHRoICsgMTIsIDEyKTtcbiAgICAgIHRoaXMud2FsbE9iamVjdHMucHVzaChndWlkZSk7XG5cbiAgICAgIHRoaXMuZWxldmF0b3JUaWxlID0gdGhpcy5hZGRcbiAgICAgICAgLnRpbGVTcHJpdGUoZWxldi54LCB0aGlzLmVsZXZhdG9yVG9wWSwgZWxldi53aWR0aCwgV09STERfSCAtIHRoaXMuZWxldmF0b3JUb3BZLCAnc3RvbmVfd2FsbF90aWxlJylcbiAgICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgICAuc2V0VGlsZVNjYWxlKDAuMjIsIDAuMjIpXG4gICAgICAgIC5zZXRUaW50KDB4ZDhjNGEwKVxuICAgICAgICAuc2V0RGVwdGgoNi4yKTtcblxuICAgICAgdGhpcy5lbGV2YXRvckNhcEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNi43KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlc2V0U2hvdChmYWxzZSk7XG4gICAgaWYgKHBsYXlDbGljaykge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgndWlfY2xpY2snLCAwLjYpO1xuICAgIH1cbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBaW0oYW5nbGVEZWc6IG51bWJlciwgc3BlZWQ6IG51bWJlciwgcGxheVJhdGNoZXQgPSB0cnVlKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dEFuZ2xlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5yb3VuZChhbmdsZURlZyAqIDIpIC8gMiwgNSwgODUpO1xuICAgIGNvbnN0IG5leHRTcGVlZCA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQoc3BlZWQgKiAyKSAvIDIsIDEyLCAzOCk7XG4gICAgaWYgKG5leHRBbmdsZSA9PT0gdGhpcy5hbmdsZURlZyAmJiBuZXh0U3BlZWQgPT09IHRoaXMuc3BlZWQpIHJldHVybjtcblxuICAgIHRoaXMuYW5nbGVEZWcgPSBuZXh0QW5nbGU7XG4gICAgdGhpcy5zcGVlZCA9IG5leHRTcGVlZDtcblxuICAgIGlmIChcbiAgICAgIHBsYXlSYXRjaGV0ICYmXG4gICAgICAoTWF0aC5hYnModGhpcy5hbmdsZURlZyAtIHRoaXMubGFzdFJhdGNoZXRBbmdsZSkgPj0gMS41IHx8XG4gICAgICAgIE1hdGguYWJzKHRoaXMuc3BlZWQgLSB0aGlzLmxhc3RSYXRjaGV0U3BlZWQpID49IDEuMClcbiAgICApIHtcbiAgICAgIHRoaXMubGFzdFJhdGNoZXRBbmdsZSA9IHRoaXMuYW5nbGVEZWc7XG4gICAgICB0aGlzLmxhc3RSYXRjaGV0U3BlZWQgPSB0aGlzLnNwZWVkO1xuICAgICAgY29uc3QgcGl0Y2ggPSAwLjg1ICsgKCh0aGlzLmFuZ2xlRGVnICsgdGhpcy5zcGVlZCkgLyAxMzApICogMC4zNTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ3JhdGNoZXQnLCAwLjQ1LCBwaXRjaCk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgZmxpcENvbXBsZW1lbnRhcnlBbmdsZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wcm9qQWN0aXZlIHx8IHRoaXMuc3dpbmdTdGF0ZSAhPT0gJ2lkbGUnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrKCk7XG4gICAgY29uc3QgY29tcCA9IGNvbXBsZW1lbnRhcnlBbmdsZSh0aGlzLmFuZ2xlRGVnKTtcbiAgICB0aGlzLnNldEFpbShjb21wLCB0aGlzLnNwZWVkLCBmYWxzZSk7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgncmF0Y2hldCcsIDAuNjUsIDEuMTUpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZUxpdmVWZWN0b3JzKCk6IHZvaWQge1xuICAgIHRoaXMuc2hvd0xpdmVWZWN0b3JzID0gIXRoaXMuc2hvd0xpdmVWZWN0b3JzO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ3VpX2NsaWNrJywgMC41KTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVDb21wQXJjKCk6IHZvaWQge1xuICAgIHRoaXMuc2hvd0NvbXBBcmMgPSAhdGhpcy5zaG93Q29tcEFyYztcbiAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNSk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlUmVsZWFzZVRvTGF1bmNoKCk6IHZvaWQge1xuICAgIHRoaXMucmVsZWFzZVRvTGF1bmNoID0gIXRoaXMucmVsZWFzZVRvTGF1bmNoO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ3VpX2NsaWNrJywgMC41KTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBsYXVuY2goKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnByb2pBY3RpdmUgfHwgdGhpcy5zd2luZ1N0YXRlICE9PSAnaWRsZScpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdsYXVuY2gnLCAwLjgyKTtcblxuICAgIHRoaXMuc2hvdHMgKz0gMTtcbiAgICB0aGlzLnByb2pMYW5kZWQgPSBmYWxzZTtcbiAgICB0aGlzLnByb2pEZWZsZWN0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnByb2pUcmFpbCA9IFtdO1xuICAgIHRoaXMucHJvalRyYWlsQWNjdW0gPSAwO1xuICAgIHRoaXMubGF1bmNoQW5nbGVTbmFwc2hvdCA9IHRoaXMuYW5nbGVEZWc7XG4gICAgdGhpcy5sYXVuY2hTcGVlZFNuYXBzaG90ID0gdGhpcy5zcGVlZDtcblxuICAgIHRoaXMuc3dpbmdTdGF0ZSA9ICdzd2luZ2luZyc7XG4gICAgdGhpcy5zd2luZ1Byb2dyZXNzID0gMDtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldFNob3QocGxheVNvdW5kID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMucHJvakFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucHJvakxhbmRlZCA9IGZhbHNlO1xuICAgIHRoaXMucHJvakRlZmxlY3RlZCA9IGZhbHNlO1xuICAgIHRoaXMucHJvakZsaWdodFRpbWUgPSAwO1xuICAgIHRoaXMucHJvalggPSBMQVVOQ0hfWDtcbiAgICB0aGlzLnByb2pZID0gTEFVTkNIX1k7XG4gICAgdGhpcy5wcm9qVnggPSAwO1xuICAgIHRoaXMucHJvalZ5ID0gMDtcbiAgICB0aGlzLnByb2pUcmFpbCA9IFtdO1xuICAgIHRoaXMuc3dpbmdTdGF0ZSA9ICdpZGxlJztcbiAgICB0aGlzLnN3aW5nUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuYnVuZGxlU3ByaXRlLnNldFZpc2libGUodHJ1ZSkuc2V0Um90YXRpb24oMCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2xldmVsX2NvbXBsZXRlJykge1xuICAgICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICB9XG4gICAgaWYgKHBsYXlTb3VuZCkge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgndWlfY2xpY2snLCAwLjU1KTtcbiAgICB9XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5wb2xsSGFyZHdhcmVHYW1lcGFkKGNsYW1wZWREdCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihjbGFtcGVkRHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKHRvdGFsU2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZml4ZWREdCA9IDEgLyA2MDtcbiAgICBsZXQgcmVtYWluaW5nID0gdG90YWxTZWNvbmRzO1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwLjAwMDEpIHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4ocmVtYWluaW5nLCBmaXhlZER0KTtcbiAgICAgIHRoaXMuc3RlcEZpeGVkKGR0KTtcbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwRml4ZWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcblxuICAgIC8vIDEuIE1vdmUgcmFmdCBzbW9vdGhseSB3aXRoaW4gbW9hdCBib3VuZHNcbiAgICBjb25zdCByYWZ0Q2ZnID0gdGhpcy5sZXZlbC5yYWZ0O1xuICAgIGlmIChyYWZ0Q2ZnLnNwZWVkID4gMCAmJiByYWZ0Q2ZnLm1heFggPiByYWZ0Q2ZnLm1pblgpIHtcbiAgICAgIHRoaXMucmFmdFggKz0gdGhpcy5yYWZ0RGlyICogcmFmdENmZy5zcGVlZCAqIGR0O1xuICAgICAgaWYgKHRoaXMucmFmdFggPj0gcmFmdENmZy5tYXhYKSB7XG4gICAgICAgIHRoaXMucmFmdFggPSByYWZ0Q2ZnLm1heFg7XG4gICAgICAgIHRoaXMucmFmdERpciA9IC0xO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnJhZnRYIDw9IHJhZnRDZmcubWluWCkge1xuICAgICAgICB0aGlzLnJhZnRYID0gcmFmdENmZy5taW5YO1xuICAgICAgICB0aGlzLnJhZnREaXIgPSAxO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIE9zY2lsbGF0ZSByaXNpbmcgZWxldmF0b3IgYmFycmllclxuICAgIGlmICh0aGlzLmxldmVsLmVsZXZhdG9yKSB7XG4gICAgICBjb25zdCBlbGV2ID0gdGhpcy5sZXZlbC5lbGV2YXRvcjtcbiAgICAgIGNvbnN0IG1pZCA9IChlbGV2Lm1pblRvcFkgKyBlbGV2Lm1heFRvcFkpIC8gMjtcbiAgICAgIGNvbnN0IGFtcCA9IChlbGV2Lm1heFRvcFkgLSBlbGV2Lm1pblRvcFkpIC8gMjtcbiAgICAgIGNvbnN0IHBoYXNlID0gKCh0aGlzLnNpbVRpbWUgLyBlbGV2LnBlcmlvZFNlYykgKiBNYXRoLlBJICogMikgKyAoZWxldi5waGFzZU9mZnNldCA/PyAwKTtcbiAgICAgIHRoaXMuZWxldmF0b3JUb3BZID0gbWlkICsgTWF0aC5zaW4ocGhhc2UpICogYW1wO1xuICAgIH1cblxuICAgIC8vIDMuIEZhbGxpbmcgcm9jayBzcGF3bmVycyAmIHJvY2sgcGh5c2ljc1xuICAgIGlmICh0aGlzLmxldmVsLnJvY2tTcGF3bmVycyAmJiB0aGlzLnNjcmVlblN0YXRlICE9PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLmxldmVsLnJvY2tTcGF3bmVycy5mb3JFYWNoKChzcGF3bmVyLCBpZHgpID0+IHtcbiAgICAgICAgdGhpcy5zcGF3bmVyVGltZXJzW2lkeF0gLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLnNwYXduZXJUaW1lcnNbaWR4XSA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zcGF3bmVyVGltZXJzW2lkeF0gPSBzcGF3bmVyLmludGVydmFsU2VjO1xuICAgICAgICAgIHRoaXMuc3Bhd25Sb2NrKHNwYXduZXIueCwgc3Bhd25lci5mYWxsU3BlZWQsIHNwYXduZXIucmFkaXVzKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucm9ja3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHJvY2sgPSB0aGlzLnJvY2tzW2ldO1xuICAgICAgcm9jay52eSArPSBHUkFWSVRZICogUFhfUEVSX00gKiAwLjU1ICogZHQ7XG4gICAgICByb2NrLnkgKz0gcm9jay52eSAqIGR0O1xuICAgICAgcm9jay5zcHJpdGUuc2V0UG9zaXRpb24ocm9jay54LCByb2NrLnkpO1xuICAgICAgcm9jay5zcHJpdGUucm90YXRpb24gKz0gcm9jay5yb3RTcGVlZCAqIGR0O1xuXG4gICAgICAvLyBDaGVjayBjb2xsaXNpb24gd2l0aCBhY3RpdmUgc3VwcGx5IGJ1bmRsZVxuICAgICAgaWYgKHRoaXMucHJvakFjdGl2ZSAmJiAhcm9jay5oaXRCdW5kbGUpIHtcbiAgICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wcm9qWCwgdGhpcy5wcm9qWSwgcm9jay54LCByb2NrLnkpO1xuICAgICAgICBpZiAoZGlzdCA8IHJvY2sucmFkaXVzICsgQlVORExFX1JBRElVUykge1xuICAgICAgICAgIHJvY2suaGl0QnVuZGxlID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLnByb2pEZWZsZWN0ZWQgPSB0cnVlO1xuICAgICAgICAgIC8vIERlZmxlY3QgcHJvamVjdGlsZSB2ZWxvY2l0eSByZWFsaXN0aWNhbGx5XG4gICAgICAgICAgdGhpcy5wcm9qVnggPSB0aGlzLnByb2pWeCAqIDAuMzUgLSA1LjU7XG4gICAgICAgICAgdGhpcy5wcm9qVnkgPSBNYXRoLm1pbih0aGlzLnByb2pWeSwgMikgLSA4LjU7XG4gICAgICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgncm9ja19oaXQnLCAwLjg1KTtcbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5wcm9qWCwgdGhpcy5wcm9qWSwgMHhjODdkNDQsIDE2LCAxNzApO1xuICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE2MCwgMC4wMDYpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFNwbGFzaCBpbnRvIG1vYXRcbiAgICAgIGlmIChyb2NrLnkgPj0gdGhpcy5sZXZlbC53YXRlclkgKyAxMikge1xuICAgICAgICB0aGlzLnNwYXduQnVyc3Qocm9jay54LCB0aGlzLmxldmVsLndhdGVyWSwgMHg4Y2Q5ZWUsIDEwLCAxMjApO1xuICAgICAgICByb2NrLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMucm9ja3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFRyZWJ1Y2hldCBzd2luZyBhbmltYXRpb24gLT4gcmVsZWFzZSBwcm9qZWN0aWxlXG4gICAgaWYgKHRoaXMuc3dpbmdTdGF0ZSA9PT0gJ3N3aW5naW5nJykge1xuICAgICAgdGhpcy5zd2luZ1Byb2dyZXNzICs9IGR0IC8gMC4yMjtcbiAgICAgIGlmICh0aGlzLnN3aW5nUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICB0aGlzLnN3aW5nUHJvZ3Jlc3MgPSAxO1xuICAgICAgICB0aGlzLnN3aW5nU3RhdGUgPSAnZm9sbG93dGhyb3VnaCc7XG4gICAgICAgIHRoaXMucmVsZWFzZVByb2plY3RpbGUoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc3dpbmdTdGF0ZSA9PT0gJ2ZvbGxvd3Rocm91Z2gnKSB7XG4gICAgICB0aGlzLnN3aW5nUHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCB0aGlzLnN3aW5nUHJvZ3Jlc3MgLSBkdCAqIDEuNCk7XG4gICAgICBpZiAodGhpcy5zd2luZ1Byb2dyZXNzIDw9IDAgJiYgIXRoaXMucHJvakFjdGl2ZSkge1xuICAgICAgICB0aGlzLnN3aW5nU3RhdGUgPSAnaWRsZSc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gVHJ1ZSAyRCBQcm9qZWN0aWxlIE1vdGlvbiB1cGRhdGUgKGNvbnN0YW50IHZ4LCBncmF2aXR5LWFjY2VsZXJhdGVkIHZ5KVxuICAgIGlmICh0aGlzLnByb2pBY3RpdmUpIHtcbiAgICAgIGNvbnN0IHByZXZZID0gdGhpcy5wcm9qWTtcbiAgICAgIHRoaXMucHJvakZsaWdodFRpbWUgKz0gZHQ7XG4gICAgICB0aGlzLnByb2pWeSAtPSBHUkFWSVRZICogZHQ7XG4gICAgICB0aGlzLnByb2pYICs9IHRoaXMucHJvalZ4ICogUFhfUEVSX00gKiBkdDtcbiAgICAgIHRoaXMucHJvalkgLT0gdGhpcy5wcm9qVnkgKiBQWF9QRVJfTSAqIGR0O1xuICAgICAgdGhpcy5idW5kbGVTcHJpdGUucm90YXRpb24gKz0gNC4yICogZHQ7XG5cbiAgICAgIHRoaXMucHJvalRyYWlsQWNjdW0gKz0gZHQ7XG4gICAgICBpZiAodGhpcy5wcm9qVHJhaWxBY2N1bSA+PSAwLjA3KSB7XG4gICAgICAgIHRoaXMucHJvalRyYWlsQWNjdW0gPSAwO1xuICAgICAgICB0aGlzLnByb2pUcmFpbC5wdXNoKHsgeDogdGhpcy5wcm9qWCwgeTogdGhpcy5wcm9qWSB9KTtcbiAgICAgICAgaWYgKHRoaXMucHJvalRyYWlsLmxlbmd0aCA+IDE0MCkgdGhpcy5wcm9qVHJhaWwuc2hpZnQoKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5jaGVja1Byb2plY3RpbGVDb2xsaXNpb25zKHByZXZZKTtcbiAgICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5wcm9qTGFuZGVkKSB7XG4gICAgICAvLyBCdW5kbGUgcmlkZXMgc21vb3RobHkgb24gdG9wIG9mIHRoZSBtb3ZpbmcgcmFmdFxuICAgICAgdGhpcy5wcm9qWCA9IHRoaXMucmFmdFggKyB0aGlzLnByb2pMYW5kT2Zmc2V0WDtcbiAgICAgIHRoaXMucHJvalkgPSB0aGlzLmxldmVsLnJhZnQuZGVja1kgLSBCVU5ETEVfUkFESVVTICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMy4yKSAqIDIuNTtcbiAgICB9XG5cbiAgICAvLyA2LiBFbmdpbmVlciBjZWxlYnJhdG9yeSBob3BcbiAgICBpZiAodGhpcy5lbmdpbmVlckp1bXBUID4gMCkge1xuICAgICAgdGhpcy5lbmdpbmVlckp1bXBUID0gTWF0aC5tYXgoMCwgdGhpcy5lbmdpbmVlckp1bXBUIC0gZHQpO1xuICAgICAgY29uc3QganVtcEFyYyA9IE1hdGguc2luKCh0aGlzLmVuZ2luZWVySnVtcFQgLyAwLjU1KSAqIE1hdGguUEkpO1xuICAgICAgdGhpcy5lbmdpbmVlclNwcml0ZS5zZXRZKHRoaXMuZW5naW5lZXJCYXNlWSAtIE1hdGgubWF4KDAsIGp1bXBBcmMpICogMjQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVuZ2luZWVyU3ByaXRlLnNldFkodGhpcy5lbmdpbmVlckJhc2VZKTtcbiAgICB9XG5cbiAgICAvLyA3LiBVcGRhdGUgYnVyc3QgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAudnkgKz0gcC5ncmF2aXR5ICogZHQ7XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbGVhc2VQcm9qZWN0aWxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgdngsIHZ5IH0gPSBkZWNvbXBvc2VWZWxvY2l0eSh0aGlzLmxhdW5jaFNwZWVkU25hcHNob3QsIHRoaXMubGF1bmNoQW5nbGVTbmFwc2hvdCk7XG4gICAgdGhpcy5wcm9qQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnByb2pYID0gTEFVTkNIX1g7XG4gICAgdGhpcy5wcm9qWSA9IExBVU5DSF9ZO1xuICAgIHRoaXMucHJvalZ4ID0gdng7XG4gICAgdGhpcy5wcm9qVnkgPSB2eTtcbiAgICB0aGlzLnByb2pGbGlnaHRUaW1lID0gMDtcbiAgICB0aGlzLnByb2pUcmFpbCA9IFt7IHg6IExBVU5DSF9YLCB5OiBMQVVOQ0hfWSB9XTtcbiAgICB0aGlzLnNwYXduQnVyc3QoTEFVTkNIX1gsIExBVU5DSF9ZLCAweGYyZDlhMCwgOCwgOTApO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1Byb2plY3RpbGVDb2xsaXNpb25zKHByZXZZOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyAxLiBDaGVjayBsYW5kaW5nIG9uIHRoZSB3b29kZW4gcmFmdCBkZWNrICh3aGVuIGRlc2NlbmRpbmcpXG4gICAgY29uc3QgcmFmdCA9IHRoaXMubGV2ZWwucmFmdDtcbiAgICBjb25zdCBkZWNrTGVmdCA9IHRoaXMucmFmdFggLSByYWZ0LndpZHRoIC8gMjtcbiAgICBjb25zdCBkZWNrUmlnaHQgPSB0aGlzLnJhZnRYICsgcmFmdC53aWR0aCAvIDI7XG4gICAgY29uc3QgZGVja1N1cmZhY2VZID0gcmFmdC5kZWNrWSAtIEJVTkRMRV9SQURJVVMgKyA0O1xuXG4gICAgaWYgKFxuICAgICAgdGhpcy5wcm9qVnkgPD0gMCAmJlxuICAgICAgdGhpcy5wcm9qWCA+PSBkZWNrTGVmdCAtIDQgJiZcbiAgICAgIHRoaXMucHJvalggPD0gZGVja1JpZ2h0ICsgNCAmJlxuICAgICAgcHJldlkgPD0gZGVja1N1cmZhY2VZICsgMTggJiZcbiAgICAgIHRoaXMucHJvalkgPj0gZGVja1N1cmZhY2VZIC0gNCAmJlxuICAgICAgdGhpcy5wcm9qWSA8PSBkZWNrU3VyZmFjZVkgKyAzNFxuICAgICkge1xuICAgICAgdGhpcy5oYW5kbGVSYWZ0TGFuZGluZygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDIuIENoZWNrIHN0YXRpYyBzdG9uZSB3YWxsc1xuICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLmxldmVsLndhbGxzKSB7XG4gICAgICBpZiAoY2lyY2xlSW50ZXJzZWN0c1JlY3QodGhpcy5wcm9qWCwgdGhpcy5wcm9qWSwgQlVORExFX1JBRElVUywgdy54LCB3LnRvcFksIHcud2lkdGgsIHcuYm90dG9tWSAtIHcudG9wWSkpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVNaXNzKCdzdG9uZV90aHVkJywgMHhkOGI0N2MpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gQ2hlY2sgcmlzaW5nIGVsZXZhdG9yIGJhcnJpZXJcbiAgICBpZiAodGhpcy5sZXZlbC5lbGV2YXRvcikge1xuICAgICAgY29uc3QgZWxldiA9IHRoaXMubGV2ZWwuZWxldmF0b3I7XG4gICAgICBpZiAoXG4gICAgICAgIGNpcmNsZUludGVyc2VjdHNSZWN0KFxuICAgICAgICAgIHRoaXMucHJvalgsXG4gICAgICAgICAgdGhpcy5wcm9qWSxcbiAgICAgICAgICBCVU5ETEVfUkFESVVTLFxuICAgICAgICAgIGVsZXYueCxcbiAgICAgICAgICB0aGlzLmVsZXZhdG9yVG9wWSxcbiAgICAgICAgICBlbGV2LndpZHRoLFxuICAgICAgICAgIFdPUkxEX0ggLSB0aGlzLmVsZXZhdG9yVG9wWVxuICAgICAgICApXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5oYW5kbGVNaXNzKCdzdG9uZV90aHVkJywgMHhjOTljNjIpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gQ2hlY2sgd2F0ZXIgbW9hdCBzcGxhc2hcbiAgICBpZiAodGhpcy5wcm9qWCA+PSB0aGlzLmxldmVsLndhdGVyU3RhcnRYIC0gMTAgJiYgdGhpcy5wcm9qWSA+PSB0aGlzLmxldmVsLndhdGVyWSkge1xuICAgICAgdGhpcy5oYW5kbGVNaXNzKCdzcGxhc2gnLCAweDdmZDRlYik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gNS4gQ2hlY2sgY2FueW9uIGZsb29yIG9yIG91dCBvZiB3b3JsZCBib3VuZHNcbiAgICBpZiAoXG4gICAgICAodGhpcy5wcm9qWCA8IHRoaXMubGV2ZWwud2F0ZXJTdGFydFggJiYgdGhpcy5wcm9qWSA+PSBDTElGRl9UT1BfWSAtIEJVTkRMRV9SQURJVVMgJiYgdGhpcy5wcm9qRmxpZ2h0VGltZSA+IDAuMjUpIHx8XG4gICAgICB0aGlzLnByb2pZID4gV09STERfSCArIDMwIHx8XG4gICAgICB0aGlzLnByb2pYID4gV09STERfVyArIDYwIHx8XG4gICAgICB0aGlzLnByb2pYIDwgLTQwXG4gICAgKSB7XG4gICAgICB0aGlzLmhhbmRsZU1pc3MoJ3N0b25lX3RodWQnLCAweGM4ODQ1MCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSYWZ0TGFuZGluZygpOiB2b2lkIHtcbiAgICB0aGlzLnByb2pBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnByb2pMYW5kZWQgPSB0cnVlO1xuICAgIHRoaXMucHJvakxhbmRPZmZzZXRYID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICB0aGlzLnByb2pYIC0gdGhpcy5yYWZ0WCxcbiAgICAgIC10aGlzLmxldmVsLnJhZnQud2lkdGggKiAwLjM2LFxuICAgICAgdGhpcy5sZXZlbC5yYWZ0LndpZHRoICogMC4zNlxuICAgICk7XG4gICAgdGhpcy5idW5kbGVTcHJpdGUuc2V0Um90YXRpb24oMCk7XG4gICAgdGhpcy5lbmdpbmVlckp1bXBUID0gMC41NTtcblxuICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ3ZpY3RvcnknLCAwLjg1KTtcbiAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5wcm9qWCwgdGhpcy5sZXZlbC5yYWZ0LmRlY2tZIC0gMTIsIDB4ZjJjMjQ5LCAyMiwgMjAwKTtcbiAgICB0aGlzLnNwYXduQnVyc3QodGhpcy5wcm9qWCwgdGhpcy5sZXZlbC5yYWZ0LmRlY2tZIC0gMTIsIDB4ZDk0NjM3LCAxNCwgMTgwKTtcblxuICAgIC8vIEFjY3VyYWN5ICYgZWZmaWNpZW5jeSBib251c1xuICAgIGNvbnN0IGNlbnRlckFjY3VyYWN5ID0gTWF0aC5tYXgoMCwgMSAtIE1hdGguYWJzKHRoaXMucHJvakxhbmRPZmZzZXRYKSAvICh0aGlzLmxldmVsLnJhZnQud2lkdGggLyAyKSk7XG4gICAgY29uc3Qgc2hvdEJvbnVzID0gTWF0aC5tYXgoMTAwLCA0NTAgLSAodGhpcy5zaG90cyAtIDEpICogNzUpO1xuICAgIGNvbnN0IGxldmVsU2NvcmUgPSBNYXRoLnJvdW5kKHNob3RCb251cyArIGNlbnRlckFjY3VyYWN5ICogMTUwKTtcbiAgICB0aGlzLnNjb3JlICs9IGxldmVsU2NvcmU7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdsZXZlbF9jb21wbGV0ZSc7XG5cbiAgICBjb25zdCByZXN1bHQ6IExldmVsUmVzdWx0RGF0YSA9IHtcbiAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIGlzRmluYWxMZXZlbDogdGhpcy5sZXZlbEluZGV4ID49IExFVkVMUy5sZW5ndGggLSAxLFxuICAgICAgbGV2ZWxTY29yZSxcbiAgICAgIHRvdGFsU2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBmbGlnaHRUaW1lOiB0aGlzLnByb2pGbGlnaHRUaW1lLFxuICAgICAgaW5zaWdodDogdGhpcy5sZXZlbC5pbnNpZ2h0LFxuICAgICAgYW5nbGVEZWc6IHRoaXMubGF1bmNoQW5nbGVTbmFwc2hvdCxcbiAgICAgIHNwZWVkOiB0aGlzLmxhdW5jaFNwZWVkU25hcHNob3QsXG4gICAgfTtcblxuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2xldmVsX2NvbXBsZXRlJywgcmVzdWx0KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTWlzcyhzZng6ICdzcGxhc2gnIHwgJ3N0b25lX3RodWQnLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wcm9qQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeChzZngsIDAuOCk7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMucHJvalgsIE1hdGgubWluKHRoaXMucHJvalksIHRoaXMubGV2ZWwud2F0ZXJZKSwgY29sb3IsIDE4LCAxNzUpO1xuICAgIHRoaXMuYnVuZGxlU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEyMCwgMC4wMDQpO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blJvY2soeDogbnVtYmVyLCBmYWxsU3BlZWQ6IG51bWJlciwgcmFkaXVzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHgsIC0zMCwgJ2ZhbGxpbmdfcm9jaycpXG4gICAgICAuc2V0U2NhbGUoKHJhZGl1cyAqIDIpIC8gMjQ1KVxuICAgICAgLnNldERlcHRoKDExKTtcbiAgICB0aGlzLnJvY2tzLnB1c2goe1xuICAgICAgc3ByaXRlLFxuICAgICAgeCxcbiAgICAgIHk6IC0zMCxcbiAgICAgIHZ5OiBmYWxsU3BlZWQsXG4gICAgICByYWRpdXMsXG4gICAgICByb3RTcGVlZDogKE1hdGgucmFuZG9tKCkgPiAwLjUgPyAxIDogLTEpICogKDEuOCArIE1hdGgucmFuZG9tKCkgKiAxLjQpLFxuICAgICAgaGl0QnVuZGxlOiBmYWxzZSxcbiAgICB9KTtcbiAgICAvLyBEdXN0IHdhcm5pbmcgcHVmZiBhdCB0b3Agb2YgZ29yZ2VcbiAgICB0aGlzLnNwYXduQnVyc3QoeCwgMTIsIDB4ZDhhODczLCA4LCA3MCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIsIHNwZWVkTWF4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IC1NYXRoLlBJICogTWF0aC5yYW5kb20oKTtcbiAgICAgIGNvbnN0IHNwZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIHNwZWVkTWF4O1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAtIDM1LFxuICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDQuNSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIGxpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgbWF4TGlmZTogMC45LFxuICAgICAgICBncmF2aXR5OiAzNDAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICB0aGlzLnBhZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5wYWRDb29sZG93biAtIGR0KTtcbiAgICBjb25zdCBheGlzWCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgY29uc3QgYXhpc1kgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgIGlmIChNYXRoLmFicyhheGlzWSkgPiAwLjI1ICYmICF0aGlzLnByb2pBY3RpdmUpIHtcbiAgICAgIHRoaXMuc2V0QWltKHRoaXMuYW5nbGVEZWcgLSBheGlzWSAqIDMyICogZHQsIHRoaXMuc3BlZWQsIHRydWUpO1xuICAgIH1cbiAgICBpZiAoTWF0aC5hYnMoYXhpc1gpID4gMC4yNSAmJiAhdGhpcy5wcm9qQWN0aXZlKSB7XG4gICAgICB0aGlzLnNldEFpbSh0aGlzLmFuZ2xlRGVnLCB0aGlzLnNwZWVkICsgYXhpc1ggKiAxNCAqIGR0LCB0cnVlKTtcbiAgICB9XG4gICAgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkICYmIHRoaXMucGFkQ29vbGRvd24gPD0gMCkge1xuICAgICAgdGhpcy5wYWRDb29sZG93biA9IDAuMzU7XG4gICAgICB0aGlzLmxhdW5jaCgpO1xuICAgIH0gZWxzZSBpZiAocGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQgJiYgdGhpcy5wYWRDb29sZG93biA8PSAwKSB7XG4gICAgICB0aGlzLnBhZENvb2xkb3duID0gMC4zNTtcbiAgICAgIHRoaXMucmVzZXRTaG90KCk7XG4gICAgfSBlbHNlIGlmIChwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCAmJiB0aGlzLnBhZENvb2xkb3duIDw9IDApIHtcbiAgICAgIHRoaXMucGFkQ29vbGRvd24gPSAwLjM1O1xuICAgICAgdGhpcy5mbGlwQ29tcGxlbWVudGFyeUFuZ2xlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGcmFtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRyYXdXYXRlcigpO1xuICAgIHRoaXMuZHJhd0VsZXZhdG9yKCk7XG4gICAgdGhpcy5kcmF3VHJlYnVjaGV0QXJtKCk7XG4gICAgdGhpcy51cGRhdGVSYWZ0QW5kQnVuZGxlKCk7XG4gICAgdGhpcy5kcmF3QXJjc0FuZFZlY3RvcnMoKTtcbiAgICB0aGlzLmRyYXdQYXJ0aWNsZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1dhdGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLndhdGVyR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB3eSA9IHRoaXMubGV2ZWwud2F0ZXJZO1xuICAgIGNvbnN0IHd4ID0gdGhpcy5sZXZlbC53YXRlclN0YXJ0WDtcbiAgICBjb25zdCB3dyA9IFdPUkxEX1cgLSB3eCArIDEyMDtcblxuICAgIC8vIFN1YnRsZSByaW0gb3V0bGluZSBhbG9uZyB0ZXh0dXJlZCBnb3JnZSBmbG9vclxuICAgIGcubGluZVN0eWxlKDIuNSwgMHgzYjIzMTMsIDAuNyk7XG4gICAgZy5saW5lQmV0d2VlbihDTElGRl9FTkRfWCwgQ0xJRkZfVE9QX1kgKyAyNCwgd3gsIENMSUZGX1RPUF9ZICsgMjQpO1xuXG4gICAgLy8gTW9hdCBkZWVwIHdhdGVyIGZpbGxcbiAgICBnLmZpbGxTdHlsZSgweDI4Nzg5NiwgMC45Mik7XG4gICAgZy5maWxsUmVjdCh3eCwgd3ksIHd3LCBXT1JMRF9IIC0gd3kgKyA5MCk7XG4gICAgZy5maWxsU3R5bGUoMHgzYTlkYjgsIDAuNzgpO1xuICAgIGcuZmlsbFJlY3Qod3gsIHd5LCB3dywgMzIpO1xuXG4gICAgLy8gQW5pbWF0ZWQgc3VubGl0IHJpcHBsZXNcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4YjhlZWY3LCAwLjcyKTtcbiAgICBmb3IgKGxldCByb3cgPSAwOyByb3cgPCA0OyByb3crKykge1xuICAgICAgY29uc3QgcnkgPSB3eSArIDEyICsgcm93ICogMjg7XG4gICAgICBjb25zdCBvZmZzZXQgPSAodGhpcy5zaW1UaW1lICogKDIyICsgcm93ICogOCkgKyByb3cgKiA1NSkgJSA5MDtcbiAgICAgIGZvciAobGV0IHggPSB3eCArIDEwICsgb2Zmc2V0OyB4IDwgV09STERfVyArIDQwOyB4ICs9IDkwKSB7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHgsIHJ5KTtcbiAgICAgICAgZy5saW5lVG8oeCArIDM0LCByeSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIuNSArIHggKiAwLjAzKSAqIDIpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcmlzcCB3YXRlciBzdXJmYWNlIGZvYW0gbGluZVxuICAgIGcubGluZVN0eWxlKDMsIDB4ZGJmN2ZjLCAwLjkpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgeCA9IHd4OyB4IDw9IFdPUkxEX1cgKyA2MDsgeCArPSAyNCkge1xuICAgICAgY29uc3Qgc3kgPSB3eSArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMuMCArIHggKiAwLjA0KSAqIDIuNTtcbiAgICAgIGlmICh4ID09PSB3eCkgZy5tb3ZlVG8oeCwgc3kpO1xuICAgICAgZWxzZSBnLmxpbmVUbyh4LCBzeSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RWxldmF0b3IoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxldmVsLmVsZXZhdG9yIHx8ICF0aGlzLmVsZXZhdG9yVGlsZSB8fCAhdGhpcy5lbGV2YXRvckNhcEdmeCkgcmV0dXJuO1xuICAgIGNvbnN0IGVsZXYgPSB0aGlzLmxldmVsLmVsZXZhdG9yO1xuICAgIGNvbnN0IHRvcFkgPSB0aGlzLmVsZXZhdG9yVG9wWTtcblxuICAgIHRoaXMuZWxldmF0b3JUaWxlLnNldFBvc2l0aW9uKGVsZXYueCwgdG9wWSk7XG4gICAgdGhpcy5lbGV2YXRvclRpbGUuc2V0U2l6ZShlbGV2LndpZHRoLCBXT1JMRF9IIC0gdG9wWSArIDQwKTtcblxuICAgIGNvbnN0IGcgPSB0aGlzLmVsZXZhdG9yQ2FwR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICAvLyBJcm9uLWJhbmRlZCB0aW1iZXIgZWxldmF0b3IgY2FwXG4gICAgZy5saW5lU3R5bGUoMywgMHgzYjIzMTMsIDEpO1xuICAgIGcuc3Ryb2tlUmVjdChlbGV2LngsIHRvcFksIGVsZXYud2lkdGgsIFdPUkxEX0ggLSB0b3BZKTtcbiAgICBnLmZpbGxTdHlsZSgweDhlNTYyYiwgMSk7XG4gICAgZy5maWxsUmVjdChlbGV2LnggLSA1LCB0b3BZIC0gOCwgZWxldi53aWR0aCArIDEwLCAxNCk7XG4gICAgZy5zdHJva2VSZWN0KGVsZXYueCAtIDUsIHRvcFkgLSA4LCBlbGV2LndpZHRoICsgMTAsIDE0KTtcblxuICAgIC8vIExpZnRpbmcgaG9pc3Qgcm9wZXMgdXAgdG8gY3Jvc3NiYXJcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4NWMzYTIxLCAwLjkpO1xuICAgIGcubGluZUJldHdlZW4oZWxldi54ICsgMTQsIGVsZXYubWluVG9wWSAtIDIyLCBlbGV2LnggKyAxNCwgdG9wWSAtIDgpO1xuICAgIGcubGluZUJldHdlZW4oZWxldi54ICsgZWxldi53aWR0aCAtIDE0LCBlbGV2Lm1pblRvcFkgLSAyMiwgZWxldi54ICsgZWxldi53aWR0aCAtIDE0LCB0b3BZIC0gOCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUcmVidWNoZXRBcm0oKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMudHJlYnVjaGV0QXJtR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHBpdm90WCA9IDE2ODtcbiAgICBjb25zdCBwaXZvdFkgPSBDTElGRl9UT1BfWSAtIDEwMjtcblxuICAgIC8vIENvY2tlZCBhcm0gdGlsdHMgYmFjazsgZHVyaW5nIHN3aW5nIGl0IHdoaXBzIGNsb2Nrd2lzZSB1cCB0aHJvdWdoIHJlbGVhc2VcbiAgICBjb25zdCByZXN0QXJtRGVnID0gLTE0OCArICh0aGlzLmFuZ2xlRGVnIC0gNDUpICogMC4yNTtcbiAgICBjb25zdCBmaXJlQXJtRGVnID0gLTMyO1xuICAgIGNvbnN0IGFybURlZyA9IFBoYXNlci5NYXRoLkxpbmVhcihyZXN0QXJtRGVnLCBmaXJlQXJtRGVnLCB0aGlzLnN3aW5nUHJvZ3Jlc3MpO1xuICAgIGNvbnN0IGFybVJhZCA9IGRlZ1RvUmFkKGFybURlZyk7XG5cbiAgICBjb25zdCBsb25nTGVuID0gODg7XG4gICAgY29uc3Qgc2hvcnRMZW4gPSAzNjtcbiAgICBjb25zdCB0YWlsWCA9IHBpdm90WCArIE1hdGguY29zKGFybVJhZCkgKiBsb25nTGVuO1xuICAgIGNvbnN0IHRhaWxZID0gcGl2b3RZICsgTWF0aC5zaW4oYXJtUmFkKSAqIGxvbmdMZW47XG4gICAgY29uc3QgaGVhZFggPSBwaXZvdFggLSBNYXRoLmNvcyhhcm1SYWQpICogc2hvcnRMZW47XG4gICAgY29uc3QgaGVhZFkgPSBwaXZvdFkgLSBNYXRoLnNpbihhcm1SYWQpICogc2hvcnRMZW47XG5cbiAgICAvLyBIYW5naW5nIHdvb2RlbiBjb3VudGVyd2VpZ2h0IGJveCBvbiBzaG9ydCBlbmRcbiAgICBjb25zdCBjd0Ryb3AgPSAyNjtcbiAgICBjb25zdCBjd1ggPSBoZWFkWDtcbiAgICBjb25zdCBjd1kgPSBoZWFkWSArIGN3RHJvcDtcbiAgICBnLmxpbmVTdHlsZSgzLCAweDNiMjMxMywgMSk7XG4gICAgZy5saW5lQmV0d2VlbihoZWFkWCwgaGVhZFksIGN3WCwgY3dZIC0gMTApO1xuICAgIGcuZmlsbFN0eWxlKDB4NmU0MjIzLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjd1ggLSAxNiwgY3dZIC0gMTAsIDMyLCAyOCwgNCk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChjd1ggLSAxNiwgY3dZIC0gMTAsIDMyLCAyOCwgNCk7XG4gICAgLy8gSXJvbiBjb3VudGVyd2VpZ2h0IGJhbmRzXG4gICAgZy5maWxsU3R5bGUoMHg0YjQ3NDQsIDEpO1xuICAgIGcuZmlsbFJlY3QoY3dYIC0gMTYsIGN3WSAtIDIsIDMyLCA1KTtcbiAgICBnLmZpbGxSZWN0KGN3WCAtIDE2LCBjd1kgKyA4LCAzMiwgNSk7XG5cbiAgICAvLyBNYWluIHRpbWJlciB0aHJvd2luZyBhcm1cbiAgICBnLmxpbmVTdHlsZSgxMSwgMHgzYjIzMTMsIDEpO1xuICAgIGcubGluZUJldHdlZW4oaGVhZFgsIGhlYWRZLCB0YWlsWCwgdGFpbFkpO1xuICAgIGcubGluZVN0eWxlKDcsIDB4Yjg3YTNkLCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGhlYWRYLCBoZWFkWSwgdGFpbFgsIHRhaWxZKTtcblxuICAgIC8vIElyb24gcGl2b3QgYXhsZSBodWJcbiAgICBnLmZpbGxTdHlsZSgweDUyNGM0OCwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKHBpdm90WCwgcGl2b3RZLCA4KTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDJhMWExMCwgMSk7XG4gICAgZy5zdHJva2VDaXJjbGUocGl2b3RYLCBwaXZvdFksIDgpO1xuXG4gICAgLy8gU2xpbmcgcm9wZSB0byBzdXBwbHkgYnVuZGxlIHdoZW4gcmVhZHkgb3Igc3dpbmdpbmdcbiAgICBpZiAoIXRoaXMucHJvakFjdGl2ZSAmJiAhdGhpcy5wcm9qTGFuZGVkICYmIHRoaXMuYnVuZGxlU3ByaXRlLnZpc2libGUpIHtcbiAgICAgIGNvbnN0IHNsaW5nWCA9IFBoYXNlci5NYXRoLkxpbmVhcih0YWlsWCArIDgsIExBVU5DSF9YLCB0aGlzLnN3aW5nUHJvZ3Jlc3MpO1xuICAgICAgY29uc3Qgc2xpbmdZID0gUGhhc2VyLk1hdGguTGluZWFyKHRhaWxZICsgMjAsIExBVU5DSF9ZLCB0aGlzLnN3aW5nUHJvZ3Jlc3MpO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweDVjM2EyMSwgMC45NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHRhaWxYLCB0YWlsWSwgc2xpbmdYLCBzbGluZ1kpO1xuICAgICAgdGhpcy5idW5kbGVTcHJpdGUuc2V0UG9zaXRpb24oc2xpbmdYLCBzbGluZ1kpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUmFmdEFuZEJ1bmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAzLjIpICogMi41O1xuICAgIHRoaXMucmFmdFNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnJhZnRYLCB0aGlzLmxldmVsLnJhZnQuZGVja1kgKyA4ICsgYm9iKTtcblxuICAgIGlmICh0aGlzLnByb2pBY3RpdmUgfHwgdGhpcy5wcm9qTGFuZGVkKSB7XG4gICAgICB0aGlzLmJ1bmRsZVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnByb2pYLCB0aGlzLnByb2pZKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdBcmNzQW5kVmVjdG9ycygpOiB2b2lkIHtcbiAgICBjb25zdCBhcmMgPSB0aGlzLmFyY0dmeDtcbiAgICBjb25zdCB2ZWMgPSB0aGlzLnZlY3RvckdmeDtcbiAgICBjb25zdCBoYW5kbGUgPSB0aGlzLmFpbUhhbmRsZUdmeDtcbiAgICBhcmMuY2xlYXIoKTtcbiAgICB2ZWMuY2xlYXIoKTtcbiAgICBoYW5kbGUuY2xlYXIoKTtcblxuICAgIGNvbnN0IHNob3dBaW1HdWlkZXMgPSAhdGhpcy5wcm9qQWN0aXZlICYmICF0aGlzLnByb2pMYW5kZWQgJiYgdGhpcy5zd2luZ1N0YXRlID09PSAnaWRsZSc7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnO1xuXG4gICAgLy8gU3VidGxlIGZsYXQtcmFuZ2UgZWxldmF0aW9uIHJlZmVyZW5jZSBsaW5lICh5ID0gTEFVTkNIX1kpXG4gICAgYXJjLmxpbmVTdHlsZSgxLjUsIDB4M2IyMzEzLCAwLjIyKTtcbiAgICBmb3IgKGxldCB4ID0gTEFVTkNIX1g7IHggPCBXT1JMRF9XIC0gNjA7IHggKz0gMTgpIHtcbiAgICAgIGFyYy5saW5lQmV0d2Vlbih4LCBMQVVOQ0hfWSwgeCArIDksIExBVU5DSF9ZKTtcbiAgICB9XG5cbiAgICAvLyBUYXJnZXQgYnVsbHNleWUgcmluZyBvbiByYWZ0IGRlY2tcbiAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAzLjIpICogMi41O1xuICAgIGNvbnN0IHRhcmdldFkgPSB0aGlzLmxldmVsLnJhZnQuZGVja1kgKyBib2I7XG4gICAgYXJjLmxpbmVTdHlsZSgyLjUsIDB4YzQzNjJiLCAwLjg1KTtcbiAgICBhcmMuc3Ryb2tlRWxsaXBzZSh0aGlzLnJhZnRYLCB0YXJnZXRZLCA0NCwgMTEpO1xuICAgIGFyYy5maWxsU3R5bGUoMHhmNmViZDQsIDAuOSk7XG4gICAgYXJjLmZpbGxFbGxpcHNlKHRoaXMucmFmdFgsIHRhcmdldFksIDIwLCA2KTtcbiAgICBhcmMuZmlsbFN0eWxlKDB4YzQzNjJiLCAwLjk1KTtcbiAgICBhcmMuZmlsbEVsbGlwc2UodGhpcy5yYWZ0WCwgdGFyZ2V0WSwgOCwgMyk7XG5cbiAgICAvLyAxLiBDb21wbGVtZW50YXJ5IGFuZ2xlICg5MFx1MDBCMCBcdTIyMTIgXHUwM0I4KSBnaG9zdCBhcmNcbiAgICBjb25zdCBjb21wRGVnID0gY29tcGxlbWVudGFyeUFuZ2xlKHRoaXMuYW5nbGVEZWcpO1xuICAgIGlmIChzaG93QWltR3VpZGVzICYmIHRoaXMuc2hvd0NvbXBBcmMgJiYgTWF0aC5hYnMoY29tcERlZyAtIHRoaXMuYW5nbGVEZWcpID49IDIpIHtcbiAgICAgIGNvbnN0IGNvbXBQdHMgPSBzYW1wbGVUcmFqZWN0b3J5KExBVU5DSF9YLCBMQVVOQ0hfWSwgdGhpcy5zcGVlZCwgY29tcERlZywgMC4xNCk7XG4gICAgICBhcmMuZmlsbFN0eWxlKDB4MWM4NTdkLCAwLjU1KTtcbiAgICAgIGZvciAoY29uc3QgcCBvZiBjb21wUHRzKSB7XG4gICAgICAgIGlmIChwLnkgPiB0aGlzLmxldmVsLndhdGVyWSArIDEyKSBicmVhaztcbiAgICAgICAgYXJjLmZpbGxDaXJjbGUocC54LCBwLnksIDMuMyk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgc2hhcmVkIGZsYXQtcmFuZ2UgY29udmVyZ2VuY2UgcG9pbnQgYXQgeSA9IExBVU5DSF9ZXG4gICAgICBjb25zdCByYW5nZVggPSBMQVVOQ0hfWCArIGZsYXRSYW5nZVB4KHRoaXMuc3BlZWQsIHRoaXMuYW5nbGVEZWcpO1xuICAgICAgaWYgKHJhbmdlWCA8IFdPUkxEX1cgLSA0MCkge1xuICAgICAgICBhcmMuZmlsbFN0eWxlKDB4MWM4NTdkLCAwLjkyKTtcbiAgICAgICAgYXJjLmxpbmVTdHlsZSgyLCAweGZhZjJkZiwgMC45NSk7XG4gICAgICAgIGFyYy5maWxsQ2lyY2xlKHJhbmdlWCwgTEFVTkNIX1ksIDYpO1xuICAgICAgICBhcmMuc3Ryb2tlQ2lyY2xlKHJhbmdlWCwgTEFVTkNIX1ksIDYpO1xuICAgICAgfVxuXG4gICAgICAvLyBMYWJlbCBjb21wbGVtZW50YXJ5IHBlYWtcbiAgICAgIGNvbnN0IHBlYWtQdCA9IGNvbXBQdHMucmVkdWNlKChiZXN0LCBwKSA9PiAocC55IDwgYmVzdC55ID8gcCA6IGJlc3QpLCBjb21wUHRzWzBdKTtcbiAgICAgIGlmIChwZWFrUHQgJiYgcGVha1B0LnkgPiA0NiAmJiBpc1BsYXlpbmcpIHtcbiAgICAgICAgdGhpcy5sYmxDb21wXG4gICAgICAgICAgLnNldFRleHQoYDkwXHUwMEIwXHUyMjEyXHUwM0I4ID0gJHtjb21wRGVnLnRvRml4ZWQoMSl9XHUwMEIwYClcbiAgICAgICAgICAuc2V0UG9zaXRpb24oUGhhc2VyLk1hdGguQ2xhbXAocGVha1B0LngsIDEyMCwgV09STERfVyAtIDEyMCksIE1hdGgubWF4KDQ2LCBwZWFrUHQueSAtIDIyKSlcbiAgICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubGJsQ29tcC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYmxDb21wLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIDIuIFByaW1hcnkgZG90dGVkIHBhcmFib2xpYyBhcmMgcHJldmlld1xuICAgIGlmIChzaG93QWltR3VpZGVzKSB7XG4gICAgICBjb25zdCBwdHMgPSBzYW1wbGVUcmFqZWN0b3J5KExBVU5DSF9YLCBMQVVOQ0hfWSwgdGhpcy5zcGVlZCwgdGhpcy5hbmdsZURlZywgMC4xMik7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBwID0gcHRzW2ldO1xuICAgICAgICAvLyBTdG9wIHByZXZpZXcgaWYgaGl0dGluZyBhIHN0YXRpYyB3YWxsLCBzaG93aW5nIGEgc21hbGwgcmVkIFggaW1wYWN0IG1hcmtlclxuICAgICAgICBsZXQgYmxvY2tlZCA9IGZhbHNlO1xuICAgICAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy5sZXZlbC53YWxscykge1xuICAgICAgICAgIGlmIChjaXJjbGVJbnRlcnNlY3RzUmVjdChwLngsIHAueSwgOCwgdy54LCB3LnRvcFksIHcud2lkdGgsIHcuYm90dG9tWSAtIHcudG9wWSkpIHtcbiAgICAgICAgICAgIGJsb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChibG9ja2VkKSB7XG4gICAgICAgICAgYXJjLmxpbmVTdHlsZSgzLCAweGM0MzYyYiwgMC45NSk7XG4gICAgICAgICAgYXJjLmxpbmVCZXR3ZWVuKHAueCAtIDgsIHAueSAtIDgsIHAueCArIDgsIHAueSArIDgpO1xuICAgICAgICAgIGFyYy5saW5lQmV0d2VlbihwLnggKyA4LCBwLnkgLSA4LCBwLnggLSA4LCBwLnkgKyA4KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgICBpZiAocC55ID4gdGhpcy5sZXZlbC53YXRlclkgKyAxMCkgYnJlYWs7XG5cbiAgICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLjI4LCAwLjk1IC0gaSAqIDAuMDEyKTtcbiAgICAgICAgYXJjLmZpbGxTdHlsZSgweDNiMjMxMywgYWxwaGEgKiAwLjc1KTtcbiAgICAgICAgYXJjLmZpbGxDaXJjbGUocC54LCBwLnksIDUuMik7XG4gICAgICAgIGFyYy5maWxsU3R5bGUoMHhmZmY2ZTAsIGFscGhhKTtcbiAgICAgICAgYXJjLmZpbGxDaXJjbGUocC54LCBwLnksIDMuNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gUmVjb3JkZWQgZmxpZ2h0IHRyYWlsIHdoaWxlIGFjdGl2ZSBvciBsYW5kZWRcbiAgICBpZiAodGhpcy5wcm9qVHJhaWwubGVuZ3RoID4gMSkge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnByb2pUcmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBwdCA9IHRoaXMucHJvalRyYWlsW2ldO1xuICAgICAgICBhcmMuZmlsbFN0eWxlKDB4ZmZmNWQ2LCAwLjg1KTtcbiAgICAgICAgYXJjLmxpbmVTdHlsZSgxLjUsIDB4M2IyMzEzLCAwLjY1KTtcbiAgICAgICAgYXJjLmZpbGxDaXJjbGUocHQueCwgcHQueSwgMy4yKTtcbiAgICAgICAgYXJjLnN0cm9rZUNpcmNsZShwdC54LCBwdC55LCAzLjIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIExhdW5jaCBWZWN0b3IgRGVjb21wb3NpdGlvbiBUcmlhbmdsZSAoYmVmb3JlIGxhdW5jaClcbiAgICBpZiAoc2hvd0FpbUd1aWRlcyAmJiBpc1BsYXlpbmcpIHtcbiAgICAgIGNvbnN0IHsgdngsIHZ5IH0gPSBkZWNvbXBvc2VWZWxvY2l0eSh0aGlzLnNwZWVkLCB0aGlzLmFuZ2xlRGVnKTtcbiAgICAgIGNvbnN0IGR4ID0gdnggKiBWRUNfU0NBTEU7XG4gICAgICBjb25zdCBkeSA9IHZ5ICogVkVDX1NDQUxFO1xuICAgICAgY29uc3QgY29ybmVyWCA9IExBVU5DSF9YICsgZHg7XG4gICAgICBjb25zdCBjb3JuZXJZID0gTEFVTkNIX1k7XG4gICAgICBjb25zdCB0aXBYID0gY29ybmVyWDtcbiAgICAgIGNvbnN0IHRpcFkgPSBMQVVOQ0hfWSAtIGR5O1xuXG4gICAgICAvLyBTdWJ0bGUgdHJhbnNsdWNlbnQgdHJpYW5nbGUgZmlsbFxuICAgICAgdmVjLmZpbGxTdHlsZSgweGZhZjJkZiwgMC4yOCk7XG4gICAgICB2ZWMuZmlsbFRyaWFuZ2xlKExBVU5DSF9YLCBMQVVOQ0hfWSwgY29ybmVyWCwgY29ybmVyWSwgdGlwWCwgdGlwWSk7XG5cbiAgICAgIC8vIFJpZ2h0LWFuZ2xlIHNxdWFyZSBtYXJrZXJcbiAgICAgIGNvbnN0IHNxID0gTWF0aC5taW4oMTIsIE1hdGguYWJzKGR4KSAqIDAuMzUsIE1hdGguYWJzKGR5KSAqIDAuMzUpO1xuICAgICAgaWYgKHNxID4gNCkge1xuICAgICAgICB2ZWMubGluZVN0eWxlKDIsIDB4M2IyMzEzLCAwLjc1KTtcbiAgICAgICAgdmVjLnN0cm9rZVJlY3QoY29ybmVyWCAtIHNxLCBjb3JuZXJZIC0gc3EsIHNxLCBzcSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEFuZ2xlIGFyYyBcdTAzQjhcbiAgICAgIGNvbnN0IGFyY1IgPSBNYXRoLm1pbigzOCwgTWF0aC5oeXBvdChkeCwgZHkpICogMC40Mik7XG4gICAgICB2ZWMubGluZVN0eWxlKDIuNSwgMHgzYjIzMTMsIDAuOCk7XG4gICAgICB2ZWMuYmVnaW5QYXRoKCk7XG4gICAgICB2ZWMuYXJjKExBVU5DSF9YLCBMQVVOQ0hfWSwgYXJjUiwgLWRlZ1RvUmFkKHRoaXMuYW5nbGVEZWcpLCAwLCBmYWxzZSk7XG4gICAgICB2ZWMuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBIb3Jpem9udGFsIGNvbXBvbmVudCB2eCAoYmx1ZSlcbiAgICAgIHRoaXMuZHJhd0Fycm93KHZlYywgTEFVTkNIX1gsIExBVU5DSF9ZLCBjb3JuZXJYLCBjb3JuZXJZLCAweDFmNjZiNSwgNCk7XG4gICAgICAvLyBWZXJ0aWNhbCBjb21wb25lbnQgdnkgKGNyaW1zb24pXG4gICAgICB0aGlzLmRyYXdBcnJvdyh2ZWMsIGNvcm5lclgsIGNvcm5lclksIHRpcFgsIHRpcFksIDB4YzQzNjJiLCA0KTtcbiAgICAgIC8vIFJlc3VsdGFudCB2ZWxvY2l0eSB2ICh3YXJtIGdvbGQgd2l0aCBkYXJrIG91dGxpbmUpXG4gICAgICB0aGlzLmRyYXdBcnJvdyh2ZWMsIExBVU5DSF9YLCBMQVVOQ0hfWSwgdGlwWCwgdGlwWSwgMHhkOTkyMWUsIDQuNSk7XG5cbiAgICAgIC8vIERyYWdnYWJsZSBicmFzcyBhaW1pbmcgaGFuZGxlIGF0IHRpcCBvZiB2XG4gICAgICBoYW5kbGUuZmlsbFN0eWxlKHRoaXMuaXNEcmFnZ2luZyA/IDB4ZmJlM2E0IDogMHhlOWI5NTAsIDEpO1xuICAgICAgaGFuZGxlLmxpbmVTdHlsZSgzLCAweDNiMjMxMywgMSk7XG4gICAgICBoYW5kbGUuZmlsbENpcmNsZSh0aXBYLCB0aXBZLCB0aGlzLmlzRHJhZ2dpbmcgPyAxMyA6IDEwLjUpO1xuICAgICAgaGFuZGxlLnN0cm9rZUNpcmNsZSh0aXBYLCB0aXBZLCB0aGlzLmlzRHJhZ2dpbmcgPyAxMyA6IDEwLjUpO1xuICAgICAgaGFuZGxlLmZpbGxTdHlsZSgweDNiMjMxMywgMSk7XG4gICAgICBoYW5kbGUuZmlsbENpcmNsZSh0aXBYLCB0aXBZLCAzKTtcblxuICAgICAgLy8gUG9zaXRpb24gY3Jpc3AgdmVjdG9yIGxhYmVscyBjbGVhbmx5IHdpdGhvdXQgb3ZlcmxhcHBpbmdcbiAgICAgIHRoaXMubGJsVnhcbiAgICAgICAgLnNldFRleHQoYHZ4ID0gJHt2eC50b0ZpeGVkKDEpfWApXG4gICAgICAgIC5zZXRQb3NpdGlvbihMQVVOQ0hfWCArIGR4ICogMC41LCBMQVVOQ0hfWSArIDIwKVxuICAgICAgICAuc2V0VmlzaWJsZShkeCA+IDI4KTtcbiAgICAgIHRoaXMubGJsVnlcbiAgICAgICAgLnNldFRleHQoYHZ5ID0gJHt2eS50b0ZpeGVkKDEpfWApXG4gICAgICAgIC5zZXRQb3NpdGlvbihjb3JuZXJYICsgNDQsIExBVU5DSF9ZIC0gZHkgKiAwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKGR5ID4gMjQpO1xuICAgICAgdGhpcy5sYmxWXG4gICAgICAgIC5zZXRUZXh0KGB2ID0gJHt0aGlzLnNwZWVkLnRvRml4ZWQoMSl9YClcbiAgICAgICAgLnNldFBvc2l0aW9uKExBVU5DSF9YICsgZHggKiAwLjQyIC0gMzYsIExBVU5DSF9ZIC0gZHkgKiAwLjU4IC0gMTQpXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5sYmxUaGV0YVxuICAgICAgICAuc2V0VGV4dChgJHt0aGlzLmFuZ2xlRGVnLnRvRml4ZWQoMCl9XHUwMEIwYClcbiAgICAgICAgLnNldFBvc2l0aW9uKExBVU5DSF9YICsgYXJjUiArIDIwLCBMQVVOQ0hfWSAtIDE0KVxuICAgICAgICAuc2V0VmlzaWJsZSh0aGlzLmFuZ2xlRGVnID49IDE0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sYmxWLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5sYmxWeC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMubGJsVnkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmxibFRoZXRhLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIDUuIExpdmUgSW4tRmxpZ2h0IFZlY3RvcnMgYXR0YWNoZWQgdG8gdGhlIGZseWluZyBzdXBwbHkgYnVuZGxlIVxuICAgIGlmICh0aGlzLnByb2pBY3RpdmUgJiYgdGhpcy5zaG93TGl2ZVZlY3RvcnMpIHtcbiAgICAgIGNvbnN0IHZ4RW5kID0gdGhpcy5wcm9qWCArIHRoaXMucHJvalZ4ICogTElWRV9WRUNfU0NBTEU7XG4gICAgICBjb25zdCB2eUVuZCA9IHRoaXMucHJvalkgLSB0aGlzLnByb2pWeSAqIExJVkVfVkVDX1NDQUxFO1xuXG4gICAgICAvLyBDb25zdGFudCBob3Jpem9udGFsIHZ4IChibHVlKVxuICAgICAgdGhpcy5kcmF3QXJyb3codmVjLCB0aGlzLnByb2pYLCB0aGlzLnByb2pZLCB2eEVuZCwgdGhpcy5wcm9qWSwgMHgxZjY2YjUsIDMuNSk7XG4gICAgICAvLyBHcmF2aXR5LWFjY2VsZXJhdGVkIHZlcnRpY2FsIHZ5IChjcmltc29uKVxuICAgICAgaWYgKE1hdGguYWJzKHRoaXMucHJvalZ5KSA+IDAuNikge1xuICAgICAgICB0aGlzLmRyYXdBcnJvdyh2ZWMsIHRoaXMucHJvalgsIHRoaXMucHJvalksIHRoaXMucHJvalgsIHZ5RW5kLCAweGM0MzYyYiwgMy41KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5sYmxMaXZlVnhcbiAgICAgICAgLnNldFRleHQoYHZ4ICR7dGhpcy5wcm9qVngudG9GaXhlZCgxKX1gKVxuICAgICAgICAuc2V0UG9zaXRpb24odnhFbmQgKyAodGhpcy5wcm9qVnggPj0gMCA/IDM0IDogLTM0KSwgdGhpcy5wcm9qWSlcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmxibExpdmVWeVxuICAgICAgICAuc2V0VGV4dChgdnkgJHt0aGlzLnByb2pWeS50b0ZpeGVkKDEpfWApXG4gICAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnByb2pYLCB2eUVuZCArICh0aGlzLnByb2pWeSA+PSAwID8gLTE2IDogMTYpKVxuICAgICAgICAuc2V0VmlzaWJsZShNYXRoLmFicyh0aGlzLnByb2pWeSkgPiAxLjIpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxibExpdmVWeC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMubGJsTGl2ZVZ5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Fycm93KFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4MTogbnVtYmVyLFxuICAgIHkxOiBudW1iZXIsXG4gICAgeDI6IG51bWJlcixcbiAgICB5MjogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgdGhpY2tuZXNzOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbGVuID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih4MSwgeTEsIHgyLCB5Mik7XG4gICAgaWYgKGxlbiA8IDYpIHJldHVybjtcbiAgICBjb25zdCBhbmcgPSBNYXRoLmF0YW4yKHkyIC0geTEsIHgyIC0geDEpO1xuICAgIGNvbnN0IGhlYWRMZW4gPSBNYXRoLm1pbigxMywgbGVuICogMC40Mik7XG5cbiAgICAvLyBEYXJrIGluayBvdXRsaW5lIGZvciBjb250cmFzdCBvdmVyIHN1bmxpdCBza3lcbiAgICBnLmxpbmVTdHlsZSh0aGlja25lc3MgKyAzLCAweDJkMWEwZCwgMC42NSk7XG4gICAgZy5saW5lQmV0d2Vlbih4MSwgeTEsIHgyLCB5Mik7XG4gICAgZy5saW5lU3R5bGUodGhpY2tuZXNzLCBjb2xvciwgMSk7XG4gICAgZy5saW5lQmV0d2Vlbih4MSwgeTEsIHgyLCB5Mik7XG5cbiAgICBjb25zdCBwMXggPSB4MiAtIGhlYWRMZW4gKiBNYXRoLmNvcyhhbmcgLSAwLjQ1KTtcbiAgICBjb25zdCBwMXkgPSB5MiAtIGhlYWRMZW4gKiBNYXRoLnNpbihhbmcgLSAwLjQ1KTtcbiAgICBjb25zdCBwMnggPSB4MiAtIGhlYWRMZW4gKiBNYXRoLmNvcyhhbmcgKyAwLjQ1KTtcbiAgICBjb25zdCBwMnkgPSB5MiAtIGhlYWRMZW4gKiBNYXRoLnNpbihhbmcgKyAwLjQ1KTtcblxuICAgIGcuZmlsbFN0eWxlKGNvbG9yLCAxKTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4MmQxYTBkLCAwLjg1KTtcbiAgICBnLmZpbGxUcmlhbmdsZSh4MiwgeTIsIHAxeCwgcDF5LCBwMngsIHAyeSk7XG4gICAgZy5zdHJva2VUcmlhbmdsZSh4MiwgeTIsIHAxeCwgcDF5LCBwMngsIHAyeSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucGFydGljbGVHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBQaGFzZXIuTWF0aC5DbGFtcChwLmxpZmUgLyBwLm1heExpZmUsIDAsIDEpO1xuICAgICAgZy5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRUZWxlbWV0cnkoKTogVGVsZW1ldHJ5RGF0YSB7XG4gICAgY29uc3QgeyB2eCwgdnkgfSA9IHRoaXMucHJvakFjdGl2ZVxuICAgICAgPyB7IHZ4OiB0aGlzLnByb2pWeCwgdnk6IHRoaXMucHJvalZ5IH1cbiAgICAgIDogZGVjb21wb3NlVmVsb2NpdHkodGhpcy5zcGVlZCwgdGhpcy5hbmdsZURlZyk7XG4gICAgY29uc3QgZXN0VGltZSA9IHRoaXMucHJvakFjdGl2ZSB8fCB0aGlzLnByb2pMYW5kZWRcbiAgICAgID8gdGhpcy5wcm9qRmxpZ2h0VGltZVxuICAgICAgOiBmbGlnaHRUaW1lVG9FbGV2YXRpb24odGhpcy5zcGVlZCwgdGhpcy5hbmdsZURlZywgTEFVTkNIX1ksIHRoaXMubGV2ZWwucmFmdC5kZWNrWSk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgbGV2ZWxDb3VudDogTEVWRUxTLmxlbmd0aCxcbiAgICAgIGxldmVsTmFtZTogdGhpcy5sZXZlbC5uYW1lLFxuICAgICAgaGludDogdGhpcy5sZXZlbC5oaW50LFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBzaG90czogdGhpcy5zaG90cyxcbiAgICAgIGFuZ2xlRGVnOiB0aGlzLmFuZ2xlRGVnLFxuICAgICAgc3BlZWQ6IHRoaXMuc3BlZWQsXG4gICAgICB2eCxcbiAgICAgIHZ5LFxuICAgICAgZmxpZ2h0VGltZTogZXN0VGltZSxcbiAgICAgIGluRmxpZ2h0OiB0aGlzLnByb2pBY3RpdmUgfHwgdGhpcy5zd2luZ1N0YXRlID09PSAnc3dpbmdpbmcnLFxuICAgICAgc2hvd0xpdmVWZWN0b3JzOiB0aGlzLnNob3dMaXZlVmVjdG9ycyxcbiAgICAgIHNob3dDb21wQXJjOiB0aGlzLnNob3dDb21wQXJjLFxuICAgICAgcmVsZWFzZVRvTGF1bmNoOiB0aGlzLnJlbGVhc2VUb0xhdW5jaCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldERlYnVnU3RhdGUoKSB7XG4gICAgY29uc3QgdCA9IHRoaXMuZ2V0VGVsZW1ldHJ5KCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5TdGF0ZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBsZXZlbDogdGhpcy5sZXZlbEluZGV4ICsgMSxcbiAgICAgIHNob3RzOiB0aGlzLnNob3RzLFxuICAgICAgYW5nbGU6IHRoaXMuYW5nbGVEZWcsXG4gICAgICBzcGVlZDogdGhpcy5zcGVlZCxcbiAgICAgIHZ4OiBOdW1iZXIodC52eC50b0ZpeGVkKDIpKSxcbiAgICAgIHZ5OiBOdW1iZXIodC52eS50b0ZpeGVkKDIpKSxcbiAgICAgIGluRmxpZ2h0OiB0aGlzLnByb2pBY3RpdmUsXG4gICAgICBwbGF5ZXI6IHsgeDogTWF0aC5yb3VuZCh0aGlzLnByb2pYKSwgeTogTWF0aC5yb3VuZCh0aGlzLnByb2pZKSB9LFxuICAgICAgcmFmdDogeyB4OiBNYXRoLnJvdW5kKHRoaXMucmFmdFgpLCB5OiBNYXRoLnJvdW5kKHRoaXMubGV2ZWwucmFmdC5kZWNrWSkgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0VGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3RlbGVtZXRyeScsIHRoaXMuZ2V0VGVsZW1ldHJ5KCkpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHsgTGV2ZWxDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1cgPSAxNDAwO1xuZXhwb3J0IGNvbnN0IFdPUkxEX0ggPSA3NjA7XG5leHBvcnQgY29uc3QgTEFVTkNIX1ggPSAxOTU7XG5leHBvcnQgY29uc3QgTEFVTkNIX1kgPSA1MzA7XG5leHBvcnQgY29uc3QgQ0xJRkZfVE9QX1kgPSA2MTI7XG5leHBvcnQgY29uc3QgQ0xJRkZfRU5EX1ggPSAyODU7XG5leHBvcnQgY29uc3QgUFhfUEVSX00gPSAxMjsgLy8gMSBtZXRlciA9IDEyIHdvcmxkIHBpeGVsc1xuZXhwb3J0IGNvbnN0IEdSQVZJVFkgPSA5LjgxOyAvLyBtL3NeMlxuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ0NhbnlvbiBXYWxsJyxcbiAgICBzdWJ0aXRsZTogJ0NvbXBsZW1lbnRhcnkgQW5nbGVzICYgRmxhdCBSYW5nZScsXG4gICAgaGludDogJzMwXHUwMEIwIGhpdHMgdGhlIHdhbGwhIFRyeSBpdHMgY29tcGxlbWVudGFyeSBhbmdsZSA2MFx1MDBCMCAoOTBcdTAwQjAgXHUyMjEyIDMwXHUwMEIwKSBcdTIwMTQgc2FtZSBzcGVlZCAmIGZsYXQgcmFuZ2UsIHRhbGxlciBhcmMuJyxcbiAgICBpbnNpZ2h0OlxuICAgICAgJ0NvbXBsZW1lbnRhcnkgYW5nbGVzIChsaWtlIDMwXHUwMEIwIGFuZCA2MFx1MDBCMCkgcHJvZHVjZSB0aGUgZXhhY3Qgc2FtZSBmbGF0IGhvcml6b250YWwgcmFuZ2UgUiA9IHZcdTAwQjIgc2luKDJcdTAzQjgpIC8gZywgd2hpbGUgdGhlIHN0ZWVwZXIgYW5nbGUgdHJhZGVzIGhvcml6b250YWwgc3BlZWQgdnggZm9yIGdyZWF0ZXIgdmVydGljYWwgc3BlZWQgdnkgYW5kIGxvbmdlciBmbGlnaHQgdGltZSB0byBjbGVhciB0YWxsIG9ic3RhY2xlcyEnLFxuICAgIGRlZmF1bHRBbmdsZTogMzAsXG4gICAgZGVmYXVsdFNwZWVkOiAyOCxcbiAgICB3YXRlclk6IDU1NixcbiAgICB3YXRlclN0YXJ0WDogNjQ1LFxuICAgIHdhbGxzOiBbXG4gICAgICB7XG4gICAgICAgIHg6IDU2NSxcbiAgICAgICAgd2lkdGg6IDgyLFxuICAgICAgICB0b3BZOiAzMjUsXG4gICAgICAgIGJvdHRvbVk6IFdPUkxEX0gsXG4gICAgICAgIGhhc0JhdHRsZW1lbnRzOiB0cnVlLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJhZnQ6IHtcbiAgICAgIHN0YXJ0WDogMTAyNSwgLy8gODMwcHggPSA2OS4ybSBmcm9tIExBVU5DSF9YIChleGFjdCBmbGF0IHJhbmdlIGZvciB2PTI4IGF0IDMwXHUwMEIwIGFuZCA2MFx1MDBCMCEpXG4gICAgICBtaW5YOiAxMDI1LFxuICAgICAgbWF4WDogMTAyNSxcbiAgICAgIGRlY2tZOiA1MzAsIC8vIEV4YWN0IHNhbWUgZWxldmF0aW9uIGFzIExBVU5DSF9ZIGZvciBwdXJlIGNvbXBsZW1lbnRhcnktYW5nbGUgcmFuZ2UhXG4gICAgICBzcGVlZDogMCxcbiAgICAgIHdpZHRoOiAxNDYsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdDYXN0bGUgTW9hdCcsXG4gICAgc3VidGl0bGU6ICdMZWFkaW5nIGEgTW92aW5nIFJhZnQnLFxuICAgIGhpbnQ6ICdXYXRjaCB0aGUgZmxpZ2h0IHRpbWUgdCBhbmQgY29uc3RhbnQgdnggXHUyMDE0IGxhdW5jaCBlYXJseSBzbyB0aGUgbW92aW5nIHJhZnQgbWVldHMgeW91ciBidW5kbGUhJyxcbiAgICBpbnNpZ2h0OlxuICAgICAgJ0JlY2F1c2UgaG9yaXpvbnRhbCB2ZWxvY2l0eSB2eCA9IHYgY29zIFx1MDNCOCBzdGF5cyBjb25zdGFudCB0aHJvdWdob3V0IGZsaWdodCAobm8gaG9yaXpvbnRhbCBhY2NlbGVyYXRpb24pLCB5b3UgY2FuIHByZWRpY3QgZXhhY3RseSB3aGVyZSBhIG1vdmluZyByYWZ0IHdpbGwgYmUgYWZ0ZXIgZmxpZ2h0IHRpbWUgdCEnLFxuICAgIGRlZmF1bHRBbmdsZTogNTIsXG4gICAgZGVmYXVsdFNwZWVkOiAyOSxcbiAgICB3YXRlclk6IDYwOCxcbiAgICB3YXRlclN0YXJ0WDogNjEyLFxuICAgIHdhbGxzOiBbXG4gICAgICB7XG4gICAgICAgIHg6IDUyMCxcbiAgICAgICAgd2lkdGg6IDkyLFxuICAgICAgICB0b3BZOiAzNTUsXG4gICAgICAgIGJvdHRvbVk6IFdPUkxEX0gsXG4gICAgICAgIGhhc0JhdHRsZW1lbnRzOiB0cnVlLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHJhZnQ6IHtcbiAgICAgIHN0YXJ0WDogOTYwLFxuICAgICAgbWluWDogNzcwLFxuICAgICAgbWF4WDogMTE4NSxcbiAgICAgIGRlY2tZOiA1ODIsXG4gICAgICBzcGVlZDogNzgsXG4gICAgICB3aWR0aDogMTQyLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnUmlzaW5nIEVsZXZhdG9yJyxcbiAgICBzdWJ0aXRsZTogJ1RpbWluZyBPdmVyIE1vdmluZyBCYXJyaWVycycsXG4gICAgaGludDogJ1RoZSBzaWVnZSBlbGV2YXRvciByYWlzZXMgYW5kIGxvd2VycyB0aGUgd2FsbCBoZWlnaHQuIFRpbWUgeW91ciBzaG90IG9yIGNob29zZSBhIGhpZ2hlciB2eSBhcmMhJyxcbiAgICBpbnNpZ2h0OlxuICAgICAgJ0luY3JlYXNpbmcgbGF1bmNoIGFuZ2xlIFx1MDNCOCByYWlzZXMgdmVydGljYWwgdmVsb2NpdHkgdnkgPSB2IHNpbiBcdTAzQjgsIGdpdmluZyBoaWdoZXIgcGVhayBhbHRpdHVkZSBIID0gdnlcdTAwQjIgLyAoMmcpIGFuZCBsb25nZXIgZmxpZ2h0IHRpbWUgdG8gYXJjIHNhZmVseSBvdmVyIG1vdmluZyB2ZXJ0aWNhbCBiYXJyaWVycy4nLFxuICAgIGRlZmF1bHRBbmdsZTogNTgsXG4gICAgZGVmYXVsdFNwZWVkOiAzMCxcbiAgICB3YXRlclk6IDYwOCxcbiAgICB3YXRlclN0YXJ0WDogNjk1LFxuICAgIHdhbGxzOiBbXG4gICAgICB7XG4gICAgICAgIHg6IDYwMixcbiAgICAgICAgd2lkdGg6IDk0LFxuICAgICAgICB0b3BZOiA1MDUsXG4gICAgICAgIGJvdHRvbVk6IFdPUkxEX0gsXG4gICAgICAgIGhhc0JhdHRsZW1lbnRzOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBlbGV2YXRvcjoge1xuICAgICAgeDogNjEwLFxuICAgICAgd2lkdGg6IDc4LFxuICAgICAgbWluVG9wWTogMjI1LFxuICAgICAgbWF4VG9wWTogNDYwLFxuICAgICAgcGVyaW9kU2VjOiA1LjIsXG4gICAgICBwaGFzZU9mZnNldDogMC40LFxuICAgIH0sXG4gICAgcmFmdDoge1xuICAgICAgc3RhcnRYOiAxMDQ1LFxuICAgICAgbWluWDogOTMwLFxuICAgICAgbWF4WDogMTE3MCxcbiAgICAgIGRlY2tZOiA1ODIsXG4gICAgICBzcGVlZDogNTUsXG4gICAgICB3aWR0aDogMTQwLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnUm9ja2ZhbGwgR29yZ2UnLFxuICAgIHN1YnRpdGxlOiAnRG9kZ2luZyBGYWxsaW5nIEJvdWxkZXJzJyxcbiAgICBoaW50OiAnRmFsbGluZyBib3VsZGVycyBrbm9jayBidW5kbGVzIG9mZiBjb3Vyc2UhIEFkanVzdCBmbGlnaHQgdGltZSBvciBsYXVuY2ggYmV0d2VlbiByb2NrZmFsbHMuJyxcbiAgICBpbnNpZ2h0OlxuICAgICAgJ0xvd2VyIGxhdW5jaCBhbmdsZXMgaGF2ZSBsYXJnZXIgdnggYW5kIHNob3J0ZXIgZmxpZ2h0IHRpbWUgdCwgbGV0dGluZyB5b3VyIGJ1bmRsZSBkYXJ0IHRocm91Z2ggdGlnaHQgdGltaW5nIHdpbmRvd3MgYmVmb3JlIGhhemFyZHMgYXJyaXZlIScsXG4gICAgZGVmYXVsdEFuZ2xlOiA1MCxcbiAgICBkZWZhdWx0U3BlZWQ6IDMxLFxuICAgIHdhdGVyWTogNjA4LFxuICAgIHdhdGVyU3RhcnRYOiA1NzUsXG4gICAgd2FsbHM6IFtcbiAgICAgIHtcbiAgICAgICAgeDogNDkyLFxuICAgICAgICB3aWR0aDogODQsXG4gICAgICAgIHRvcFk6IDM4NSxcbiAgICAgICAgYm90dG9tWTogV09STERfSCxcbiAgICAgICAgaGFzQmF0dGxlbWVudHM6IHRydWUsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcm9ja1NwYXduZXJzOiBbXG4gICAgICB7XG4gICAgICAgIHg6IDc0NSxcbiAgICAgICAgaW50ZXJ2YWxTZWM6IDMuMSxcbiAgICAgICAgaW5pdGlhbERlbGF5U2VjOiAwLjYsXG4gICAgICAgIGZhbGxTcGVlZDogMTI1LFxuICAgICAgICByYWRpdXM6IDI4LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgeDogOTIwLFxuICAgICAgICBpbnRlcnZhbFNlYzogMy43LFxuICAgICAgICBpbml0aWFsRGVsYXlTZWM6IDIuMCxcbiAgICAgICAgZmFsbFNwZWVkOiAxMzUsXG4gICAgICAgIHJhZGl1czogMjYsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcmFmdDoge1xuICAgICAgc3RhcnRYOiAxMDYwLFxuICAgICAgbWluWDogOTEwLFxuICAgICAgbWF4WDogMTIxMCxcbiAgICAgIGRlY2tZOiA1ODIsXG4gICAgICBzcGVlZDogNzIsXG4gICAgICB3aWR0aDogMTM4LFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBuYW1lOiAnR3JhbmQgU2llZ2UnLFxuICAgIHN1YnRpdGxlOiAnTWFzdGVyIG9mIHRoZSBUcmVidWNoZXQnLFxuICAgIGhpbnQ6ICdDb21iaW5lIGFuZ2xlIG1hc3RlcnkgYW5kIHRpbWluZyB0byBjbGVhciB0aGUgY2FzdGxlIHdhbGwsIHJpc2luZyBlbGV2YXRvciwgYW5kIGZhbGxpbmcgYm91bGRlcnMhJyxcbiAgICBpbnNpZ2h0OlxuICAgICAgJ1lvdSBtYXN0ZXJlZCAyRCBwcm9qZWN0aWxlIG1vdGlvbiEgQnkgZGVjb21wb3NpbmcgbGF1bmNoIHZlbG9jaXR5IGludG8gaW5kZXBlbmRlbnQgaG9yaXpvbnRhbCAodnggPSB2IGNvcyBcdTAzQjgpIGFuZCB2ZXJ0aWNhbCAodnkgPSB2IHNpbiBcdTAzQjggXHUyMjEyIGd0KSBjb21wb25lbnRzLCBldmVyeSBvYnN0YWNsZSBjYW4gYmUgc29sdmVkLicsXG4gICAgZGVmYXVsdEFuZ2xlOiA2MixcbiAgICBkZWZhdWx0U3BlZWQ6IDMyLFxuICAgIHdhdGVyWTogNjA4LFxuICAgIHdhdGVyU3RhcnRYOiA1NDAsXG4gICAgd2FsbHM6IFtcbiAgICAgIHtcbiAgICAgICAgeDogNDU1LFxuICAgICAgICB3aWR0aDogODUsXG4gICAgICAgIHRvcFk6IDM2MCxcbiAgICAgICAgYm90dG9tWTogV09STERfSCxcbiAgICAgICAgaGFzQmF0dGxlbWVudHM6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB4OiA3MDIsXG4gICAgICAgIHdpZHRoOiA4NCxcbiAgICAgICAgdG9wWTogNTE1LFxuICAgICAgICBib3R0b21ZOiBXT1JMRF9ILFxuICAgICAgICBoYXNCYXR0bGVtZW50czogZmFsc2UsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZWxldmF0b3I6IHtcbiAgICAgIHg6IDcwOCxcbiAgICAgIHdpZHRoOiA3MixcbiAgICAgIG1pblRvcFk6IDIzNSxcbiAgICAgIG1heFRvcFk6IDQ2NSxcbiAgICAgIHBlcmlvZFNlYzogNC44LFxuICAgICAgcGhhc2VPZmZzZXQ6IDEuMSxcbiAgICB9LFxuICAgIHJvY2tTcGF3bmVyczogW1xuICAgICAge1xuICAgICAgICB4OiA4ODUsXG4gICAgICAgIGludGVydmFsU2VjOiAzLjAsXG4gICAgICAgIGluaXRpYWxEZWxheVNlYzogMS4wLFxuICAgICAgICBmYWxsU3BlZWQ6IDE0MCxcbiAgICAgICAgcmFkaXVzOiAyNyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICByYWZ0OiB7XG4gICAgICBzdGFydFg6IDEwOTUsXG4gICAgICBtaW5YOiA5NjUsXG4gICAgICBtYXhYOiAxMjM1LFxuICAgICAgZGVja1k6IDU4MixcbiAgICAgIHNwZWVkOiA4NixcbiAgICAgIHdpZHRoOiAxMzYsXG4gICAgfSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgR1JBVklUWSwgUFhfUEVSX00sIFdPUkxEX0gsIFdPUkxEX1cgfSBmcm9tICcuL2xldmVscyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVmVsb2NpdHlDb21wb25lbnRzIHtcbiAgdng6IG51bWJlcjsgLy8gbS9zXG4gIHZ5OiBudW1iZXI7IC8vIG0vcyAocG9zaXRpdmUgdXB3YXJkKVxufVxuXG5leHBvcnQgaW50ZXJmYWNlIFRyYWplY3RvcnlQb2ludCB7XG4gIHg6IG51bWJlcjsgLy8gd29ybGQgcHhcbiAgeTogbnVtYmVyOyAvLyB3b3JsZCBweFxuICB0OiBudW1iZXI7IC8vIHNlY29uZHNcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlZ1RvUmFkKGRlZzogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIChkZWcgKiBNYXRoLlBJKSAvIDE4MDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJhZFRvRGVnKHJhZDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIChyYWQgKiAxODApIC8gTWF0aC5QSTtcbn1cblxuLyoqXG4gKiBEZWNvbXBvc2VzIGxhdW5jaCBzcGVlZCB2IChtL3MpIGFuZCBhbmdsZSAoZGVncmVlcykgaW50byBpbmRlcGVuZGVudFxuICogaG9yaXpvbnRhbCAodnggPSB2IGNvcyBcdTAzQjgpIGFuZCB2ZXJ0aWNhbCAodnkgPSB2IHNpbiBcdTAzQjgpIGNvbXBvbmVudHMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkZWNvbXBvc2VWZWxvY2l0eShzcGVlZDogbnVtYmVyLCBhbmdsZURlZzogbnVtYmVyKTogVmVsb2NpdHlDb21wb25lbnRzIHtcbiAgY29uc3QgcmFkID0gZGVnVG9SYWQoYW5nbGVEZWcpO1xuICByZXR1cm4ge1xuICAgIHZ4OiBzcGVlZCAqIE1hdGguY29zKHJhZCksXG4gICAgdnk6IHNwZWVkICogTWF0aC5zaW4ocmFkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXBsZW1lbnRhcnlBbmdsZShhbmdsZURlZzogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KDUsIE1hdGgubWluKDg1LCA5MCAtIGFuZ2xlRGVnKSk7XG59XG5cbi8qKlxuICogRmxpZ2h0IHRpbWUgdG8gcmV0dXJuIHRvIGxhdW5jaCBlbGV2YXRpb24gKFx1MDM5NHkgPSAwKTogVCA9IDIgKiB2ICogc2luKFx1MDNCOCkgLyBnLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZmxhdEZsaWdodFRpbWUoc3BlZWQ6IG51bWJlciwgYW5nbGVEZWc6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHsgdnkgfSA9IGRlY29tcG9zZVZlbG9jaXR5KHNwZWVkLCBhbmdsZURlZyk7XG4gIHJldHVybiBNYXRoLm1heCgwLCAoMiAqIHZ5KSAvIEdSQVZJVFkpO1xufVxuXG4vKipcbiAqIEZsaWdodCB0aW1lIHRvIHJlYWNoIGEgdGFyZ2V0IFkgKHNjcmVlbiBjb29yZGluYXRlcywgWS1kb3duKS5cbiAqIFJldHVybnMgdGhlIGRlc2NlbmRpbmctYnJhbmNoIHJvb3QgaWYgcmVhY2hhYmxlLCBvdGhlcndpc2UgZmxhdCBmbGlnaHQgdGltZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGZsaWdodFRpbWVUb0VsZXZhdGlvbihcbiAgc3BlZWQ6IG51bWJlcixcbiAgYW5nbGVEZWc6IG51bWJlcixcbiAgbGF1bmNoWTogbnVtYmVyLFxuICB0YXJnZXRZOiBudW1iZXJcbik6IG51bWJlciB7XG4gIGNvbnN0IHsgdnkgfSA9IGRlY29tcG9zZVZlbG9jaXR5KHNwZWVkLCBhbmdsZURlZyk7XG4gIC8vIEluIFktdXAgbWV0ZXJzOiBkZWx0YVkgPSAobGF1bmNoWSAtIHRhcmdldFkpIC8gUFhfUEVSX01cbiAgLy8gU29sdmU6IHZ5ICogdCAtIDAuNSAqIGcgKiB0XjIgPSBkZWx0YVkgID0+ICAwLjUqZyp0XjIgLSB2eSp0ICsgZGVsdGFZID0gMFxuICBjb25zdCBkZWx0YVkgPSAobGF1bmNoWSAtIHRhcmdldFkpIC8gUFhfUEVSX007XG4gIGNvbnN0IGRpc2MgPSB2eSAqIHZ5IC0gMiAqIEdSQVZJVFkgKiBkZWx0YVk7XG4gIGlmIChkaXNjIDwgMCkgcmV0dXJuIGZsYXRGbGlnaHRUaW1lKHNwZWVkLCBhbmdsZURlZyk7XG4gIHJldHVybiAodnkgKyBNYXRoLnNxcnQoZGlzYykpIC8gR1JBVklUWTtcbn1cblxuLyoqXG4gKiBIb3Jpem9udGFsIGZsYXQgcmFuZ2UgaW4gcGl4ZWxzIGF0IGxhdW5jaCBlbGV2YXRpb246IFIgPSB2XjIgKiBzaW4oMlx1MDNCOCkgLyBnLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZmxhdFJhbmdlUHgoc3BlZWQ6IG51bWJlciwgYW5nbGVEZWc6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHJhZCA9IGRlZ1RvUmFkKGFuZ2xlRGVnKTtcbiAgY29uc3QgcmFuZ2VNID0gKHNwZWVkICogc3BlZWQgKiBNYXRoLnNpbigyICogcmFkKSkgLyBHUkFWSVRZO1xuICByZXR1cm4gcmFuZ2VNICogUFhfUEVSX007XG59XG5cbi8qKlxuICogU2FtcGxlcyBldmVubHkgc3BhY2VkIHRpbWUgcG9pbnRzIGFsb25nIHRoZSBwYXJhYm9saWMgdHJhamVjdG9yeVxuICogZm9yIGRvdHRlZCBhcmMgcHJldmlld3MuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzYW1wbGVUcmFqZWN0b3J5KFxuICBsYXVuY2hYOiBudW1iZXIsXG4gIGxhdW5jaFk6IG51bWJlcixcbiAgc3BlZWQ6IG51bWJlcixcbiAgYW5nbGVEZWc6IG51bWJlcixcbiAgZHRTdGVwID0gMC4xMixcbiAgbWF4VGltZSA9IDkuMFxuKTogVHJhamVjdG9yeVBvaW50W10ge1xuICBjb25zdCB7IHZ4LCB2eSB9ID0gZGVjb21wb3NlVmVsb2NpdHkoc3BlZWQsIGFuZ2xlRGVnKTtcbiAgY29uc3QgcHRzOiBUcmFqZWN0b3J5UG9pbnRbXSA9IFtdO1xuICBmb3IgKGxldCB0ID0gZHRTdGVwOyB0IDw9IG1heFRpbWU7IHQgKz0gZHRTdGVwKSB7XG4gICAgY29uc3QgeCA9IGxhdW5jaFggKyB2eCAqIHQgKiBQWF9QRVJfTTtcbiAgICBjb25zdCB5ID0gbGF1bmNoWSAtICh2eSAqIHQgLSAwLjUgKiBHUkFWSVRZICogdCAqIHQpICogUFhfUEVSX007XG4gICAgcHRzLnB1c2goeyB4LCB5LCB0IH0pO1xuICAgIGlmICh4ID4gV09STERfVyArIDYwIHx8IHkgPiBXT1JMRF9IICsgNDApIGJyZWFrO1xuICB9XG4gIHJldHVybiBwdHM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjaXJjbGVJbnRlcnNlY3RzUmVjdChcbiAgY3g6IG51bWJlcixcbiAgY3k6IG51bWJlcixcbiAgcmFkaXVzOiBudW1iZXIsXG4gIHJ4OiBudW1iZXIsXG4gIHJ5OiBudW1iZXIsXG4gIHJ3OiBudW1iZXIsXG4gIHJoOiBudW1iZXJcbik6IGJvb2xlYW4ge1xuICBjb25zdCBjbG9zZXN0WCA9IE1hdGgubWF4KHJ4LCBNYXRoLm1pbihjeCwgcnggKyBydykpO1xuICBjb25zdCBjbG9zZXN0WSA9IE1hdGgubWF4KHJ5LCBNYXRoLm1pbihjeSwgcnkgKyByaCkpO1xuICBjb25zdCBkeCA9IGN4IC0gY2xvc2VzdFg7XG4gIGNvbnN0IGR5ID0gY3kgLSBjbG9zZXN0WTtcbiAgcmV0dXJuIGR4ICogZHggKyBkeSAqIGR5IDw9IHJhZGl1cyAqIHJhZGl1cztcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVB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LFFBQU8sS0FBSyxNQUFNO0FBR3RCLFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxVQUFVLGNBQWM7QUFBQSxNQUNqQztBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixrQkFBVSxlQUFlLE9BQU87QUFBQSxNQUNsQztBQUFBLE1BQ0EsUUFBUTtBQUNOLGtCQUFVLFdBQVc7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGtCQUFVLFdBQVc7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsWUFBWTtBQUNWLFlBQUksWUFBWTtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxTQUFTO0FBQ1Asa0JBQVUsT0FBTztBQUFBLE1BQ25CO0FBQUEsTUFDQSxZQUFZO0FBQ1Ysa0JBQVUsVUFBVSxLQUFLO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFNBQVMsS0FBYTtBQUNwQixrQkFBVSxPQUFPLEtBQUssVUFBVSxPQUFPLEtBQUs7QUFBQSxNQUM5QztBQUFBLE1BQ0EsU0FBUyxPQUFlO0FBQ3RCLGtCQUFVLE9BQU8sVUFBVSxVQUFVLE9BQU8sS0FBSztBQUFBLE1BQ25EO0FBQUEsTUFDQSxVQUFVLE9BQWU7QUFDdkIsa0JBQVUsVUFBVSxPQUFPLEtBQUs7QUFBQSxNQUNsQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
