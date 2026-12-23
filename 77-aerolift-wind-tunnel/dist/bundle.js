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

  // ../tmp/pf-build-phaser-shim-UQZI8F/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-UQZI8F/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio/soundManager.ts
  var SoundManager = class {
    ctx = null;
    bgmAudio = null;
    windSource = null;
    windGain = null;
    warnOsc = null;
    warnGain = null;
    buffers = /* @__PURE__ */ new Map();
    unlocked = false;
    muted = false;
    loadingStarted = false;
    lastTickTime = 0;
    isMuted() {
      return this.muted;
    }
    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        if (this.bgmAudio && this.bgmAudio.paused && !this.muted) {
          this.bgmAudio.play().catch(() => {
          });
        }
        return;
      }
      this.unlocked = true;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {
            });
          }
          this.setupWarningOscillator();
        }
      } catch {
        this.ctx = null;
      }
      try {
        const bgm = new Audio("assets/audio/lab_ambient.mp3");
        bgm.loop = true;
        bgm.volume = this.muted ? 0 : 0.28;
        bgm.play().catch(() => {
        });
        this.bgmAudio = bgm;
      } catch {
        this.bgmAudio = null;
      }
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        void this.preloadBuffers();
      }
    }
    setupWarningOscillator() {
      if (!this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = 420;
        gain.gain.value = 0;
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        this.warnOsc = osc;
        this.warnGain = gain;
      } catch {
        this.warnOsc = null;
        this.warnGain = null;
      }
    }
    async preloadBuffers() {
      if (!this.ctx) return;
      const files = [
        ["wind", "assets/audio/wind_loop.wav"],
        ["tick", "assets/audio/dial_tick.wav"],
        ["click", "assets/audio/button_click.wav"],
        ["pocket", "assets/audio/pocket_enter.wav"],
        ["pass", "assets/audio/challenge_pass.wav"],
        ["crash", "assets/audio/crash_thud.wav"]
      ];
      await Promise.all(
        files.map(async ([key, url]) => {
          try {
            const resp = await fetch(url);
            if (!resp.ok || !this.ctx) return;
            const arr = await resp.arrayBuffer();
            const buf = await this.ctx.decodeAudioData(arr);
            this.buffers.set(key, buf);
            if (key === "wind") {
              this.startWindLoop();
            }
          } catch {
          }
        })
      );
    }
    startWindLoop() {
      if (!this.ctx || this.windSource) return;
      const buf = this.buffers.get("wind");
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buf;
        src.loop = true;
        src.playbackRate.value = 1;
        gain.gain.value = this.muted ? 0 : 0.14;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start();
        this.windSource = src;
        this.windGain = gain;
      } catch {
        this.windSource = null;
        this.windGain = null;
      }
    }
    /**
     * Updates continuous wind whoosh pitch/volume and rising low-lift / stall warning tone.
     * warningLevel: 0 (safe) to 1 (critical low-lift / deep stall)
     */
    updateContinuous(windSpeed, stallFactor, warningLevel, timeSec) {
      if (!this.ctx || !this.unlocked) return;
      const now = this.ctx.currentTime;
      if (this.windSource && this.windGain) {
        const speedNorm = Math.max(0, Math.min(1, (windSpeed - 20) / 70));
        const targetRate = 0.72 + speedNorm * 0.85 + stallFactor * 0.22;
        const targetVol = this.muted ? 0 : 0.08 + speedNorm * 0.18 + stallFactor * 0.12;
        this.windSource.playbackRate.setTargetAtTime(targetRate, now, 0.08);
        this.windGain.gain.setTargetAtTime(targetVol, now, 0.08);
      }
      if (this.warnOsc && this.warnGain) {
        if (this.muted || warningLevel <= 0.05) {
          this.warnGain.gain.setTargetAtTime(0, now, 0.05);
        } else {
          const clamped = Math.min(1, warningLevel);
          const pulseHz = 3.5 + clamped * 6.5;
          const pulse = 0.5 + 0.5 * Math.sin(timeSec * Math.PI * 2 * pulseHz);
          const freq = 420 + clamped * 640 + pulse * 45;
          const vol = (0.04 + clamped * 0.11) * (0.45 + 0.55 * pulse);
          this.warnOsc.frequency.setTargetAtTime(freq, now, 0.04);
          this.warnGain.gain.setTargetAtTime(vol, now, 0.04);
        }
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgmAudio) {
        this.bgmAudio.volume = this.muted ? 0 : 0.28;
        if (!this.muted && this.bgmAudio.paused && this.unlocked) {
          this.bgmAudio.play().catch(() => {
          });
        }
      }
      if (this.muted && this.warnGain && this.ctx) {
        this.warnGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
      }
      if (this.muted && this.windGain && this.ctx) {
        this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
      }
      return this.muted;
    }
    playTick() {
      const nowMs = performance.now();
      if (nowMs - this.lastTickTime < 45) return;
      this.lastTickTime = nowMs;
      this.playOneShot("tick", 0.22);
    }
    playClick() {
      this.playOneShot("click", 0.32);
    }
    playPocket() {
      this.playOneShot("pocket", 0.36);
    }
    playPass() {
      this.playOneShot("pass", 0.45);
    }
    playCrash() {
      this.playOneShot("crash", 0.48);
    }
    playOneShot(key, volume) {
      if (this.muted || !this.ctx || !this.unlocked) return;
      const buf = this.buffers.get(key);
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

  // src/platform.ts
  var STORAGE_KEY = "aerolift_wind_tunnel_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  function createDefaultSave() {
    return { completed: [], bestScores: {} };
  }
  function normalizeSave(raw) {
    if (!raw || typeof raw !== "object") return createDefaultSave();
    const parsed = raw;
    return {
      completed: Array.isArray(parsed.completed) ? parsed.completed : [],
      bestScores: parsed.bestScores && typeof parsed.bestScores === "object" ? { ...parsed.bestScores } : {}
    };
  }
  async function loadSaveData() {
    if (window.pillowfort?.storage) {
      try {
        const result = await Promise.race([
          window.pillowfort.storage.get(STORAGE_KEY, createDefaultSave()),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (result) {
          const normalized = normalizeSave(result);
          memoryStore.set(STORAGE_KEY, normalized);
          return normalized;
        }
        return memoryStore.get(STORAGE_KEY) ?? createDefaultSave();
      } catch {
        return memoryStore.get(STORAGE_KEY) ?? createDefaultSave();
      }
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return memoryStore.get(STORAGE_KEY) ?? createDefaultSave();
      return normalizeSave(JSON.parse(raw));
    } catch {
      return memoryStore.get(STORAGE_KEY) ?? createDefaultSave();
    }
  }
  async function recordChallengeResult(current, challengeId, score, passed) {
    const next = {
      completed: [...current.completed],
      bestScores: { ...current.bestScores }
    };
    if (passed && !next.completed.includes(challengeId)) {
      next.completed.push(challengeId);
    }
    const prevBest = next.bestScores[challengeId] ?? 0;
    if (score > prevBest) {
      next.bestScores[challengeId] = Math.round(score);
    }
    memoryStore.set(STORAGE_KEY, next);
    if (window.pillowfort?.storage) {
      try {
        await window.pillowfort.storage.set(STORAGE_KEY, next);
        return next;
      } catch {
        return next;
      }
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
    }
    return next;
  }

  // src/scenes/TunnelScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/physics/aero.ts
  var CHALLENGES = [
    {
      id: "glider",
      name: "Glider Lift Test",
      shortName: "GLIDER LIFT",
      tag: "LIFT +2.0 kN",
      description: "Curve upper camber and trim AoA to sustain upward Bernoulli lift across 800 m.",
      mode: "lift",
      targetDistanceM: 800,
      baseWindSpeed: 48,
      targetForceKN: 2,
      initialCamber: 3,
      initialAoa: 4.5,
      pocketIntervalSec: 7.2,
      pocketStrength: 0.45,
      allowWindSlider: false
    },
    {
      id: "spoiler",
      name: "Spoiler Downforce",
      shortName: "SPOILER GRIP",
      tag: "DOWN -2.6 kN",
      description: "Invert camber into a race-car spoiler! Hold downward grip at 68 m/s over 1000 m.",
      mode: "downforce",
      targetDistanceM: 1e3,
      baseWindSpeed: 68,
      targetForceKN: -2.6,
      initialCamber: -4,
      initialAoa: -4.5,
      pocketIntervalSec: 6.4,
      pocketStrength: 0.55,
      allowWindSlider: false
    },
    {
      id: "gauntlet",
      name: "Pressure Pocket Run",
      shortName: "POCKET RUN",
      tag: "1200 m HAZARD",
      description: "Counteract sudden low-pressure drop zones in real time without entering turbulent stall.",
      mode: "lift",
      targetDistanceM: 1200,
      baseWindSpeed: 56,
      targetForceKN: 2.4,
      initialCamber: 4.5,
      initialAoa: 4,
      pocketIntervalSec: 4.4,
      pocketStrength: 0.78,
      allowWindSlider: false
    },
    {
      id: "sandbox",
      name: "Free Wind Tunnel",
      shortName: "SANDBOX LAB",
      tag: "FREE TEST",
      description: "Experiment freely with camber, AoA, airspeed, and low-pressure pockets.",
      mode: "sandbox",
      targetDistanceM: 0,
      baseWindSpeed: 52,
      targetForceKN: 0,
      initialCamber: 5,
      initialAoa: 6,
      pocketIntervalSec: 0,
      pocketStrength: 0.65,
      allowWindSlider: true
    }
  ];
  function getChallengeById(id) {
    return CHALLENGES.find((c) => c.id === id) ?? CHALLENGES[0];
  }
  function generateAirfoilContour(camberPct, thickness = 0.14, samples = 28) {
    const m = camberPct / 100;
    const p = 0.4;
    const upper = [];
    const lower = [];
    const camberLine = [];
    for (let i = 0; i <= samples; i++) {
      const beta = i / samples * Math.PI;
      const xc = 0.5 * (1 - Math.cos(beta));
      const yt = 5 * thickness * (0.2969 * Math.sqrt(xc) - 0.126 * xc - 0.3516 * xc * xc + 0.2843 * xc * xc * xc - 0.1015 * xc * xc * xc * xc);
      let yc = 0;
      let dycDx = 0;
      if (Math.abs(m) > 1e-5) {
        if (xc < p) {
          yc = m / (p * p) * (2 * p * xc - xc * xc);
          dycDx = 2 * m / (p * p) * (p - xc);
        } else {
          const omP = 1 - p;
          yc = m / (omP * omP) * (1 - 2 * p + 2 * p * xc - xc * xc);
          dycDx = 2 * m / (omP * omP) * (p - xc);
        }
      }
      const theta = Math.atan(dycDx);
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const xu = xc - yt * sinT - 0.5;
      const yu = yc + yt * cosT;
      const xl = xc + yt * sinT - 0.5;
      const yl = yc - yt * cosT;
      upper.push({ x: xu, y: yu });
      lower.push({ x: xl, y: yl });
      camberLine.push({ x: xc - 0.5, y: yc });
    }
    return { upper, lower, camberLine };
  }
  function computeAeroState(camberPct, aoaDeg, windSpeed, densityFactor = 1, timeSec = 0) {
    const rho0 = 1.225;
    const rho = rho0 * Math.max(0.35, Math.min(1.15, densityFactor));
    const wingArea = 1.9;
    const pAtmKpa = 101.325;
    const m = camberPct / 100;
    const zeroLiftDeg = -78 * m;
    const effAoaDeg = aoaDeg - zeroLiftDeg;
    const effAoaRad = effAoaDeg * Math.PI / 180;
    const camberAlign = Math.sign(aoaDeg) === Math.sign(camberPct) ? Math.abs(camberPct) * 0.12 : -Math.abs(camberPct) * 0.12;
    const stallOnsetDeg = 13 + camberAlign;
    const absAoa = Math.abs(aoaDeg);
    let stallFactor = 0;
    if (absAoa > stallOnsetDeg) {
      stallFactor = Math.min(1, (absAoa - stallOnsetDeg) / 5.5);
    }
    const isStalling = stallFactor > 0.25;
    const rawCl = 2 * Math.PI * effAoaRad * 0.82;
    const clAttached = Math.max(-1.65, Math.min(1.65, rawCl));
    const buffet = stallFactor > 0.15 ? Math.sin(timeSec * 29) * 0.08 * stallFactor : 0;
    const cl = clAttached * (1 - 0.8 * Math.pow(stallFactor, 1.05)) + buffet;
    const cd = 0.028 + 0.055 * cl * cl + 0.98 * stallFactor * stallFactor;
    const q = 0.5 * rho * windSpeed * windSpeed;
    const liftN = q * wingArea * cl;
    const dragN = q * wingArea * cd;
    const clForVel = cl * (1 - 0.25 * stallFactor);
    const vTop = Math.max(5, windSpeed * (1 + 0.26 * clForVel));
    const vBot = Math.max(5, windSpeed * (1 - 0.21 * clForVel));
    const pTopKpa = pAtmKpa - 0.5 * rho * (vTop * vTop - windSpeed * windSpeed) / 1e3;
    const pBotKpa = pAtmKpa - 0.5 * rho * (vBot * vBot - windSpeed * windSpeed) / 1e3;
    const deltaPKpa = pBotKpa - pTopKpa;
    const stations = 18;
    const upperCp = [];
    const lowerCp = [];
    for (let i = 0; i < stations; i++) {
      const s = i / (stations - 1);
      const envelope = Math.sin(Math.pow(s, 0.72) * Math.PI);
      const sepAtten = s > 0.35 ? 1 - 0.72 * stallFactor * ((s - 0.35) / 0.65) : 1;
      const cpU = -clForVel * 0.95 * envelope * sepAtten + (s < 0.08 ? 0.35 : 0);
      const cpL = clForVel * 0.78 * envelope + (s < 0.08 ? 0.35 : 0);
      upperCp.push(Math.max(-1.6, Math.min(1.4, cpU)));
      lowerCp.push(Math.max(-1.6, Math.min(1.4, cpL)));
    }
    return {
      camber: camberPct,
      aoaDeg,
      windSpeed,
      densityFactor,
      cl,
      cd,
      liftN,
      dragN,
      stallFactor,
      isStalling,
      vTop,
      vBot,
      pTopKpa,
      pBotKpa,
      deltaPKpa,
      upperCp,
      lowerCp
    };
  }

  // src/scenes/TunnelScene.ts
  var TunnelScene = class extends import_phaser.default.Scene {
    bgTile;
    smokeRake;
    tunnelGfx;
    pressureGfx;
    smokeGfx;
    wingGfx;
    overlayGfx;
    pocketLabels = [];
    forceLabel;
    dragLabel;
    stallBanner;
    // Game state
    screen = "title";
    challenge = getChallengeById("glider");
    camber = 4;
    aoaDeg = 5;
    windSpeed = 48;
    distanceM = 0;
    score = 0;
    lives = 3;
    yNorm = 0;
    // -1 (bottom wall) to +1 (top wall)
    vyNorm = 0;
    inPocket = false;
    aero = computeAeroState(4, 5, 48, 1, 0);
    simTime = 0;
    flowScroll = 0;
    pocketTimer = 0;
    pockets = [];
    eddies = [];
    eddySpawnAcc = 0;
    peakForceKN = 0;
    warningLevel = 0;
    screenShake = 0;
    paused = false;
    // Layout bounds
    viewW = 1280;
    viewH = 720;
    tunnelTop = 78;
    tunnelBottom = 610;
    wingX = 430;
    wingY = 340;
    chordPx = 220;
    // Input
    cursors;
    keyW;
    keyS;
    keyA;
    keyD;
    soundMgr;
    callbacks;
    resizeHandler;
    constructor() {
      super({ key: "TunnelScene" });
    }
    setDependencies(soundMgr, callbacks) {
      this.soundMgr = soundMgr;
      this.callbacks = callbacks;
    }
    preload() {
      this.load.image("tunnel_bg", "assets/backgrounds/tunnel_bg.png");
      this.load.image("smoke_rake", "assets/sprites/smoke_rake.png");
    }
    create() {
      this.simTime = 0;
      this.flowScroll = 0;
      this.pockets = [];
      this.eddies = [];
      this.paused = false;
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgTile = this.add.tileSprite(0, 0, w, h, "tunnel_bg").setOrigin(0, 0).setDepth(0);
      this.smokeRake = this.add.image(28, h * 0.5, "smoke_rake").setOrigin(0.35, 0.5).setDepth(4);
      this.tunnelGfx = this.add.graphics().setDepth(2);
      this.pressureGfx = this.add.graphics().setDepth(3);
      this.smokeGfx = this.add.graphics().setDepth(5);
      this.wingGfx = this.add.graphics().setDepth(6);
      this.overlayGfx = this.add.graphics().setDepth(7);
      this.forceLabel = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#2ee68a",
        stroke: "#07111d",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(8);
      this.dragLabel = this.add.text(0, 0, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: "#ffb020",
        stroke: "#07111d",
        strokeThickness: 4
      }).setOrigin(0, 0.5).setDepth(8);
      this.stallBanner = this.add.text(0, 0, "TURBULENT STALL \u2014 REDUCE ANGLE OF ATTACK", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ff6e7c",
        backgroundColor: "rgba(65, 10, 18, 0.85)",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(9).setVisible(false);
      this.pocketLabels = [];
      for (let i = 0; i < 4; i++) {
        const lbl = this.add.text(0, 0, "LOW-P DROP ZONE", {
          fontFamily: '"Space Mono", monospace',
          fontSize: "11px",
          fontStyle: "bold",
          color: "#b794ff",
          backgroundColor: "rgba(24, 14, 48, 0.78)",
          padding: { x: 6, y: 3 }
        }).setOrigin(0.5, 0).setDepth(8).setVisible(false);
        this.pocketLabels.push(lbl);
      }
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyW = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W);
        this.keyS = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S);
        this.keyA = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
      }
      this.applyLayout(w, h);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.aero = computeAeroState(this.camber, this.aoaDeg, this.windSpeed, 1, 0);
      this.renderTunnel();
    }
    applyLayout(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(240, h);
      if (this.bgTile) {
        this.bgTile.setSize(this.viewW, this.viewH);
        const scaleY = this.viewH / 1024;
        this.bgTile.setTileScale(scaleY, scaleY);
      }
      const compact = this.viewH < 460;
      this.tunnelTop = compact ? 52 : 76;
      this.tunnelBottom = this.viewH - (compact ? 68 : 96);
      const tunnelH = Math.max(140, this.tunnelBottom - this.tunnelTop);
      this.wingX = Math.max(145, Math.min(this.viewW * 0.38, 460));
      this.chordPx = Math.max(130, Math.min(this.viewW * 0.22, tunnelH * 0.56, 250));
      if (this.smokeRake) {
        const targetRakeH = tunnelH * 0.94;
        const rakeScale = targetRakeH / 512;
        this.smokeRake.setScale(rakeScale);
        this.smokeRake.setPosition(Math.max(18, 22 * rakeScale), this.tunnelTop + tunnelH * 0.5);
      }
      if (this.stallBanner) {
        this.stallBanner.setPosition(this.viewW * 0.5, this.tunnelTop + 26);
      }
    }
    startChallenge(id) {
      this.challenge = getChallengeById(id);
      this.screen = "playing";
      this.paused = false;
      this.camber = this.challenge.initialCamber;
      this.aoaDeg = this.challenge.initialAoa;
      this.windSpeed = this.challenge.baseWindSpeed;
      this.distanceM = 0;
      this.score = 0;
      this.lives = 1;
      this.yNorm = this.challenge.mode === "downforce" ? -0.25 : 0.05;
      this.vyNorm = 0;
      this.inPocket = false;
      this.pockets = [];
      this.eddies = [];
      this.peakForceKN = 0;
      this.warningLevel = 0;
      this.screenShake = 0;
      this.pocketTimer = this.challenge.pocketIntervalSec > 0 ? 2.4 : 9999;
      this.callbacks?.onControlsSynced(this.camber, this.aoaDeg, this.windSpeed);
    }
    returnToTitle() {
      this.screen = "title";
      this.paused = false;
      this.pockets = [];
      this.eddies = [];
      this.yNorm = 0;
      this.vyNorm = 0;
      this.warningLevel = 0;
      this.stallBanner?.setVisible(false);
      this.soundMgr?.updateContinuous(this.windSpeed, 0, 0, this.simTime);
    }
    setCamber(val) {
      this.camber = Math.max(-10, Math.min(12, val));
    }
    setAoa(val) {
      this.aoaDeg = Math.max(-22, Math.min(22, val));
    }
    setWindSpeed(val) {
      this.windSpeed = Math.max(25, Math.min(85, val));
    }
    setPaused(p) {
      this.paused = p;
    }
    spawnPressurePocket(strengthOverride) {
      const str = strengthOverride ?? this.challenge.pocketStrength ?? 0.65;
      const width = Math.max(130, Math.min(220, this.viewW * 0.19));
      this.pockets.push({
        x: this.viewW + width * 0.6,
        width,
        strength: str,
        triggered: false,
        phase: Math.random() * Math.PI * 2
      });
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSim(dt);
    }
    stepSim(dt) {
      if (dt <= 0) return;
      this.simTime += dt;
      if (this.screen === "title") {
        this.camber = 5 + Math.sin(this.simTime * 0.55) * 2.5;
        this.aoaDeg = 5.5 + Math.sin(this.simTime * 0.85) * 3.5;
        this.windSpeed = 50;
        this.yNorm = Math.sin(this.simTime * 1.1) * 0.08;
        this.flowScroll += this.windSpeed * 5.2 * dt;
        if (this.bgTile) {
          this.bgTile.tilePositionX += this.windSpeed * 3 * dt;
        }
        this.aero = computeAeroState(this.camber, this.aoaDeg, this.windSpeed, 1, this.simTime);
        this.renderTunnel();
        return;
      }
      if (this.screen === "gameover") {
        this.flowScroll += this.windSpeed * 1.8 * dt;
        this.updateEddies(dt);
        this.renderTunnel();
        this.soundMgr?.updateContinuous(this.windSpeed * 0.4, 0, 0, this.simTime);
        return;
      }
      this.handleLiveControls(dt);
      if (!this.challenge.allowWindSlider) {
        this.windSpeed = this.challenge.baseWindSpeed + Math.sin(this.simTime * 0.7) * 3.2;
      }
      const scrollPxPerSec = this.windSpeed * 6.5;
      this.flowScroll += scrollPxPerSec * dt;
      if (this.bgTile) {
        this.bgTile.tilePositionX += scrollPxPerSec * 0.52 * dt;
      }
      if (this.challenge.pocketIntervalSec > 0) {
        this.pocketTimer -= dt;
        if (this.pocketTimer <= 0) {
          this.spawnPressurePocket();
          this.pocketTimer = this.challenge.pocketIntervalSec * (0.85 + Math.random() * 0.3);
        }
      }
      let densityFactor = 1;
      let pocketShear = 0;
      let activePocket = false;
      for (let i = this.pockets.length - 1; i >= 0; i--) {
        const p = this.pockets[i];
        p.x -= scrollPxPerSec * 0.62 * dt;
        p.phase += dt * 4.2;
        const distToWing = Math.abs(p.x - this.wingX);
        if (distToWing < p.width * 0.52 + this.chordPx * 0.28) {
          activePocket = true;
          const factor = Math.max(0, 1 - distToWing / (p.width * 0.55 + this.chordPx * 0.3));
          densityFactor = Math.min(densityFactor, 1 - p.strength * 0.55 * factor);
          pocketShear = Math.max(pocketShear, p.strength * factor);
          if (!p.triggered) {
            p.triggered = true;
            this.soundMgr?.playPocket();
          }
        }
        if (p.x + p.width < -60) {
          this.pockets.splice(i, 1);
        }
      }
      this.inPocket = activePocket;
      this.aero = computeAeroState(
        this.camber,
        this.aoaDeg,
        this.windSpeed,
        densityFactor,
        this.simTime
      );
      const liftKN = this.aero.liftN / 1e3;
      const dragKN = this.aero.dragN / 1e3;
      if (this.challenge.mode === "downforce") {
        if (-liftKN > this.peakForceKN) this.peakForceKN = -liftKN;
      } else {
        if (liftKN > this.peakForceKN) this.peakForceKN = liftKN;
      }
      const dragPenalty = Math.max(0.45, 1 - this.aero.stallFactor * 0.42 - dragKN * 0.04);
      const forwardSpeedMs = this.windSpeed * dragPenalty;
      this.distanceM += forwardSpeedMs * dt;
      let lowLiftWarn = 0;
      if (this.challenge.mode === "sandbox") {
        const targetY = Math.max(-0.65, Math.min(0.65, liftKN * 0.14 - pocketShear * 0.35));
        this.vyNorm += (targetY - this.yNorm) * 5 * dt;
        this.vyNorm *= Math.exp(-4.5 * dt);
        this.yNorm += this.vyNorm * dt;
        lowLiftWarn = this.aero.stallFactor;
      } else if (this.challenge.mode === "lift") {
        const weightKN = this.challenge.targetForceKN;
        const netForce = liftKN - weightKN - pocketShear * 1.45;
        const accel = netForce * 0.52;
        this.vyNorm += accel * dt;
        this.vyNorm *= Math.exp(-2.1 * dt);
        this.yNorm += this.vyNorm * dt;
        const liftDeficit = Math.max(0, (weightKN - liftKN) / Math.max(1, weightKN));
        const wallProximity = Math.max(0, (Math.abs(this.yNorm) - 0.55) / 0.42);
        lowLiftWarn = Math.max(liftDeficit * 0.9, wallProximity, this.aero.stallFactor);
        const efficiencyBonus = this.aero.isStalling ? 0 : Math.max(0, 1 - Math.abs(this.yNorm));
        this.score += (forwardSpeedMs * 0.8 + efficiencyBonus * 25) * dt;
        if (this.yNorm <= -0.96) {
          this.finishRun(false, "Lift dropped too low \u2014 the glider lost altitude and struck the tunnel floor!");
          return;
        }
        if (this.yNorm >= 0.96) {
          this.finishRun(false, "Excessive lift pushed the glider into the upper wind-tunnel wall!");
          return;
        }
      } else if (this.challenge.mode === "downforce") {
        const targetDownKN = Math.abs(this.challenge.targetForceKN);
        const actualDownKN = -liftKN;
        const upwardUnloading = targetDownKN + pocketShear * 1.65;
        const netUpForce = upwardUnloading - actualDownKN;
        this.vyNorm += netUpForce * 0.48 * dt;
        this.vyNorm *= Math.exp(-2.3 * dt);
        this.yNorm += this.vyNorm * dt;
        if (this.yNorm < -0.82) {
          this.yNorm = -0.82;
          if (this.vyNorm < 0) this.vyNorm = 0;
        }
        const downDeficit = Math.max(0, (targetDownKN - actualDownKN) / targetDownKN);
        const liftOffProximity = Math.max(0, (this.yNorm - 0.35) / 0.58);
        lowLiftWarn = Math.max(downDeficit * 0.85, liftOffProximity, this.aero.stallFactor);
        const gripBonus = this.aero.isStalling ? 0 : Math.max(0, 1 - Math.max(0, this.yNorm + 0.3));
        this.score += (forwardSpeedMs * 0.85 + gripBonus * 30) * dt;
        if (this.yNorm >= 0.94) {
          this.finishRun(false, "Downforce dropped too low \u2014 the spoiler lost track grip and lifted off!");
          return;
        }
      }
      if (this.challenge.targetDistanceM > 0 && this.distanceM >= this.challenge.targetDistanceM) {
        this.distanceM = this.challenge.targetDistanceM;
        this.score += 400;
        this.finishRun(
          true,
          this.challenge.mode === "downforce" ? "Spoiler maintained aerodynamic downforce across the full test run!" : "Smooth Bernoulli lift sustained across the full test distance!"
        );
        return;
      }
      this.warningLevel = Math.max(0, Math.min(1, lowLiftWarn));
      this.screenShake = this.aero.stallFactor > 0.25 ? this.aero.stallFactor * 4.5 : 0;
      if (this.aero.stallFactor > 0.2) {
        this.eddySpawnAcc += dt * (10 + this.aero.stallFactor * 24);
        while (this.eddySpawnAcc >= 1) {
          this.eddySpawnAcc -= 1;
          this.spawnVortexEddy();
        }
      }
      this.updateEddies(dt);
      this.soundMgr?.updateContinuous(this.windSpeed, this.aero.stallFactor, this.warningLevel, this.simTime);
      this.callbacks?.onHudUpdate(
        this.aero,
        this.challenge,
        this.distanceM,
        this.inPocket,
        this.warningLevel,
        this.yNorm
      );
      this.renderTunnel();
    }
    handleLiveControls(dt) {
      let aoaDelta = 0;
      let camberDelta = 0;
      if (this.cursors?.up.isDown || this.keyW?.isDown) aoaDelta += 1;
      if (this.cursors?.down.isDown || this.keyS?.isDown) aoaDelta -= 1;
      if (this.cursors?.right.isDown || this.keyD?.isDown) camberDelta += 1;
      if (this.cursors?.left.isDown || this.keyA?.isDown) camberDelta -= 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const pad of pads) {
        if (!pad) continue;
        if (Math.abs(pad.axes[1] ?? 0) > 0.18) aoaDelta -= pad.axes[1];
        if (Math.abs(pad.axes[0] ?? 0) > 0.18) camberDelta += pad.axes[0];
      }
      let changed = false;
      if (Math.abs(aoaDelta) > 0.01) {
        this.setAoa(this.aoaDeg + aoaDelta * 16 * dt);
        changed = true;
      }
      if (Math.abs(camberDelta) > 0.01) {
        this.setCamber(this.camber + camberDelta * 9 * dt);
        changed = true;
      }
      if (changed) {
        this.callbacks?.onControlsSynced(this.camber, this.aoaDeg, this.windSpeed);
      }
    }
    finishRun(passed, reason) {
      this.screen = "gameover";
      this.warningLevel = 0;
      this.soundMgr?.updateContinuous(this.windSpeed * 0.4, 0, 0, this.simTime);
      if (passed) {
        this.soundMgr?.playPass();
      } else {
        this.soundMgr?.playCrash();
      }
      this.callbacks?.onRunEnd({
        passed,
        reason,
        distanceM: Math.round(this.distanceM),
        targetDistanceM: this.challenge.targetDistanceM,
        peakForceKN: Number(this.peakForceKN.toFixed(2)),
        score: Math.round(this.score),
        challengeId: this.challenge.id
      });
    }
    spawnVortexEddy() {
      const aoaRad = this.aoaDeg * Math.PI / 180;
      const leewardSign = this.aoaDeg >= 0 ? -1 : 1;
      const startX = this.wingX + Math.cos(aoaRad) * (this.chordPx * 0.25) + (Math.random() - 0.5) * 32;
      const startY = this.wingY + leewardSign * (22 + Math.random() * 20);
      this.eddies.push({
        x: startX,
        y: startY,
        vx: this.windSpeed * (3.2 + Math.random() * 2.2),
        vy: (Math.random() - 0.5) * 95 + leewardSign * 18,
        radius: 9 + Math.random() * 14 * this.aero.stallFactor,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() > 0.5 ? 1 : -1) * (5 + Math.random() * 7),
        life: 0,
        maxLife: 0.75 + Math.random() * 0.55
      });
    }
    updateEddies(dt) {
      for (let i = this.eddies.length - 1; i >= 0; i--) {
        const e = this.eddies[i];
        e.life += dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.angle += e.spin * dt;
        e.radius += 16 * dt;
        if (e.life >= e.maxLife || e.x > this.viewW + 60) {
          this.eddies.splice(i, 1);
        }
      }
    }
    renderTunnel() {
      if (!this.tunnelGfx) return;
      const tunnelH = this.tunnelBottom - this.tunnelTop;
      const centerY = this.tunnelTop + tunnelH * 0.5;
      const shakeX = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
      const shakeY = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
      const usableHalf = tunnelH * 0.42;
      this.wingY = centerY - this.yNorm * usableHalf + shakeY;
      const wx = this.wingX + shakeX;
      const wy = this.wingY;
      this.tunnelGfx.clear();
      this.pressureGfx.clear();
      this.smokeGfx.clear();
      this.wingGfx.clear();
      this.overlayGfx.clear();
      this.drawCorridorGuides(tunnelH);
      this.drawPressurePockets(tunnelH);
      const contour = generateAirfoilContour(this.camber, 0.145, 26);
      const aoaRad = this.aoaDeg * Math.PI / 180;
      this.drawPressureGradient(wx, wy, contour, aoaRad);
      this.drawSmokeStreamlines(wx, wy, tunnelH, aoaRad);
      this.drawVortexEddies();
      this.drawAirfoil(wx, wy, contour, aoaRad);
      this.drawForceVectors(wx, wy);
    }
    drawCorridorGuides(tunnelH) {
      const g = this.tunnelGfx;
      g.lineStyle(1.5, 3728127, 0.28);
      g.lineBetween(0, this.tunnelTop, this.viewW, this.tunnelTop);
      g.lineBetween(0, this.tunnelBottom, this.viewW, this.tunnelBottom);
      g.lineStyle(1, 6137812, 0.16);
      const midY = this.tunnelTop + tunnelH * 0.5;
      for (let x = 60; x < this.viewW; x += 28) {
        g.lineBetween(x, midY, x + 14, midY);
      }
      if (this.challenge.mode === "downforce" && this.screen !== "title") {
        const stripH = tunnelH * 0.16;
        g.fillStyle(1609983, 0.12);
        g.fillRect(0, this.tunnelBottom - stripH, this.viewW, stripH);
        g.lineStyle(2, 3728127, 0.45);
        g.lineBetween(0, this.tunnelBottom - stripH, this.viewW, this.tunnelBottom - stripH);
      }
    }
    drawPressurePockets(tunnelH) {
      const g = this.tunnelGfx;
      for (let i = 0; i < this.pocketLabels.length; i++) {
        this.pocketLabels[i].setVisible(false);
      }
      this.pockets.forEach((p, idx) => {
        const left = p.x - p.width * 0.5;
        const pulse = 0.5 + 0.5 * Math.sin(p.phase);
        g.fillStyle(5977855, 0.14 + pulse * 0.08);
        g.fillRect(left, this.tunnelTop, p.width, tunnelH);
        g.fillStyle(10186239, 0.08);
        g.fillRect(left + p.width * 0.2, this.tunnelTop, p.width * 0.6, tunnelH);
        g.lineStyle(2, 10648575, 0.55);
        for (let y = this.tunnelTop + 6; y < this.tunnelBottom - 6; y += 22) {
          g.lineBetween(left, y, left, Math.min(this.tunnelBottom, y + 12));
          g.lineBetween(left + p.width, y, left + p.width, Math.min(this.tunnelBottom, y + 12));
        }
        g.lineStyle(2, 13218815, 0.52);
        const scrollY = this.simTime * 85 % 64;
        for (let y = this.tunnelTop + 34 + scrollY; y < this.tunnelBottom - 20; y += 64) {
          g.beginPath();
          g.moveTo(p.x - 14, y - 6);
          g.lineTo(p.x, y + 6);
          g.lineTo(p.x + 14, y - 6);
          g.strokePath();
        }
        if (idx < this.pocketLabels.length && p.x > 40 && p.x < this.viewW - 40) {
          this.pocketLabels[idx].setPosition(p.x, this.tunnelTop + 8).setVisible(true);
        }
      });
    }
    toWorld(wx, wy, localX, localY, aoaRad) {
      const sx = localX * this.chordPx;
      const sy = -localY * this.chordPx;
      const cos = Math.cos(aoaRad);
      const sin = Math.sin(aoaRad);
      return {
        x: wx + sx * cos - sy * sin,
        y: wy + sx * sin + sy * cos
      };
    }
    drawPressureGradient(wx, wy, contour, aoaRad) {
      const g = this.pressureGfx;
      const stations = this.aero.upperCp.length;
      const drawSide = (pts, cps, normalDir) => {
        for (let i = 0; i < stations; i++) {
          const cp = cps[i];
          const mag = Math.min(1, Math.abs(cp) / 1.15);
          if (mag < 0.05) continue;
          const ptIdx = Math.min(pts.length - 1, Math.round(i / (stations - 1) * (pts.length - 1)));
          const p = pts[ptIdx];
          const worldP = this.toWorld(wx, wy, p.x, p.y + normalDir * 0.06, aoaRad);
          const isLowP = cp < 0;
          const outerColor = isLowP ? 683263 : 16726832;
          const innerColor = isLowP ? 3729663 : 16751398;
          const radius = (22 + mag * 34) * (this.chordPx / 210);
          g.fillStyle(outerColor, 0.035 + mag * 0.065);
          g.fillCircle(worldP.x, worldP.y, radius * 1.48);
          g.fillStyle(innerColor, 0.055 + mag * 0.11);
          g.fillCircle(worldP.x, worldP.y, radius * 0.82);
        }
      };
      drawSide(contour.upper, this.aero.upperCp, 1);
      drawSide(contour.lower, this.aero.lowerCp, -1);
    }
    drawSmokeStreamlines(wx, wy, tunnelH, aoaRad) {
      const g = this.smokeGfx;
      const numLines = 13;
      const startX = Math.max(46, this.smokeRake ? this.smokeRake.x + 24 : 50);
      const endX = this.viewW + 16;
      const segments = 56;
      const dx = (endX - startX) / segments;
      const halfChord = this.chordPx * 0.52;
      const thicknessPx = this.chordPx * 0.16;
      const camberOffset = this.camber / 100 * this.chordPx;
      const stall = this.aero.stallFactor;
      const cl = this.aero.cl;
      for (let l = 0; l < numLines; l++) {
        const frac = (l + 0.5) / numLines;
        const baseY = this.tunnelTop + 14 + frac * (tunnelH - 28);
        const dyFromWing = baseY - wy;
        const isUpperSide = dyFromWing < 0;
        const absDist = Math.abs(dyFromWing);
        const pts = [];
        const proximity = Math.exp(-(absDist * absDist) / (2 * Math.pow(this.chordPx * 0.42, 2)));
        for (let s = 0; s <= segments; s++) {
          const x = startX + s * dx;
          const relX = x - wx;
          const chordEnv = Math.exp(-(relX * relX) / (2 * Math.pow(halfChord * 1.15, 2)));
          const pushSign = dyFromWing >= 0 ? 1 : -1;
          const aoaShift = -Math.sin(aoaRad) * Math.max(-halfChord, Math.min(halfChord, relX)) * 0.65;
          const thicknessPush = pushSign * (thicknessPx * 0.95 + Math.abs(Math.sin(aoaRad)) * halfChord * 0.45);
          const camberPush = -camberOffset * 1.15;
          const wakeBlend = relX > 0 ? Math.min(1, relX / (halfChord * 1.4)) : 0;
          const downwash = cl * 24 * wakeBlend * Math.exp(-absDist / (this.chordPx * 0.95));
          let y = baseY + proximity * chordEnv * (thicknessPush + camberPush + aoaShift) + downwash;
          let turb = 0;
          const onLeeward = this.aoaDeg >= 0 && isUpperSide || this.aoaDeg < 0 && !isUpperSide;
          if (stall > 0.18 && onLeeward && relX > -halfChord * 0.25 && absDist < this.chordPx * 0.55) {
            const wakeProg = Math.min(1, (relX + halfChord * 0.25) / (halfChord * 1.8));
            const sepAmp = stall * wakeProg * (1 - absDist / (this.chordPx * 0.6)) * 38;
            const wave = Math.sin(relX * 0.052 - this.simTime * 14 + l * 1.7) * 0.7 + Math.cos(relX * 0.095 - this.simTime * 21 + l * 2.3) * 0.3;
            y += wave * sepAmp;
            turb = stall * wakeProg;
          }
          const velSide = isUpperSide ? 1 : -1;
          const speedBoost = 1 + proximity * chordEnv * (velSide * cl * 0.32);
          pts.push({ x, y, speedBoost, turb });
        }
        const coreAlpha = 0.38 + proximity * 0.34;
        const isSeparated = stall > 0.3 && (this.aoaDeg >= 0 && isUpperSide || this.aoaDeg < 0 && !isUpperSide) && absDist < this.chordPx * 0.42;
        g.lineStyle(4.5, isSeparated ? 16743304 : 10217215, 0.11 + proximity * 0.08);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let s = 1; s < pts.length; s++) g.lineTo(pts[s].x, pts[s].y);
        g.strokePath();
        g.lineStyle(1.6, isSeparated ? 16765655 : 16055295, coreAlpha);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let s = 1; s < pts.length; s++) g.lineTo(pts[s].x, pts[s].y);
        g.strokePath();
        const pulseCount = 5;
        for (let pIdx = 0; pIdx < pulseCount; pIdx++) {
          const rawT = ((this.flowScroll * 14e-4 + pIdx / pulseCount + l % 3 * 0.11) % 1 + 1) % 1;
          const idx = Math.min(pts.length - 2, Math.floor(rawT * (pts.length - 1)));
          const p0 = pts[idx];
          const p1 = pts[idx + 1];
          const dashLen = 0.55 + Math.max(0, p0.speedBoost - 0.7) * 0.9;
          const ex = p0.x + (p1.x - p0.x) * dashLen;
          const ey = p0.y + (p1.y - p0.y) * dashLen;
          const pulseColor = p0.turb > 0.35 ? 16748441 : p0.speedBoost > 1.12 ? 6484223 : 16777215;
          g.lineStyle(2.4, pulseColor, 0.78);
          g.lineBetween(p0.x, p0.y, ex, ey);
        }
      }
    }
    drawVortexEddies() {
      const g = this.smokeGfx;
      for (const e of this.eddies) {
        const alpha = (1 - e.life / e.maxLife) * 0.62;
        g.lineStyle(1.8, 16750756, alpha);
        g.beginPath();
        const turns = 1.6;
        const steps = 14;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const r = e.radius * (0.2 + 0.8 * t);
          const a = e.angle + t * Math.PI * 2 * turns;
          const px = e.x + Math.cos(a) * r;
          const py = e.y + Math.sin(a) * r;
          if (s === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.strokePath();
      }
    }
    drawAirfoil(wx, wy, contour, aoaRad) {
      const g = this.wingGfx;
      const poly = [];
      for (let i = 0; i < contour.upper.length; i++) {
        poly.push(this.toWorld(wx, wy, contour.upper[i].x, contour.upper[i].y, aoaRad));
      }
      for (let i = contour.lower.length - 1; i >= 0; i--) {
        poly.push(this.toWorld(wx, wy, contour.lower[i].x, contour.lower[i].y, aoaRad));
      }
      g.fillStyle(1780543, 0.96);
      g.beginPath();
      g.moveTo(poly[0].x, poly[0].y);
      for (let i = 1; i < poly.length; i++) g.lineTo(poly[i].x, poly[i].y);
      g.closePath();
      g.fillPath();
      g.lineStyle(1.2, 3728127, 0.42);
      g.beginPath();
      for (let i = 0; i < contour.camberLine.length; i++) {
        const p = this.toWorld(wx, wy, contour.camberLine[i].x, contour.camberLine[i].y, aoaRad);
        if (i === 0) g.moveTo(p.x, p.y);
        else g.lineTo(p.x, p.y);
      }
      g.strokePath();
      const rimColor = this.aero.isStalling ? 16732771 : this.aero.stallFactor > 0.08 ? 16756768 : 5433599;
      g.lineStyle(2.5, rimColor, 0.96);
      g.beginPath();
      g.moveTo(poly[0].x, poly[0].y);
      for (let i = 1; i < poly.length; i++) g.lineTo(poly[i].x, poly[i].y);
      g.closePath();
      g.strokePath();
      const ac = this.toWorld(wx, wy, -0.2, 0, aoaRad);
      g.fillStyle(726307, 1);
      g.fillCircle(ac.x, ac.y, 5.5);
      g.lineStyle(2, rimColor, 1);
      g.strokeCircle(ac.x, ac.y, 5.5);
    }
    drawForceVectors(wx, wy) {
      const g = this.overlayGfx;
      const liftKN = this.aero.liftN / 1e3;
      const dragKN = this.aero.dragN / 1e3;
      const liftLen = Math.max(-105, Math.min(105, liftKN * 24));
      const liftColor = liftKN >= 0 ? 3073674 : 3728127;
      if (Math.abs(liftLen) > 6) {
        const tipY = wy - liftLen;
        g.lineStyle(3, liftColor, 0.92);
        g.lineBetween(wx, wy, wx, tipY);
        const dir = liftLen > 0 ? -1 : 1;
        g.fillStyle(liftColor, 0.95);
        g.fillTriangle(wx, tipY, wx - 6, tipY - dir * 10, wx + 6, tipY - dir * 10);
        if (this.screen !== "title") {
          const labelText = liftKN >= 0 ? `LIFT +${liftKN.toFixed(2)} kN` : `DOWN ${liftKN.toFixed(2)} kN`;
          this.forceLabel.setText(labelText).setColor(liftKN >= 0 ? "#2ee68a" : "#38e2ff").setPosition(wx, tipY + dir * 14).setVisible(true);
        } else {
          this.forceLabel.setVisible(false);
        }
      } else {
        this.forceLabel.setVisible(false);
      }
      const dragLen = Math.min(110, dragKN * 38);
      if (dragLen > 8 && this.screen !== "title") {
        const tipX = wx + dragLen + 26;
        g.lineStyle(2.5, 16756768, 0.85);
        g.lineBetween(wx + 26, wy, tipX, wy);
        g.fillStyle(16756768, 0.9);
        g.fillTriangle(tipX, wy, tipX - 9, wy - 5, tipX - 9, wy + 5);
        this.dragLabel.setText(`DRAG ${dragKN.toFixed(2)} kN`).setPosition(tipX + 6, wy).setVisible(true);
      } else {
        this.dragLabel.setVisible(false);
      }
      if (this.stallBanner) {
        this.stallBanner.setVisible(this.screen === "playing" && this.aero.isStalling);
      }
    }
  };

  // src/ui/hudController.ts
  var HudController = class {
    selectedChallenge = "glider";
    saveData = { completed: [], bestScores: {} };
    actions;
    soundMgr;
    // DOM Elements
    titleScreen = document.getElementById("title-screen");
    challengeGrid = document.getElementById("challenge-grid");
    btnStart = document.getElementById("btn-start");
    titleControlHint = document.getElementById("title-control-hint");
    hudTop = document.getElementById("hud-top");
    hudControls = document.getElementById("hud-controls");
    bernoulliPanel = document.getElementById("bernoulli-panel");
    valMode = document.getElementById("val-mode");
    wrapProgress = document.getElementById("wrap-progress");
    valDist = document.getElementById("val-dist");
    barDist = document.getElementById("bar-dist");
    lblForce = document.getElementById("lbl-force");
    valLift = document.getElementById("val-lift");
    valDrag = document.getElementById("val-drag");
    pillStatus = document.getElementById("pill-status");
    valBernTop = document.getElementById("val-bern-top");
    valBernBot = document.getElementById("val-bern-bot");
    valBernDp = document.getElementById("val-bern-dp");
    sliderCamber = document.getElementById("slider-camber");
    sliderAoa = document.getElementById("slider-aoa");
    sliderWind = document.getElementById("slider-wind");
    valCamber = document.getElementById("val-camber");
    valAoa = document.getElementById("val-aoa");
    valWind = document.getElementById("val-wind");
    btnPocket = document.getElementById("btn-pocket");
    btnMute = document.getElementById("btn-mute");
    btnMenu = document.getElementById("btn-menu");
    resultModal = document.getElementById("result-modal");
    resultTitle = document.getElementById("result-title");
    resultMsg = document.getElementById("result-msg");
    resDist = document.getElementById("res-dist");
    resForce = document.getElementById("res-force");
    resScore = document.getElementById("res-score");
    btnRetry = document.getElementById("btn-retry");
    btnNext = document.getElementById("btn-next");
    constructor(soundMgr, actions) {
      this.soundMgr = soundMgr;
      this.actions = actions;
      this.applyDeviceCopy();
      this.renderChallengeCards();
      this.bindEvents();
    }
    applyDeviceCopy() {
      const isCoarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      if (isCoarse) {
        this.titleControlHint.textContent = "Drag Camber & Angle of Attack sliders to trim live airflow";
      }
    }
    setSaveData(save) {
      this.saveData = save;
      this.renderChallengeCards();
    }
    renderChallengeCards() {
      this.challengeGrid.innerHTML = "";
      for (const c of CHALLENGES) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `challenge-btn${c.id === this.selectedChallenge ? " selected" : ""}`;
        const isDone = this.saveData.completed.includes(c.id);
        const tagClass = isDone ? "challenge-tag done" : "challenge-tag";
        const tagLabel = isDone ? "PASSED" : c.tag;
        btn.innerHTML = `
        <div class="challenge-head">
          <span class="challenge-name">${c.name}</span>
          <span class="${tagClass}">${tagLabel}</span>
        </div>
        <span class="challenge-desc">${c.description}</span>
      `;
        btn.addEventListener("click", () => {
          this.soundMgr.unlock();
          this.soundMgr.playClick();
          this.selectedChallenge = c.id;
          this.renderChallengeCards();
        });
        this.challengeGrid.appendChild(btn);
      }
    }
    bindEvents() {
      const unlockOnce = () => this.soundMgr.unlock();
      window.addEventListener("pointerdown", unlockOnce, { passive: true });
      window.addEventListener("keydown", unlockOnce, { passive: true });
      this.btnStart.addEventListener("click", () => {
        this.soundMgr.unlock();
        this.soundMgr.playClick();
        this.startSelected();
      });
      this.sliderCamber.addEventListener("input", () => {
        this.soundMgr.unlock();
        this.soundMgr.playTick();
        const v = parseFloat(this.sliderCamber.value);
        this.valCamber.textContent = `${v >= 0 ? "+" : ""}${v.toFixed(1)}%`;
        this.actions.onCamberChange(v);
      });
      this.sliderAoa.addEventListener("input", () => {
        this.soundMgr.unlock();
        this.soundMgr.playTick();
        const v = parseFloat(this.sliderAoa.value);
        this.valAoa.textContent = `${v >= 0 ? "+" : ""}${v.toFixed(1)}\xB0`;
        this.actions.onAoaChange(v);
      });
      this.sliderWind.addEventListener("input", () => {
        this.soundMgr.unlock();
        this.soundMgr.playTick();
        const v = parseFloat(this.sliderWind.value);
        this.valWind.textContent = `${Math.round(v)} m/s`;
        this.actions.onWindChange(v);
      });
      this.btnPocket.addEventListener("click", () => {
        this.soundMgr.unlock();
        this.soundMgr.playClick();
        this.actions.onSpawnPocket();
      });
      this.btnMute.addEventListener("click", () => {
        this.soundMgr.unlock();
        const muted = this.soundMgr.toggleMute();
        this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
      });
      this.btnMenu.addEventListener("click", () => {
        this.soundMgr.unlock();
        this.soundMgr.playClick();
        this.showTitle();
        this.actions.onReturnToTitle();
      });
      this.btnRetry.addEventListener("click", () => {
        this.soundMgr.unlock();
        this.soundMgr.playClick();
        this.resultModal.classList.add("hidden");
        this.actions.onStartChallenge(this.selectedChallenge);
      });
      this.btnNext.addEventListener("click", () => {
        this.soundMgr.unlock();
        this.soundMgr.playClick();
        const idx = CHALLENGES.findIndex((c) => c.id === this.selectedChallenge);
        const next = CHALLENGES[(idx + 1) % CHALLENGES.length];
        this.selectedChallenge = next.id;
        this.renderChallengeCards();
        this.resultModal.classList.add("hidden");
        this.startSelected();
      });
      window.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          if (!this.titleScreen.classList.contains("hidden")) {
            ev.preventDefault();
            this.soundMgr.unlock();
            this.soundMgr.playClick();
            this.startSelected();
          } else if (!this.resultModal.classList.contains("hidden")) {
            ev.preventDefault();
            this.soundMgr.unlock();
            this.soundMgr.playClick();
            this.resultModal.classList.add("hidden");
            this.actions.onStartChallenge(this.selectedChallenge);
          }
        }
      });
    }
    startSelected(overrideId) {
      if (overrideId) {
        this.selectedChallenge = overrideId;
      }
      const cfg = getChallengeById(this.selectedChallenge);
      this.titleScreen.classList.add("hidden");
      this.resultModal.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.hudControls.classList.remove("hidden");
      this.bernoulliPanel.classList.remove("hidden");
      this.valMode.textContent = cfg.shortName;
      this.wrapProgress.classList.toggle("hidden", cfg.targetDistanceM <= 0);
      this.btnPocket.classList.toggle("hidden", cfg.mode !== "sandbox");
      this.sliderWind.disabled = !cfg.allowWindSlider;
      this.lblForce.textContent = cfg.mode === "downforce" ? "DOWNFORCE" : "LIFT FORCE";
      this.actions.onStartChallenge(cfg.id);
    }
    showTitle() {
      this.titleScreen.classList.remove("hidden");
      this.resultModal.classList.add("hidden");
      this.hudTop.classList.add("hidden");
      this.hudControls.classList.add("hidden");
      this.bernoulliPanel.classList.add("hidden");
      this.renderChallengeCards();
    }
    syncSliders(camber, aoaDeg, windSpeed) {
      this.sliderCamber.value = camber.toFixed(1);
      this.valCamber.textContent = `${camber >= 0 ? "+" : ""}${camber.toFixed(1)}%`;
      this.sliderAoa.value = aoaDeg.toFixed(1);
      this.valAoa.textContent = `${aoaDeg >= 0 ? "+" : ""}${aoaDeg.toFixed(1)}\xB0`;
      this.sliderWind.value = String(Math.round(windSpeed));
      this.valWind.textContent = `${Math.round(windSpeed)} m/s`;
    }
    updateTelemetry(aero, challenge, distanceM, inPocket, warningLevel) {
      if (challenge.targetDistanceM > 0) {
        const pct = Math.min(100, distanceM / challenge.targetDistanceM * 100);
        this.valDist.textContent = `${Math.round(distanceM)} / ${challenge.targetDistanceM} m`;
        this.barDist.style.width = `${pct.toFixed(1)}%`;
      }
      const liftKN = aero.liftN / 1e3;
      const dragKN = aero.dragN / 1e3;
      if (challenge.mode === "downforce") {
        const downKN = -liftKN;
        this.valLift.textContent = `${downKN >= 0 ? "+" : ""}${downKN.toFixed(2)} kN`;
        this.valLift.className = `metric-val ${downKN >= Math.abs(challenge.targetForceKN) * 0.9 ? "cyan" : "amber"}`;
      } else {
        this.valLift.textContent = `${liftKN >= 0 ? "+" : ""}${liftKN.toFixed(2)} kN`;
        const goodLift = challenge.mode === "sandbox" ? Math.abs(liftKN) > 0.3 : liftKN >= challenge.targetForceKN * 0.9;
        this.valLift.className = `metric-val ${aero.isStalling ? "red" : goodLift ? "green" : "amber"}`;
      }
      this.valDrag.textContent = `${dragKN.toFixed(2)} kN`;
      this.valWind.textContent = `${Math.round(aero.windSpeed)} m/s`;
      if (!challenge.allowWindSlider) {
        this.sliderWind.value = String(Math.round(aero.windSpeed));
      }
      if (aero.isStalling) {
        this.pillStatus.textContent = "STALL ALERT";
        this.pillStatus.className = "status-pill stall";
      } else if (inPocket) {
        this.pillStatus.textContent = "LOW-P POCKET";
        this.pillStatus.className = "status-pill warn";
      } else if (warningLevel > 0.45) {
        this.pillStatus.textContent = challenge.mode === "downforce" ? "LOW GRIP" : "LOW LIFT";
        this.pillStatus.className = "status-pill warn";
      } else {
        this.pillStatus.textContent = "LAMINAR FLOW";
        this.pillStatus.className = "status-pill";
      }
      this.valBernTop.textContent = `${Math.round(aero.vTop)} m/s | ${aero.pTopKpa.toFixed(2)} kPa`;
      this.valBernBot.textContent = `${Math.round(aero.vBot)} m/s | ${aero.pBotKpa.toFixed(2)} kPa`;
      this.valBernDp.textContent = `${aero.deltaPKpa >= 0 ? "+" : ""}${aero.deltaPKpa.toFixed(2)} kPa`;
    }
    showResult(result) {
      this.resultModal.classList.remove("hidden");
      this.resultTitle.textContent = result.passed ? "TEST RUN PASSED" : "TEST RUN FAILED";
      this.resultTitle.className = `result-title ${result.passed ? "pass" : "fail"}`;
      this.resultMsg.textContent = result.reason;
      this.resDist.textContent = `${result.distanceM} m`;
      this.resForce.textContent = `${result.peakForceKN.toFixed(2)} kN`;
      this.resScore.textContent = String(result.score);
      this.btnNext.textContent = result.passed ? "NEXT TEST" : "OTHER MODE";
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
    try {
      await document.fonts.ready;
    } catch {
    }
    const soundMgr = new SoundManager();
    const scene = new TunnelScene();
    let saveData = { completed: [], bestScores: {} };
    const hud = new HudController(soundMgr, {
      onStartChallenge: (id) => {
        scene.startChallenge(id);
      },
      onReturnToTitle: () => {
        scene.returnToTitle();
      },
      onCamberChange: (val) => {
        scene.setCamber(val);
      },
      onAoaChange: (val) => {
        scene.setAoa(val);
      },
      onWindChange: (val) => {
        scene.setWindSpeed(val);
      },
      onSpawnPocket: () => {
        scene.spawnPressurePocket(0.7);
      }
    });
    scene.setDependencies(soundMgr, {
      onHudUpdate: (aero, challenge, distanceM, inPocket, warningLevel) => {
        hud.updateTelemetry(aero, challenge, distanceM, inPocket, warningLevel);
      },
      onRunEnd: (result) => {
        hud.showResult(result);
        void recordChallengeResult(saveData, result.challengeId, result.score, result.passed).then(
          (updated) => {
            saveData = updated;
            hud.setSaveData(saveData);
          }
        );
      },
      onControlsSynced: (camber, aoaDeg, windSpeed) => {
        hud.syncSliders(camber, aoaDeg, windSpeed);
      }
    });
    void loadSaveData().then((loaded) => {
      saveData = loaded;
      hud.setSaveData(saveData);
    });
    const container = document.getElementById("game-container");
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#09101a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene],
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
      }
    });
    const handle = {
      get state() {
        return {
          screen: scene.screen,
          score: Math.round(scene.score),
          lives: scene.lives,
          challengeId: scene.challenge.id,
          distanceM: Math.round(scene.distanceM),
          targetDistanceM: scene.challenge.targetDistanceM,
          camber: Number(scene.camber.toFixed(2)),
          aoaDeg: Number(scene.aoaDeg.toFixed(2)),
          windSpeed: Number(scene.windSpeed.toFixed(1)),
          liftKN: Number((scene.aero.liftN / 1e3).toFixed(2)),
          dragKN: Number((scene.aero.dragN / 1e3).toFixed(2)),
          stallFactor: Number(scene.aero.stallFactor.toFixed(2)),
          inPocket: scene.inPocket,
          player: {
            x: Math.round(scene.scale?.width ? scene.scale.width * 0.38 : 430),
            y: Math.round(scene.scale?.height ? scene.scale.height * 0.5 - scene.yNorm * 200 : 340),
            yNorm: Number(scene.yNorm.toFixed(3)),
            vy: Number(scene.vyNorm.toFixed(3))
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSim(dt);
        }
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startChallenge(id) {
        hud.startSelected(id);
      },
      setControls(camber, aoaDeg, windSpeed) {
        if (typeof camber === "number") scene.setCamber(camber);
        if (typeof aoaDeg === "number") scene.setAoa(aoaDeg);
        if (typeof windSpeed === "number") scene.setWindSpeed(windSpeed);
        hud.syncSliders(scene.camber, scene.aoaDeg, scene.windSpeed);
      },
      _phaser: phaserGame
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVVRWkk4Ri9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby9zb3VuZE1hbmFnZXIudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvVHVubmVsU2NlbmUudHMiLCAiLi4vc3JjL3BoeXNpY3MvYWVyby50cyIsICIuLi9zcmMvdWkvaHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5pbXBvcnQgeyBsb2FkU2F2ZURhdGEsIHJlY29yZENoYWxsZW5nZVJlc3VsdCB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgVHVubmVsU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UdW5uZWxTY2VuZSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9odWRDb250cm9sbGVyJztcbmltcG9ydCB7IENoYWxsZW5nZUlkLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAobjogc3RyaW5nKSA9PiBhbnkgfSB9KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcmVhZGluZXNzIHJlamVjdHNcbiAgfVxuXG4gIGNvbnN0IHNvdW5kTWdyID0gbmV3IFNvdW5kTWFuYWdlcigpO1xuICBjb25zdCBzY2VuZSA9IG5ldyBUdW5uZWxTY2VuZSgpO1xuICBsZXQgc2F2ZURhdGE6IFNhdmVEYXRhID0geyBjb21wbGV0ZWQ6IFtdLCBiZXN0U2NvcmVzOiB7fSB9O1xuXG4gIGNvbnN0IGh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHNvdW5kTWdyLCB7XG4gICAgb25TdGFydENoYWxsZW5nZTogKGlkOiBDaGFsbGVuZ2VJZCkgPT4ge1xuICAgICAgc2NlbmUuc3RhcnRDaGFsbGVuZ2UoaWQpO1xuICAgIH0sXG4gICAgb25SZXR1cm5Ub1RpdGxlOiAoKSA9PiB7XG4gICAgICBzY2VuZS5yZXR1cm5Ub1RpdGxlKCk7XG4gICAgfSxcbiAgICBvbkNhbWJlckNoYW5nZTogKHZhbDogbnVtYmVyKSA9PiB7XG4gICAgICBzY2VuZS5zZXRDYW1iZXIodmFsKTtcbiAgICB9LFxuICAgIG9uQW9hQ2hhbmdlOiAodmFsOiBudW1iZXIpID0+IHtcbiAgICAgIHNjZW5lLnNldEFvYSh2YWwpO1xuICAgIH0sXG4gICAgb25XaW5kQ2hhbmdlOiAodmFsOiBudW1iZXIpID0+IHtcbiAgICAgIHNjZW5lLnNldFdpbmRTcGVlZCh2YWwpO1xuICAgIH0sXG4gICAgb25TcGF3blBvY2tldDogKCkgPT4ge1xuICAgICAgc2NlbmUuc3Bhd25QcmVzc3VyZVBvY2tldCgwLjcpO1xuICAgIH0sXG4gIH0pO1xuXG4gIHNjZW5lLnNldERlcGVuZGVuY2llcyhzb3VuZE1nciwge1xuICAgIG9uSHVkVXBkYXRlOiAoYWVybywgY2hhbGxlbmdlLCBkaXN0YW5jZU0sIGluUG9ja2V0LCB3YXJuaW5nTGV2ZWwpID0+IHtcbiAgICAgIGh1ZC51cGRhdGVUZWxlbWV0cnkoYWVybywgY2hhbGxlbmdlLCBkaXN0YW5jZU0sIGluUG9ja2V0LCB3YXJuaW5nTGV2ZWwpO1xuICAgIH0sXG4gICAgb25SdW5FbmQ6IChyZXN1bHQpID0+IHtcbiAgICAgIGh1ZC5zaG93UmVzdWx0KHJlc3VsdCk7XG4gICAgICB2b2lkIHJlY29yZENoYWxsZW5nZVJlc3VsdChzYXZlRGF0YSwgcmVzdWx0LmNoYWxsZW5nZUlkLCByZXN1bHQuc2NvcmUsIHJlc3VsdC5wYXNzZWQpLnRoZW4oXG4gICAgICAgICh1cGRhdGVkKSA9PiB7XG4gICAgICAgICAgc2F2ZURhdGEgPSB1cGRhdGVkO1xuICAgICAgICAgIGh1ZC5zZXRTYXZlRGF0YShzYXZlRGF0YSk7XG4gICAgICAgIH0sXG4gICAgICApO1xuICAgIH0sXG4gICAgb25Db250cm9sc1N5bmNlZDogKGNhbWJlciwgYW9hRGVnLCB3aW5kU3BlZWQpID0+IHtcbiAgICAgIGh1ZC5zeW5jU2xpZGVycyhjYW1iZXIsIGFvYURlZywgd2luZFNwZWVkKTtcbiAgICB9LFxuICB9KTtcblxuICAvLyBIeWRyYXRlIHBlcnNpc3RlbnQgc2F2ZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgdm9pZCBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICBzYXZlRGF0YSA9IGxvYWRlZDtcbiAgICBodWQuc2V0U2F2ZURhdGEoc2F2ZURhdGEpO1xuICB9KTtcblxuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSE7XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiBjb250YWluZXIsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwOTEwMWEnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gICAgY2FsbGJhY2tzOiB7XG4gICAgICBwb3N0Qm9vdDogKGc6IFBoYXNlci5HYW1lKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnKTtcbiAgICAgICAgY29uc3QgY2FudmFzID0gZy5jYW52YXM7XG4gICAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGRlYnVnZ2luZ1xuICBjb25zdCBoYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzY2VuZS5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHNjZW5lLnNjb3JlKSxcbiAgICAgICAgbGl2ZXM6IHNjZW5lLmxpdmVzLFxuICAgICAgICBjaGFsbGVuZ2VJZDogc2NlbmUuY2hhbGxlbmdlLmlkLFxuICAgICAgICBkaXN0YW5jZU06IE1hdGgucm91bmQoc2NlbmUuZGlzdGFuY2VNKSxcbiAgICAgICAgdGFyZ2V0RGlzdGFuY2VNOiBzY2VuZS5jaGFsbGVuZ2UudGFyZ2V0RGlzdGFuY2VNLFxuICAgICAgICBjYW1iZXI6IE51bWJlcihzY2VuZS5jYW1iZXIudG9GaXhlZCgyKSksXG4gICAgICAgIGFvYURlZzogTnVtYmVyKHNjZW5lLmFvYURlZy50b0ZpeGVkKDIpKSxcbiAgICAgICAgd2luZFNwZWVkOiBOdW1iZXIoc2NlbmUud2luZFNwZWVkLnRvRml4ZWQoMSkpLFxuICAgICAgICBsaWZ0S046IE51bWJlcigoc2NlbmUuYWVyby5saWZ0TiAvIDEwMDApLnRvRml4ZWQoMikpLFxuICAgICAgICBkcmFnS046IE51bWJlcigoc2NlbmUuYWVyby5kcmFnTiAvIDEwMDApLnRvRml4ZWQoMikpLFxuICAgICAgICBzdGFsbEZhY3RvcjogTnVtYmVyKHNjZW5lLmFlcm8uc3RhbGxGYWN0b3IudG9GaXhlZCgyKSksXG4gICAgICAgIGluUG9ja2V0OiBzY2VuZS5pblBvY2tldCxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgeDogTWF0aC5yb3VuZChzY2VuZS5zY2FsZT8ud2lkdGggPyBzY2VuZS5zY2FsZS53aWR0aCAqIDAuMzggOiA0MzApLFxuICAgICAgICAgIHk6IE1hdGgucm91bmQoc2NlbmUuc2NhbGU/LmhlaWdodCA/IHNjZW5lLnNjYWxlLmhlaWdodCAqIDAuNSAtIHNjZW5lLnlOb3JtICogMjAwIDogMzQwKSxcbiAgICAgICAgICB5Tm9ybTogTnVtYmVyKHNjZW5lLnlOb3JtLnRvRml4ZWQoMykpLFxuICAgICAgICAgIHZ5OiBOdW1iZXIoc2NlbmUudnlOb3JtLnRvRml4ZWQoMykpLFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lLnN0ZXBTaW0oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRDaGFsbGVuZ2UoaWQ6IENoYWxsZW5nZUlkKSB7XG4gICAgICBodWQuc3RhcnRTZWxlY3RlZChpZCk7XG4gICAgfSxcbiAgICBzZXRDb250cm9scyhjYW1iZXI/OiBudW1iZXIsIGFvYURlZz86IG51bWJlciwgd2luZFNwZWVkPzogbnVtYmVyKSB7XG4gICAgICBpZiAodHlwZW9mIGNhbWJlciA9PT0gJ251bWJlcicpIHNjZW5lLnNldENhbWJlcihjYW1iZXIpO1xuICAgICAgaWYgKHR5cGVvZiBhb2FEZWcgPT09ICdudW1iZXInKSBzY2VuZS5zZXRBb2EoYW9hRGVnKTtcbiAgICAgIGlmICh0eXBlb2Ygd2luZFNwZWVkID09PSAnbnVtYmVyJykgc2NlbmUuc2V0V2luZFNwZWVkKHdpbmRTcGVlZCk7XG4gICAgICBodWQuc3luY1NsaWRlcnMoc2NlbmUuY2FtYmVyLCBzY2VuZS5hb2FEZWcsIHNjZW5lLndpbmRTcGVlZCk7XG4gICAgfSxcbiAgICBfcGhhc2VyOiBwaGFzZXJHYW1lLFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJleHBvcnQgY2xhc3MgU291bmRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbUF1ZGlvOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgd2luZFNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgd2luZEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgd2Fybk9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB3YXJuR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBidWZmZXJzID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkaW5nU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RUaWNrVGltZSA9IDA7XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJnbUF1ZGlvICYmIHRoaXMuYmdtQXVkaW8ucGF1c2VkICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtQXVkaW8ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNldHVwV2FybmluZ09zY2lsbGF0b3IoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuY3R4ID0gbnVsbDtcbiAgICB9XG5cbiAgICAvLyBCYWNrZ3JvdW5kIG11c2ljIHZpYSBIVE1MQXVkaW9FbGVtZW50IChzdHJlYW1lZCBjbGVhbmx5KVxuICAgIHRyeSB7XG4gICAgICBjb25zdCBiZ20gPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9sYWJfYW1iaWVudC5tcDMnKTtcbiAgICAgIGJnbS5sb29wID0gdHJ1ZTtcbiAgICAgIGJnbS52b2x1bWUgPSB0aGlzLm11dGVkID8gMCA6IDAuMjg7XG4gICAgICBiZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIHRoaXMuYmdtQXVkaW8gPSBiZ207XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUF1ZGlvID0gbnVsbDtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMubG9hZGluZ1N0YXJ0ZWQpIHtcbiAgICAgIHRoaXMubG9hZGluZ1N0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdm9pZCB0aGlzLnByZWxvYWRCdWZmZXJzKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cFdhcm5pbmdPc2NpbGxhdG9yKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kudmFsdWUgPSA0MjA7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSAwO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgb3NjLnN0YXJ0KCk7XG4gICAgICB0aGlzLndhcm5Pc2MgPSBvc2M7XG4gICAgICB0aGlzLndhcm5HYWluID0gZ2FpbjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMud2Fybk9zYyA9IG51bGw7XG4gICAgICB0aGlzLndhcm5HYWluID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHByZWxvYWRCdWZmZXJzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBmaWxlczogQXJyYXk8W3N0cmluZywgc3RyaW5nXT4gPSBbXG4gICAgICBbJ3dpbmQnLCAnYXNzZXRzL2F1ZGlvL3dpbmRfbG9vcC53YXYnXSxcbiAgICAgIFsndGljaycsICdhc3NldHMvYXVkaW8vZGlhbF90aWNrLndhdiddLFxuICAgICAgWydjbGljaycsICdhc3NldHMvYXVkaW8vYnV0dG9uX2NsaWNrLndhdiddLFxuICAgICAgWydwb2NrZXQnLCAnYXNzZXRzL2F1ZGlvL3BvY2tldF9lbnRlci53YXYnXSxcbiAgICAgIFsncGFzcycsICdhc3NldHMvYXVkaW8vY2hhbGxlbmdlX3Bhc3Mud2F2J10sXG4gICAgICBbJ2NyYXNoJywgJ2Fzc2V0cy9hdWRpby9jcmFzaF90aHVkLndhdiddLFxuICAgIF07XG5cbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIGZpbGVzLm1hcChhc3luYyAoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIGNvbnN0IHJlc3AgPSBhd2FpdCBmZXRjaCh1cmwpO1xuICAgICAgICAgIGlmICghcmVzcC5vayB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICAgICAgICBjb25zdCBhcnIgPSBhd2FpdCByZXNwLmFycmF5QnVmZmVyKCk7XG4gICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgdGhpcy5jdHguZGVjb2RlQXVkaW9EYXRhKGFycik7XG4gICAgICAgICAgdGhpcy5idWZmZXJzLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgaWYgKGtleSA9PT0gJ3dpbmQnKSB7XG4gICAgICAgICAgICB0aGlzLnN0YXJ0V2luZExvb3AoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIC8vIElnbm9yZSBpbmRpdmlkdWFsIGF1ZGlvIGxvYWQgZmFpbHVyZXMgZ3JhY2VmdWxseVxuICAgICAgICB9XG4gICAgICB9KSxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydFdpbmRMb29wKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHggfHwgdGhpcy53aW5kU291cmNlKSByZXR1cm47XG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldCgnd2luZCcpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNyYy5idWZmZXIgPSBidWY7XG4gICAgICBzcmMubG9vcCA9IHRydWU7XG4gICAgICBzcmMucGxheWJhY2tSYXRlLnZhbHVlID0gMS4wO1xuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGhpcy5tdXRlZCA/IDAgOiAwLjE0O1xuICAgICAgc3JjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgc3JjLnN0YXJ0KCk7XG4gICAgICB0aGlzLndpbmRTb3VyY2UgPSBzcmM7XG4gICAgICB0aGlzLndpbmRHYWluID0gZ2FpbjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMud2luZFNvdXJjZSA9IG51bGw7XG4gICAgICB0aGlzLndpbmRHYWluID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogVXBkYXRlcyBjb250aW51b3VzIHdpbmQgd2hvb3NoIHBpdGNoL3ZvbHVtZSBhbmQgcmlzaW5nIGxvdy1saWZ0IC8gc3RhbGwgd2FybmluZyB0b25lLlxuICAgKiB3YXJuaW5nTGV2ZWw6IDAgKHNhZmUpIHRvIDEgKGNyaXRpY2FsIGxvdy1saWZ0IC8gZGVlcCBzdGFsbClcbiAgICovXG4gIHB1YmxpYyB1cGRhdGVDb250aW51b3VzKHdpbmRTcGVlZDogbnVtYmVyLCBzdGFsbEZhY3RvcjogbnVtYmVyLCB3YXJuaW5nTGV2ZWw6IG51bWJlciwgdGltZVNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgaWYgKHRoaXMud2luZFNvdXJjZSAmJiB0aGlzLndpbmRHYWluKSB7XG4gICAgICBjb25zdCBzcGVlZE5vcm0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAod2luZFNwZWVkIC0gMjApIC8gNzApKTtcbiAgICAgIGNvbnN0IHRhcmdldFJhdGUgPSAwLjcyICsgc3BlZWROb3JtICogMC44NSArIHN0YWxsRmFjdG9yICogMC4yMjtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IHRoaXMubXV0ZWQgPyAwIDogMC4wOCArIHNwZWVkTm9ybSAqIDAuMTggKyBzdGFsbEZhY3RvciAqIDAuMTI7XG4gICAgICB0aGlzLndpbmRTb3VyY2UucGxheWJhY2tSYXRlLnNldFRhcmdldEF0VGltZSh0YXJnZXRSYXRlLCBub3csIDAuMDgpO1xuICAgICAgdGhpcy53aW5kR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXRWb2wsIG5vdywgMC4wOCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMud2Fybk9zYyAmJiB0aGlzLndhcm5HYWluKSB7XG4gICAgICBpZiAodGhpcy5tdXRlZCB8fCB3YXJuaW5nTGV2ZWwgPD0gMC4wNSkge1xuICAgICAgICB0aGlzLndhcm5HYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAsIG5vdywgMC4wNSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBSaXNpbmcgd2FybmluZyB0b25lOiBwaXRjaCByaXNlcyBzbW9vdGhseSBmcm9tIDQyMCBIeiB1cCB0byAxMDgwIEh6IGFzIGxpZnQgZHJvcHMgb3Igc3RhbGwgZGVlcGVuc1xuICAgICAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5taW4oMSwgd2FybmluZ0xldmVsKTtcbiAgICAgICAgY29uc3QgcHVsc2VIeiA9IDMuNSArIGNsYW1wZWQgKiA2LjU7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGltZVNlYyAqIE1hdGguUEkgKiAyICogcHVsc2VIeik7XG4gICAgICAgIGNvbnN0IGZyZXEgPSA0MjAgKyBjbGFtcGVkICogNjQwICsgcHVsc2UgKiA0NTtcbiAgICAgICAgY29uc3Qgdm9sID0gKDAuMDQgKyBjbGFtcGVkICogMC4xMSkgKiAoMC40NSArIDAuNTUgKiBwdWxzZSk7XG4gICAgICAgIHRoaXMud2Fybk9zYy5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKGZyZXEsIG5vdywgMC4wNCk7XG4gICAgICAgIHRoaXMud2FybkdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUodm9sLCBub3csIDAuMDQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICBpZiAodGhpcy5iZ21BdWRpbykge1xuICAgICAgdGhpcy5iZ21BdWRpby52b2x1bWUgPSB0aGlzLm11dGVkID8gMCA6IDAuMjg7XG4gICAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy5iZ21BdWRpby5wYXVzZWQgJiYgdGhpcy51bmxvY2tlZCkge1xuICAgICAgICB0aGlzLmJnbUF1ZGlvLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLm11dGVkICYmIHRoaXMud2FybkdhaW4gJiYgdGhpcy5jdHgpIHtcbiAgICAgIHRoaXMud2FybkdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMCwgdGhpcy5jdHguY3VycmVudFRpbWUsIDAuMDMpO1xuICAgIH1cbiAgICBpZiAodGhpcy5tdXRlZCAmJiB0aGlzLndpbmRHYWluICYmIHRoaXMuY3R4KSB7XG4gICAgICB0aGlzLndpbmRHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAsIHRoaXMuY3R4LmN1cnJlbnRUaW1lLCAwLjAzKTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcGxheVRpY2soKTogdm9pZCB7XG4gICAgY29uc3Qgbm93TXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93TXMgLSB0aGlzLmxhc3RUaWNrVGltZSA8IDQ1KSByZXR1cm47XG4gICAgdGhpcy5sYXN0VGlja1RpbWUgPSBub3dNcztcbiAgICB0aGlzLnBsYXlPbmVTaG90KCd0aWNrJywgMC4yMik7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMucGxheU9uZVNob3QoJ2NsaWNrJywgMC4zMik7XG4gIH1cblxuICBwdWJsaWMgcGxheVBvY2tldCgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlPbmVTaG90KCdwb2NrZXQnLCAwLjM2KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGFzcygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlPbmVTaG90KCdwYXNzJywgMC40NSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNyYXNoKCk6IHZvaWQge1xuICAgIHRoaXMucGxheU9uZVNob3QoJ2NyYXNoJywgMC40OCk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlPbmVTaG90KGtleTogc3RyaW5nLCB2b2x1bWU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGJ1ZiA9IHRoaXMuYnVmZmVycy5nZXQoa2V5KTtcbiAgICBpZiAoIWJ1ZikgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzcmMgPSB0aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdm9sdW1lO1xuICAgICAgc3JjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgc3JjLnN0YXJ0KCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmVcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDaGFsbGVuZ2VJZCwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnYWVyb2xpZnRfd2luZF90dW5uZWxfdjEnO1xuY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgU2F2ZURhdGE+KCk7XG5cbmZ1bmN0aW9uIGNyZWF0ZURlZmF1bHRTYXZlKCk6IFNhdmVEYXRhIHtcbiAgcmV0dXJuIHsgY29tcGxldGVkOiBbXSwgYmVzdFNjb3Jlczoge30gfTtcbn1cblxuZnVuY3Rpb24gbm9ybWFsaXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSByZXR1cm4gY3JlYXRlRGVmYXVsdFNhdmUoKTtcbiAgY29uc3QgcGFyc2VkID0gcmF3IGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICByZXR1cm4ge1xuICAgIGNvbXBsZXRlZDogQXJyYXkuaXNBcnJheShwYXJzZWQuY29tcGxldGVkKSA/IChwYXJzZWQuY29tcGxldGVkIGFzIENoYWxsZW5nZUlkW10pIDogW10sXG4gICAgYmVzdFNjb3JlczpcbiAgICAgIHBhcnNlZC5iZXN0U2NvcmVzICYmIHR5cGVvZiBwYXJzZWQuYmVzdFNjb3JlcyA9PT0gJ29iamVjdCcgPyB7IC4uLnBhcnNlZC5iZXN0U2NvcmVzIH0gOiB7fSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldDxTYXZlRGF0YT4oU1RPUkFHRV9LRVksIGNyZWF0ZURlZmF1bHRTYXZlKCkpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKHJlc3VsdCkge1xuICAgICAgICBjb25zdCBub3JtYWxpemVkID0gbm9ybWFsaXplU2F2ZShyZXN1bHQpO1xuICAgICAgICBtZW1vcnlTdG9yZS5zZXQoU1RPUkFHRV9LRVksIG5vcm1hbGl6ZWQpO1xuICAgICAgICByZXR1cm4gbm9ybWFsaXplZDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBtZW1vcnlTdG9yZS5nZXQoU1RPUkFHRV9LRVkpID8/IGNyZWF0ZURlZmF1bHRTYXZlKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbWVtb3J5U3RvcmUuZ2V0KFNUT1JBR0VfS0VZKSA/PyBjcmVhdGVEZWZhdWx0U2F2ZSgpO1xuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgaWYgKCFyYXcpIHJldHVybiBtZW1vcnlTdG9yZS5nZXQoU1RPUkFHRV9LRVkpID8/IGNyZWF0ZURlZmF1bHRTYXZlKCk7XG4gICAgcmV0dXJuIG5vcm1hbGl6ZVNhdmUoSlNPTi5wYXJzZShyYXcpKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeVN0b3JlLmdldChTVE9SQUdFX0tFWSkgPz8gY3JlYXRlRGVmYXVsdFNhdmUoKTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcmVjb3JkQ2hhbGxlbmdlUmVzdWx0KFxuICBjdXJyZW50OiBTYXZlRGF0YSxcbiAgY2hhbGxlbmdlSWQ6IENoYWxsZW5nZUlkLFxuICBzY29yZTogbnVtYmVyLFxuICBwYXNzZWQ6IGJvb2xlYW4sXG4pOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IG5leHQ6IFNhdmVEYXRhID0ge1xuICAgIGNvbXBsZXRlZDogWy4uLmN1cnJlbnQuY29tcGxldGVkXSxcbiAgICBiZXN0U2NvcmVzOiB7IC4uLmN1cnJlbnQuYmVzdFNjb3JlcyB9LFxuICB9O1xuICBpZiAocGFzc2VkICYmICFuZXh0LmNvbXBsZXRlZC5pbmNsdWRlcyhjaGFsbGVuZ2VJZCkpIHtcbiAgICBuZXh0LmNvbXBsZXRlZC5wdXNoKGNoYWxsZW5nZUlkKTtcbiAgfVxuICBjb25zdCBwcmV2QmVzdCA9IG5leHQuYmVzdFNjb3Jlc1tjaGFsbGVuZ2VJZF0gPz8gMDtcbiAgaWYgKHNjb3JlID4gcHJldkJlc3QpIHtcbiAgICBuZXh0LmJlc3RTY29yZXNbY2hhbGxlbmdlSWRdID0gTWF0aC5yb3VuZChzY29yZSk7XG4gIH1cblxuICBtZW1vcnlTdG9yZS5zZXQoU1RPUkFHRV9LRVksIG5leHQpO1xuICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIG5leHQpO1xuICAgICAgcmV0dXJuIG5leHQ7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbmV4dDtcbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIEpTT04uc3RyaW5naWZ5KG5leHQpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSBmYWxsYmFjayBhbHJlYWR5IHNhdmVkIGluIG1lbW9yeVN0b3JlXG4gIH1cbiAgcmV0dXJuIG5leHQ7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgY29tcHV0ZUFlcm9TdGF0ZSxcbiAgZ2VuZXJhdGVBaXJmb2lsQ29udG91cixcbiAgZ2V0Q2hhbGxlbmdlQnlJZCxcbn0gZnJvbSAnLi4vcGh5c2ljcy9hZXJvJztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5pbXBvcnQgeyBBZXJvU3RhdGUsIENoYWxsZW5nZUNvbmZpZywgQ2hhbGxlbmdlSWQsIEdhbWVTY3JlZW4sIFJ1blJlc3VsdCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFByZXNzdXJlUG9ja2V0IHtcbiAgeDogbnVtYmVyOyAvLyB3b3JsZCBzY3JlZW4gWFxuICB3aWR0aDogbnVtYmVyO1xuICBzdHJlbmd0aDogbnVtYmVyOyAvLyAwLjM1Li4wLjg1IGRlbnNpdHkgZHJvcFxuICB0cmlnZ2VyZWQ6IGJvb2xlYW47XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBWb3J0ZXhFZGR5IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xuICBzcGluOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFR1bm5lbENhbGxiYWNrcyB7XG4gIG9uSHVkVXBkYXRlOiAoXG4gICAgYWVybzogQWVyb1N0YXRlLFxuICAgIGNoYWxsZW5nZTogQ2hhbGxlbmdlQ29uZmlnLFxuICAgIGRpc3RhbmNlTTogbnVtYmVyLFxuICAgIGluUG9ja2V0OiBib29sZWFuLFxuICAgIHdhcm5pbmdMZXZlbDogbnVtYmVyLFxuICAgIHlOb3JtOiBudW1iZXIsXG4gICkgPT4gdm9pZDtcbiAgb25SdW5FbmQ6IChyZXN1bHQ6IFJ1blJlc3VsdCkgPT4gdm9pZDtcbiAgb25Db250cm9sc1N5bmNlZDogKGNhbWJlcjogbnVtYmVyLCBhb2FEZWc6IG51bWJlciwgd2luZFNwZWVkOiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBUdW5uZWxTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgc21va2VSYWtlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHR1bm5lbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwcmVzc3VyZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzbW9rZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3aW5nR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJsYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcG9ja2V0TGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgZm9yY2VMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRyYWdMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YWxsQmFubmVyITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwdWJsaWMgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHVibGljIGNoYWxsZW5nZTogQ2hhbGxlbmdlQ29uZmlnID0gZ2V0Q2hhbGxlbmdlQnlJZCgnZ2xpZGVyJyk7XG4gIHB1YmxpYyBjYW1iZXIgPSA0LjA7XG4gIHB1YmxpYyBhb2FEZWcgPSA1LjA7XG4gIHB1YmxpYyB3aW5kU3BlZWQgPSA0ODtcbiAgcHVibGljIGRpc3RhbmNlTSA9IDA7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBsaXZlcyA9IDM7XG4gIHB1YmxpYyB5Tm9ybSA9IDA7IC8vIC0xIChib3R0b20gd2FsbCkgdG8gKzEgKHRvcCB3YWxsKVxuICBwdWJsaWMgdnlOb3JtID0gMDtcbiAgcHVibGljIGluUG9ja2V0ID0gZmFsc2U7XG4gIHB1YmxpYyBhZXJvOiBBZXJvU3RhdGUgPSBjb21wdXRlQWVyb1N0YXRlKDQsIDUsIDQ4LCAxLCAwKTtcblxuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIGZsb3dTY3JvbGwgPSAwO1xuICBwcml2YXRlIHBvY2tldFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwb2NrZXRzOiBQcmVzc3VyZVBvY2tldFtdID0gW107XG4gIHByaXZhdGUgZWRkaWVzOiBWb3J0ZXhFZGR5W10gPSBbXTtcbiAgcHJpdmF0ZSBlZGR5U3Bhd25BY2MgPSAwO1xuICBwcml2YXRlIHBlYWtGb3JjZUtOID0gMDtcbiAgcHJpdmF0ZSB3YXJuaW5nTGV2ZWwgPSAwO1xuICBwcml2YXRlIHNjcmVlblNoYWtlID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBMYXlvdXQgYm91bmRzXG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIHR1bm5lbFRvcCA9IDc4O1xuICBwcml2YXRlIHR1bm5lbEJvdHRvbSA9IDYxMDtcbiAgcHJpdmF0ZSB3aW5nWCA9IDQzMDtcbiAgcHJpdmF0ZSB3aW5nWSA9IDM0MDtcbiAgcHJpdmF0ZSBjaG9yZFB4ID0gMjIwO1xuXG4gIC8vIElucHV0XG4gIHByaXZhdGUgY3Vyc29ycyE6IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleVchOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVMhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUEhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUQhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuXG4gIHByaXZhdGUgc291bmRNZ3IhOiBTb3VuZE1hbmFnZXI7XG4gIHByaXZhdGUgY2FsbGJhY2tzITogVHVubmVsQ2FsbGJhY2tzO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUdW5uZWxTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0RGVwZW5kZW5jaWVzKHNvdW5kTWdyOiBTb3VuZE1hbmFnZXIsIGNhbGxiYWNrczogVHVubmVsQ2FsbGJhY2tzKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZE1nciA9IHNvdW5kTWdyO1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0dW5uZWxfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3R1bm5lbF9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Ntb2tlX3Jha2UnLCAnYXNzZXRzL3Nwcml0ZXMvc21va2VfcmFrZS5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLmZsb3dTY3JvbGwgPSAwO1xuICAgIHRoaXMucG9ja2V0cyA9IFtdO1xuICAgIHRoaXMuZWRkaWVzID0gW107XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB3LCBoLCAndHVubmVsX2JnJykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDApO1xuICAgIHRoaXMuc21va2VSYWtlID0gdGhpcy5hZGQuaW1hZ2UoMjgsIGggKiAwLjUsICdzbW9rZV9yYWtlJykuc2V0T3JpZ2luKDAuMzUsIDAuNSkuc2V0RGVwdGgoNCk7XG5cbiAgICB0aGlzLnR1bm5lbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5wcmVzc3VyZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5zbW9rZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy53aW5nR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLm92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcpO1xuXG4gICAgLy8gRmxvYXRpbmcgaW4td29ybGQgdGVsZW1ldHJ5IGxhYmVsc1xuICAgIHRoaXMuZm9yY2VMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMyZWU2OGEnLFxuICAgICAgICBzdHJva2U6ICcjMDcxMTFkJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLmRyYWdMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmYjAyMCcsXG4gICAgICAgIHN0cm9rZTogJyMwNzExMWQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLnN0YWxsQmFubmVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUVVJCVUxFTlQgU1RBTEwgXHUyMDE0IFJFRFVDRSBBTkdMRSBPRiBBVFRBQ0snLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmNmU3YycsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNjUsIDEwLCAxOCwgMC44NSknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg5KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gUG9vbCBvZiBwb2NrZXQgbGFiZWxzXG4gICAgdGhpcy5wb2NrZXRMYWJlbHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJ0xPVy1QIERST1AgWk9ORScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNiNzk0ZmYnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjQsIDE0LCA0OCwgMC43OCknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgICAgLnNldERlcHRoKDgpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMucG9ja2V0TGFiZWxzLnB1c2gobGJsKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLmtleVcgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyk7XG4gICAgICB0aGlzLmtleVMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyk7XG4gICAgICB0aGlzLmtleUEgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSk7XG4gICAgICB0aGlzLmtleUQgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCk7XG4gICAgfVxuXG4gICAgdGhpcy5hcHBseUxheW91dCh3LCBoKTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBJbml0aWFsIGxpdmUgcHJldmlldyBzdGF0ZSBvbiB0aXRsZSBzY3JlZW5cbiAgICB0aGlzLmFlcm8gPSBjb21wdXRlQWVyb1N0YXRlKHRoaXMuY2FtYmVyLCB0aGlzLmFvYURlZywgdGhpcy53aW5kU3BlZWQsIDEuMCwgMCk7XG4gICAgdGhpcy5yZW5kZXJUdW5uZWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gTWF0aC5tYXgoMzIwLCB3KTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMjQwLCBoKTtcblxuICAgIGlmICh0aGlzLmJnVGlsZSkge1xuICAgICAgdGhpcy5iZ1RpbGUuc2V0U2l6ZSh0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcbiAgICAgIGNvbnN0IHNjYWxlWSA9IHRoaXMudmlld0ggLyAxMDI0O1xuICAgICAgdGhpcy5iZ1RpbGUuc2V0VGlsZVNjYWxlKHNjYWxlWSwgc2NhbGVZKTtcbiAgICB9XG5cbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy52aWV3SCA8IDQ2MDtcbiAgICB0aGlzLnR1bm5lbFRvcCA9IGNvbXBhY3QgPyA1MiA6IDc2O1xuICAgIHRoaXMudHVubmVsQm90dG9tID0gdGhpcy52aWV3SCAtIChjb21wYWN0ID8gNjggOiA5Nik7XG4gICAgY29uc3QgdHVubmVsSCA9IE1hdGgubWF4KDE0MCwgdGhpcy50dW5uZWxCb3R0b20gLSB0aGlzLnR1bm5lbFRvcCk7XG5cbiAgICB0aGlzLndpbmdYID0gTWF0aC5tYXgoMTQ1LCBNYXRoLm1pbih0aGlzLnZpZXdXICogMC4zOCwgNDYwKSk7XG4gICAgdGhpcy5jaG9yZFB4ID0gTWF0aC5tYXgoMTMwLCBNYXRoLm1pbih0aGlzLnZpZXdXICogMC4yMiwgdHVubmVsSCAqIDAuNTYsIDI1MCkpO1xuXG4gICAgaWYgKHRoaXMuc21va2VSYWtlKSB7XG4gICAgICBjb25zdCB0YXJnZXRSYWtlSCA9IHR1bm5lbEggKiAwLjk0O1xuICAgICAgY29uc3QgcmFrZVNjYWxlID0gdGFyZ2V0UmFrZUggLyA1MTI7XG4gICAgICB0aGlzLnNtb2tlUmFrZS5zZXRTY2FsZShyYWtlU2NhbGUpO1xuICAgICAgdGhpcy5zbW9rZVJha2Uuc2V0UG9zaXRpb24oTWF0aC5tYXgoMTgsIDIyICogcmFrZVNjYWxlKSwgdGhpcy50dW5uZWxUb3AgKyB0dW5uZWxIICogMC41KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGFsbEJhbm5lcikge1xuICAgICAgdGhpcy5zdGFsbEJhbm5lci5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC41LCB0aGlzLnR1bm5lbFRvcCArIDI2KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRDaGFsbGVuZ2UoaWQ6IENoYWxsZW5nZUlkKTogdm9pZCB7XG4gICAgdGhpcy5jaGFsbGVuZ2UgPSBnZXRDaGFsbGVuZ2VCeUlkKGlkKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuY2FtYmVyID0gdGhpcy5jaGFsbGVuZ2UuaW5pdGlhbENhbWJlcjtcbiAgICB0aGlzLmFvYURlZyA9IHRoaXMuY2hhbGxlbmdlLmluaXRpYWxBb2E7XG4gICAgdGhpcy53aW5kU3BlZWQgPSB0aGlzLmNoYWxsZW5nZS5iYXNlV2luZFNwZWVkO1xuICAgIHRoaXMuZGlzdGFuY2VNID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMTtcbiAgICB0aGlzLnlOb3JtID0gdGhpcy5jaGFsbGVuZ2UubW9kZSA9PT0gJ2Rvd25mb3JjZScgPyAtMC4yNSA6IDAuMDU7XG4gICAgdGhpcy52eU5vcm0gPSAwO1xuICAgIHRoaXMuaW5Qb2NrZXQgPSBmYWxzZTtcbiAgICB0aGlzLnBvY2tldHMgPSBbXTtcbiAgICB0aGlzLmVkZGllcyA9IFtdO1xuICAgIHRoaXMucGVha0ZvcmNlS04gPSAwO1xuICAgIHRoaXMud2FybmluZ0xldmVsID0gMDtcbiAgICB0aGlzLnNjcmVlblNoYWtlID0gMDtcbiAgICB0aGlzLnBvY2tldFRpbWVyID0gdGhpcy5jaGFsbGVuZ2UucG9ja2V0SW50ZXJ2YWxTZWMgPiAwID8gMi40IDogOTk5OTtcblxuICAgIHRoaXMuY2FsbGJhY2tzPy5vbkNvbnRyb2xzU3luY2VkKHRoaXMuY2FtYmVyLCB0aGlzLmFvYURlZywgdGhpcy53aW5kU3BlZWQpO1xuICB9XG5cbiAgcHVibGljIHJldHVyblRvVGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5wb2NrZXRzID0gW107XG4gICAgdGhpcy5lZGRpZXMgPSBbXTtcbiAgICB0aGlzLnlOb3JtID0gMDtcbiAgICB0aGlzLnZ5Tm9ybSA9IDA7XG4gICAgdGhpcy53YXJuaW5nTGV2ZWwgPSAwO1xuICAgIHRoaXMuc3RhbGxCYW5uZXI/LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc291bmRNZ3I/LnVwZGF0ZUNvbnRpbnVvdXModGhpcy53aW5kU3BlZWQsIDAsIDAsIHRoaXMuc2ltVGltZSk7XG4gIH1cblxuICBwdWJsaWMgc2V0Q2FtYmVyKHZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jYW1iZXIgPSBNYXRoLm1heCgtMTAsIE1hdGgubWluKDEyLCB2YWwpKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBb2EodmFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFvYURlZyA9IE1hdGgubWF4KC0yMiwgTWF0aC5taW4oMjIsIHZhbCkpO1xuICB9XG5cbiAgcHVibGljIHNldFdpbmRTcGVlZCh2YWw6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2luZFNwZWVkID0gTWF0aC5tYXgoMjUsIE1hdGgubWluKDg1LCB2YWwpKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyBzcGF3blByZXNzdXJlUG9ja2V0KHN0cmVuZ3RoT3ZlcnJpZGU/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdHIgPSBzdHJlbmd0aE92ZXJyaWRlID8/IHRoaXMuY2hhbGxlbmdlLnBvY2tldFN0cmVuZ3RoID8/IDAuNjU7XG4gICAgY29uc3Qgd2lkdGggPSBNYXRoLm1heCgxMzAsIE1hdGgubWluKDIyMCwgdGhpcy52aWV3VyAqIDAuMTkpKTtcbiAgICB0aGlzLnBvY2tldHMucHVzaCh7XG4gICAgICB4OiB0aGlzLnZpZXdXICsgd2lkdGggKiAwLjYsXG4gICAgICB3aWR0aCxcbiAgICAgIHN0cmVuZ3RoOiBzdHIsXG4gICAgICB0cmlnZ2VyZWQ6IGZhbHNlLFxuICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW0oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW0oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChkdCA8PSAwKSByZXR1cm47XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIGFuaW1hdGVkIGRlbW9uc3RyYXRpb24gd2hpbGUgb24gdGl0bGUgc2NyZWVuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLmNhbWJlciA9IDUuMCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDAuNTUpICogMi41O1xuICAgICAgdGhpcy5hb2FEZWcgPSA1LjUgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAwLjg1KSAqIDMuNTtcbiAgICAgIHRoaXMud2luZFNwZWVkID0gNTA7XG4gICAgICB0aGlzLnlOb3JtID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMS4xKSAqIDAuMDg7XG4gICAgICB0aGlzLmZsb3dTY3JvbGwgKz0gdGhpcy53aW5kU3BlZWQgKiA1LjIgKiBkdDtcbiAgICAgIGlmICh0aGlzLmJnVGlsZSkge1xuICAgICAgICB0aGlzLmJnVGlsZS50aWxlUG9zaXRpb25YICs9IHRoaXMud2luZFNwZWVkICogMy4wICogZHQ7XG4gICAgICB9XG4gICAgICB0aGlzLmFlcm8gPSBjb21wdXRlQWVyb1N0YXRlKHRoaXMuY2FtYmVyLCB0aGlzLmFvYURlZywgdGhpcy53aW5kU3BlZWQsIDEuMCwgdGhpcy5zaW1UaW1lKTtcbiAgICAgIHRoaXMucmVuZGVyVHVubmVsKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLmZsb3dTY3JvbGwgKz0gdGhpcy53aW5kU3BlZWQgKiAxLjggKiBkdDtcbiAgICAgIHRoaXMudXBkYXRlRWRkaWVzKGR0KTtcbiAgICAgIHRoaXMucmVuZGVyVHVubmVsKCk7XG4gICAgICB0aGlzLnNvdW5kTWdyPy51cGRhdGVDb250aW51b3VzKHRoaXMud2luZFNwZWVkICogMC40LCAwLCAwLCB0aGlzLnNpbVRpbWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBwbGF5aW5nIGlucHV0IChrZXlib2FyZCArIGhhcmR3YXJlIGdhbWVwYWQpXG4gICAgdGhpcy5oYW5kbGVMaXZlQ29udHJvbHMoZHQpO1xuXG4gICAgLy8gU3VidGxlIG5hdHVyYWwgd2luZCBzcGVlZCBndXN0cyBpbiBjaGFsbGVuZ2UgbW9kZVxuICAgIGlmICghdGhpcy5jaGFsbGVuZ2UuYWxsb3dXaW5kU2xpZGVyKSB7XG4gICAgICB0aGlzLndpbmRTcGVlZCA9XG4gICAgICAgIHRoaXMuY2hhbGxlbmdlLmJhc2VXaW5kU3BlZWQgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAwLjcpICogMy4yO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzY3JvbGxpbmcgdHVubmVsICYgZGlzdGFuY2VcbiAgICBjb25zdCBzY3JvbGxQeFBlclNlYyA9IHRoaXMud2luZFNwZWVkICogNi41O1xuICAgIHRoaXMuZmxvd1Njcm9sbCArPSBzY3JvbGxQeFBlclNlYyAqIGR0O1xuICAgIGlmICh0aGlzLmJnVGlsZSkge1xuICAgICAgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWCArPSBzY3JvbGxQeFBlclNlYyAqIDAuNTIgKiBkdDtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBhbmQgbW92ZSBwcmVzc3VyZSBwb2NrZXRzXG4gICAgaWYgKHRoaXMuY2hhbGxlbmdlLnBvY2tldEludGVydmFsU2VjID4gMCkge1xuICAgICAgdGhpcy5wb2NrZXRUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnBvY2tldFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGF3blByZXNzdXJlUG9ja2V0KCk7XG4gICAgICAgIHRoaXMucG9ja2V0VGltZXIgPSB0aGlzLmNoYWxsZW5nZS5wb2NrZXRJbnRlcnZhbFNlYyAqICgwLjg1ICsgTWF0aC5yYW5kb20oKSAqIDAuMyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgbGV0IGRlbnNpdHlGYWN0b3IgPSAxLjA7XG4gICAgbGV0IHBvY2tldFNoZWFyID0gMDtcbiAgICBsZXQgYWN0aXZlUG9ja2V0ID0gZmFsc2U7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wb2NrZXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wb2NrZXRzW2ldO1xuICAgICAgcC54IC09IHNjcm9sbFB4UGVyU2VjICogMC42MiAqIGR0O1xuICAgICAgcC5waGFzZSArPSBkdCAqIDQuMjtcblxuICAgICAgY29uc3QgZGlzdFRvV2luZyA9IE1hdGguYWJzKHAueCAtIHRoaXMud2luZ1gpO1xuICAgICAgaWYgKGRpc3RUb1dpbmcgPCBwLndpZHRoICogMC41MiArIHRoaXMuY2hvcmRQeCAqIDAuMjgpIHtcbiAgICAgICAgYWN0aXZlUG9ja2V0ID0gdHJ1ZTtcbiAgICAgICAgY29uc3QgZmFjdG9yID0gTWF0aC5tYXgoMCwgMSAtIGRpc3RUb1dpbmcgLyAocC53aWR0aCAqIDAuNTUgKyB0aGlzLmNob3JkUHggKiAwLjMpKTtcbiAgICAgICAgZGVuc2l0eUZhY3RvciA9IE1hdGgubWluKGRlbnNpdHlGYWN0b3IsIDEgLSBwLnN0cmVuZ3RoICogMC41NSAqIGZhY3Rvcik7XG4gICAgICAgIHBvY2tldFNoZWFyID0gTWF0aC5tYXgocG9ja2V0U2hlYXIsIHAuc3RyZW5ndGggKiBmYWN0b3IpO1xuICAgICAgICBpZiAoIXAudHJpZ2dlcmVkKSB7XG4gICAgICAgICAgcC50cmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuc291bmRNZ3I/LnBsYXlQb2NrZXQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAocC54ICsgcC53aWR0aCA8IC02MCkge1xuICAgICAgICB0aGlzLnBvY2tldHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmluUG9ja2V0ID0gYWN0aXZlUG9ja2V0O1xuXG4gICAgLy8gU29sdmUgQmVybm91bGxpIGFlcm9keW5hbWljc1xuICAgIHRoaXMuYWVybyA9IGNvbXB1dGVBZXJvU3RhdGUoXG4gICAgICB0aGlzLmNhbWJlcixcbiAgICAgIHRoaXMuYW9hRGVnLFxuICAgICAgdGhpcy53aW5kU3BlZWQsXG4gICAgICBkZW5zaXR5RmFjdG9yLFxuICAgICAgdGhpcy5zaW1UaW1lLFxuICAgICk7XG5cbiAgICBjb25zdCBsaWZ0S04gPSB0aGlzLmFlcm8ubGlmdE4gLyAxMDAwO1xuICAgIGNvbnN0IGRyYWdLTiA9IHRoaXMuYWVyby5kcmFnTiAvIDEwMDA7XG5cbiAgICBpZiAodGhpcy5jaGFsbGVuZ2UubW9kZSA9PT0gJ2Rvd25mb3JjZScpIHtcbiAgICAgIGlmICgtbGlmdEtOID4gdGhpcy5wZWFrRm9yY2VLTikgdGhpcy5wZWFrRm9yY2VLTiA9IC1saWZ0S047XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmIChsaWZ0S04gPiB0aGlzLnBlYWtGb3JjZUtOKSB0aGlzLnBlYWtGb3JjZUtOID0gbGlmdEtOO1xuICAgIH1cblxuICAgIC8vIEZvcndhcmQgZGlzdGFuY2UgJiB2ZXJ0aWNhbCBmbGlnaHQgZHluYW1pY3NcbiAgICBjb25zdCBkcmFnUGVuYWx0eSA9IE1hdGgubWF4KDAuNDUsIDEgLSB0aGlzLmFlcm8uc3RhbGxGYWN0b3IgKiAwLjQyIC0gZHJhZ0tOICogMC4wNCk7XG4gICAgY29uc3QgZm9yd2FyZFNwZWVkTXMgPSB0aGlzLndpbmRTcGVlZCAqIGRyYWdQZW5hbHR5O1xuICAgIHRoaXMuZGlzdGFuY2VNICs9IGZvcndhcmRTcGVlZE1zICogZHQ7XG5cbiAgICAvLyBWZXJ0aWNhbCBmb3JjZSBiYWxhbmNlXG4gICAgbGV0IGxvd0xpZnRXYXJuID0gMDtcbiAgICBpZiAodGhpcy5jaGFsbGVuZ2UubW9kZSA9PT0gJ3NhbmRib3gnKSB7XG4gICAgICAvLyBTb2Z0IHNwcmluZy1jZW50ZXJlZCBtb3VudCBpbiBzYW5kYm94IHNvIGFpcmZvaWwgZmxvYXRzIHNtb290aGx5IHdpdGggbGlmdFxuICAgICAgY29uc3QgdGFyZ2V0WSA9IE1hdGgubWF4KC0wLjY1LCBNYXRoLm1pbigwLjY1LCBsaWZ0S04gKiAwLjE0IC0gcG9ja2V0U2hlYXIgKiAwLjM1KSk7XG4gICAgICB0aGlzLnZ5Tm9ybSArPSAodGFyZ2V0WSAtIHRoaXMueU5vcm0pICogNS4wICogZHQ7XG4gICAgICB0aGlzLnZ5Tm9ybSAqPSBNYXRoLmV4cCgtNC41ICogZHQpO1xuICAgICAgdGhpcy55Tm9ybSArPSB0aGlzLnZ5Tm9ybSAqIGR0O1xuICAgICAgbG93TGlmdFdhcm4gPSB0aGlzLmFlcm8uc3RhbGxGYWN0b3I7XG4gICAgfSBlbHNlIGlmICh0aGlzLmNoYWxsZW5nZS5tb2RlID09PSAnbGlmdCcpIHtcbiAgICAgIC8vIFVwd2FyZCBsaWZ0IG9wcG9zZXMgd2VpZ2h0ICh0YXJnZXRGb3JjZUtOKSArIHByZXNzdXJlIHBvY2tldCBkb3duZHJhZnRcbiAgICAgIGNvbnN0IHdlaWdodEtOID0gdGhpcy5jaGFsbGVuZ2UudGFyZ2V0Rm9yY2VLTjtcbiAgICAgIGNvbnN0IG5ldEZvcmNlID0gbGlmdEtOIC0gd2VpZ2h0S04gLSBwb2NrZXRTaGVhciAqIDEuNDU7XG4gICAgICBjb25zdCBhY2NlbCA9IG5ldEZvcmNlICogMC41MjtcbiAgICAgIHRoaXMudnlOb3JtICs9IGFjY2VsICogZHQ7XG4gICAgICB0aGlzLnZ5Tm9ybSAqPSBNYXRoLmV4cCgtMi4xICogZHQpO1xuICAgICAgdGhpcy55Tm9ybSArPSB0aGlzLnZ5Tm9ybSAqIGR0O1xuXG4gICAgICAvLyBXYXJuaW5nIHJpc2VzIHdoZW4gbGlmdCBkcm9wcyBiZWxvdyB3ZWlnaHQgb3Igd2luZyBhcHByb2FjaGVzIGZsb29yL2NlaWxpbmcgb3Igc3RhbGxzXG4gICAgICBjb25zdCBsaWZ0RGVmaWNpdCA9IE1hdGgubWF4KDAsICh3ZWlnaHRLTiAtIGxpZnRLTikgLyBNYXRoLm1heCgxLCB3ZWlnaHRLTikpO1xuICAgICAgY29uc3Qgd2FsbFByb3hpbWl0eSA9IE1hdGgubWF4KDAsIChNYXRoLmFicyh0aGlzLnlOb3JtKSAtIDAuNTUpIC8gMC40Mik7XG4gICAgICBsb3dMaWZ0V2FybiA9IE1hdGgubWF4KGxpZnREZWZpY2l0ICogMC45LCB3YWxsUHJveGltaXR5LCB0aGlzLmFlcm8uc3RhbGxGYWN0b3IpO1xuXG4gICAgICAvLyBTY29yZSByZXdhcmRzIGNsZWFuIGxhbWluYXIgZmxpZ2h0IG5lYXIgY2VudGVyIGNvcnJpZG9yXG4gICAgICBjb25zdCBlZmZpY2llbmN5Qm9udXMgPSB0aGlzLmFlcm8uaXNTdGFsbGluZyA/IDAgOiBNYXRoLm1heCgwLCAxIC0gTWF0aC5hYnModGhpcy55Tm9ybSkpO1xuICAgICAgdGhpcy5zY29yZSArPSAoZm9yd2FyZFNwZWVkTXMgKiAwLjggKyBlZmZpY2llbmN5Qm9udXMgKiAyNSkgKiBkdDtcblxuICAgICAgaWYgKHRoaXMueU5vcm0gPD0gLTAuOTYpIHtcbiAgICAgICAgdGhpcy5maW5pc2hSdW4oZmFsc2UsICdMaWZ0IGRyb3BwZWQgdG9vIGxvdyBcdTIwMTQgdGhlIGdsaWRlciBsb3N0IGFsdGl0dWRlIGFuZCBzdHJ1Y2sgdGhlIHR1bm5lbCBmbG9vciEnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMueU5vcm0gPj0gMC45Nikge1xuICAgICAgICB0aGlzLmZpbmlzaFJ1bihmYWxzZSwgJ0V4Y2Vzc2l2ZSBsaWZ0IHB1c2hlZCB0aGUgZ2xpZGVyIGludG8gdGhlIHVwcGVyIHdpbmQtdHVubmVsIHdhbGwhJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuY2hhbGxlbmdlLm1vZGUgPT09ICdkb3duZm9yY2UnKSB7XG4gICAgICAvLyBTcG9pbGVyIG1vZGU6IG5lZ2F0aXZlIGxpZnQgKGRvd25mb3JjZSkgcHVsbHMgZG93bndhcmQgdG8gY291bnRlciBidW1weSB1cHdhcmQgbGlmdC9idW1wcyFcbiAgICAgIC8vIFRhcmdldCBpcyBrZWVwaW5nIHRoZSBzcG9pbGVyIHBsYW50ZWQgaW5zaWRlIHRoZSB0cmFjayBjb3JyaWRvciAoLTAuODUgdG8gKzAuNTUpXG4gICAgICBjb25zdCB0YXJnZXREb3duS04gPSBNYXRoLmFicyh0aGlzLmNoYWxsZW5nZS50YXJnZXRGb3JjZUtOKTsgLy8gZS5nLiAyLjYga05cbiAgICAgIGNvbnN0IGFjdHVhbERvd25LTiA9IC1saWZ0S047IC8vIHBvc2l0aXZlIHdoZW4gcHVzaGluZyBkb3duXG4gICAgICAvLyBUcmFjayB1cHdhcmQgYWVyb2R5bmFtaWMgYnVtcCArIGxvdy1wcmVzc3VyZSBwb2NrZXQgcmVkdWNlcyBkb3duZm9yY2Ugc28gY2FyIGxpZnRzIHVwIVxuICAgICAgY29uc3QgdXB3YXJkVW5sb2FkaW5nID0gdGFyZ2V0RG93bktOICsgcG9ja2V0U2hlYXIgKiAxLjY1O1xuICAgICAgY29uc3QgbmV0VXBGb3JjZSA9IHVwd2FyZFVubG9hZGluZyAtIGFjdHVhbERvd25LTjsgLy8gcG9zaXRpdmUgPSBsaWZ0aW5nIG9mZiB0cmFjayAoYmFkISlcbiAgICAgIHRoaXMudnlOb3JtICs9IG5ldFVwRm9yY2UgKiAwLjQ4ICogZHQ7XG4gICAgICB0aGlzLnZ5Tm9ybSAqPSBNYXRoLmV4cCgtMi4zICogZHQpO1xuICAgICAgdGhpcy55Tm9ybSArPSB0aGlzLnZ5Tm9ybSAqIGR0O1xuXG4gICAgICAvLyBGbG9vciBhY3RzIGFzIHJhY2UgdHJhY2sgc3VzcGVuc2lvbiBzdG9wIChib3VuY2Ugc29mdGx5IGF0IC0wLjgyIHVubGVzcyBzdGFsbCBjcmFzaGVzKVxuICAgICAgaWYgKHRoaXMueU5vcm0gPCAtMC44Mikge1xuICAgICAgICB0aGlzLnlOb3JtID0gLTAuODI7XG4gICAgICAgIGlmICh0aGlzLnZ5Tm9ybSA8IDApIHRoaXMudnlOb3JtID0gMDtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZG93bkRlZmljaXQgPSBNYXRoLm1heCgwLCAodGFyZ2V0RG93bktOIC0gYWN0dWFsRG93bktOKSAvIHRhcmdldERvd25LTik7XG4gICAgICBjb25zdCBsaWZ0T2ZmUHJveGltaXR5ID0gTWF0aC5tYXgoMCwgKHRoaXMueU5vcm0gLSAwLjM1KSAvIDAuNTgpO1xuICAgICAgbG93TGlmdFdhcm4gPSBNYXRoLm1heChkb3duRGVmaWNpdCAqIDAuODUsIGxpZnRPZmZQcm94aW1pdHksIHRoaXMuYWVyby5zdGFsbEZhY3Rvcik7XG5cbiAgICAgIGNvbnN0IGdyaXBCb251cyA9IHRoaXMuYWVyby5pc1N0YWxsaW5nID8gMCA6IE1hdGgubWF4KDAsIDEgLSBNYXRoLm1heCgwLCB0aGlzLnlOb3JtICsgMC4zKSk7XG4gICAgICB0aGlzLnNjb3JlICs9IChmb3J3YXJkU3BlZWRNcyAqIDAuODUgKyBncmlwQm9udXMgKiAzMCkgKiBkdDtcblxuICAgICAgaWYgKHRoaXMueU5vcm0gPj0gMC45NCkge1xuICAgICAgICB0aGlzLmZpbmlzaFJ1bihmYWxzZSwgJ0Rvd25mb3JjZSBkcm9wcGVkIHRvbyBsb3cgXHUyMDE0IHRoZSBzcG9pbGVyIGxvc3QgdHJhY2sgZ3JpcCBhbmQgbGlmdGVkIG9mZiEnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIGNoYWxsZW5nZSBjb21wbGV0aW9uXG4gICAgaWYgKHRoaXMuY2hhbGxlbmdlLnRhcmdldERpc3RhbmNlTSA+IDAgJiYgdGhpcy5kaXN0YW5jZU0gPj0gdGhpcy5jaGFsbGVuZ2UudGFyZ2V0RGlzdGFuY2VNKSB7XG4gICAgICB0aGlzLmRpc3RhbmNlTSA9IHRoaXMuY2hhbGxlbmdlLnRhcmdldERpc3RhbmNlTTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNDAwO1xuICAgICAgdGhpcy5maW5pc2hSdW4oXG4gICAgICAgIHRydWUsXG4gICAgICAgIHRoaXMuY2hhbGxlbmdlLm1vZGUgPT09ICdkb3duZm9yY2UnXG4gICAgICAgICAgPyAnU3BvaWxlciBtYWludGFpbmVkIGFlcm9keW5hbWljIGRvd25mb3JjZSBhY3Jvc3MgdGhlIGZ1bGwgdGVzdCBydW4hJ1xuICAgICAgICAgIDogJ1Ntb290aCBCZXJub3VsbGkgbGlmdCBzdXN0YWluZWQgYWNyb3NzIHRoZSBmdWxsIHRlc3QgZGlzdGFuY2UhJyxcbiAgICAgICk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy53YXJuaW5nTGV2ZWwgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBsb3dMaWZ0V2FybikpO1xuICAgIHRoaXMuc2NyZWVuU2hha2UgPSB0aGlzLmFlcm8uc3RhbGxGYWN0b3IgPiAwLjI1ID8gdGhpcy5hZXJvLnN0YWxsRmFjdG9yICogNC41IDogMDtcblxuICAgIC8vIFNwYXduIHR1cmJ1bGVudCBzdGFsbCBlZGRpZXMgd2hlbiBmbG93IHNlcGFyYXRlc1xuICAgIGlmICh0aGlzLmFlcm8uc3RhbGxGYWN0b3IgPiAwLjIpIHtcbiAgICAgIHRoaXMuZWRkeVNwYXduQWNjICs9IGR0ICogKDEwICsgdGhpcy5hZXJvLnN0YWxsRmFjdG9yICogMjQpO1xuICAgICAgd2hpbGUgKHRoaXMuZWRkeVNwYXduQWNjID49IDEpIHtcbiAgICAgICAgdGhpcy5lZGR5U3Bhd25BY2MgLT0gMTtcbiAgICAgICAgdGhpcy5zcGF3blZvcnRleEVkZHkoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy51cGRhdGVFZGRpZXMoZHQpO1xuXG4gICAgLy8gVXBkYXRlIGNvbnRpbnVvdXMgYXVkaW8gJiBIVURcbiAgICB0aGlzLnNvdW5kTWdyPy51cGRhdGVDb250aW51b3VzKHRoaXMud2luZFNwZWVkLCB0aGlzLmFlcm8uc3RhbGxGYWN0b3IsIHRoaXMud2FybmluZ0xldmVsLCB0aGlzLnNpbVRpbWUpO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vbkh1ZFVwZGF0ZShcbiAgICAgIHRoaXMuYWVybyxcbiAgICAgIHRoaXMuY2hhbGxlbmdlLFxuICAgICAgdGhpcy5kaXN0YW5jZU0sXG4gICAgICB0aGlzLmluUG9ja2V0LFxuICAgICAgdGhpcy53YXJuaW5nTGV2ZWwsXG4gICAgICB0aGlzLnlOb3JtLFxuICAgICk7XG5cbiAgICB0aGlzLnJlbmRlclR1bm5lbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVMaXZlQ29udHJvbHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGxldCBhb2FEZWx0YSA9IDA7XG4gICAgbGV0IGNhbWJlckRlbHRhID0gMDtcblxuICAgIGlmICh0aGlzLmN1cnNvcnM/LnVwLmlzRG93biB8fCB0aGlzLmtleVc/LmlzRG93bikgYW9hRGVsdGEgKz0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5kb3duLmlzRG93biB8fCB0aGlzLmtleVM/LmlzRG93bikgYW9hRGVsdGEgLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlEPy5pc0Rvd24pIGNhbWJlckRlbHRhICs9IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlBPy5pc0Rvd24pIGNhbWJlckRlbHRhIC09IDE7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMV0gPz8gMCkgPiAwLjE4KSBhb2FEZWx0YSAtPSBwYWQuYXhlc1sxXTtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1swXSA/PyAwKSA+IDAuMTgpIGNhbWJlckRlbHRhICs9IHBhZC5heGVzWzBdO1xuICAgIH1cblxuICAgIGxldCBjaGFuZ2VkID0gZmFsc2U7XG4gICAgaWYgKE1hdGguYWJzKGFvYURlbHRhKSA+IDAuMDEpIHtcbiAgICAgIHRoaXMuc2V0QW9hKHRoaXMuYW9hRGVnICsgYW9hRGVsdGEgKiAxNiAqIGR0KTtcbiAgICAgIGNoYW5nZWQgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAoTWF0aC5hYnMoY2FtYmVyRGVsdGEpID4gMC4wMSkge1xuICAgICAgdGhpcy5zZXRDYW1iZXIodGhpcy5jYW1iZXIgKyBjYW1iZXJEZWx0YSAqIDkgKiBkdCk7XG4gICAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKGNoYW5nZWQpIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vbkNvbnRyb2xzU3luY2VkKHRoaXMuY2FtYmVyLCB0aGlzLmFvYURlZywgdGhpcy53aW5kU3BlZWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoUnVuKHBhc3NlZDogYm9vbGVhbiwgcmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy53YXJuaW5nTGV2ZWwgPSAwO1xuICAgIHRoaXMuc291bmRNZ3I/LnVwZGF0ZUNvbnRpbnVvdXModGhpcy53aW5kU3BlZWQgKiAwLjQsIDAsIDAsIHRoaXMuc2ltVGltZSk7XG4gICAgaWYgKHBhc3NlZCkge1xuICAgICAgdGhpcy5zb3VuZE1ncj8ucGxheVBhc3MoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zb3VuZE1ncj8ucGxheUNyYXNoKCk7XG4gICAgfVxuICAgIHRoaXMuY2FsbGJhY2tzPy5vblJ1bkVuZCh7XG4gICAgICBwYXNzZWQsXG4gICAgICByZWFzb24sXG4gICAgICBkaXN0YW5jZU06IE1hdGgucm91bmQodGhpcy5kaXN0YW5jZU0pLFxuICAgICAgdGFyZ2V0RGlzdGFuY2VNOiB0aGlzLmNoYWxsZW5nZS50YXJnZXREaXN0YW5jZU0sXG4gICAgICBwZWFrRm9yY2VLTjogTnVtYmVyKHRoaXMucGVha0ZvcmNlS04udG9GaXhlZCgyKSksXG4gICAgICBzY29yZTogTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSxcbiAgICAgIGNoYWxsZW5nZUlkOiB0aGlzLmNoYWxsZW5nZS5pZCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Wb3J0ZXhFZGR5KCk6IHZvaWQge1xuICAgIGNvbnN0IGFvYVJhZCA9ICh0aGlzLmFvYURlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgIGNvbnN0IGxlZXdhcmRTaWduID0gdGhpcy5hb2FEZWcgPj0gMCA/IC0xIDogMTsgLy8gc2NyZWVuIFkgKC0xID0gYWJvdmUgd2luZylcbiAgICBjb25zdCBzdGFydFggPSB0aGlzLndpbmdYICsgTWF0aC5jb3MoYW9hUmFkKSAqICh0aGlzLmNob3JkUHggKiAwLjI1KSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDMyO1xuICAgIGNvbnN0IHN0YXJ0WSA9IHRoaXMud2luZ1kgKyBsZWV3YXJkU2lnbiAqICgyMiArIE1hdGgucmFuZG9tKCkgKiAyMCk7XG4gICAgdGhpcy5lZGRpZXMucHVzaCh7XG4gICAgICB4OiBzdGFydFgsXG4gICAgICB5OiBzdGFydFksXG4gICAgICB2eDogdGhpcy53aW5kU3BlZWQgKiAoMy4yICsgTWF0aC5yYW5kb20oKSAqIDIuMiksXG4gICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOTUgKyBsZWV3YXJkU2lnbiAqIDE4LFxuICAgICAgcmFkaXVzOiA5ICsgTWF0aC5yYW5kb20oKSAqIDE0ICogdGhpcy5hZXJvLnN0YWxsRmFjdG9yLFxuICAgICAgYW5nbGU6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIHNwaW46IChNYXRoLnJhbmRvbSgpID4gMC41ID8gMSA6IC0xKSAqICg1ICsgTWF0aC5yYW5kb20oKSAqIDcpLFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmU6IDAuNzUgKyBNYXRoLnJhbmRvbSgpICogMC41NSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRWRkaWVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5lZGRpZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGUgPSB0aGlzLmVkZGllc1tpXTtcbiAgICAgIGUubGlmZSArPSBkdDtcbiAgICAgIGUueCArPSBlLnZ4ICogZHQ7XG4gICAgICBlLnkgKz0gZS52eSAqIGR0O1xuICAgICAgZS5hbmdsZSArPSBlLnNwaW4gKiBkdDtcbiAgICAgIGUucmFkaXVzICs9IDE2ICogZHQ7XG4gICAgICBpZiAoZS5saWZlID49IGUubWF4TGlmZSB8fCBlLnggPiB0aGlzLnZpZXdXICsgNjApIHtcbiAgICAgICAgdGhpcy5lZGRpZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHVubmVsKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50dW5uZWxHZngpIHJldHVybjtcblxuICAgIGNvbnN0IHR1bm5lbEggPSB0aGlzLnR1bm5lbEJvdHRvbSAtIHRoaXMudHVubmVsVG9wO1xuICAgIGNvbnN0IGNlbnRlclkgPSB0aGlzLnR1bm5lbFRvcCArIHR1bm5lbEggKiAwLjU7XG4gICAgY29uc3Qgc2hha2VYID0gdGhpcy5zY3JlZW5TaGFrZSA+IDAgPyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB0aGlzLnNjcmVlblNoYWtlIDogMDtcbiAgICBjb25zdCBzaGFrZVkgPSB0aGlzLnNjcmVlblNoYWtlID4gMCA/IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHRoaXMuc2NyZWVuU2hha2UgOiAwO1xuXG4gICAgLy8geU5vcm06ICsxIGlzIHRvcCAodHVubmVsVG9wICsgbWFyZ2luKSwgLTEgaXMgYm90dG9tICh0dW5uZWxCb3R0b20gLSBtYXJnaW4pXG4gICAgY29uc3QgdXNhYmxlSGFsZiA9IHR1bm5lbEggKiAwLjQyO1xuICAgIHRoaXMud2luZ1kgPSBjZW50ZXJZIC0gdGhpcy55Tm9ybSAqIHVzYWJsZUhhbGYgKyBzaGFrZVk7XG4gICAgY29uc3Qgd3ggPSB0aGlzLndpbmdYICsgc2hha2VYO1xuICAgIGNvbnN0IHd5ID0gdGhpcy53aW5nWTtcblxuICAgIHRoaXMudHVubmVsR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5wcmVzc3VyZUdmeC5jbGVhcigpO1xuICAgIHRoaXMuc21va2VHZnguY2xlYXIoKTtcbiAgICB0aGlzLndpbmdHZnguY2xlYXIoKTtcbiAgICB0aGlzLm92ZXJsYXlHZnguY2xlYXIoKTtcblxuICAgIC8vIDEuIFNhZmUgY29ycmlkb3IgcmFpbHMgJiByYWNlLXRyYWNrIGZsb29yIGluIHNwb2lsZXIgbW9kZVxuICAgIHRoaXMuZHJhd0NvcnJpZG9yR3VpZGVzKHR1bm5lbEgpO1xuXG4gICAgLy8gMi4gUHJlc3N1cmUgUG9ja2V0IERyb3AgWm9uZXNcbiAgICB0aGlzLmRyYXdQcmVzc3VyZVBvY2tldHModHVubmVsSCk7XG5cbiAgICAvLyAzLiBCbHVlLXRvLVJlZCBCZXJub3VsbGkgUHJlc3N1cmUgR3JhZGllbnQgRmllbGQgYXJvdW5kIEFpcmZvaWxcbiAgICBjb25zdCBjb250b3VyID0gZ2VuZXJhdGVBaXJmb2lsQ29udG91cih0aGlzLmNhbWJlciwgMC4xNDUsIDI2KTtcbiAgICBjb25zdCBhb2FSYWQgPSAodGhpcy5hb2FEZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICB0aGlzLmRyYXdQcmVzc3VyZUdyYWRpZW50KHd4LCB3eSwgY29udG91ciwgYW9hUmFkKTtcblxuICAgIC8vIDQuIEx1bWlub3VzIFdoaXRlIFNtb2tlIFN0cmVhbWxpbmVzICsgVHVyYnVsZW50IFN0YWxsIFNlcGFyYXRpb25cbiAgICB0aGlzLmRyYXdTbW9rZVN0cmVhbWxpbmVzKHd4LCB3eSwgdHVubmVsSCwgYW9hUmFkKTtcblxuICAgIC8vIDUuIFR1cmJ1bGVudCBWb3J0ZXggRWRkaWVzXG4gICAgdGhpcy5kcmF3Vm9ydGV4RWRkaWVzKCk7XG5cbiAgICAvLyA2LiBTY3VscHRlZCBBaXJmb2lsIENyb3NzLVNlY3Rpb25cbiAgICB0aGlzLmRyYXdBaXJmb2lsKHd4LCB3eSwgY29udG91ciwgYW9hUmFkKTtcblxuICAgIC8vIDcuIExpdmUgTGlmdC9Eb3duZm9yY2UgJiBEcmFnIEZvcmNlIFZlY3RvcnMgKyBTdGFsbCBCYW5uZXJcbiAgICB0aGlzLmRyYXdGb3JjZVZlY3RvcnMod3gsIHd5KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvcnJpZG9yR3VpZGVzKHR1bm5lbEg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnR1bm5lbEdmeDtcbiAgICAvLyBTdWJ0bGUgdG9wL2JvdHRvbSBsaW1pdCByYWlsc1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHgzOGUyZmYsIDAuMjgpO1xuICAgIGcubGluZUJldHdlZW4oMCwgdGhpcy50dW5uZWxUb3AsIHRoaXMudmlld1csIHRoaXMudHVubmVsVG9wKTtcbiAgICBnLmxpbmVCZXR3ZWVuKDAsIHRoaXMudHVubmVsQm90dG9tLCB0aGlzLnZpZXdXLCB0aGlzLnR1bm5lbEJvdHRvbSk7XG5cbiAgICAvLyBEYXNoZWQgY2VudGVybGluZSByZWZlcmVuY2VcbiAgICBnLmxpbmVTdHlsZSgxLCAweDVkYTdkNCwgMC4xNik7XG4gICAgY29uc3QgbWlkWSA9IHRoaXMudHVubmVsVG9wICsgdHVubmVsSCAqIDAuNTtcbiAgICBmb3IgKGxldCB4ID0gNjA7IHggPCB0aGlzLnZpZXdXOyB4ICs9IDI4KSB7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgsIG1pZFksIHggKyAxNCwgbWlkWSk7XG4gICAgfVxuXG4gICAgLy8gSW4gc3BvaWxlciBtb2RlLCBoaWdobGlnaHQgbG93ZXIgcmFjZS10cmFjayBkb3duZm9yY2Ugc3RyaXBcbiAgICBpZiAodGhpcy5jaGFsbGVuZ2UubW9kZSA9PT0gJ2Rvd25mb3JjZScgJiYgdGhpcy5zY3JlZW4gIT09ICd0aXRsZScpIHtcbiAgICAgIGNvbnN0IHN0cmlwSCA9IHR1bm5lbEggKiAwLjE2O1xuICAgICAgZy5maWxsU3R5bGUoMHgxODkwZmYsIDAuMTIpO1xuICAgICAgZy5maWxsUmVjdCgwLCB0aGlzLnR1bm5lbEJvdHRvbSAtIHN0cmlwSCwgdGhpcy52aWV3Vywgc3RyaXBIKTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4MzhlMmZmLCAwLjQ1KTtcbiAgICAgIGcubGluZUJldHdlZW4oMCwgdGhpcy50dW5uZWxCb3R0b20gLSBzdHJpcEgsIHRoaXMudmlld1csIHRoaXMudHVubmVsQm90dG9tIC0gc3RyaXBIKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQcmVzc3VyZVBvY2tldHModHVubmVsSDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMudHVubmVsR2Z4O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5wb2NrZXRMYWJlbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMucG9ja2V0TGFiZWxzW2ldLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIHRoaXMucG9ja2V0cy5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGxlZnQgPSBwLnggLSBwLndpZHRoICogMC41O1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihwLnBoYXNlKTtcblxuICAgICAgLy8gU2hpbW1lcmluZyB2aW9sZXQtYmx1ZSBsb3ctcHJlc3N1cmUgcG9ja2V0IGNvbHVtblxuICAgICAgZy5maWxsU3R5bGUoMHg1YjM2ZmYsIDAuMTQgKyBwdWxzZSAqIDAuMDgpO1xuICAgICAgZy5maWxsUmVjdChsZWZ0LCB0aGlzLnR1bm5lbFRvcCwgcC53aWR0aCwgdHVubmVsSCk7XG4gICAgICBnLmZpbGxTdHlsZSgweDliNmRmZiwgMC4wOCk7XG4gICAgICBnLmZpbGxSZWN0KGxlZnQgKyBwLndpZHRoICogMC4yLCB0aGlzLnR1bm5lbFRvcCwgcC53aWR0aCAqIDAuNiwgdHVubmVsSCk7XG5cbiAgICAgIC8vIERhc2hlZCB2ZXJ0aWNhbCBib3VuZGFyeSBsaW5lc1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhhMjdiZmYsIDAuNTUpO1xuICAgICAgZm9yIChsZXQgeSA9IHRoaXMudHVubmVsVG9wICsgNjsgeSA8IHRoaXMudHVubmVsQm90dG9tIC0gNjsgeSArPSAyMikge1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKGxlZnQsIHksIGxlZnQsIE1hdGgubWluKHRoaXMudHVubmVsQm90dG9tLCB5ICsgMTIpKTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihsZWZ0ICsgcC53aWR0aCwgeSwgbGVmdCArIHAud2lkdGgsIE1hdGgubWluKHRoaXMudHVubmVsQm90dG9tLCB5ICsgMTIpKTtcbiAgICAgIH1cblxuICAgICAgLy8gRG93bndhcmQgcHJlc3N1cmUtZHJvcCBjaGV2cm9uIGFycm93cyBpbnNpZGUgcG9ja2V0XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGM5YjNmZiwgMC41Mik7XG4gICAgICBjb25zdCBzY3JvbGxZID0gKHRoaXMuc2ltVGltZSAqIDg1KSAlIDY0O1xuICAgICAgZm9yIChsZXQgeSA9IHRoaXMudHVubmVsVG9wICsgMzQgKyBzY3JvbGxZOyB5IDwgdGhpcy50dW5uZWxCb3R0b20gLSAyMDsgeSArPSA2NCkge1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhwLnggLSAxNCwgeSAtIDYpO1xuICAgICAgICBnLmxpbmVUbyhwLngsIHkgKyA2KTtcbiAgICAgICAgZy5saW5lVG8ocC54ICsgMTQsIHkgLSA2KTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG5cbiAgICAgIGlmIChpZHggPCB0aGlzLnBvY2tldExhYmVscy5sZW5ndGggJiYgcC54ID4gNDAgJiYgcC54IDwgdGhpcy52aWV3VyAtIDQwKSB7XG4gICAgICAgIHRoaXMucG9ja2V0TGFiZWxzW2lkeF0uc2V0UG9zaXRpb24ocC54LCB0aGlzLnR1bm5lbFRvcCArIDgpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHRvV29ybGQoXG4gICAgd3g6IG51bWJlcixcbiAgICB3eTogbnVtYmVyLFxuICAgIGxvY2FsWDogbnVtYmVyLFxuICAgIGxvY2FsWTogbnVtYmVyLFxuICAgIGFvYVJhZDogbnVtYmVyLFxuICApOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIC8vIFBoeXNpY3M6ICthb2Egbm9zZXMgbGVhZGluZyBlZGdlIChsb2NhbFggPCAwKSBVUCAoc2NyZWVuIC1ZKVxuICAgIC8vIGxvY2FsWSA+IDAgaXMgVVAgLT4gc2NyZWVuIC1sb2NhbFlcbiAgICBjb25zdCBzeCA9IGxvY2FsWCAqIHRoaXMuY2hvcmRQeDtcbiAgICBjb25zdCBzeSA9IC1sb2NhbFkgKiB0aGlzLmNob3JkUHg7XG4gICAgY29uc3QgY29zID0gTWF0aC5jb3MoYW9hUmFkKTtcbiAgICBjb25zdCBzaW4gPSBNYXRoLnNpbihhb2FSYWQpO1xuICAgIC8vIFJvdGF0ZSBjbG9ja3dpc2UgaW4gc2NyZWVuIGNvb3JkcyBieSArYW9hUmFkPyBXYWl0OiBsZWFkaW5nIGVkZ2UgaXMgc3ggPCAwLlxuICAgIC8vIFRvIG1vdmUgbGVhZGluZyBlZGdlIFVQIChtb3JlIG5lZ2F0aXZlIHNjcmVlbiBZKSwgcm90YXRlIENDVz8gTGV0J3MgY2hlY2s6XG4gICAgLy8geCcgPSBzeCAqIGNvcyAtIHN5ICogc2luOyB5JyA9IHN4ICogc2luICsgc3kgKiBjb3MuXG4gICAgLy8gRm9yIHN4ID0gLTEwMCwgc3kgPSAwLCBhb2EgPiAwOiB5JyA9IC0xMDAgKiBzaW4oYW9hKSA8IDAgKFVQISkuIENvcnJlY3QhXG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHd4ICsgc3ggKiBjb3MgLSBzeSAqIHNpbixcbiAgICAgIHk6IHd5ICsgc3ggKiBzaW4gKyBzeSAqIGNvcyxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UHJlc3N1cmVHcmFkaWVudChcbiAgICB3eDogbnVtYmVyLFxuICAgIHd5OiBudW1iZXIsXG4gICAgY29udG91cjogUmV0dXJuVHlwZTx0eXBlb2YgZ2VuZXJhdGVBaXJmb2lsQ29udG91cj4sXG4gICAgYW9hUmFkOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnByZXNzdXJlR2Z4O1xuICAgIGNvbnN0IHN0YXRpb25zID0gdGhpcy5hZXJvLnVwcGVyQ3AubGVuZ3RoO1xuXG4gICAgY29uc3QgZHJhd1NpZGUgPSAocHRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+LCBjcHM6IG51bWJlcltdLCBub3JtYWxEaXI6IG51bWJlcikgPT4ge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGF0aW9uczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGNwID0gY3BzW2ldO1xuICAgICAgICBjb25zdCBtYWcgPSBNYXRoLm1pbigxLCBNYXRoLmFicyhjcCkgLyAxLjE1KTtcbiAgICAgICAgaWYgKG1hZyA8IDAuMDUpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IHB0SWR4ID0gTWF0aC5taW4ocHRzLmxlbmd0aCAtIDEsIE1hdGgucm91bmQoKGkgLyAoc3RhdGlvbnMgLSAxKSkgKiAocHRzLmxlbmd0aCAtIDEpKSk7XG4gICAgICAgIGNvbnN0IHAgPSBwdHNbcHRJZHhdO1xuICAgICAgICBjb25zdCB3b3JsZFAgPSB0aGlzLnRvV29ybGQod3gsIHd5LCBwLngsIHAueSArIG5vcm1hbERpciAqIDAuMDYsIGFvYVJhZCk7XG5cbiAgICAgICAgLy8gQ29vbCBibHVlL2N5YW4gZm9yIGxvdyBzdGF0aWMgcHJlc3N1cmUgKGNwIDwgMCwgZmFzdCBhaXJmbG93KVxuICAgICAgICAvLyBXYXJtIG9yYW5nZS9yZWQgZm9yIGhpZ2ggc3RhdGljIHByZXNzdXJlIChjcCA+IDAsIHNsb3dlciBhaXJmbG93KVxuICAgICAgICBjb25zdCBpc0xvd1AgPSBjcCA8IDA7XG4gICAgICAgIGNvbnN0IG91dGVyQ29sb3IgPSBpc0xvd1AgPyAweDBhNmNmZiA6IDB4ZmYzYjMwO1xuICAgICAgICBjb25zdCBpbm5lckNvbG9yID0gaXNMb3dQID8gMHgzOGU4ZmYgOiAweGZmOWIyNjtcbiAgICAgICAgY29uc3QgcmFkaXVzID0gKDIyICsgbWFnICogMzQpICogKHRoaXMuY2hvcmRQeCAvIDIxMCk7XG5cbiAgICAgICAgZy5maWxsU3R5bGUob3V0ZXJDb2xvciwgMC4wMzUgKyBtYWcgKiAwLjA2NSk7XG4gICAgICAgIGcuZmlsbENpcmNsZSh3b3JsZFAueCwgd29ybGRQLnksIHJhZGl1cyAqIDEuNDgpO1xuICAgICAgICBnLmZpbGxTdHlsZShpbm5lckNvbG9yLCAwLjA1NSArIG1hZyAqIDAuMTEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUod29ybGRQLngsIHdvcmxkUC55LCByYWRpdXMgKiAwLjgyKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgZHJhd1NpZGUoY29udG91ci51cHBlciwgdGhpcy5hZXJvLnVwcGVyQ3AsIDEpO1xuICAgIGRyYXdTaWRlKGNvbnRvdXIubG93ZXIsIHRoaXMuYWVyby5sb3dlckNwLCAtMSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTbW9rZVN0cmVhbWxpbmVzKFxuICAgIHd4OiBudW1iZXIsXG4gICAgd3k6IG51bWJlcixcbiAgICB0dW5uZWxIOiBudW1iZXIsXG4gICAgYW9hUmFkOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnNtb2tlR2Z4O1xuICAgIGNvbnN0IG51bUxpbmVzID0gMTM7XG4gICAgY29uc3Qgc3RhcnRYID0gTWF0aC5tYXgoNDYsIHRoaXMuc21va2VSYWtlID8gdGhpcy5zbW9rZVJha2UueCArIDI0IDogNTApO1xuICAgIGNvbnN0IGVuZFggPSB0aGlzLnZpZXdXICsgMTY7XG4gICAgY29uc3Qgc2VnbWVudHMgPSA1NjtcbiAgICBjb25zdCBkeCA9IChlbmRYIC0gc3RhcnRYKSAvIHNlZ21lbnRzO1xuICAgIGNvbnN0IGhhbGZDaG9yZCA9IHRoaXMuY2hvcmRQeCAqIDAuNTI7XG4gICAgY29uc3QgdGhpY2tuZXNzUHggPSB0aGlzLmNob3JkUHggKiAwLjE2O1xuICAgIGNvbnN0IGNhbWJlck9mZnNldCA9ICh0aGlzLmNhbWJlciAvIDEwMCkgKiB0aGlzLmNob3JkUHg7XG4gICAgY29uc3Qgc3RhbGwgPSB0aGlzLmFlcm8uc3RhbGxGYWN0b3I7XG4gICAgY29uc3QgY2wgPSB0aGlzLmFlcm8uY2w7XG5cbiAgICBmb3IgKGxldCBsID0gMDsgbCA8IG51bUxpbmVzOyBsKyspIHtcbiAgICAgIGNvbnN0IGZyYWMgPSAobCArIDAuNSkgLyBudW1MaW5lcztcbiAgICAgIGNvbnN0IGJhc2VZID0gdGhpcy50dW5uZWxUb3AgKyAxNCArIGZyYWMgKiAodHVubmVsSCAtIDI4KTtcbiAgICAgIGNvbnN0IGR5RnJvbVdpbmcgPSBiYXNlWSAtIHd5OyAvLyBuZWdhdGl2ZSA9IGFib3ZlIHdpbmcsIHBvc2l0aXZlID0gYmVsb3cgd2luZ1xuICAgICAgY29uc3QgaXNVcHBlclNpZGUgPSBkeUZyb21XaW5nIDwgMDtcbiAgICAgIGNvbnN0IGFic0Rpc3QgPSBNYXRoLmFicyhkeUZyb21XaW5nKTtcblxuICAgICAgLy8gQ29tcHV0ZSBzdHJlYW1saW5lIHBvbHlsaW5lXG4gICAgICBjb25zdCBwdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHNwZWVkQm9vc3Q6IG51bWJlcjsgdHVyYjogbnVtYmVyIH0+ID0gW107XG4gICAgICBjb25zdCBwcm94aW1pdHkgPSBNYXRoLmV4cCgtKGFic0Rpc3QgKiBhYnNEaXN0KSAvICgyICogTWF0aC5wb3codGhpcy5jaG9yZFB4ICogMC40MiwgMikpKTtcblxuICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPD0gc2VnbWVudHM7IHMrKykge1xuICAgICAgICBjb25zdCB4ID0gc3RhcnRYICsgcyAqIGR4O1xuICAgICAgICBjb25zdCByZWxYID0geCAtIHd4OyAvLyAwIGF0IHdpbmcgY2VudGVyXG5cbiAgICAgICAgLy8gR2F1c3NpYW4gaW5mbHVlbmNlIGFyb3VuZCB3aW5nIGNob3JkXG4gICAgICAgIGNvbnN0IGNob3JkRW52ID0gTWF0aC5leHAoLShyZWxYICogcmVsWCkgLyAoMiAqIE1hdGgucG93KGhhbGZDaG9yZCAqIDEuMTUsIDIpKSk7XG5cbiAgICAgICAgLy8gRGVmbGVjdGlvbiBhcm91bmQgYWlyZm9pbCB0aGlja25lc3MgKyBjYW1iZXIgKyBhbmdsZSBvZiBhdHRhY2tcbiAgICAgICAgY29uc3QgcHVzaFNpZ24gPSBkeUZyb21XaW5nID49IDAgPyAxIDogLTE7XG4gICAgICAgIGNvbnN0IGFvYVNoaWZ0ID0gLU1hdGguc2luKGFvYVJhZCkgKiBNYXRoLm1heCgtaGFsZkNob3JkLCBNYXRoLm1pbihoYWxmQ2hvcmQsIHJlbFgpKSAqIDAuNjU7XG4gICAgICAgIGNvbnN0IHRoaWNrbmVzc1B1c2ggPSBwdXNoU2lnbiAqICh0aGlja25lc3NQeCAqIDAuOTUgKyBNYXRoLmFicyhNYXRoLnNpbihhb2FSYWQpKSAqIGhhbGZDaG9yZCAqIDAuNDUpO1xuICAgICAgICBjb25zdCBjYW1iZXJQdXNoID0gLWNhbWJlck9mZnNldCAqIDEuMTU7XG5cbiAgICAgICAgLy8gRG93bndhc2ggdHJhaWxpbmcgYmVoaW5kIHRoZSB3aW5nIChOZXd0b24ncyAzcmQgbGF3IC8gY2lyY3VsYXRpb24hKVxuICAgICAgICBjb25zdCB3YWtlQmxlbmQgPSByZWxYID4gMCA/IE1hdGgubWluKDEsIHJlbFggLyAoaGFsZkNob3JkICogMS40KSkgOiAwO1xuICAgICAgICBjb25zdCBkb3dud2FzaCA9IGNsICogMjQgKiB3YWtlQmxlbmQgKiBNYXRoLmV4cCgtYWJzRGlzdCAvICh0aGlzLmNob3JkUHggKiAwLjk1KSk7XG5cbiAgICAgICAgbGV0IHkgPSBiYXNlWSArIHByb3hpbWl0eSAqIGNob3JkRW52ICogKHRoaWNrbmVzc1B1c2ggKyBjYW1iZXJQdXNoICsgYW9hU2hpZnQpICsgZG93bndhc2g7XG5cbiAgICAgICAgLy8gVHVyYnVsZW50IHNlcGFyYXRpb24gb24gbGVld2FyZCBzaWRlIGR1cmluZyBzdGFsbFxuICAgICAgICBsZXQgdHVyYiA9IDA7XG4gICAgICAgIGNvbnN0IG9uTGVld2FyZCA9ICh0aGlzLmFvYURlZyA+PSAwICYmIGlzVXBwZXJTaWRlKSB8fCAodGhpcy5hb2FEZWcgPCAwICYmICFpc1VwcGVyU2lkZSk7XG4gICAgICAgIGlmIChzdGFsbCA+IDAuMTggJiYgb25MZWV3YXJkICYmIHJlbFggPiAtaGFsZkNob3JkICogMC4yNSAmJiBhYnNEaXN0IDwgdGhpcy5jaG9yZFB4ICogMC41NSkge1xuICAgICAgICAgIGNvbnN0IHdha2VQcm9nID0gTWF0aC5taW4oMSwgKHJlbFggKyBoYWxmQ2hvcmQgKiAwLjI1KSAvIChoYWxmQ2hvcmQgKiAxLjgpKTtcbiAgICAgICAgICBjb25zdCBzZXBBbXAgPSBzdGFsbCAqIHdha2VQcm9nICogKDEgLSBhYnNEaXN0IC8gKHRoaXMuY2hvcmRQeCAqIDAuNikpICogMzg7XG4gICAgICAgICAgY29uc3Qgd2F2ZSA9XG4gICAgICAgICAgICBNYXRoLnNpbihyZWxYICogMC4wNTIgLSB0aGlzLnNpbVRpbWUgKiAxNCArIGwgKiAxLjcpICogMC43ICtcbiAgICAgICAgICAgIE1hdGguY29zKHJlbFggKiAwLjA5NSAtIHRoaXMuc2ltVGltZSAqIDIxICsgbCAqIDIuMykgKiAwLjM7XG4gICAgICAgICAgeSArPSB3YXZlICogc2VwQW1wO1xuICAgICAgICAgIHR1cmIgPSBzdGFsbCAqIHdha2VQcm9nO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQmVybm91bGxpIGxvY2FsIHZlbG9jaXR5IGJvb3N0IChoaWdoZXIgb3ZlciBsb3ctcHJlc3N1cmUgc3VyZmFjZSEpXG4gICAgICAgIGNvbnN0IHZlbFNpZGUgPSBpc1VwcGVyU2lkZSA/IDEgOiAtMTtcbiAgICAgICAgY29uc3Qgc3BlZWRCb29zdCA9IDEgKyBwcm94aW1pdHkgKiBjaG9yZEVudiAqICh2ZWxTaWRlICogY2wgKiAwLjMyKTtcblxuICAgICAgICBwdHMucHVzaCh7IHgsIHksIHNwZWVkQm9vc3QsIHR1cmIgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIERyYXcgbHVtaW5vdXMgd2hpdGUgc21va2UgcmliYm9uIChzb2Z0IG91dGVyIGdsb3cgKyBjcmlzcCBjb3JlKVxuICAgICAgY29uc3QgY29yZUFscGhhID0gMC4zOCArIHByb3hpbWl0eSAqIDAuMzQ7XG4gICAgICBjb25zdCBpc1NlcGFyYXRlZCA9IHN0YWxsID4gMC4zICYmICgodGhpcy5hb2FEZWcgPj0gMCAmJiBpc1VwcGVyU2lkZSkgfHwgKHRoaXMuYW9hRGVnIDwgMCAmJiAhaXNVcHBlclNpZGUpKSAmJiBhYnNEaXN0IDwgdGhpcy5jaG9yZFB4ICogMC40MjtcblxuICAgICAgZy5saW5lU3R5bGUoNC41LCBpc1NlcGFyYXRlZCA/IDB4ZmY3Yjg4IDogMHg5YmU2ZmYsIDAuMTEgKyBwcm94aW1pdHkgKiAwLjA4KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgICAgZm9yIChsZXQgcyA9IDE7IHMgPCBwdHMubGVuZ3RoOyBzKyspIGcubGluZVRvKHB0c1tzXS54LCBwdHNbc10ueSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgZy5saW5lU3R5bGUoMS42LCBpc1NlcGFyYXRlZCA/IDB4ZmZkMmQ3IDogMHhmNGZiZmYsIGNvcmVBbHBoYSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICAgIGZvciAobGV0IHMgPSAxOyBzIDwgcHRzLmxlbmd0aDsgcysrKSBnLmxpbmVUbyhwdHNbc10ueCwgcHRzW3NdLnkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIGx1bWlub3VzIHZlbG9jaXR5IHRyYWNlciBwdWxzZXMgYWxvbmcgdGhlIHN0cmVhbWxpbmVcbiAgICAgIC8vIFNwYWNpbmcgdmlzdWFsbHkgc3RyZXRjaGVzIHdoZXJlIGZsdWlkIGFjY2VsZXJhdGVzIChCZXJub3VsbGkgdmVsb2NpdHkgY3VlISlcbiAgICAgIGNvbnN0IHB1bHNlQ291bnQgPSA1O1xuICAgICAgZm9yIChsZXQgcElkeCA9IDA7IHBJZHggPCBwdWxzZUNvdW50OyBwSWR4KyspIHtcbiAgICAgICAgY29uc3QgcmF3VCA9ICgodGhpcy5mbG93U2Nyb2xsICogMC4wMDE0ICsgcElkeCAvIHB1bHNlQ291bnQgKyAobCAlIDMpICogMC4xMSkgJSAxICsgMSkgJSAxO1xuICAgICAgICBjb25zdCBpZHggPSBNYXRoLm1pbihwdHMubGVuZ3RoIC0gMiwgTWF0aC5mbG9vcihyYXdUICogKHB0cy5sZW5ndGggLSAxKSkpO1xuICAgICAgICBjb25zdCBwMCA9IHB0c1tpZHhdO1xuICAgICAgICBjb25zdCBwMSA9IHB0c1tpZHggKyAxXTtcbiAgICAgICAgY29uc3QgZGFzaExlbiA9IDAuNTUgKyBNYXRoLm1heCgwLCBwMC5zcGVlZEJvb3N0IC0gMC43KSAqIDAuOTtcbiAgICAgICAgY29uc3QgZXggPSBwMC54ICsgKHAxLnggLSBwMC54KSAqIGRhc2hMZW47XG4gICAgICAgIGNvbnN0IGV5ID0gcDAueSArIChwMS55IC0gcDAueSkgKiBkYXNoTGVuO1xuICAgICAgICBjb25zdCBwdWxzZUNvbG9yID0gcDAudHVyYiA+IDAuMzUgPyAweGZmOGY5OSA6IHAwLnNwZWVkQm9vc3QgPiAxLjEyID8gMHg2MmYwZmYgOiAweGZmZmZmZjtcbiAgICAgICAgZy5saW5lU3R5bGUoMi40LCBwdWxzZUNvbG9yLCAwLjc4KTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihwMC54LCBwMC55LCBleCwgZXkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1ZvcnRleEVkZGllcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5zbW9rZUdmeDtcbiAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5lZGRpZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gKDEgLSBlLmxpZmUgLyBlLm1heExpZmUpICogMC42MjtcbiAgICAgIGcubGluZVN0eWxlKDEuOCwgMHhmZjk4YTQsIGFscGhhKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBjb25zdCB0dXJucyA9IDEuNjtcbiAgICAgIGNvbnN0IHN0ZXBzID0gMTQ7XG4gICAgICBmb3IgKGxldCBzID0gMDsgcyA8PSBzdGVwczsgcysrKSB7XG4gICAgICAgIGNvbnN0IHQgPSBzIC8gc3RlcHM7XG4gICAgICAgIGNvbnN0IHIgPSBlLnJhZGl1cyAqICgwLjIgKyAwLjggKiB0KTtcbiAgICAgICAgY29uc3QgYSA9IGUuYW5nbGUgKyB0ICogTWF0aC5QSSAqIDIgKiB0dXJucztcbiAgICAgICAgY29uc3QgcHggPSBlLnggKyBNYXRoLmNvcyhhKSAqIHI7XG4gICAgICAgIGNvbnN0IHB5ID0gZS55ICsgTWF0aC5zaW4oYSkgKiByO1xuICAgICAgICBpZiAocyA9PT0gMCkgZy5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBnLmxpbmVUbyhweCwgcHkpO1xuICAgICAgfVxuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QWlyZm9pbChcbiAgICB3eDogbnVtYmVyLFxuICAgIHd5OiBudW1iZXIsXG4gICAgY29udG91cjogUmV0dXJuVHlwZTx0eXBlb2YgZ2VuZXJhdGVBaXJmb2lsQ29udG91cj4sXG4gICAgYW9hUmFkOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLndpbmdHZng7XG4gICAgY29uc3QgcG9seTogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PiA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY29udG91ci51cHBlci5sZW5ndGg7IGkrKykge1xuICAgICAgcG9seS5wdXNoKHRoaXMudG9Xb3JsZCh3eCwgd3ksIGNvbnRvdXIudXBwZXJbaV0ueCwgY29udG91ci51cHBlcltpXS55LCBhb2FSYWQpKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IGNvbnRvdXIubG93ZXIubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHBvbHkucHVzaCh0aGlzLnRvV29ybGQod3gsIHd5LCBjb250b3VyLmxvd2VyW2ldLngsIGNvbnRvdXIubG93ZXJbaV0ueSwgYW9hUmFkKSk7XG4gICAgfVxuXG4gICAgLy8gRGFyayBjYXJib24tdGl0YW5pdW0gYWlyZm9pbCBib2R5IGZpbGxcbiAgICBnLmZpbGxTdHlsZSgweDFiMmIzZiwgMC45Nik7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhwb2x5WzBdLngsIHBvbHlbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwb2x5Lmxlbmd0aDsgaSsrKSBnLmxpbmVUbyhwb2x5W2ldLngsIHBvbHlbaV0ueSk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBTdWJ0bGUgaW50ZXJuYWwgY2FtYmVyIGxpbmUgKGRhc2hlZCBjeWFuKVxuICAgIGcubGluZVN0eWxlKDEuMiwgMHgzOGUyZmYsIDAuNDIpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb250b3VyLmNhbWJlckxpbmUubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnRvV29ybGQod3gsIHd5LCBjb250b3VyLmNhbWJlckxpbmVbaV0ueCwgY29udG91ci5jYW1iZXJMaW5lW2ldLnksIGFvYVJhZCk7XG4gICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8ocC54LCBwLnkpO1xuICAgICAgZWxzZSBnLmxpbmVUbyhwLngsIHAueSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gUmltIG91dGxpbmU6IGx1bWlub3VzIGN5YW4gaW4gbGFtaW5hciBmbG93LCBhbWJlci9yZWQgaW4gc3RhbGxcbiAgICBjb25zdCByaW1Db2xvciA9IHRoaXMuYWVyby5pc1N0YWxsaW5nXG4gICAgICA/IDB4ZmY1MjYzXG4gICAgICA6IHRoaXMuYWVyby5zdGFsbEZhY3RvciA+IDAuMDhcbiAgICAgICAgPyAweGZmYjAyMFxuICAgICAgICA6IDB4NTJlOGZmO1xuICAgIGcubGluZVN0eWxlKDIuNSwgcmltQ29sb3IsIDAuOTYpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8ocG9seVswXS54LCBwb2x5WzBdLnkpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcG9seS5sZW5ndGg7IGkrKykgZy5saW5lVG8ocG9seVtpXS54LCBwb2x5W2ldLnkpO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBBZXJvZHluYW1pYyBjZW50ZXIgcGl2b3QgcGluIChxdWFydGVyIGNob3JkID0geDogLTAuMjUpXG4gICAgY29uc3QgYWMgPSB0aGlzLnRvV29ybGQod3gsIHd5LCAtMC4yLCAwLCBhb2FSYWQpO1xuICAgIGcuZmlsbFN0eWxlKDB4MGIxNTIzLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoYWMueCwgYWMueSwgNS41KTtcbiAgICBnLmxpbmVTdHlsZSgyLCByaW1Db2xvciwgMSk7XG4gICAgZy5zdHJva2VDaXJjbGUoYWMueCwgYWMueSwgNS41KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZvcmNlVmVjdG9ycyh3eDogbnVtYmVyLCB3eTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMub3ZlcmxheUdmeDtcbiAgICBjb25zdCBsaWZ0S04gPSB0aGlzLmFlcm8ubGlmdE4gLyAxMDAwO1xuICAgIGNvbnN0IGRyYWdLTiA9IHRoaXMuYWVyby5kcmFnTiAvIDEwMDA7XG5cbiAgICAvLyBMaWZ0IC8gRG93bmZvcmNlIHZlcnRpY2FsIHZlY3RvclxuICAgIGNvbnN0IGxpZnRMZW4gPSBNYXRoLm1heCgtMTA1LCBNYXRoLm1pbigxMDUsIGxpZnRLTiAqIDI0KSk7XG4gICAgY29uc3QgbGlmdENvbG9yID0gbGlmdEtOID49IDAgPyAweDJlZTY4YSA6IDB4MzhlMmZmO1xuICAgIGlmIChNYXRoLmFicyhsaWZ0TGVuKSA+IDYpIHtcbiAgICAgIGNvbnN0IHRpcFkgPSB3eSAtIGxpZnRMZW47XG4gICAgICBnLmxpbmVTdHlsZSgzLCBsaWZ0Q29sb3IsIDAuOTIpO1xuICAgICAgZy5saW5lQmV0d2Vlbih3eCwgd3ksIHd4LCB0aXBZKTtcbiAgICAgIGNvbnN0IGRpciA9IGxpZnRMZW4gPiAwID8gLTEgOiAxO1xuICAgICAgZy5maWxsU3R5bGUobGlmdENvbG9yLCAwLjk1KTtcbiAgICAgIGcuZmlsbFRyaWFuZ2xlKHd4LCB0aXBZLCB3eCAtIDYsIHRpcFkgLSBkaXIgKiAxMCwgd3ggKyA2LCB0aXBZIC0gZGlyICogMTApO1xuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICd0aXRsZScpIHtcbiAgICAgICAgY29uc3QgbGFiZWxUZXh0ID1cbiAgICAgICAgICBsaWZ0S04gPj0gMCA/IGBMSUZUICske2xpZnRLTi50b0ZpeGVkKDIpfSBrTmAgOiBgRE9XTiAke2xpZnRLTi50b0ZpeGVkKDIpfSBrTmA7XG4gICAgICAgIHRoaXMuZm9yY2VMYWJlbFxuICAgICAgICAgIC5zZXRUZXh0KGxhYmVsVGV4dClcbiAgICAgICAgICAuc2V0Q29sb3IobGlmdEtOID49IDAgPyAnIzJlZTY4YScgOiAnIzM4ZTJmZicpXG4gICAgICAgICAgLnNldFBvc2l0aW9uKHd4LCB0aXBZICsgZGlyICogMTQpXG4gICAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZvcmNlTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZm9yY2VMYWJlbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBEcmFnIGhvcml6b250YWwgdmVjdG9yIChwb2ludGluZyByaWdodCB3aXRoIGFpcmZsb3cpXG4gICAgY29uc3QgZHJhZ0xlbiA9IE1hdGgubWluKDExMCwgZHJhZ0tOICogMzgpO1xuICAgIGlmIChkcmFnTGVuID4gOCAmJiB0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgY29uc3QgdGlwWCA9IHd4ICsgZHJhZ0xlbiArIDI2O1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweGZmYjAyMCwgMC44NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHd4ICsgMjYsIHd5LCB0aXBYLCB3eSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmYjAyMCwgMC45KTtcbiAgICAgIGcuZmlsbFRyaWFuZ2xlKHRpcFgsIHd5LCB0aXBYIC0gOSwgd3kgLSA1LCB0aXBYIC0gOSwgd3kgKyA1KTtcbiAgICAgIHRoaXMuZHJhZ0xhYmVsXG4gICAgICAgIC5zZXRUZXh0KGBEUkFHICR7ZHJhZ0tOLnRvRml4ZWQoMil9IGtOYClcbiAgICAgICAgLnNldFBvc2l0aW9uKHRpcFggKyA2LCB3eSlcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZHJhZ0xhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIFN0YWxsIGJhbm5lciB2aXNpYmlsaXR5XG4gICAgaWYgKHRoaXMuc3RhbGxCYW5uZXIpIHtcbiAgICAgIHRoaXMuc3RhbGxCYW5uZXIuc2V0VmlzaWJsZSh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuYWVyby5pc1N0YWxsaW5nKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBBZXJvU3RhdGUsIENoYWxsZW5nZUNvbmZpZywgQ2hhbGxlbmdlSWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDSEFMTEVOR0VTOiBDaGFsbGVuZ2VDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAnZ2xpZGVyJyxcbiAgICBuYW1lOiAnR2xpZGVyIExpZnQgVGVzdCcsXG4gICAgc2hvcnROYW1lOiAnR0xJREVSIExJRlQnLFxuICAgIHRhZzogJ0xJRlQgKzIuMCBrTicsXG4gICAgZGVzY3JpcHRpb246ICdDdXJ2ZSB1cHBlciBjYW1iZXIgYW5kIHRyaW0gQW9BIHRvIHN1c3RhaW4gdXB3YXJkIEJlcm5vdWxsaSBsaWZ0IGFjcm9zcyA4MDAgbS4nLFxuICAgIG1vZGU6ICdsaWZ0JyxcbiAgICB0YXJnZXREaXN0YW5jZU06IDgwMCxcbiAgICBiYXNlV2luZFNwZWVkOiA0OCxcbiAgICB0YXJnZXRGb3JjZUtOOiAyLjAsXG4gICAgaW5pdGlhbENhbWJlcjogMy4wLFxuICAgIGluaXRpYWxBb2E6IDQuNSxcbiAgICBwb2NrZXRJbnRlcnZhbFNlYzogNy4yLFxuICAgIHBvY2tldFN0cmVuZ3RoOiAwLjQ1LFxuICAgIGFsbG93V2luZFNsaWRlcjogZmFsc2UsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Nwb2lsZXInLFxuICAgIG5hbWU6ICdTcG9pbGVyIERvd25mb3JjZScsXG4gICAgc2hvcnROYW1lOiAnU1BPSUxFUiBHUklQJyxcbiAgICB0YWc6ICdET1dOIC0yLjYga04nLFxuICAgIGRlc2NyaXB0aW9uOiAnSW52ZXJ0IGNhbWJlciBpbnRvIGEgcmFjZS1jYXIgc3BvaWxlciEgSG9sZCBkb3dud2FyZCBncmlwIGF0IDY4IG0vcyBvdmVyIDEwMDAgbS4nLFxuICAgIG1vZGU6ICdkb3duZm9yY2UnLFxuICAgIHRhcmdldERpc3RhbmNlTTogMTAwMCxcbiAgICBiYXNlV2luZFNwZWVkOiA2OCxcbiAgICB0YXJnZXRGb3JjZUtOOiAtMi42LFxuICAgIGluaXRpYWxDYW1iZXI6IC00LjAsXG4gICAgaW5pdGlhbEFvYTogLTQuNSxcbiAgICBwb2NrZXRJbnRlcnZhbFNlYzogNi40LFxuICAgIHBvY2tldFN0cmVuZ3RoOiAwLjU1LFxuICAgIGFsbG93V2luZFNsaWRlcjogZmFsc2UsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dhdW50bGV0JyxcbiAgICBuYW1lOiAnUHJlc3N1cmUgUG9ja2V0IFJ1bicsXG4gICAgc2hvcnROYW1lOiAnUE9DS0VUIFJVTicsXG4gICAgdGFnOiAnMTIwMCBtIEhBWkFSRCcsXG4gICAgZGVzY3JpcHRpb246ICdDb3VudGVyYWN0IHN1ZGRlbiBsb3ctcHJlc3N1cmUgZHJvcCB6b25lcyBpbiByZWFsIHRpbWUgd2l0aG91dCBlbnRlcmluZyB0dXJidWxlbnQgc3RhbGwuJyxcbiAgICBtb2RlOiAnbGlmdCcsXG4gICAgdGFyZ2V0RGlzdGFuY2VNOiAxMjAwLFxuICAgIGJhc2VXaW5kU3BlZWQ6IDU2LFxuICAgIHRhcmdldEZvcmNlS046IDIuNCxcbiAgICBpbml0aWFsQ2FtYmVyOiA0LjUsXG4gICAgaW5pdGlhbEFvYTogNC4wLFxuICAgIHBvY2tldEludGVydmFsU2VjOiA0LjQsXG4gICAgcG9ja2V0U3RyZW5ndGg6IDAuNzgsXG4gICAgYWxsb3dXaW5kU2xpZGVyOiBmYWxzZSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2FuZGJveCcsXG4gICAgbmFtZTogJ0ZyZWUgV2luZCBUdW5uZWwnLFxuICAgIHNob3J0TmFtZTogJ1NBTkRCT1ggTEFCJyxcbiAgICB0YWc6ICdGUkVFIFRFU1QnLFxuICAgIGRlc2NyaXB0aW9uOiAnRXhwZXJpbWVudCBmcmVlbHkgd2l0aCBjYW1iZXIsIEFvQSwgYWlyc3BlZWQsIGFuZCBsb3ctcHJlc3N1cmUgcG9ja2V0cy4nLFxuICAgIG1vZGU6ICdzYW5kYm94JyxcbiAgICB0YXJnZXREaXN0YW5jZU06IDAsXG4gICAgYmFzZVdpbmRTcGVlZDogNTIsXG4gICAgdGFyZ2V0Rm9yY2VLTjogMCxcbiAgICBpbml0aWFsQ2FtYmVyOiA1LjAsXG4gICAgaW5pdGlhbEFvYTogNi4wLFxuICAgIHBvY2tldEludGVydmFsU2VjOiAwLFxuICAgIHBvY2tldFN0cmVuZ3RoOiAwLjY1LFxuICAgIGFsbG93V2luZFNsaWRlcjogdHJ1ZSxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDaGFsbGVuZ2VCeUlkKGlkOiBDaGFsbGVuZ2VJZCk6IENoYWxsZW5nZUNvbmZpZyB7XG4gIHJldHVybiBDSEFMTEVOR0VTLmZpbmQoKGMpID0+IGMuaWQgPT09IGlkKSA/PyBDSEFMTEVOR0VTWzBdO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEFpcmZvaWxQb2ludCB7XG4gIHg6IG51bWJlcjsgLy8gLTAuNSAobGVhZGluZyBlZGdlKSB0byArMC41ICh0cmFpbGluZyBlZGdlKVxuICB5OiBudW1iZXI7IC8vIG5vcm1hbGl6ZWQgY2hvcmQgdW5pdHMgKHBvc2l0aXZlID0gdXAgaW4gcGh5c2ljcywgaW52ZXJ0IGZvciBzY3JlZW4gWSlcbn1cblxuZXhwb3J0IGludGVyZmFjZSBBaXJmb2lsQ29udG91ciB7XG4gIHVwcGVyOiBBaXJmb2lsUG9pbnRbXTtcbiAgbG93ZXI6IEFpcmZvaWxQb2ludFtdO1xuICBjYW1iZXJMaW5lOiBBaXJmb2lsUG9pbnRbXTtcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgYSBzbW9vdGggTkFDQSA0LWRpZ2l0IHBhcmFtZXRyaWMgYWlyZm9pbCBjb250b3VyLlxuICogY2FtYmVyUGN0OiAtMTAgdG8gKzEyICglIG9mIGNob3JkKVxuICogdGhpY2tuZXNzOiBlLmcuIDAuMTQgKDE0JSBjaG9yZCB0aGlja25lc3MpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUFpcmZvaWxDb250b3VyKFxuICBjYW1iZXJQY3Q6IG51bWJlcixcbiAgdGhpY2tuZXNzID0gMC4xNCxcbiAgc2FtcGxlcyA9IDI4LFxuKTogQWlyZm9pbENvbnRvdXIge1xuICBjb25zdCBtID0gY2FtYmVyUGN0IC8gMTAwOyAvLyBtYXggY2FtYmVyXG4gIGNvbnN0IHAgPSAwLjQ7IC8vIGxvY2F0aW9uIG9mIG1heCBjYW1iZXIgKDQwJSBjaG9yZClcbiAgY29uc3QgdXBwZXI6IEFpcmZvaWxQb2ludFtdID0gW107XG4gIGNvbnN0IGxvd2VyOiBBaXJmb2lsUG9pbnRbXSA9IFtdO1xuICBjb25zdCBjYW1iZXJMaW5lOiBBaXJmb2lsUG9pbnRbXSA9IFtdO1xuXG4gIGZvciAobGV0IGkgPSAwOyBpIDw9IHNhbXBsZXM7IGkrKykge1xuICAgIC8vIENvc2luZSBzcGFjaW5nIGZvciBzbW9vdGggbGVhZGluZyBlZGdlIGN1cnZhdHVyZVxuICAgIGNvbnN0IGJldGEgPSAoaSAvIHNhbXBsZXMpICogTWF0aC5QSTtcbiAgICBjb25zdCB4YyA9IDAuNSAqICgxIC0gTWF0aC5jb3MoYmV0YSkpOyAvLyAwIHRvIDFcblxuICAgIC8vIEhhbGYgdGhpY2tuZXNzIGRpc3RyaWJ1dGlvblxuICAgIGNvbnN0IHl0ID1cbiAgICAgIDUgKlxuICAgICAgdGhpY2tuZXNzICpcbiAgICAgICgwLjI5NjkgKiBNYXRoLnNxcnQoeGMpIC1cbiAgICAgICAgMC4xMjYgKiB4YyAtXG4gICAgICAgIDAuMzUxNiAqIHhjICogeGMgK1xuICAgICAgICAwLjI4NDMgKiB4YyAqIHhjICogeGMgLVxuICAgICAgICAwLjEwMTUgKiB4YyAqIHhjICogeGMgKiB4Yyk7XG5cbiAgICAvLyBNZWFuIGNhbWJlciBsaW5lIHljIGFuZCBzbG9wZSBkeWMvZHhcbiAgICBsZXQgeWMgPSAwO1xuICAgIGxldCBkeWNEeCA9IDA7XG4gICAgaWYgKE1hdGguYWJzKG0pID4gMWUtNSkge1xuICAgICAgaWYgKHhjIDwgcCkge1xuICAgICAgICB5YyA9IChtIC8gKHAgKiBwKSkgKiAoMiAqIHAgKiB4YyAtIHhjICogeGMpO1xuICAgICAgICBkeWNEeCA9ICgoMiAqIG0pIC8gKHAgKiBwKSkgKiAocCAtIHhjKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IG9tUCA9IDEgLSBwO1xuICAgICAgICB5YyA9IChtIC8gKG9tUCAqIG9tUCkpICogKDEgLSAyICogcCArIDIgKiBwICogeGMgLSB4YyAqIHhjKTtcbiAgICAgICAgZHljRHggPSAoKDIgKiBtKSAvIChvbVAgKiBvbVApKSAqIChwIC0geGMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHRoZXRhID0gTWF0aC5hdGFuKGR5Y0R4KTtcbiAgICBjb25zdCBzaW5UID0gTWF0aC5zaW4odGhldGEpO1xuICAgIGNvbnN0IGNvc1QgPSBNYXRoLmNvcyh0aGV0YSk7XG5cbiAgICBjb25zdCB4dSA9IHhjIC0geXQgKiBzaW5UIC0gMC41O1xuICAgIGNvbnN0IHl1ID0geWMgKyB5dCAqIGNvc1Q7XG4gICAgY29uc3QgeGwgPSB4YyArIHl0ICogc2luVCAtIDAuNTtcbiAgICBjb25zdCB5bCA9IHljIC0geXQgKiBjb3NUO1xuXG4gICAgdXBwZXIucHVzaCh7IHg6IHh1LCB5OiB5dSB9KTtcbiAgICBsb3dlci5wdXNoKHsgeDogeGwsIHk6IHlsIH0pO1xuICAgIGNhbWJlckxpbmUucHVzaCh7IHg6IHhjIC0gMC41LCB5OiB5YyB9KTtcbiAgfVxuXG4gIHJldHVybiB7IHVwcGVyLCBsb3dlciwgY2FtYmVyTGluZSB9O1xufVxuXG4vKipcbiAqIENvbXB1dGVzIHBoeXNpY2FsbHkgZ3JvdW5kZWQgQmVybm91bGxpIGFlcm9keW5hbWljcyBmb3IgdGhlIGFpcmZvaWwuXG4gKiBQICsgMC41ICogcmhvICogdl4yID0gUF90b3RhbFxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUFlcm9TdGF0ZShcbiAgY2FtYmVyUGN0OiBudW1iZXIsXG4gIGFvYURlZzogbnVtYmVyLFxuICB3aW5kU3BlZWQ6IG51bWJlcixcbiAgZGVuc2l0eUZhY3RvciA9IDEuMCxcbiAgdGltZVNlYyA9IDAsXG4pOiBBZXJvU3RhdGUge1xuICBjb25zdCByaG8wID0gMS4yMjU7IC8vIGtnL21eMyBzdGFuZGFyZCBzZWEtbGV2ZWwgYWlyXG4gIGNvbnN0IHJobyA9IHJobzAgKiBNYXRoLm1heCgwLjM1LCBNYXRoLm1pbigxLjE1LCBkZW5zaXR5RmFjdG9yKSk7XG4gIGNvbnN0IHdpbmdBcmVhID0gMS45OyAvLyBtXjIgcmVmZXJlbmNlIHBsYW5mb3JtIGFyZWFcbiAgY29uc3QgcEF0bUtwYSA9IDEwMS4zMjU7XG5cbiAgY29uc3QgbSA9IGNhbWJlclBjdCAvIDEwMDtcbiAgLy8gVGhpbiBhaXJmb2lsIHplcm8tbGlmdCBhbmdsZSBvZiBhdHRhY2sgKGRlZyk6IHBvc2l0aXZlIGNhbWJlciBzaGlmdHMgemVyby1saWZ0IG5lZ2F0aXZlXG4gIGNvbnN0IHplcm9MaWZ0RGVnID0gLTc4ICogbTtcbiAgY29uc3QgZWZmQW9hRGVnID0gYW9hRGVnIC0gemVyb0xpZnREZWc7XG4gIGNvbnN0IGVmZkFvYVJhZCA9IChlZmZBb2FEZWcgKiBNYXRoLlBJKSAvIDE4MDtcblxuICAvLyBTdGFsbCB0aHJlc2hvbGQ6IGFyb3VuZCAxMy41IGRlZyBvZiBnZW9tZXRyaWMgQW9BLCBzbGlnaHRseSBlYXNlZCB3aGVuIGNhbWJlciBhbGlnbnMgd2l0aCBBb0FcbiAgY29uc3QgY2FtYmVyQWxpZ24gPSBNYXRoLnNpZ24oYW9hRGVnKSA9PT0gTWF0aC5zaWduKGNhbWJlclBjdCkgPyBNYXRoLmFicyhjYW1iZXJQY3QpICogMC4xMiA6IC1NYXRoLmFicyhjYW1iZXJQY3QpICogMC4xMjtcbiAgY29uc3Qgc3RhbGxPbnNldERlZyA9IDEzLjAgKyBjYW1iZXJBbGlnbjtcbiAgY29uc3QgYWJzQW9hID0gTWF0aC5hYnMoYW9hRGVnKTtcblxuICBsZXQgc3RhbGxGYWN0b3IgPSAwO1xuICBpZiAoYWJzQW9hID4gc3RhbGxPbnNldERlZykge1xuICAgIHN0YWxsRmFjdG9yID0gTWF0aC5taW4oMSwgKGFic0FvYSAtIHN0YWxsT25zZXREZWcpIC8gNS41KTtcbiAgfVxuICBjb25zdCBpc1N0YWxsaW5nID0gc3RhbGxGYWN0b3IgPiAwLjI1O1xuXG4gIC8vIEF0dGFjaGVkLWZsb3cgbGlmdCBjb2VmZmljaWVudCAoY2xhbXBlZCByZWFsaXN0aWNhbGx5IG5lYXIgKy8tMS42NSlcbiAgY29uc3QgcmF3Q2wgPSAyICogTWF0aC5QSSAqIGVmZkFvYVJhZCAqIDAuODI7XG4gIGNvbnN0IGNsQXR0YWNoZWQgPSBNYXRoLm1heCgtMS42NSwgTWF0aC5taW4oMS42NSwgcmF3Q2wpKTtcblxuICAvLyBGbG93IHNlcGFyYXRpb24gY2F1c2VzIHNoYXJwIGxpZnQgY29sbGFwc2UgKyB0dXJidWxlbnQgYnVmZmV0XG4gIGNvbnN0IGJ1ZmZldCA9IHN0YWxsRmFjdG9yID4gMC4xNSA/IE1hdGguc2luKHRpbWVTZWMgKiAyOSkgKiAwLjA4ICogc3RhbGxGYWN0b3IgOiAwO1xuICBjb25zdCBjbCA9IGNsQXR0YWNoZWQgKiAoMSAtIDAuODAgKiBNYXRoLnBvdyhzdGFsbEZhY3RvciwgMS4wNSkpICsgYnVmZmV0O1xuXG4gIC8vIERyYWcgY29lZmZpY2llbnQ6IHBhcmFzaXRpYyArIGluZHVjZWQgKyBzdGVlcCBzZXBhcmF0aW9uIHdha2UgZHJhZ1xuICBjb25zdCBjZCA9IDAuMDI4ICsgMC4wNTUgKiBjbCAqIGNsICsgMC45OCAqIHN0YWxsRmFjdG9yICogc3RhbGxGYWN0b3I7XG5cbiAgY29uc3QgcSA9IDAuNSAqIHJobyAqIHdpbmRTcGVlZCAqIHdpbmRTcGVlZDsgLy8gRHluYW1pYyBwcmVzc3VyZSAoUGEpXG4gIGNvbnN0IGxpZnROID0gcSAqIHdpbmdBcmVhICogY2w7XG4gIGNvbnN0IGRyYWdOID0gcSAqIHdpbmdBcmVhICogY2Q7XG5cbiAgLy8gQmVybm91bGxpIHN1cmZhY2UgdmVsb2NpdGllczogZmFzdGVyIG92ZXIgdGhlIGxvdy1wcmVzc3VyZSBzaWRlXG4gIGNvbnN0IGNsRm9yVmVsID0gY2wgKiAoMSAtIDAuMjUgKiBzdGFsbEZhY3Rvcik7XG4gIGNvbnN0IHZUb3AgPSBNYXRoLm1heCg1LCB3aW5kU3BlZWQgKiAoMSArIDAuMjYgKiBjbEZvclZlbCkpO1xuICBjb25zdCB2Qm90ID0gTWF0aC5tYXgoNSwgd2luZFNwZWVkICogKDEgLSAwLjIxICogY2xGb3JWZWwpKTtcblxuICAvLyBMb2NhbCBzdGF0aWMgcHJlc3N1cmVzIHZpYSBCZXJub3VsbGkncyBQcmluY2lwbGUgKGtQYSlcbiAgY29uc3QgcFRvcEtwYSA9IHBBdG1LcGEgLSAoMC41ICogcmhvICogKHZUb3AgKiB2VG9wIC0gd2luZFNwZWVkICogd2luZFNwZWVkKSkgLyAxMDAwO1xuICBjb25zdCBwQm90S3BhID0gcEF0bUtwYSAtICgwLjUgKiByaG8gKiAodkJvdCAqIHZCb3QgLSB3aW5kU3BlZWQgKiB3aW5kU3BlZWQpKSAvIDEwMDA7XG4gIGNvbnN0IGRlbHRhUEtwYSA9IHBCb3RLcGEgLSBwVG9wS3BhO1xuXG4gIC8vIENob3Jkd2lzZSBDcCBkaXN0cmlidXRpb24gKDE4IHN0YXRpb25zIGFsb25nIGNob3JkKSBmb3Igc21vb3RoIGNvbnRpbnVvdXMgQ0ZEIHByZXNzdXJlIGdyYWRpZW50XG4gIGNvbnN0IHN0YXRpb25zID0gMTg7XG4gIGNvbnN0IHVwcGVyQ3A6IG51bWJlcltdID0gW107XG4gIGNvbnN0IGxvd2VyQ3A6IG51bWJlcltdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgc3RhdGlvbnM7IGkrKykge1xuICAgIGNvbnN0IHMgPSBpIC8gKHN0YXRpb25zIC0gMSk7IC8vIDAgbGVhZGluZyBlZGdlIC0+IDEgdHJhaWxpbmcgZWRnZVxuICAgIGNvbnN0IGVudmVsb3BlID0gTWF0aC5zaW4oTWF0aC5wb3cocywgMC43MikgKiBNYXRoLlBJKTtcbiAgICBjb25zdCBzZXBBdHRlbiA9IHMgPiAwLjM1ID8gMSAtIDAuNzIgKiBzdGFsbEZhY3RvciAqICgocyAtIDAuMzUpIC8gMC42NSkgOiAxO1xuICAgIGNvbnN0IGNwVSA9IC1jbEZvclZlbCAqIDAuOTUgKiBlbnZlbG9wZSAqIHNlcEF0dGVuICsgKHMgPCAwLjA4ID8gMC4zNSA6IDApO1xuICAgIGNvbnN0IGNwTCA9IGNsRm9yVmVsICogMC43OCAqIGVudmVsb3BlICsgKHMgPCAwLjA4ID8gMC4zNSA6IDApO1xuICAgIHVwcGVyQ3AucHVzaChNYXRoLm1heCgtMS42LCBNYXRoLm1pbigxLjQsIGNwVSkpKTtcbiAgICBsb3dlckNwLnB1c2goTWF0aC5tYXgoLTEuNiwgTWF0aC5taW4oMS40LCBjcEwpKSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGNhbWJlcjogY2FtYmVyUGN0LFxuICAgIGFvYURlZyxcbiAgICB3aW5kU3BlZWQsXG4gICAgZGVuc2l0eUZhY3RvcixcbiAgICBjbCxcbiAgICBjZCxcbiAgICBsaWZ0TixcbiAgICBkcmFnTixcbiAgICBzdGFsbEZhY3RvcixcbiAgICBpc1N0YWxsaW5nLFxuICAgIHZUb3AsXG4gICAgdkJvdCxcbiAgICBwVG9wS3BhLFxuICAgIHBCb3RLcGEsXG4gICAgZGVsdGFQS3BhLFxuICAgIHVwcGVyQ3AsXG4gICAgbG93ZXJDcCxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBDSEFMTEVOR0VTLCBnZXRDaGFsbGVuZ2VCeUlkIH0gZnJvbSAnLi4vcGh5c2ljcy9hZXJvJztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5pbXBvcnQgeyBBZXJvU3RhdGUsIENoYWxsZW5nZUNvbmZpZywgQ2hhbGxlbmdlSWQsIFJ1blJlc3VsdCwgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQWN0aW9ucyB7XG4gIG9uU3RhcnRDaGFsbGVuZ2U6IChpZDogQ2hhbGxlbmdlSWQpID0+IHZvaWQ7XG4gIG9uUmV0dXJuVG9UaXRsZTogKCkgPT4gdm9pZDtcbiAgb25DYW1iZXJDaGFuZ2U6ICh2YWw6IG51bWJlcikgPT4gdm9pZDtcbiAgb25Bb2FDaGFuZ2U6ICh2YWw6IG51bWJlcikgPT4gdm9pZDtcbiAgb25XaW5kQ2hhbmdlOiAodmFsOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU3Bhd25Qb2NrZXQ6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzZWxlY3RlZENoYWxsZW5nZTogQ2hhbGxlbmdlSWQgPSAnZ2xpZGVyJztcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IGNvbXBsZXRlZDogW10sIGJlc3RTY29yZXM6IHt9IH07XG4gIHByaXZhdGUgYWN0aW9uczogSHVkQWN0aW9ucztcbiAgcHJpdmF0ZSBzb3VuZE1ncjogU291bmRNYW5hZ2VyO1xuXG4gIC8vIERPTSBFbGVtZW50c1xuICBwcml2YXRlIHRpdGxlU2NyZWVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXNjcmVlbicpITtcbiAgcHJpdmF0ZSBjaGFsbGVuZ2VHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYWxsZW5nZS1ncmlkJykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpdGxlQ29udHJvbEhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbC1oaW50JykhO1xuXG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgaHVkQ29udHJvbHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNvbnRyb2xzJykhO1xuICBwcml2YXRlIGJlcm5vdWxsaVBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jlcm5vdWxsaS1wYW5lbCcpITtcblxuICBwcml2YXRlIHZhbE1vZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLW1vZGUnKSE7XG4gIHByaXZhdGUgd3JhcFByb2dyZXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dyYXAtcHJvZ3Jlc3MnKSE7XG4gIHByaXZhdGUgdmFsRGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZGlzdCcpITtcbiAgcHJpdmF0ZSBiYXJEaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1kaXN0JykhO1xuICBwcml2YXRlIGxibEZvcmNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xibC1mb3JjZScpITtcbiAgcHJpdmF0ZSB2YWxMaWZ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1saWZ0JykhO1xuICBwcml2YXRlIHZhbERyYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWRyYWcnKSE7XG4gIHByaXZhdGUgcGlsbFN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwaWxsLXN0YXR1cycpITtcblxuICBwcml2YXRlIHZhbEJlcm5Ub3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWJlcm4tdG9wJykhO1xuICBwcml2YXRlIHZhbEJlcm5Cb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWJlcm4tYm90JykhO1xuICBwcml2YXRlIHZhbEJlcm5EcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtYmVybi1kcCcpITtcblxuICBwcml2YXRlIHNsaWRlckNhbWJlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItY2FtYmVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJBb2EgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWFvYScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgc2xpZGVyV2luZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItd2luZCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFsQ2FtYmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1jYW1iZXInKSE7XG4gIHByaXZhdGUgdmFsQW9hID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1hb2EnKSE7XG4gIHByaXZhdGUgdmFsV2luZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtd2luZCcpITtcblxuICBwcml2YXRlIGJ0blBvY2tldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcG9ja2V0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk1lbnUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1lbnUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlc3VsdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1tb2RhbCcpITtcbiAgcHJpdmF0ZSByZXN1bHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVzdWx0TXNnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1tc2cnKSE7XG4gIHByaXZhdGUgcmVzRGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtZGlzdCcpITtcbiAgcHJpdmF0ZSByZXNGb3JjZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtZm9yY2UnKSE7XG4gIHByaXZhdGUgcmVzU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXNjb3JlJykhO1xuICBwcml2YXRlIGJ0blJldHJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXRyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBjb25zdHJ1Y3Rvcihzb3VuZE1ncjogU291bmRNYW5hZ2VyLCBhY3Rpb25zOiBIdWRBY3Rpb25zKSB7XG4gICAgdGhpcy5zb3VuZE1nciA9IHNvdW5kTWdyO1xuICAgIHRoaXMuYWN0aW9ucyA9IGFjdGlvbnM7XG4gICAgdGhpcy5hcHBseURldmljZUNvcHkoKTtcbiAgICB0aGlzLnJlbmRlckNoYWxsZW5nZUNhcmRzKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5RGV2aWNlQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhICYmIHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgaWYgKGlzQ29hcnNlKSB7XG4gICAgICB0aGlzLnRpdGxlQ29udHJvbEhpbnQudGV4dENvbnRlbnQgPSAnRHJhZyBDYW1iZXIgJiBBbmdsZSBvZiBBdHRhY2sgc2xpZGVycyB0byB0cmltIGxpdmUgYWlyZmxvdyc7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFNhdmVEYXRhKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlRGF0YSA9IHNhdmU7XG4gICAgdGhpcy5yZW5kZXJDaGFsbGVuZ2VDYXJkcygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDaGFsbGVuZ2VDYXJkcygpOiB2b2lkIHtcbiAgICB0aGlzLmNoYWxsZW5nZUdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjIG9mIENIQUxMRU5HRVMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSBgY2hhbGxlbmdlLWJ0biR7Yy5pZCA9PT0gdGhpcy5zZWxlY3RlZENoYWxsZW5nZSA/ICcgc2VsZWN0ZWQnIDogJyd9YDtcbiAgICAgIGNvbnN0IGlzRG9uZSA9IHRoaXMuc2F2ZURhdGEuY29tcGxldGVkLmluY2x1ZGVzKGMuaWQpO1xuICAgICAgY29uc3QgdGFnQ2xhc3MgPSBpc0RvbmUgPyAnY2hhbGxlbmdlLXRhZyBkb25lJyA6ICdjaGFsbGVuZ2UtdGFnJztcbiAgICAgIGNvbnN0IHRhZ0xhYmVsID0gaXNEb25lID8gJ1BBU1NFRCcgOiBjLnRhZztcblxuICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImNoYWxsZW5nZS1oZWFkXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaGFsbGVuZ2UtbmFtZVwiPiR7Yy5uYW1lfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cIiR7dGFnQ2xhc3N9XCI+JHt0YWdMYWJlbH08L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBjbGFzcz1cImNoYWxsZW5nZS1kZXNjXCI+JHtjLmRlc2NyaXB0aW9ufTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc291bmRNZ3IudW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc291bmRNZ3IucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDaGFsbGVuZ2UgPSBjLmlkO1xuICAgICAgICB0aGlzLnJlbmRlckNoYWxsZW5nZUNhcmRzKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuY2hhbGxlbmdlR3JpZC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tPbmNlID0gKCkgPT4gdGhpcy5zb3VuZE1nci51bmxvY2soKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB1bmxvY2tPbmNlLCB7IHBhc3NpdmU6IHRydWUgfSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlLCB7IHBhc3NpdmU6IHRydWUgfSk7XG5cbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZE1nci51bmxvY2soKTtcbiAgICAgIHRoaXMuc291bmRNZ3IucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0U2VsZWN0ZWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyQ2FtYmVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZE1nci51bmxvY2soKTtcbiAgICAgIHRoaXMuc291bmRNZ3IucGxheVRpY2soKTtcbiAgICAgIGNvbnN0IHYgPSBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyQ2FtYmVyLnZhbHVlKTtcbiAgICAgIHRoaXMudmFsQ2FtYmVyLnRleHRDb250ZW50ID0gYCR7diA+PSAwID8gJysnIDogJyd9JHt2LnRvRml4ZWQoMSl9JWA7XG4gICAgICB0aGlzLmFjdGlvbnMub25DYW1iZXJDaGFuZ2Uodik7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlckFvYS5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmRNZ3IudW5sb2NrKCk7XG4gICAgICB0aGlzLnNvdW5kTWdyLnBsYXlUaWNrKCk7XG4gICAgICBjb25zdCB2ID0gcGFyc2VGbG9hdCh0aGlzLnNsaWRlckFvYS52YWx1ZSk7XG4gICAgICB0aGlzLnZhbEFvYS50ZXh0Q29udGVudCA9IGAke3YgPj0gMCA/ICcrJyA6ICcnfSR7di50b0ZpeGVkKDEpfVxcdTAwQjBgO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uQW9hQ2hhbmdlKHYpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJXaW5kLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZE1nci51bmxvY2soKTtcbiAgICAgIHRoaXMuc291bmRNZ3IucGxheVRpY2soKTtcbiAgICAgIGNvbnN0IHYgPSBwYXJzZUZsb2F0KHRoaXMuc2xpZGVyV2luZC52YWx1ZSk7XG4gICAgICB0aGlzLnZhbFdpbmQudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHYpfSBtL3NgO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uV2luZENoYW5nZSh2KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUG9ja2V0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZE1nci51bmxvY2soKTtcbiAgICAgIHRoaXMuc291bmRNZ3IucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25TcGF3blBvY2tldCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZE1nci51bmxvY2soKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZE1nci50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NZW51LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZE1nci51bmxvY2soKTtcbiAgICAgIHRoaXMuc291bmRNZ3IucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNob3dUaXRsZSgpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uUmV0dXJuVG9UaXRsZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXRyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmRNZ3IudW5sb2NrKCk7XG4gICAgICB0aGlzLnNvdW5kTWdyLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblN0YXJ0Q2hhbGxlbmdlKHRoaXMuc2VsZWN0ZWRDaGFsbGVuZ2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5OZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZE1nci51bmxvY2soKTtcbiAgICAgIHRoaXMuc291bmRNZ3IucGxheUNsaWNrKCk7XG4gICAgICBjb25zdCBpZHggPSBDSEFMTEVOR0VTLmZpbmRJbmRleCgoYykgPT4gYy5pZCA9PT0gdGhpcy5zZWxlY3RlZENoYWxsZW5nZSk7XG4gICAgICBjb25zdCBuZXh0ID0gQ0hBTExFTkdFU1soaWR4ICsgMSkgJSBDSEFMTEVOR0VTLmxlbmd0aF07XG4gICAgICB0aGlzLnNlbGVjdGVkQ2hhbGxlbmdlID0gbmV4dC5pZDtcbiAgICAgIHRoaXMucmVuZGVyQ2hhbGxlbmdlQ2FyZHMoKTtcbiAgICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN0YXJ0U2VsZWN0ZWQoKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGV2KSA9PiB7XG4gICAgICBpZiAoZXYua2V5ID09PSAnRW50ZXInIHx8IGV2LmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGlmICghdGhpcy50aXRsZVNjcmVlbi5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnNvdW5kTWdyLnVubG9jaygpO1xuICAgICAgICAgIHRoaXMuc291bmRNZ3IucGxheUNsaWNrKCk7XG4gICAgICAgICAgdGhpcy5zdGFydFNlbGVjdGVkKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoIXRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zb3VuZE1nci51bmxvY2soKTtcbiAgICAgICAgICB0aGlzLnNvdW5kTWdyLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgdGhpcy5hY3Rpb25zLm9uU3RhcnRDaGFsbGVuZ2UodGhpcy5zZWxlY3RlZENoYWxsZW5nZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFNlbGVjdGVkKG92ZXJyaWRlSWQ/OiBDaGFsbGVuZ2VJZCk6IHZvaWQge1xuICAgIGlmIChvdmVycmlkZUlkKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkQ2hhbGxlbmdlID0gb3ZlcnJpZGVJZDtcbiAgICB9XG4gICAgY29uc3QgY2ZnID0gZ2V0Q2hhbGxlbmdlQnlJZCh0aGlzLnNlbGVjdGVkQ2hhbGxlbmdlKTtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdWx0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRDb250cm9scy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmJlcm5vdWxsaVBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy52YWxNb2RlLnRleHRDb250ZW50ID0gY2ZnLnNob3J0TmFtZTtcbiAgICB0aGlzLndyYXBQcm9ncmVzcy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBjZmcudGFyZ2V0RGlzdGFuY2VNIDw9IDApO1xuICAgIHRoaXMuYnRuUG9ja2V0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGNmZy5tb2RlICE9PSAnc2FuZGJveCcpO1xuICAgIHRoaXMuc2xpZGVyV2luZC5kaXNhYmxlZCA9ICFjZmcuYWxsb3dXaW5kU2xpZGVyO1xuICAgIHRoaXMubGJsRm9yY2UudGV4dENvbnRlbnQgPSBjZmcubW9kZSA9PT0gJ2Rvd25mb3JjZScgPyAnRE9XTkZPUkNFJyA6ICdMSUZUIEZPUkNFJztcblxuICAgIHRoaXMuYWN0aW9ucy5vblN0YXJ0Q2hhbGxlbmdlKGNmZy5pZCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZXN1bHRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZENvbnRyb2xzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuYmVybm91bGxpUGFuZWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZW5kZXJDaGFsbGVuZ2VDYXJkcygpO1xuICB9XG5cbiAgcHVibGljIHN5bmNTbGlkZXJzKGNhbWJlcjogbnVtYmVyLCBhb2FEZWc6IG51bWJlciwgd2luZFNwZWVkOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNsaWRlckNhbWJlci52YWx1ZSA9IGNhbWJlci50b0ZpeGVkKDEpO1xuICAgIHRoaXMudmFsQ2FtYmVyLnRleHRDb250ZW50ID0gYCR7Y2FtYmVyID49IDAgPyAnKycgOiAnJ30ke2NhbWJlci50b0ZpeGVkKDEpfSVgO1xuICAgIHRoaXMuc2xpZGVyQW9hLnZhbHVlID0gYW9hRGVnLnRvRml4ZWQoMSk7XG4gICAgdGhpcy52YWxBb2EudGV4dENvbnRlbnQgPSBgJHthb2FEZWcgPj0gMCA/ICcrJyA6ICcnfSR7YW9hRGVnLnRvRml4ZWQoMSl9XFx1MDBCMGA7XG4gICAgdGhpcy5zbGlkZXJXaW5kLnZhbHVlID0gU3RyaW5nKE1hdGgucm91bmQod2luZFNwZWVkKSk7XG4gICAgdGhpcy52YWxXaW5kLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh3aW5kU3BlZWQpfSBtL3NgO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVRlbGVtZXRyeShcbiAgICBhZXJvOiBBZXJvU3RhdGUsXG4gICAgY2hhbGxlbmdlOiBDaGFsbGVuZ2VDb25maWcsXG4gICAgZGlzdGFuY2VNOiBudW1iZXIsXG4gICAgaW5Qb2NrZXQ6IGJvb2xlYW4sXG4gICAgd2FybmluZ0xldmVsOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGlmIChjaGFsbGVuZ2UudGFyZ2V0RGlzdGFuY2VNID4gMCkge1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMTAwLCAoZGlzdGFuY2VNIC8gY2hhbGxlbmdlLnRhcmdldERpc3RhbmNlTSkgKiAxMDApO1xuICAgICAgdGhpcy52YWxEaXN0LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChkaXN0YW5jZU0pfSAvICR7Y2hhbGxlbmdlLnRhcmdldERpc3RhbmNlTX0gbWA7XG4gICAgICB0aGlzLmJhckRpc3Quc3R5bGUud2lkdGggPSBgJHtwY3QudG9GaXhlZCgxKX0lYDtcbiAgICB9XG5cbiAgICBjb25zdCBsaWZ0S04gPSBhZXJvLmxpZnROIC8gMTAwMDtcbiAgICBjb25zdCBkcmFnS04gPSBhZXJvLmRyYWdOIC8gMTAwMDtcblxuICAgIGlmIChjaGFsbGVuZ2UubW9kZSA9PT0gJ2Rvd25mb3JjZScpIHtcbiAgICAgIGNvbnN0IGRvd25LTiA9IC1saWZ0S047XG4gICAgICB0aGlzLnZhbExpZnQudGV4dENvbnRlbnQgPSBgJHtkb3duS04gPj0gMCA/ICcrJyA6ICcnfSR7ZG93bktOLnRvRml4ZWQoMil9IGtOYDtcbiAgICAgIHRoaXMudmFsTGlmdC5jbGFzc05hbWUgPSBgbWV0cmljLXZhbCAke2Rvd25LTiA+PSBNYXRoLmFicyhjaGFsbGVuZ2UudGFyZ2V0Rm9yY2VLTikgKiAwLjkgPyAnY3lhbicgOiAnYW1iZXInfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudmFsTGlmdC50ZXh0Q29udGVudCA9IGAke2xpZnRLTiA+PSAwID8gJysnIDogJyd9JHtsaWZ0S04udG9GaXhlZCgyKX0ga05gO1xuICAgICAgY29uc3QgZ29vZExpZnQgPSBjaGFsbGVuZ2UubW9kZSA9PT0gJ3NhbmRib3gnID8gTWF0aC5hYnMobGlmdEtOKSA+IDAuMyA6IGxpZnRLTiA+PSBjaGFsbGVuZ2UudGFyZ2V0Rm9yY2VLTiAqIDAuOTtcbiAgICAgIHRoaXMudmFsTGlmdC5jbGFzc05hbWUgPSBgbWV0cmljLXZhbCAke2Flcm8uaXNTdGFsbGluZyA/ICdyZWQnIDogZ29vZExpZnQgPyAnZ3JlZW4nIDogJ2FtYmVyJ31gO1xuICAgIH1cblxuICAgIHRoaXMudmFsRHJhZy50ZXh0Q29udGVudCA9IGAke2RyYWdLTi50b0ZpeGVkKDIpfSBrTmA7XG4gICAgdGhpcy52YWxXaW5kLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChhZXJvLndpbmRTcGVlZCl9IG0vc2A7XG4gICAgaWYgKCFjaGFsbGVuZ2UuYWxsb3dXaW5kU2xpZGVyKSB7XG4gICAgICB0aGlzLnNsaWRlcldpbmQudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChhZXJvLndpbmRTcGVlZCkpO1xuICAgIH1cblxuICAgIC8vIFN0YXR1cyBwaWxsXG4gICAgaWYgKGFlcm8uaXNTdGFsbGluZykge1xuICAgICAgdGhpcy5waWxsU3RhdHVzLnRleHRDb250ZW50ID0gJ1NUQUxMIEFMRVJUJztcbiAgICAgIHRoaXMucGlsbFN0YXR1cy5jbGFzc05hbWUgPSAnc3RhdHVzLXBpbGwgc3RhbGwnO1xuICAgIH0gZWxzZSBpZiAoaW5Qb2NrZXQpIHtcbiAgICAgIHRoaXMucGlsbFN0YXR1cy50ZXh0Q29udGVudCA9ICdMT1ctUCBQT0NLRVQnO1xuICAgICAgdGhpcy5waWxsU3RhdHVzLmNsYXNzTmFtZSA9ICdzdGF0dXMtcGlsbCB3YXJuJztcbiAgICB9IGVsc2UgaWYgKHdhcm5pbmdMZXZlbCA+IDAuNDUpIHtcbiAgICAgIHRoaXMucGlsbFN0YXR1cy50ZXh0Q29udGVudCA9IGNoYWxsZW5nZS5tb2RlID09PSAnZG93bmZvcmNlJyA/ICdMT1cgR1JJUCcgOiAnTE9XIExJRlQnO1xuICAgICAgdGhpcy5waWxsU3RhdHVzLmNsYXNzTmFtZSA9ICdzdGF0dXMtcGlsbCB3YXJuJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5waWxsU3RhdHVzLnRleHRDb250ZW50ID0gJ0xBTUlOQVIgRkxPVyc7XG4gICAgICB0aGlzLnBpbGxTdGF0dXMuY2xhc3NOYW1lID0gJ3N0YXR1cy1waWxsJztcbiAgICB9XG5cbiAgICAvLyBCZXJub3VsbGkgbGl2ZSBwYW5lbFxuICAgIHRoaXMudmFsQmVyblRvcC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoYWVyby52VG9wKX0gbS9zIHwgJHthZXJvLnBUb3BLcGEudG9GaXhlZCgyKX0ga1BhYDtcbiAgICB0aGlzLnZhbEJlcm5Cb3QudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKGFlcm8udkJvdCl9IG0vcyB8ICR7YWVyby5wQm90S3BhLnRvRml4ZWQoMil9IGtQYWA7XG4gICAgdGhpcy52YWxCZXJuRHAudGV4dENvbnRlbnQgPSBgJHthZXJvLmRlbHRhUEtwYSA+PSAwID8gJysnIDogJyd9JHthZXJvLmRlbHRhUEtwYS50b0ZpeGVkKDIpfSBrUGFgO1xuICB9XG5cbiAgcHVibGljIHNob3dSZXN1bHQocmVzdWx0OiBSdW5SZXN1bHQpOiB2b2lkIHtcbiAgICB0aGlzLnJlc3VsdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdWx0VGl0bGUudGV4dENvbnRlbnQgPSByZXN1bHQucGFzc2VkID8gJ1RFU1QgUlVOIFBBU1NFRCcgOiAnVEVTVCBSVU4gRkFJTEVEJztcbiAgICB0aGlzLnJlc3VsdFRpdGxlLmNsYXNzTmFtZSA9IGByZXN1bHQtdGl0bGUgJHtyZXN1bHQucGFzc2VkID8gJ3Bhc3MnIDogJ2ZhaWwnfWA7XG4gICAgdGhpcy5yZXN1bHRNc2cudGV4dENvbnRlbnQgPSByZXN1bHQucmVhc29uO1xuICAgIHRoaXMucmVzRGlzdC50ZXh0Q29udGVudCA9IGAke3Jlc3VsdC5kaXN0YW5jZU19IG1gO1xuICAgIHRoaXMucmVzRm9yY2UudGV4dENvbnRlbnQgPSBgJHtyZXN1bHQucGVha0ZvcmNlS04udG9GaXhlZCgyKX0ga05gO1xuICAgIHRoaXMucmVzU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcocmVzdWx0LnNjb3JlKTtcbiAgICB0aGlzLmJ0bk5leHQudGV4dENvbnRlbnQgPSByZXN1bHQucGFzc2VkID8gJ05FWFQgVEVTVCcgOiAnT1RIRVIgTU9ERSc7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQVosTUFBTSxlQUFOLE1BQW1CO0FBQUEsSUFDaEIsTUFBMkI7QUFBQSxJQUMzQixXQUFvQztBQUFBLElBQ3BDLGFBQTJDO0FBQUEsSUFDM0MsV0FBNEI7QUFBQSxJQUM1QixVQUFpQztBQUFBLElBQ2pDLFdBQTRCO0FBQUEsSUFDNUIsVUFBVSxvQkFBSSxJQUF5QjtBQUFBLElBQ3ZDLFdBQVc7QUFBQSxJQUNYLFFBQVE7QUFBQSxJQUNSLGlCQUFpQjtBQUFBLElBQ2pCLGVBQWU7QUFBQSxJQUVoQixVQUFtQjtBQUN4QixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxTQUFlO0FBQ3BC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
