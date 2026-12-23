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

  // ../tmp/pf-build-phaser-shim-yqExH3/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-yqExH3/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/ArenaScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioController = class {
    scene;
    bgm = null;
    muted = false;
    unlocked = false;
    lastCreakMs = 0;
    constructor(scene, muted = false) {
      this.scene = scene;
      this.muted = muted;
    }
    unlockAndStartBgm() {
      if (!this.unlocked) {
        this.unlocked = true;
        const mgr = this.scene.sound;
        if (mgr?.context && mgr.context.state === "suspended") {
          mgr.context.resume().catch(() => {
          });
        }
      }
      this.ensureBgmPlaying();
    }
    ensureBgmPlaying() {
      if (this.muted) return;
      if (!this.scene.cache.audio.exists("bgm_arena")) return;
      if (!this.bgm) {
        this.bgm = this.scene.sound.add("bgm_arena", {
          loop: true,
          volume: 0.32
        });
      }
      if (this.bgm && !this.bgm.isPlaying) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    setMuted(muted) {
      this.muted = muted;
      this.scene.sound.mute = muted;
      if (!muted && this.unlocked) {
        this.ensureBgmPlaying();
      }
    }
    isMuted() {
      return this.muted;
    }
    play(key, volume = 0.72, rate = 1) {
      if (this.muted) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume, rate });
      } catch {
      }
    }
    playCreakThrottled(nowMs) {
      if (nowMs - this.lastCreakMs < 360) return;
      this.lastCreakMs = nowMs;
      this.play("sfx_creak", 0.45, 0.92 + Math.random() * 0.2);
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
    }
  };

  // src/levels.ts
  var BOT_CATALOG = {
    bot_10n: {
      id: "bot_10n",
      name: "SCOUT",
      force: 10,
      mass: 2,
      textureKey: "bot_10n",
      animKey: "bot_10n_pull",
      color: 3794525,
      badgeHex: "#39e65d",
      displayHeightRatio: 0.78
    },
    bot_20n: {
      id: "bot_20n",
      name: "BRAWLER",
      force: 20,
      mass: 3,
      textureKey: "bot_20n",
      animKey: "bot_20n_pull",
      color: 16747546,
      badgeHex: "#ff8c1a",
      displayHeightRatio: 0.88
    },
    bot_30n: {
      id: "bot_30n",
      name: "CRANE",
      force: 30,
      mass: 4,
      textureKey: "bot_30n",
      animKey: "bot_30n_pull",
      color: 3716863,
      badgeHex: "#38b6ff",
      displayHeightRatio: 0.98
    },
    bot_50n: {
      id: "bot_50n",
      name: "HAULER",
      force: 50,
      mass: 6,
      textureKey: "bot_50n",
      animKey: "bot_50n_pull",
      color: 13126655,
      badgeHex: "#c84bff",
      displayHeightRatio: 1.12
    }
  };
  var BOT_ORDER = ["bot_10n", "bot_20n", "bot_30n", "bot_50n"];
  var TURBO_TIERS = [
    {
      level: 0,
      name: "UNINSTALLED",
      bonusNewtons: 0,
      chargeSeconds: 99,
      durationSeconds: 0,
      cost: 0,
      description: "Unlock neon blue coils for explosive pulls!"
    },
    {
      level: 1,
      name: "TURBO COIL MK I",
      bonusNewtons: 20,
      chargeSeconds: 2.2,
      durationSeconds: 2.2,
      cost: 120,
      description: "+20 N neon blue surge when charged!"
    },
    {
      level: 2,
      name: "TURBO COIL MK II",
      bonusNewtons: 30,
      chargeSeconds: 1.7,
      durationSeconds: 2.6,
      cost: 220,
      description: "+30 N supercharged surge & faster coils!"
    },
    {
      level: 3,
      name: "TURBO COIL MK III",
      bonusNewtons: 40,
      chargeSeconds: 1.3,
      durationSeconds: 3,
      cost: 350,
      description: "+40 N hyper-coil surge for max control!"
    }
  ];
  var ROUNDS = [
    {
      id: 1,
      title: "ROUND 1: PERFECT BALANCE",
      subtitle: "EQUILIBRIUM CHECK",
      goalType: "balance",
      goalLabel: "FREEZE KNOT AT CENTER (F_net = 0 N)",
      hint: "Right pulls 30 N! Add 30 N on LEFT so F_net = 0 N, then blow the whistle!",
      lockedLeft: [],
      lockedRight: ["bot_30n"],
      initialKnotMeters: 0,
      initialVelocity: 0,
      targetDistanceMeters: 5,
      maxSafeNetForce: 45,
      holdSeconds: 2.2,
      timeLimitSeconds: 10,
      baseMass: 20,
      rewardPoints: 180
    },
    {
      id: 2,
      title: "ROUND 2: CONTROLLED PULL",
      subtitle: "UNBALANCED FORCE",
      goalType: "pull_right",
      goalLabel: "PULL RIGHT PAST +5m (MAX F_net: 40 N)",
      hint: "Make F_right > F_left, but keep F_net <= 40 N so the frayed rope does not snap!",
      lockedLeft: ["bot_20n"],
      lockedRight: [],
      initialKnotMeters: 0,
      initialVelocity: 0,
      targetDistanceMeters: 5,
      maxSafeNetForce: 40,
      holdSeconds: 0,
      timeLimitSeconds: 12,
      baseMass: 18,
      rewardPoints: 220
    },
    {
      id: 3,
      title: "ROUND 3: CONSTANT GLIDE",
      subtitle: "NEWTON\u2019S FIRST LAW",
      goalType: "pull_right",
      goalLabel: "GLIDE RIGHT AT CONSTANT VELOCITY (F_net = 0 N)",
      hint: "Knot starts moving RIGHT at +2.0 m/s! Balance F_net = 0 N to keep velocity constant!",
      lockedLeft: [],
      lockedRight: ["bot_20n", "bot_20n"],
      initialKnotMeters: -1,
      initialVelocity: 2,
      targetDistanceMeters: 5,
      maxSafeNetForce: 30,
      holdSeconds: 0,
      timeLimitSeconds: 10,
      baseMass: 22,
      rewardPoints: 260
    },
    {
      id: 4,
      title: "ROUND 4: FRAGILE TENSION",
      subtitle: "AVOID ROPE SNAP",
      goalType: "pull_left",
      goalLabel: "PULL LEFT PAST -5m (MAX F_net: 30 N)",
      hint: "Weakened center rope! Keep |F_net| <= 30 N while overpowering the 50 N Right bot!",
      lockedLeft: [],
      lockedRight: ["bot_50n"],
      initialKnotMeters: 0,
      initialVelocity: 0,
      targetDistanceMeters: 5,
      maxSafeNetForce: 30,
      holdSeconds: 0,
      timeLimitSeconds: 12,
      baseMass: 16,
      rewardPoints: 280
    },
    {
      id: 5,
      title: "ROUND 5: TIE SHOCKWAVE",
      subtitle: "MULTI-BOT SUMMATION",
      goalType: "balance",
      goalLabel: "MATCH FORCES EXACTLY (F_net = 0 N)",
      hint: "Left has 30 N, Right has 70 N. Balance both sides to trigger a Tie Shockwave!",
      lockedLeft: ["bot_30n"],
      lockedRight: ["bot_50n", "bot_20n"],
      initialKnotMeters: 0,
      initialVelocity: 0,
      targetDistanceMeters: 5,
      maxSafeNetForce: 40,
      holdSeconds: 2.2,
      timeLimitSeconds: 10,
      baseMass: 22,
      rewardPoints: 300
    },
    {
      id: 6,
      title: "ROUND 6: TURBO SURGE",
      subtitle: "HEAVY SLED ACCELERATION",
      goalType: "pull_right",
      goalLabel: "PULL RIGHT PAST +5m (MAX F_net: 55 N)",
      hint: "Heavy sled! Deploy strong Right bots or fire charged Turbo Coils without snapping!",
      lockedLeft: ["bot_50n", "bot_10n"],
      lockedRight: [],
      initialKnotMeters: -1,
      initialVelocity: 0,
      targetDistanceMeters: 5,
      maxSafeNetForce: 55,
      holdSeconds: 0,
      timeLimitSeconds: 11,
      baseMass: 26,
      rewardPoints: 340
    },
    {
      id: 7,
      title: "ROUND 7: REVERSE INERTIA",
      subtitle: "COUNTER-ACCELERATION",
      goalType: "pull_right",
      goalLabel: "STOP LEFT DRIFT & CROSS +5m (MAX F_net: 45 N)",
      hint: "Knot slides LEFT at -2.2 m/s! Apply positive F_net to brake and reverse it right!",
      lockedLeft: ["bot_20n", "bot_10n"],
      lockedRight: [],
      initialKnotMeters: 0.5,
      initialVelocity: -2.2,
      targetDistanceMeters: 5,
      maxSafeNetForce: 45,
      holdSeconds: 0,
      timeLimitSeconds: 12,
      baseMass: 18,
      rewardPoints: 380
    },
    {
      id: 8,
      title: "ROUND 8: ARENA FINALS",
      subtitle: "CHAMPIONSHIP PRECISION",
      goalType: "pull_left",
      goalLabel: "PULL LEFT PAST -5m (MAX F_net: 35 N)",
      hint: "Final match! Overpower 80 N Right with precision so |F_net| stays <= 35 N!",
      lockedLeft: ["bot_10n"],
      lockedRight: ["bot_50n", "bot_30n"],
      initialKnotMeters: 0.8,
      initialVelocity: 0,
      targetDistanceMeters: 5,
      maxSafeNetForce: 35,
      holdSeconds: 0,
      timeLimitSeconds: 12,
      baseMass: 18,
      rewardPoints: 500
    }
  ];

  // src/physics.ts
  var TugPhysicsSim = class {
    round;
    phase = "setup";
    bots = [];
    knotMeters = 0;
    velocity = 0;
    acceleration = 0;
    ropeIntegrity = 100;
    // 0..100
    holdTimer = 0;
    elapsedPullTime = 0;
    // Turbo Actuator state
    turboLevel = 0;
    turboCharge = 0;
    // 0..1
    turboActive = false;
    turboActiveTimer = 0;
    turboSide = "right";
    turboWasReady = false;
    nextUid = 1;
    loadRound(config2, turboLevel) {
      this.round = config2;
      this.phase = "setup";
      this.bots = [];
      this.knotMeters = config2.initialKnotMeters;
      this.velocity = config2.initialVelocity;
      this.acceleration = 0;
      this.ropeIntegrity = 100;
      this.holdTimer = 0;
      this.elapsedPullTime = 0;
      this.turboLevel = turboLevel;
      this.turboCharge = turboLevel > 0 ? 1 : 0;
      this.turboActive = false;
      this.turboActiveTimer = 0;
      this.turboSide = config2.goalType === "pull_left" ? "left" : "right";
      this.turboWasReady = turboLevel > 0;
      config2.lockedLeft.forEach((typeId, idx) => {
        this.bots.push({
          uid: this.nextUid++,
          typeId,
          side: "left",
          force: BOT_CATALOG[typeId].force,
          locked: true,
          slotIndex: idx
        });
      });
      config2.lockedRight.forEach((typeId, idx) => {
        this.bots.push({
          uid: this.nextUid++,
          typeId,
          side: "right",
          force: BOT_CATALOG[typeId].force,
          locked: true,
          slotIndex: idx
        });
      });
    }
    getSideBots(side) {
      return this.bots.filter((b) => b.side === side);
    }
    deployBot(side, typeId) {
      if (this.phase === "won" || this.phase === "failed" || this.phase === "snapped" || this.phase === "tie") {
        return null;
      }
      const existing = this.getSideBots(side);
      if (existing.length >= 5) return null;
      const bot = {
        uid: this.nextUid++,
        typeId,
        side,
        force: BOT_CATALOG[typeId].force,
        locked: false,
        slotIndex: existing.length
      };
      this.bots.push(bot);
      return bot;
    }
    removeBot(uid) {
      if (this.phase === "won" || this.phase === "failed" || this.phase === "snapped" || this.phase === "tie") {
        return false;
      }
      const idx = this.bots.findIndex((b) => b.uid === uid);
      if (idx < 0 || this.bots[idx].locked) return false;
      const side = this.bots[idx].side;
      this.bots.splice(idx, 1);
      let slot = 0;
      for (const b of this.bots) {
        if (b.side === side) b.slotIndex = slot++;
      }
      return true;
    }
    clearUnlockedBots() {
      if (this.phase !== "setup" && this.phase !== "pulling") return 0;
      const before = this.bots.length;
      this.bots = this.bots.filter((b) => b.locked);
      for (const side of ["left", "right"]) {
        let slot = 0;
        for (const b of this.bots) {
          if (b.side === side) b.slotIndex = slot++;
        }
      }
      return before - this.bots.length;
    }
    getTurboBonus(side) {
      if (!this.turboActive || this.turboLevel <= 0) return 0;
      if (this.turboSide !== side) return 0;
      return TURBO_TIERS[this.turboLevel]?.bonusNewtons ?? 0;
    }
    getForces() {
      let leftForce = 0;
      let rightForce = 0;
      for (const b of this.bots) {
        if (b.side === "left") leftForce += b.force;
        else rightForce += b.force;
      }
      leftForce += this.getTurboBonus("left");
      rightForce += this.getTurboBonus("right");
      return {
        leftForce,
        rightForce,
        netForce: rightForce - leftForce
      };
    }
    getTotalMass() {
      let mass = this.round.baseMass;
      for (const b of this.bots) {
        mass += BOT_CATALOG[b.typeId].mass;
      }
      return Math.max(8, mass);
    }
    startPull() {
      if (this.phase !== "setup") return false;
      this.phase = "pulling";
      this.elapsedPullTime = 0;
      this.holdTimer = 0;
      return true;
    }
    activateTurbo(preferredSide) {
      if (this.turboLevel <= 0 || this.turboActive || this.turboCharge < 1) return false;
      if (this.phase !== "pulling" && this.phase !== "setup") return false;
      const tier = TURBO_TIERS[this.turboLevel];
      if (!tier || tier.bonusNewtons <= 0) return false;
      this.turboSide = preferredSide ?? (this.round.goalType === "pull_left" ? "left" : "right");
      this.turboActive = true;
      this.turboActiveTimer = tier.durationSeconds;
      this.turboCharge = 0;
      this.turboWasReady = false;
      return true;
    }
    step(dt) {
      const events = {
        snapped: false,
        snapPenaltySide: null,
        creaking: false,
        won: false,
        failed: false,
        tieShockwave: false,
        turboExpired: false,
        turboReadyChime: false
      };
      const clampedDt = Math.min(Math.max(dt, 0), 0.05);
      if (this.phase !== "pulling") {
        const { netForce: netForce2 } = this.getForces();
        this.acceleration = netForce2 / this.getTotalMass();
        return events;
      }
      this.elapsedPullTime += clampedDt;
      if (this.turboLevel > 0) {
        const tier = TURBO_TIERS[this.turboLevel];
        if (this.turboActive) {
          this.turboActiveTimer -= clampedDt;
          if (this.turboActiveTimer <= 0) {
            this.turboActive = false;
            this.turboActiveTimer = 0;
            events.turboExpired = true;
          }
        } else if (this.turboCharge < 1) {
          this.turboCharge = Math.min(1, this.turboCharge + clampedDt / tier.chargeSeconds);
          if (this.turboCharge >= 1 && !this.turboWasReady) {
            this.turboWasReady = true;
            events.turboReadyChime = true;
          }
        }
      }
      const { leftForce, rightForce, netForce } = this.getForces();
      const totalMass = this.getTotalMass();
      this.acceleration = netForce / totalMass;
      this.velocity += this.acceleration * clampedDt;
      this.knotMeters += this.velocity * clampedDt;
      const absNet = Math.abs(netForce);
      if (absNet > this.round.maxSafeNetForce) {
        const excess = absNet - this.round.maxSafeNetForce;
        const drainRate = 38 + excess * 2.4;
        this.ropeIntegrity = Math.max(0, this.ropeIntegrity - drainRate * clampedDt);
        events.creaking = true;
        if (this.ropeIntegrity <= 0) {
          this.phase = "snapped";
          events.snapped = true;
          events.snapPenaltySide = rightForce >= leftForce ? "right" : "left";
          return events;
        }
      } else if (this.ropeIntegrity < 100) {
        this.ropeIntegrity = Math.min(100, this.ropeIntegrity + 12 * clampedDt);
      }
      const target = this.round.targetDistanceMeters;
      if (this.round.goalType === "balance") {
        const inCenterZone = Math.abs(this.knotMeters) <= 0.75;
        const isBalanced = netForce === 0 && Math.abs(this.velocity) < 0.08;
        if (inCenterZone && isBalanced) {
          this.holdTimer += clampedDt;
          if (this.holdTimer >= this.round.holdSeconds) {
            this.phase = "won";
            events.won = true;
            events.tieShockwave = true;
            return events;
          }
        } else {
          this.holdTimer = Math.max(0, this.holdTimer - clampedDt * 0.8);
        }
        if (Math.abs(this.knotMeters) >= target) {
          this.phase = "failed";
          events.failed = true;
          return events;
        }
      } else if (this.round.goalType === "pull_right") {
        if (this.knotMeters >= target) {
          this.phase = "won";
          events.won = true;
          return events;
        }
        if (this.knotMeters <= -target) {
          this.phase = "failed";
          events.failed = true;
          return events;
        }
      } else if (this.round.goalType === "pull_left") {
        if (this.knotMeters <= -target) {
          this.phase = "won";
          events.won = true;
          return events;
        }
        if (this.knotMeters >= target) {
          this.phase = "failed";
          events.failed = true;
          return events;
        }
      }
      if (this.elapsedPullTime >= this.round.timeLimitSeconds) {
        if (Math.abs(this.knotMeters) <= 0.6) {
          this.phase = "tie";
          events.tieShockwave = true;
          if (this.round.goalType === "balance") {
            this.phase = "won";
            events.won = true;
          }
        } else {
          this.phase = "failed";
          events.failed = true;
        }
      }
      return events;
    }
  };

  // src/platform.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    highestRound: 1,
    turboLevel: 0,
    sparks: 0,
    muted: false
  };
  var STORAGE_KEY = "net_force_arena_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(Number(obj.highScore))) : 0,
      highestRound: Number.isFinite(obj.highestRound) ? Math.max(1, Math.floor(Number(obj.highestRound))) : 1,
      turboLevel: Number.isFinite(obj.turboLevel) ? Math.min(3, Math.max(0, Math.floor(Number(obj.turboLevel)))) : 0,
      sparks: Number.isFinite(obj.sparks) ? Math.max(0, Math.floor(Number(obj.sparks))) : 0,
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 600));
        const raw = await Promise.race([storage.get(STORAGE_KEY, null), timeout]);
        return sanitizeSave(raw);
      } catch {
        return { ...DEFAULT_SAVE };
      }
    }
    try {
      const str = window.localStorage.getItem(STORAGE_KEY);
      if (str) return sanitizeSave(JSON.parse(str));
    } catch {
    }
    return sanitizeSave(memoryFallback.get(STORAGE_KEY));
  }
  async function persistSaveData(data) {
    const clean = sanitizeSave(data);
    memoryFallback.set(STORAGE_KEY, clean);
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(STORAGE_KEY, clean);
      } catch {
      }
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
    }
  }
  function registerAutoSave(getData) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [STORAGE_KEY]: sanitizeSave(getData()) }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }
  function vibrateLight(ms = 15) {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms);
      }
    } catch {
    }
  }
  function isCoarsePointer() {
    try {
      return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
    } catch {
      return false;
    }
  }

  // src/scenes/ArenaScene.ts
  var BOT_OPAQUE_HEIGHT = {
    bot_10n: 248,
    bot_20n: 227,
    bot_30n: 288,
    bot_50n: 320
  };
  var ArenaScene = class extends import_phaser.default.Scene {
    sim = new TugPhysicsSim();
    audio;
    saveData = { ...DEFAULT_SAVE };
    unsubscribeAutoSave = null;
    screen = "title";
    roundIndex = 0;
    score = 0;
    lives = 3;
    isPaused = false;
    simAccumTime = 0;
    // World & camera layout metrics
    viewW = 1280;
    viewH = 720;
    floorY = 470;
    ropeY = 410;
    pixelsPerMeter = 76;
    cameraWorldX = 0;
    // World layers
    bgTile;
    floorGfx;
    ropeGfx;
    fxGfx;
    vectorGfx;
    // Coach & Center Knot
    coachSprite;
    coachWhistleGlow;
    knotSprite;
    knotSnapOffset = 0;
    // Vector labels (world-anchored)
    leftVecText;
    rightVecText;
    netVecText;
    kinematicsText;
    holdBarGfx;
    // Deployed bot visuals
    botVisuals = /* @__PURE__ */ new Map();
    // Particles & FX
    sparks = [];
    shockwaves = [];
    callouts = [];
    sparkleSeeds = [];
    shakeTimer = 0;
    shakeIntensity = 0;
    // HUD containers (screen-space, scrollFactor 0)
    hudRoot;
    topHudGfx;
    roundBadgeText;
    scoreText;
    sparksText;
    livesText;
    goalText;
    tensionLabelText;
    tensionBarGfx;
    muteBtnBg;
    muteBtnText;
    muteBtnZone;
    hintBannerBg;
    hintBannerText;
    // Bottom Control Dock
    dockContainer;
    dockBg;
    leftDockTitle;
    rightDockTitle;
    dockBotButtons = [];
    // Center action buttons
    whistleBtnContainer;
    whistleBtnBg;
    whistleBtnText;
    whistleBtnZone;
    turboBtnContainer;
    turboBtnBg;
    turboBtnText;
    turboBtnZone;
    clearBtnContainer;
    clearBtnBg;
    clearBtnText;
    clearBtnZone;
    // Overlays (Title, Round End, Shop, Game Over / Victory)
    overlayContainer;
    titlePulse = 0;
    // Gamepad polling state
    padPrevButtons = [];
    constructor() {
      super({ key: "ArenaScene" });
    }
    init() {
      this.screen = "title";
      this.roundIndex = 0;
      this.score = 0;
      this.lives = 3;
      this.isPaused = false;
      this.simAccumTime = 0;
      this.cameraWorldX = 0;
      this.knotSnapOffset = 0;
      this.shakeTimer = 0;
      this.shakeIntensity = 0;
      this.sparks = [];
      this.shockwaves = [];
      this.callouts = [];
      this.botVisuals.clear();
      this.dockBotButtons = [];
      this.padPrevButtons = [];
    }
    create() {
      this.audio = new AudioController(this, false);
      this.sparkleSeeds = [];
      for (let i = 0; i < 34; i++) {
        this.sparkleSeeds.push({
          m: -6.5 + i / 33 * 13,
          yOff: (i % 3 - 1) * 18,
          phase: i * 0.73
        });
      }
      this.buildWorld();
      this.buildHud();
      this.buildOverlayContainer();
      this.sim.loadRound(ROUNDS[0], this.saveData.turboLevel);
      this.syncBotVisuals();
      this.layoutAll(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.bindKeyboard();
      this.input.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
      });
      loadSaveData().then((loaded) => {
        this.saveData = loaded;
        this.audio.setMuted(loaded.muted);
        this.updateMuteButton();
        if (this.screen === "title") {
          this.renderTitleOverlay();
        }
        this.sparksText?.setText(`\u26A1 ${this.saveData.sparks}`);
      });
      this.unsubscribeAutoSave = registerAutoSave(() => ({
        ...this.saveData,
        highScore: Math.max(this.saveData.highScore, this.score),
        highestRound: Math.max(this.saveData.highestRound, this.roundIndex + 1),
        muted: this.audio.isMuted()
      }));
      this.events.once("shutdown", this.handleShutdown, this);
      this.renderTitleOverlay();
      this.registerWindowHandle();
    }
    handleShutdown() {
      this.scale.off("resize", this.handleResize, this);
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
      this.audio?.destroy();
    }
    handleResize(gameSize) {
      if (!this.sys || !this.sys.isActive()) return;
      this.layoutAll(gameSize.width, gameSize.height);
    }
    // ---------------------------------------------------------------------------
    // WORLD CONSTRUCTION
    // ---------------------------------------------------------------------------
    buildWorld() {
      this.bgTile = this.add.tileSprite(0, 0, 1280, 720, "arena_bg").setOrigin(0, 0).setDepth(0);
      this.floorGfx = this.add.graphics().setDepth(5);
      this.coachWhistleGlow = this.add.graphics().setDepth(8);
      this.coachSprite = this.add.sprite(0, 0, "coach_whistle_sheet", 0).setOrigin(0.5, 1).setDepth(9);
      if (this.anims.exists("coach_idle")) {
        this.coachSprite.play("coach_idle");
      }
      this.ropeGfx = this.add.graphics().setDepth(12);
      this.knotSprite = this.add.image(0, 0, "knot_emblem").setOrigin(0.5, 0.5).setDepth(16);
      this.fxGfx = this.add.graphics().setDepth(25);
      this.vectorGfx = this.add.graphics().setDepth(26);
      this.holdBarGfx = this.add.graphics().setDepth(27);
      const vecStyle = {
        fontFamily: "Bangers, sans-serif",
        fontSize: "26px",
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 6,
        letterSpacing: 1
      };
      this.leftVecText = this.add.text(0, 0, "", { ...vecStyle, color: "#ff6b6b" }).setOrigin(1, 1).setDepth(28);
      this.rightVecText = this.add.text(0, 0, "", { ...vecStyle, color: "#4dd2ff" }).setOrigin(0, 1).setDepth(28);
      this.netVecText = this.add.text(0, 0, "", {
        fontFamily: "Bangers, sans-serif",
        fontSize: "30px",
        color: "#ffe033",
        stroke: "#000000",
        strokeThickness: 7,
        letterSpacing: 1
      }).setOrigin(0.5, 1).setDepth(29);
      this.kinematicsText = this.add.text(0, 0, "", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "15px",
        color: "#ffffff",
        backgroundColor: "#0c162be0",
        padding: { x: 10, y: 4 },
        stroke: "#000000",
        strokeThickness: 3
      }).setOrigin(0.5, 0).setDepth(29);
    }
    // ---------------------------------------------------------------------------
    // HUD & CONTROL DOCK CONSTRUCTION
    // ---------------------------------------------------------------------------
    buildHud() {
      this.hudRoot = this.add.container(0, 0).setDepth(40);
      this.topHudGfx = this.add.graphics();
      this.tensionBarGfx = this.add.graphics();
      this.hintBannerBg = this.add.graphics();
      this.roundBadgeText = this.add.text(0, 0, "RD 1/8", {
        fontFamily: "Bangers, sans-serif",
        fontSize: "24px",
        color: "#ffe033",
        stroke: "#000000",
        strokeThickness: 5
      }).setOrigin(0, 0.5);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "16px",
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 4
      }).setOrigin(0, 0.5);
      this.sparksText = this.add.text(0, 0, "\u26A1 0", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "16px",
        color: "#4dd2ff",
        stroke: "#000000",
        strokeThickness: 4
      }).setOrigin(0, 0.5);
      this.livesText = this.add.text(0, 0, "\u2665\u2665\u2665", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "18px",
        color: "#ff5277",
        stroke: "#000000",
        strokeThickness: 4
      }).setOrigin(0, 0.5);
      this.goalText = this.add.text(0, 0, "", {
        fontFamily: "Bangers, sans-serif",
        fontSize: "23px",
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 5,
        letterSpacing: 1
      }).setOrigin(0.5, 0.5);
      this.tensionLabelText = this.add.text(0, 0, "ROPE SAFE LIMIT: 40 N", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "13px",
        color: "#d9f2ff",
        stroke: "#000000",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.hintBannerText = this.add.text(0, 0, "", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "14px",
        color: "#fff6c2",
        stroke: "#000000",
        strokeThickness: 3,
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "13px",
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.muteBtnZone = this.add.zone(0, 0, 74, 44).setInteractive({ useHandCursor: true });
      this.muteBtnZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        const next = !this.audio.isMuted();
        this.audio.setMuted(next);
        this.saveData.muted = next;
        persistSaveData(this.saveData);
        this.updateMuteButton();
        if (!next) this.audio.play("sfx_click", 0.6);
      });
      this.hudRoot.add([
        this.topHudGfx,
        this.tensionBarGfx,
        this.hintBannerBg,
        this.roundBadgeText,
        this.scoreText,
        this.sparksText,
        this.livesText,
        this.goalText,
        this.tensionLabelText,
        this.hintBannerText,
        this.muteBtnBg,
        this.muteBtnText,
        this.muteBtnZone
      ]);
      this.dockContainer = this.add.container(0, 0).setDepth(42);
      this.dockBg = this.add.graphics();
      this.leftDockTitle = this.add.text(0, 0, "\u2190 DEPLOY LEFT BOTS", {
        fontFamily: "Bangers, sans-serif",
        fontSize: "18px",
        color: "#ff7b7b",
        stroke: "#000000",
        strokeThickness: 4,
        letterSpacing: 1
      }).setOrigin(0.5, 0.5);
      this.rightDockTitle = this.add.text(0, 0, "DEPLOY RIGHT BOTS \u2192", {
        fontFamily: "Bangers, sans-serif",
        fontSize: "18px",
        color: "#5ce1ff",
        stroke: "#000000",
        strokeThickness: 4,
        letterSpacing: 1
      }).setOrigin(0.5, 0.5);
      this.dockContainer.add([this.dockBg, this.leftDockTitle, this.rightDockTitle]);
      for (const side of ["left", "right"]) {
        for (const typeId of BOT_ORDER) {
          const entry = BOT_CATALOG[typeId];
          const btnC = this.add.container(0, 0);
          const bg = this.add.graphics();
          const icon = this.add.image(0, -10, entry.textureKey).setOrigin(0.5, 0.5);
          if (side === "right") icon.setFlipX(true);
          const label = this.add.text(0, 20, `+${entry.force} N`, {
            fontFamily: "Bangers, sans-serif",
            fontSize: "20px",
            color: "#ffffff",
            stroke: "#000000",
            strokeThickness: 4
          }).setOrigin(0.5, 0.5);
          const zone = this.add.zone(0, 0, 72, 68).setInteractive({ useHandCursor: true });
          zone.on("pointerdown", () => {
            this.audio.unlockAndStartBgm();
            this.deployBot(side, typeId);
            this.tweens.add({
              targets: btnC,
              scaleX: 0.9,
              scaleY: 0.9,
              duration: 65,
              yoyo: true
            });
          });
          btnC.add([bg, icon, label, zone]);
          this.dockContainer.add(btnC);
          this.dockBotButtons.push({ side, typeId, container: btnC, bg, icon, label, zone });
        }
      }
      this.whistleBtnContainer = this.add.container(0, 0);
      this.whistleBtnBg = this.add.graphics();
      this.whistleBtnText = this.add.text(0, 0, "BLOW WHISTLE!", {
        fontFamily: "Bangers, sans-serif",
        fontSize: "24px",
        color: "#0e172a",
        stroke: "#fff7cc",
        strokeThickness: 2,
        letterSpacing: 1
      }).setOrigin(0.5, 0.5);
      this.whistleBtnZone = this.add.zone(0, 0, 172, 48).setInteractive({ useHandCursor: true });
      this.whistleBtnZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.triggerWhistle();
      });
      this.whistleBtnContainer.add([this.whistleBtnBg, this.whistleBtnText, this.whistleBtnZone]);
      this.dockContainer.add(this.whistleBtnContainer);
      this.turboBtnContainer = this.add.container(0, 0);
      this.turboBtnBg = this.add.graphics();
      this.turboBtnText = this.add.text(0, 0, "TURBO LOCKED", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "13px",
        color: "#a8d8ff",
        stroke: "#000000",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.turboBtnZone = this.add.zone(0, 0, 108, 36).setInteractive({ useHandCursor: true });
      this.turboBtnZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.triggerTurbo();
      });
      this.turboBtnContainer.add([this.turboBtnBg, this.turboBtnText, this.turboBtnZone]);
      this.dockContainer.add(this.turboBtnContainer);
      this.clearBtnContainer = this.add.container(0, 0);
      this.clearBtnBg = this.add.graphics();
      this.clearBtnText = this.add.text(0, 0, "CLEAR", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "13px",
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.clearBtnZone = this.add.zone(0, 0, 66, 36).setInteractive({ useHandCursor: true });
      this.clearBtnZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        const removed = this.sim.clearUnlockedBots();
        if (removed > 0) {
          this.audio.play("sfx_remove", 0.65);
          this.syncBotVisuals();
        }
      });
      this.clearBtnContainer.add([this.clearBtnBg, this.clearBtnText, this.clearBtnZone]);
      this.dockContainer.add(this.clearBtnContainer);
      this.hudRoot.setScrollFactor(0, 0, true);
      this.dockContainer.setScrollFactor(0, 0, true);
    }
    buildOverlayContainer() {
      this.overlayContainer = this.add.container(0, 0).setDepth(80);
      this.overlayContainer.setScrollFactor(0, 0, true);
    }
    // ---------------------------------------------------------------------------
    // RESPONSIVE LAYOUT (Desktop 1280x720, Editor ~820px, Phone Landscape 844x390)
    // ---------------------------------------------------------------------------
    layoutAll(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(300, h);
      const compact = this.viewH < 480 || this.viewW < 880;
      const dockH = compact ? 92 : 112;
      const topH = compact ? 58 : 74;
      const bgScale = Math.max(this.viewH / 1024, this.viewW / 2048);
      this.bgTile.setPosition(0, 0);
      this.bgTile.setSize(this.viewW, this.viewH);
      this.bgTile.setTileScale(bgScale, bgScale);
      const playTop = topH + (compact ? 26 : 34);
      const playBottom = this.viewH - dockH - (compact ? 10 : 18);
      const playH = Math.max(150, playBottom - playTop);
      this.floorY = playTop + playH * 0.84;
      this.ropeY = this.floorY - playH * 0.155;
      this.pixelsPerMeter = import_phaser.default.Math.Clamp(this.viewW / 14.5, 44, 88);
      const coachTargetH = import_phaser.default.Math.Clamp(playH * 0.56, 86, 175);
      this.coachSprite.setScale(coachTargetH / 318);
      const knotTargetH = import_phaser.default.Math.Clamp(playH * 0.22, 42, 74);
      this.knotSprite.setScale(knotTargetH / 248);
      this.topHudGfx.clear();
      this.topHudGfx.fillStyle(726314, 0.9);
      this.topHudGfx.fillRect(0, 0, this.viewW, topH);
      this.topHudGfx.lineStyle(3, 3725823, 1);
      this.topHudGfx.lineBetween(0, topH, this.viewW, topH);
      const leftPad = compact ? 52 : 18;
      this.roundBadgeText.setFontSize(compact ? "19px" : "24px").setPosition(leftPad, topH * 0.34);
      this.scoreText.setFontSize(compact ? "13px" : "15px").setPosition(leftPad, topH * 0.72);
      this.sparksText.setFontSize(compact ? "13px" : "15px").setPosition(leftPad + (compact ? 94 : 112), topH * 0.72);
      this.livesText.setFontSize(compact ? "15px" : "18px").setPosition(leftPad + (compact ? 86 : 104), topH * 0.34);
      this.goalText.setFontSize(compact ? "18px" : "23px").setPosition(this.viewW * 0.52, topH * 0.3);
      this.tensionLabelText.setFontSize(compact ? "11px" : "13px").setPosition(this.viewW * 0.52, topH * 0.64);
      const muteW = compact ? 62 : 74;
      const muteH = compact ? 36 : 42;
      const muteX = this.viewW - 14 - muteW / 2;
      const muteY = topH / 2;
      this.muteBtnText.setPosition(muteX, muteY).setFontSize(compact ? "11px" : "13px");
      this.muteBtnZone.setPosition(muteX, muteY).setSize(muteW, Math.max(44, muteH));
      this.updateMuteButton();
      const hintY = topH + (compact ? 14 : 18);
      this.hintBannerText.setPosition(this.viewW / 2, hintY).setFontSize(compact ? "12px" : "14px");
      this.redrawHintBanner();
      const dockY = this.viewH - dockH;
      this.dockBg.clear();
      this.dockBg.fillStyle(726314, 0.94);
      this.dockBg.fillRect(0, dockY, this.viewW, dockH);
      this.dockBg.lineStyle(4, 16769075, 1);
      this.dockBg.lineBetween(0, dockY, this.viewW, dockY);
      const centerHubW = compact ? 186 : 232;
      const sideAreaW = Math.max(180, (this.viewW - centerHubW - 24) / 2);
      const btnGap = compact ? 5 : 8;
      const btnW = Math.min(compact ? 64 : 84, Math.floor((sideAreaW - btnGap * 5) / 4));
      const btnH = compact ? 56 : 70;
      const btnRowY = dockY + dockH - btnH / 2 - (compact ? 6 : 8);
      const titleY = dockY + (compact ? 14 : 17);
      const leftCenterX = sideAreaW / 2 + 8;
      const rightCenterX = this.viewW - sideAreaW / 2 - 8;
      this.leftDockTitle.setPosition(leftCenterX, titleY).setFontSize(compact ? "15px" : "18px");
      this.rightDockTitle.setPosition(rightCenterX, titleY).setFontSize(compact ? "15px" : "18px");
      const totalRowW = btnW * 4 + btnGap * 3;
      const leftStartX = leftCenterX - totalRowW / 2 + btnW / 2;
      const rightStartX = rightCenterX - totalRowW / 2 + btnW / 2;
      for (const item of this.dockBotButtons) {
        const idx = BOT_ORDER.indexOf(item.typeId);
        const bx = (item.side === "left" ? leftStartX : rightStartX) + idx * (btnW + btnGap);
        item.container.setPosition(bx, btnRowY);
        const accent = item.side === "left" ? 16731501 : 3065087;
        item.bg.clear();
        item.bg.fillStyle(1451590, 1);
        item.bg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
        item.bg.lineStyle(3, accent, 1);
        item.bg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
        const iconMaxH = btnH * 0.56;
        const srcH = BOT_OPAQUE_HEIGHT[item.typeId];
        item.icon.setScale(iconMaxH / srcH).setPosition(0, -btnH * 0.14);
        item.label.setFontSize(compact ? "16px" : "20px").setPosition(0, btnH * 0.28);
        item.zone.setSize(Math.max(44, btnW), Math.max(44, btnH));
      }
      const hubX = this.viewW / 2;
      const whistleW = compact ? 168 : 206;
      const whistleH = compact ? 42 : 48;
      this.whistleBtnContainer.setPosition(hubX, dockY + (compact ? 26 : 32));
      this.whistleBtnZone.setSize(whistleW, Math.max(44, whistleH));
      this.whistleBtnText.setFontSize(compact ? "20px" : "24px");
      const subRowY = dockY + dockH - (compact ? 22 : 26);
      const turboW = compact ? 102 : 126;
      const clearW = compact ? 60 : 72;
      const subH = compact ? 32 : 36;
      this.turboBtnContainer.setPosition(hubX - clearW / 2 - 4, subRowY);
      this.turboBtnZone.setSize(turboW, Math.max(44, subH));
      this.turboBtnText.setFontSize(compact ? "11px" : "13px");
      this.clearBtnContainer.setPosition(hubX + turboW / 2 + 4, subRowY);
      this.clearBtnZone.setSize(clearW, Math.max(44, subH));
      this.clearBtnText.setFontSize(compact ? "11px" : "13px");
      this.redrawActionButtons();
      this.rescaleBotVisuals();
      this.updateOverlayLayout();
    }
    updateMuteButton() {
      if (!this.muteBtnBg || !this.muteBtnText) return;
      const muted = this.audio.isMuted();
      this.muteBtnText.setText(muted ? "SFX OFF" : "SFX ON");
      const compact = this.viewH < 480 || this.viewW < 880;
      const w = compact ? 62 : 74;
      const h = compact ? 34 : 40;
      const x = this.muteBtnText.x;
      const y = this.muteBtnText.y;
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(muted ? 3874094 : 1454415, 1);
      this.muteBtnBg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
      this.muteBtnBg.lineStyle(2, muted ? 16735351 : 3725823, 1);
      this.muteBtnBg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 8);
    }
    redrawHintBanner() {
      const compact = this.viewH < 480;
      const show = this.screen === "playing" && this.sim.phase === "setup" && !compact && Boolean(this.sim.round?.hint);
      this.hintBannerBg.setVisible(show);
      this.hintBannerText.setVisible(show);
      if (!show) return;
      this.hintBannerText.setText(this.sim.round.hint);
      const padX = 18;
      const bw = Math.min(this.viewW - 32, this.hintBannerText.width + padX * 2);
      const bh = this.hintBannerText.height + 8;
      this.hintBannerBg.clear();
      this.hintBannerBg.fillStyle(726314, 0.84);
      this.hintBannerBg.fillRoundedRect(this.viewW / 2 - bw / 2, this.hintBannerText.y - bh / 2, bw, bh, 12);
      this.hintBannerBg.lineStyle(2, 16769075, 0.9);
      this.hintBannerBg.strokeRoundedRect(this.viewW / 2 - bw / 2, this.hintBannerText.y - bh / 2, bw, bh, 12);
    }
    redrawActionButtons() {
      const compact = this.viewH < 480 || this.viewW < 880;
      const wW = compact ? 168 : 206;
      const wH = compact ? 42 : 48;
      const canBlow = this.sim.phase === "setup";
      const isPulling = this.sim.phase === "pulling";
      this.whistleBtnBg.clear();
      const fillCol = canBlow ? 16769075 : isPulling ? 2476410 : 4938874;
      const strokeCol = canBlow ? 16777215 : 726314;
      this.whistleBtnBg.fillStyle(fillCol, 1);
      this.whistleBtnBg.fillRoundedRect(-wW / 2, -wH / 2, wW, wH, 12);
      this.whistleBtnBg.lineStyle(3, strokeCol, 1);
      this.whistleBtnBg.strokeRoundedRect(-wW / 2, -wH / 2, wW, wH, 12);
      if (canBlow) {
        this.whistleBtnText.setText("BLOW WHISTLE!").setColor("#0e172a");
      } else if (isPulling) {
        const rem = Math.max(0, this.sim.round.timeLimitSeconds - this.sim.elapsedPullTime);
        this.whistleBtnText.setText(`PULLING ${rem.toFixed(1)}s`).setColor("#ffffff");
      } else {
        this.whistleBtnText.setText("ROUND OVER").setColor("#d0dcf0");
      }
      const tW = compact ? 102 : 126;
      const tH = compact ? 30 : 34;
      this.turboBtnBg.clear();
      const unlocked = this.saveData.turboLevel > 0;
      const ready = unlocked && this.sim.turboCharge >= 1 && !this.sim.turboActive;
      const active = this.sim.turboActive;
      this.turboBtnBg.fillStyle(active ? 58879 : ready ? 740492 : 1582397, 1);
      this.turboBtnBg.fillRoundedRect(-tW / 2, -tH / 2, tW, tH, 8);
      if (unlocked && !active) {
        const fillW = Math.max(0, (tW - 6) * this.sim.turboCharge);
        this.turboBtnBg.fillStyle(51455, ready ? 0.9 : 0.45);
        this.turboBtnBg.fillRoundedRect(-tW / 2 + 3, -tH / 2 + 3, fillW, tH - 6, 5);
      }
      this.turboBtnBg.lineStyle(2, active || ready ? 7403007 : 3887994, 1);
      this.turboBtnBg.strokeRoundedRect(-tW / 2, -tH / 2, tW, tH, 8);
      if (!unlocked) {
        this.turboBtnText.setText("TURBO LOCKED").setColor("#7b93b8");
      } else if (active) {
        this.turboBtnText.setText("TURBO SURGE!").setColor("#041629");
      } else if (ready) {
        const bonus = TURBO_TIERS[this.saveData.turboLevel].bonusNewtons;
        this.turboBtnText.setText(`TURBO +${bonus}N`).setColor("#ffffff");
      } else {
        this.turboBtnText.setText(`CHARGE ${Math.floor(this.sim.turboCharge * 100)}%`).setColor("#b5e9ff");
      }
      const cW = compact ? 60 : 72;
      const cH = compact ? 30 : 34;
      this.clearBtnBg.clear();
      this.clearBtnBg.fillStyle(2956859, 1);
      this.clearBtnBg.fillRoundedRect(-cW / 2, -cH / 2, cW, cH, 8);
      this.clearBtnBg.lineStyle(2, 16739211, 1);
      this.clearBtnBg.strokeRoundedRect(-cW / 2, -cH / 2, cW, cH, 8);
    }
    // ---------------------------------------------------------------------------
    // BOT DEPLOYMENT & VISUAL SYNC
    // ---------------------------------------------------------------------------
    deployBot(side, typeId) {
      if (this.screen !== "playing") return false;
      const bot = this.sim.deployBot(side, typeId);
      if (!bot) {
        this.spawnCallout(
          this.viewW / 2,
          this.ropeY - 90,
          "MAX 5 BOTS PER SIDE!",
          "#ff7b7b"
        );
        return false;
      }
      this.audio.play("sfx_deploy", 0.72, 0.94 + Math.random() * 0.14);
      vibrateLight(12);
      this.syncBotVisuals();
      this.updateTopHud();
      return true;
    }
    removeBotByUid(uid) {
      if (this.screen !== "playing") return;
      if (this.sim.removeBot(uid)) {
        this.audio.play("sfx_remove", 0.7);
        vibrateLight(10);
        this.syncBotVisuals();
        this.updateTopHud();
      }
    }
    getBotDisplayScale(typeId) {
      const playH = Math.max(150, this.floorY - 100);
      const refH = import_phaser.default.Math.Clamp(playH * 0.44, 72, 134);
      const desiredH = refH * BOT_CATALOG[typeId].displayHeightRatio;
      return desiredH / BOT_OPAQUE_HEIGHT[typeId];
    }
    rescaleBotVisuals() {
      for (const vis of this.botVisuals.values()) {
        vis.baseScale = this.getBotDisplayScale(vis.typeId);
        vis.sprite.setScale(vis.baseScale);
      }
    }
    syncBotVisuals() {
      const activeUids = new Set(this.sim.bots.map((b) => b.uid));
      for (const [uid, vis] of this.botVisuals.entries()) {
        if (!activeUids.has(uid)) {
          vis.container.destroy();
          this.botVisuals.delete(uid);
        }
      }
      for (const bot of this.sim.bots) {
        if (this.botVisuals.has(bot.uid)) continue;
        const entry = BOT_CATALOG[bot.typeId];
        const baseScale = this.getBotDisplayScale(bot.typeId);
        const container = this.add.container(0, this.floorY).setDepth(14);
        const coilGfx = this.add.graphics();
        const sprite = this.add.sprite(0, 0, entry.textureKey).setOrigin(0.5, 1).setScale(baseScale);
        if (bot.side === "right") {
          sprite.setFlipX(true);
        }
        const badgeBg = this.add.graphics();
        const badgeLabel = bot.locked ? `FIXED ${bot.force} N` : `${bot.force} N`;
        const badgeText = this.add.text(0, 0, badgeLabel, {
          fontFamily: "Bangers, sans-serif",
          fontSize: "22px",
          color: "#ffffff",
          stroke: "#000000",
          strokeThickness: 5,
          letterSpacing: 1
        }).setOrigin(0.5, 0.5);
        const bw = Math.max(66, badgeText.width + 20);
        const bh = 30;
        const badgeY = -BOT_OPAQUE_HEIGHT[bot.typeId] * baseScale - 24;
        badgeText.setPosition(0, badgeY);
        badgeBg.fillStyle(bot.side === "left" ? 14035001 : 30668, 1);
        badgeBg.fillRoundedRect(-bw / 2, badgeY - bh / 2, bw, bh, 9);
        badgeBg.lineStyle(3, bot.locked ? 16769075 : 16777215, 1);
        badgeBg.strokeRoundedRect(-bw / 2, badgeY - bh / 2, bw, bh, 9);
        container.add([coilGfx, sprite, badgeBg, badgeText]);
        if (!bot.locked) {
          sprite.setInteractive({ useHandCursor: true });
          sprite.on("pointerdown", () => {
            this.removeBotByUid(bot.uid);
          });
        }
        container.setScale(0.2);
        this.tweens.add({
          targets: container,
          scaleX: 1,
          scaleY: 1,
          duration: 180,
          ease: "Back.easeOut"
        });
        this.botVisuals.set(bot.uid, {
          uid: bot.uid,
          container,
          sprite,
          badgeBg,
          badgeText,
          coilGfx,
          baseScale,
          side: bot.side,
          typeId: bot.typeId,
          locked: bot.locked
        });
      }
      this.updateBotAnimations();
    }
    updateBotAnimations() {
      const pulling = this.sim.phase === "pulling";
      for (const vis of this.botVisuals.values()) {
        const entry = BOT_CATALOG[vis.typeId];
        if (pulling) {
          if (vis.sprite.anims.currentAnim?.key !== entry.animKey && this.anims.exists(entry.animKey)) {
            vis.sprite.play(entry.animKey);
            vis.sprite.setScale(vis.baseScale);
          }
        } else {
          if (vis.sprite.anims.isPlaying) {
            vis.sprite.stop();
          }
          if (vis.sprite.texture.key !== entry.textureKey) {
            vis.sprite.setTexture(entry.textureKey);
          }
          vis.sprite.setScale(vis.baseScale);
        }
      }
    }
    // ---------------------------------------------------------------------------
    // GAMEPLAY ACTIONS (WHISTLE, TURBO, START, ROUNDS)
    // ---------------------------------------------------------------------------
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.play("sfx_click", 0.7);
      this.screen = "playing";
      this.roundIndex = 0;
      this.score = 0;
      this.lives = 3;
      this.clearOverlay();
      this.loadCurrentRound();
    }
    loadCurrentRound() {
      const config2 = ROUNDS[this.roundIndex] ?? ROUNDS[0];
      this.sim.loadRound(config2, this.saveData.turboLevel);
      this.knotSnapOffset = 0;
      this.cameraWorldX = this.sim.knotMeters * this.pixelsPerMeter * 0.4;
      this.syncBotVisuals();
      this.updateTopHud();
      this.redrawHintBanner();
      this.redrawActionButtons();
      this.hudRoot.setVisible(true);
      this.dockContainer.setVisible(true);
    }
    triggerWhistle() {
      if (this.screen !== "playing") return;
      if (!this.sim.startPull()) return;
      this.audio.play("sfx_whistle", 0.85);
      vibrateLight(25);
      if (this.anims.exists("coach_whistle")) {
        this.coachSprite.play("coach_whistle");
        this.coachSprite.once("animationcomplete", () => {
          if (this.coachSprite.active && this.anims.exists("coach_idle")) {
            this.coachSprite.play("coach_idle");
          }
        });
      }
      this.shockwaves.push({
        x: this.coachSprite.x + 18,
        y: this.coachSprite.y - this.coachSprite.displayHeight * 0.76,
        radius: 10,
        maxRadius: 110,
        alpha: 1,
        color: 16769075,
        lineWidth: 5
      });
      this.spawnCallout(this.viewW / 2, this.ropeY - 42, "TWEET! PULL!", "#ffe033");
      this.updateBotAnimations();
      this.redrawHintBanner();
      this.redrawActionButtons();
    }
    triggerTurbo() {
      if (this.screen !== "playing") return false;
      if (!this.sim.activateTurbo()) return false;
      this.audio.play("sfx_turbo", 0.85);
      vibrateLight(30);
      this.shakeTimer = 0.25;
      this.shakeIntensity = 6;
      const bonus = TURBO_TIERS[this.saveData.turboLevel].bonusNewtons;
      this.spawnCallout(
        this.viewW / 2,
        this.ropeY - 135,
        `TURBO COILS! +${bonus} N!`,
        "#4df3ff"
      );
      this.redrawActionButtons();
      return true;
    }
    // ---------------------------------------------------------------------------
    // MAIN UPDATE LOOP & DETERMINISTIC SIM STEP
    // ---------------------------------------------------------------------------
    update(_time, delta) {
      if (this.isPaused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.pollHardwareGamepad();
      this.stepSimulation(dt);
      this.renderArena(dt);
    }
    stepSimulation(dt) {
      this.simAccumTime += dt;
      this.titlePulse += dt * 3.2;
      if (this.screen === "playing") {
        const events = this.sim.step(dt);
        if (events.creaking) {
          this.audio.playCreakThrottled(this.time.now);
          const knotScreenX = this.worldMetersToScreenX(this.sim.knotMeters);
          if (Math.random() < 0.65) {
            this.emitSparks(knotScreenX, this.ropeY, 2, 16755234);
          }
        }
        if (events.turboReadyChime) {
          this.audio.play("sfx_click", 0.65, 1.45);
        }
        if (events.snapped) {
          this.handleRopeSnap(events.snapPenaltySide ?? "right");
        } else if (events.tieShockwave) {
          this.triggerTieShockwave();
          if (events.won) {
            this.handleRoundWin(true);
          } else {
            this.handleRoundTieRetry();
          }
        } else if (events.won) {
          this.handleRoundWin(false);
        } else if (events.failed) {
          this.handleRoundFail();
        }
        if (this.sim.phase === "snapped") {
          this.knotSnapOffset = Math.min(80, this.knotSnapOffset + dt * 210);
        }
        this.updateTopHud();
        this.redrawActionButtons();
      }
      this.updateFx(dt);
    }
    handleRopeSnap(penaltySide) {
      this.audio.play("sfx_snap", 0.95);
      vibrateLight(60);
      this.shakeTimer = 0.45;
      this.shakeIntensity = 12;
      const knotX = this.worldMetersToScreenX(this.sim.knotMeters);
      this.emitSparks(knotX, this.ropeY, 28, 5108735);
      this.emitSparks(knotX, this.ropeY, 16, 16769075);
      const penalty = 150;
      this.score = Math.max(0, this.score - penalty);
      this.lives = Math.max(0, this.lives - 1);
      this.spawnCallout(knotX, this.ropeY - 95, "ZAP! ROPE SNAPPED!", "#4df3ff");
      this.updateBotAnimations();
      this.time.delayedCall(900, () => {
        if (this.screen !== "playing") return;
        if (this.lives <= 0) {
          this.showGameOverOverlay();
        } else {
          this.renderRoundResultOverlay(
            "ROPE SNAPPED!",
            `${penaltySide.toUpperCase()} SIDE PULLED TOO HARD!
|F_net| EXCEEDED ${this.sim.round.maxSafeNetForce} N SAFE LIMIT (-${penalty} PTS)`,
            "#4df3ff",
            "RETRY ROUND",
            () => {
              this.clearOverlay();
              this.loadCurrentRound();
            }
          );
        }
      });
    }
    triggerTieShockwave() {
      this.audio.play("sfx_shockwave", 0.9);
      const knotX = this.worldMetersToScreenX(this.sim.knotMeters);
      this.shockwaves.push(
        { x: knotX, y: this.ropeY, radius: 14, maxRadius: 420, alpha: 1, color: 16777215, lineWidth: 8 },
        { x: knotX, y: this.ropeY, radius: 8, maxRadius: 340, alpha: 0.95, color: 16769075, lineWidth: 6 },
        { x: knotX, y: this.ropeY, radius: 4, maxRadius: 260, alpha: 0.9, color: 5108735, lineWidth: 5 }
      );
      this.emitSparks(knotX, this.ropeY, 26, 16769075);
      this.spawnCallout(knotX, this.ropeY - 110, "EQUILIBRIUM SHOCKWAVE!", "#ffe033");
    }
    handleRoundTieRetry() {
      this.updateBotAnimations();
      this.time.delayedCall(900, () => {
        if (this.screen !== "playing") return;
        this.renderRoundResultOverlay(
          "DEAD HEAT TIE!",
          "A SHOCKWAVE RIPPLED FROM THE CENTER KNOT!\nUNBALANCE THE FORCES TO CROSS THE TARGET LINE.",
          "#ffe033",
          "TRY AGAIN",
          () => {
            this.clearOverlay();
            this.loadCurrentRound();
          }
        );
      });
    }
    handleRoundWin(wasEquilibrium) {
      this.audio.play("sfx_win", 0.85);
      vibrateLight(30);
      const pts = this.sim.round.rewardPoints;
      const sparkBonus = Math.round(pts * 0.55);
      this.score += pts;
      this.saveData.sparks += sparkBonus;
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      this.saveData.highestRound = Math.max(this.saveData.highestRound, this.roundIndex + 2);
      persistSaveData(this.saveData);
      this.updateBotAnimations();
      const knotX = this.worldMetersToScreenX(this.sim.knotMeters);
      this.emitSparks(knotX, this.ropeY, 22, 3794525);
      const summary = wasEquilibrium ? `EXACT EQUILIBRIUM! F_net = 0 N
+${pts} PTS   |   +${sparkBonus} \u26A1 SPARKS` : `TARGET CROSSED WITH CONTROLLED FORCE!
+${pts} PTS   |   +${sparkBonus} \u26A1 SPARKS`;
      this.time.delayedCall(850, () => {
        if (this.screen !== "playing") return;
        if (this.roundIndex >= ROUNDS.length - 1) {
          this.showVictoryOverlay();
        } else {
          this.renderRoundResultOverlay(
            "ROUND CLEARED!",
            summary,
            "#39e65d",
            "TURBO LAB & NEXT \u2192",
            () => {
              this.renderTurboShopOverlay();
            }
          );
        }
      });
    }
    handleRoundFail() {
      this.audio.play("sfx_lose", 0.8);
      vibrateLight(40);
      this.lives = Math.max(0, this.lives - 1);
      this.updateBotAnimations();
      this.time.delayedCall(750, () => {
        if (this.screen !== "playing") return;
        if (this.lives <= 0) {
          this.showGameOverOverlay();
        } else {
          this.renderRoundResultOverlay(
            "MISSED TARGET!",
            `CHECK F_net = F_right - F_left AND ADJUST YOUR SQUAD!`,
            "#ff5c77",
            "RETRY ROUND",
            () => {
              this.clearOverlay();
              this.loadCurrentRound();
            }
          );
        }
      });
    }
    // ---------------------------------------------------------------------------
    // RENDERING: SIDE-SCROLLING ARENA, ROPE, VECTORS, ELECTRIC ARCS, COILS
    // ---------------------------------------------------------------------------
    worldMetersToScreenX(meters) {
      const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeIntensity * 2 : 0;
      return this.viewW / 2 + meters * this.pixelsPerMeter - this.cameraWorldX + shakeX;
    }
    renderArena(dt) {
      const targetCamX = this.sim.knotMeters * this.pixelsPerMeter * 0.42;
      this.cameraWorldX = import_phaser.default.Math.Linear(this.cameraWorldX, targetCamX, Math.min(1, dt * 6));
      this.bgTile.tilePositionX = this.cameraWorldX * 0.55;
      const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeIntensity * 2 : 0;
      const ropeY = this.ropeY + shakeY;
      const floorY = this.floorY + shakeY;
      const coachX = this.worldMetersToScreenX(-3.3);
      this.coachSprite.setPosition(coachX, floorY - 26);
      this.coachWhistleGlow.clear();
      const glowPulse = 0.55 + 0.35 * Math.sin(this.simAccumTime * 6);
      const wx = coachX - this.coachSprite.displayWidth * 0.06;
      const wy = this.coachSprite.y - this.coachSprite.displayHeight * 0.72;
      this.coachWhistleGlow.fillStyle(16769075, glowPulse * 0.32);
      this.coachWhistleGlow.fillCircle(wx, wy, 16 + Math.sin(this.simAccumTime * 8) * 3);
      this.coachWhistleGlow.fillStyle(7403007, glowPulse * 0.55);
      this.coachWhistleGlow.fillCircle(wx, wy, 7);
      this.drawFloorMarkings(floorY);
      const knotX = this.worldMetersToScreenX(this.sim.knotMeters);
      const slotSpacing = Math.max(54, this.pixelsPerMeter * 0.92);
      const baseOffset = Math.max(82, this.pixelsPerMeter * 1.25);
      let leftmostBotX = knotX - baseOffset;
      let rightmostBotX = knotX + baseOffset;
      const pulling = this.sim.phase === "pulling";
      const { leftForce, rightForce, netForce } = this.sim.getForces();
      for (const bot of this.sim.bots) {
        const vis = this.botVisuals.get(bot.uid);
        if (!vis) continue;
        const dist = baseOffset + bot.slotIndex * slotSpacing + (this.sim.phase === "snapped" ? this.knotSnapOffset : 0);
        const bx = bot.side === "left" ? knotX - dist : knotX + dist;
        const strainJitter = pulling && Math.abs(netForce) > 0 ? Math.sin(this.simAccumTime * 28 + bot.uid) * 1.8 : 0;
        vis.container.setPosition(bx + strainJitter, floorY);
        if (bot.side === "left") leftmostBotX = Math.min(leftmostBotX, bx);
        else rightmostBotX = Math.max(rightmostBotX, bx);
        vis.coilGfx.clear();
        if (this.saveData.turboLevel > 0 && (this.sim.turboCharge >= 1 || this.sim.turboActive)) {
          const isBoostedSide = this.sim.turboActive ? bot.side === this.sim.turboSide : true;
          if (isBoostedSide) {
            const pulse = 0.55 + 0.45 * Math.sin(this.simAccumTime * (this.sim.turboActive ? 24 : 9));
            const coilH = BOT_OPAQUE_HEIGHT[bot.typeId] * vis.baseScale * 0.55;
            vis.coilGfx.lineStyle(this.sim.turboActive ? 5 : 3, 58879, pulse);
            vis.coilGfx.strokeCircle(0, -coilH, (this.sim.turboActive ? 34 : 24) + pulse * 6);
            vis.coilGfx.fillStyle(3729663, pulse * (this.sim.turboActive ? 0.35 : 0.16));
            vis.coilGfx.fillCircle(0, -coilH, 24);
          }
        }
      }
      this.drawRopeAndKnot(knotX, ropeY, leftmostBotX - 24, rightmostBotX + 24, Math.abs(netForce));
      this.drawLiveVectors(knotX, ropeY, leftForce, rightForce, netForce);
      this.drawFx();
    }
    drawFloorMarkings(floorY) {
      this.floorGfx.clear();
      const targetM = this.sim.round.targetDistanceMeters;
      const centerX = this.worldMetersToScreenX(0);
      const leftTargetX = this.worldMetersToScreenX(-targetM);
      const rightTargetX = this.worldMetersToScreenX(targetM);
      this.floorGfx.fillStyle(858931, 0.52);
      this.floorGfx.fillRect(leftTargetX - 180, floorY - 20, rightTargetX - leftTargetX + 360, 44);
      this.floorGfx.lineStyle(3, 3725823, 0.65);
      this.floorGfx.lineBetween(leftTargetX - 180, floorY - 20, rightTargetX + 180, floorY - 20);
      this.floorGfx.lineBetween(leftTargetX - 180, floorY + 24, rightTargetX + 180, floorY + 24);
      const eqHalfW = this.pixelsPerMeter * 0.75;
      const eqPulse = 0.28 + 0.16 * Math.sin(this.simAccumTime * 5);
      this.floorGfx.fillStyle(16769075, eqPulse);
      this.floorGfx.fillRect(centerX - eqHalfW, floorY - 20, eqHalfW * 2, 44);
      this.floorGfx.lineStyle(4, 16769075, 0.95);
      this.floorGfx.lineBetween(centerX, floorY - 28, centerX, floorY + 32);
      for (let m = -6; m <= 6; m++) {
        const tx = this.worldMetersToScreenX(m);
        const isTarget = Math.abs(m) === targetM;
        this.floorGfx.lineStyle(isTarget ? 5 : 2, isTarget ? 16777215 : 7390463, isTarget ? 1 : 0.55);
        this.floorGfx.lineBetween(tx, floorY - (isTarget ? 28 : 14), tx, floorY + (isTarget ? 30 : 16));
      }
      this.floorGfx.fillStyle(16731501, 0.35);
      this.floorGfx.fillRect(leftTargetX - 24, floorY - 24, 24, 50);
      this.floorGfx.lineStyle(5, 16731501, 1);
      this.floorGfx.lineBetween(leftTargetX, floorY - 64, leftTargetX, floorY + 32);
      this.floorGfx.fillStyle(3065087, 0.35);
      this.floorGfx.fillRect(rightTargetX, floorY - 24, 24, 50);
      this.floorGfx.lineStyle(5, 3065087, 1);
      this.floorGfx.lineBetween(rightTargetX, floorY - 64, rightTargetX, floorY + 32);
      for (const s of this.sparkleSeeds) {
        const sx = this.worldMetersToScreenX(s.m);
        if (sx < -20 || sx > this.viewW + 20) continue;
        const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(this.simAccumTime * 3.4 + s.phase));
        const sy = floorY + s.yOff;
        const r = 2 + twinkle * 3.5;
        this.floorGfx.fillStyle(16774824, twinkle * 0.9);
        this.floorGfx.fillRect(sx - r, sy - 1, r * 2, 2);
        this.floorGfx.fillRect(sx - 1, sy - r, 2, r * 2);
      }
    }
    drawRopeAndKnot(knotX, ropeY, leftEndX, rightEndX, absNetForce) {
      this.ropeGfx.clear();
      const overLimit = absNetForce > this.sim.round.maxSafeNetForce;
      const dangerRatio = 1 - this.sim.ropeIntegrity / 100;
      const isSnapped = this.sim.phase === "snapped";
      if (!isSnapped) {
        this.ropeGfx.lineStyle(16, 0, 1);
        this.ropeGfx.lineBetween(leftEndX, ropeY, rightEndX, ropeY);
        this.ropeGfx.lineStyle(10, 13933396, 1);
        this.ropeGfx.lineBetween(leftEndX, ropeY, rightEndX, ropeY);
        this.ropeGfx.lineStyle(2, 8146207, 0.85);
        for (let x = leftEndX + 10; x < rightEndX - 10; x += 14) {
          this.ropeGfx.lineBetween(x - 3, ropeY - 4, x + 3, ropeY + 4);
        }
        const weakHalfW = 54;
        const frayJitter = overLimit ? (Math.random() - 0.5) * (3 + dangerRatio * 7) : 0;
        const segColor = overLimit ? dangerRatio > 0.5 ? 16722507 : 16747546 : 15120494;
        this.ropeGfx.lineStyle(12, segColor, 1);
        this.ropeGfx.lineBetween(knotX - weakHalfW, ropeY + frayJitter, knotX + weakHalfW, ropeY - frayJitter);
        if (overLimit || dangerRatio > 0.05) {
          this.ropeGfx.lineStyle(2, 16765286, 0.95);
          for (let i = -3; i <= 3; i++) {
            const fx = knotX + i * 14;
            const fy = ropeY + (i % 2 === 0 ? -1 : 1) * (9 + dangerRatio * 12);
            this.ropeGfx.lineBetween(fx, ropeY, fx + (Math.random() - 0.5) * 14, fy);
          }
        }
        this.knotSprite.setVisible(true).setPosition(knotX, ropeY + frayJitter * 0.5);
        this.knotSprite.setAngle(overLimit ? (Math.random() - 0.5) * 10 : 0);
      } else {
        const gap = 24 + this.knotSnapOffset;
        const leftTip = knotX - gap;
        const rightTip = knotX + gap;
        this.ropeGfx.lineStyle(16, 0, 1);
        this.ropeGfx.lineBetween(leftEndX, ropeY, leftTip, ropeY + 8);
        this.ropeGfx.lineBetween(rightTip, ropeY + 8, rightEndX, ropeY);
        this.ropeGfx.lineStyle(10, 13933396, 1);
        this.ropeGfx.lineBetween(leftEndX, ropeY, leftTip, ropeY + 8);
        this.ropeGfx.lineBetween(rightTip, ropeY + 8, rightEndX, ropeY);
        for (let a = 0; a < 3; a++) {
          this.ropeGfx.lineStyle(a === 0 ? 4 : 2, a === 0 ? 16777215 : 5108735, 0.95);
          this.ropeGfx.beginPath();
          this.ropeGfx.moveTo(leftTip, ropeY + 8);
          const steps = 6;
          for (let s = 1; s < steps; s++) {
            const t = s / steps;
            const ax = import_phaser.default.Math.Linear(leftTip, rightTip, t);
            const ay = ropeY + 8 + (Math.random() - 0.5) * 34;
            this.ropeGfx.lineTo(ax, ay);
          }
          this.ropeGfx.lineTo(rightTip, ropeY + 8);
          this.ropeGfx.strokePath();
        }
        this.knotSprite.setVisible(false);
      }
    }
    drawLiveVectors(knotX, ropeY, leftForce, rightForce, netForce) {
      this.vectorGfx.clear();
      this.holdBarGfx.clear();
      const showVectors = this.screen === "playing";
      this.leftVecText.setVisible(showVectors);
      this.rightVecText.setVisible(showVectors);
      this.netVecText.setVisible(showVectors);
      this.kinematicsText.setVisible(showVectors);
      if (!showVectors) return;
      const compact = this.viewH < 480;
      const topH = compact ? 58 : 74;
      const dockH = compact ? 92 : 112;
      const minNetY = topH + (compact ? 26 : 58);
      const vecY = Math.max(minNetY + (compact ? 38 : 60), ropeY - (compact ? 74 : 128));
      const maxArrowLen = Math.min(compact ? 130 : 200, this.viewW * 0.22);
      this.leftVecText.setFontSize(compact ? "18px" : "26px");
      this.rightVecText.setFontSize(compact ? "18px" : "26px");
      this.netVecText.setFontSize(compact ? "21px" : "30px");
      this.kinematicsText.setFontSize(compact ? "12px" : "15px");
      const leftLen = Math.min(maxArrowLen, Math.max(26, leftForce * (compact ? 1.3 : 1.9)));
      if (leftForce > 0) {
        this.drawComicArrow(knotX - 36, vecY, knotX - 36 - leftLen, vecY, 16731501, compact ? 10 : 14);
      }
      this.leftVecText.setText(`<- F_left = ${leftForce} N`).setPosition(knotX - 44, vecY - (compact ? 12 : 18));
      const rightLen = Math.min(maxArrowLen, Math.max(26, rightForce * (compact ? 1.3 : 1.9)));
      if (rightForce > 0) {
        this.drawComicArrow(knotX + 36, vecY, knotX + 36 + rightLen, vecY, 3065087, compact ? 10 : 14);
      }
      this.rightVecText.setText(`F_right = ${rightForce} N ->`).setPosition(knotX + 44, vecY - (compact ? 12 : 18));
      const netY = Math.max(minNetY, vecY - (compact ? 40 : 62));
      const isBalanced = netForce === 0;
      const overLimit = Math.abs(netForce) > this.sim.round.maxSafeNetForce;
      if (!isBalanced) {
        const dir = Math.sign(netForce);
        const netLen = Math.min(maxArrowLen * 0.85, Math.max(32, Math.abs(netForce) * (compact ? 1.5 : 2.2)));
        const col = overLimit ? 16722507 : 16769075;
        this.drawComicArrow(knotX, netY + (compact ? 8 : 12), knotX + dir * netLen, netY + (compact ? 8 : 12), col, compact ? 11 : 16);
      }
      const signStr = netForce > 0 ? `+${netForce}` : `${netForce}`;
      const dirLabel = netForce === 0 ? "BALANCED!" : netForce > 0 ? "RIGHT ->" : "<- LEFT";
      const warnSuffix = overLimit ? "  !! SNAP RISK !!" : "";
      this.netVecText.setText(`F_net = ${rightForce} - ${leftForce} = ${signStr} N (${dirLabel})${warnSuffix}`).setColor(overLimit ? "#ff4d6d" : isBalanced ? "#39e65d" : "#ffe033").setPosition(import_phaser.default.Math.Clamp(knotX, 200, this.viewW - 200), netY - (compact ? 2 : 6));
      const vSign = this.sim.velocity >= 0 ? "+" : "";
      const aSign = this.sim.acceleration >= 0 ? "+" : "";
      const kinY = Math.min(this.viewH - dockH - (compact ? 24 : 32), this.floorY + (compact ? 14 : 26));
      this.kinematicsText.setText(`v = ${vSign}${this.sim.velocity.toFixed(1)} m/s   |   a = ${aSign}${this.sim.acceleration.toFixed(1)} m/s\xB2`).setPosition(import_phaser.default.Math.Clamp(knotX, 150, this.viewW - 150), kinY);
      if (this.sim.round.goalType === "balance" && this.sim.phase === "pulling" && this.sim.holdTimer > 0) {
        const pct = import_phaser.default.Math.Clamp(this.sim.holdTimer / this.sim.round.holdSeconds, 0, 1);
        const bw = 140;
        const bh = 12;
        const bx = knotX - bw / 2;
        const by = ropeY - 56;
        this.holdBarGfx.fillStyle(0, 0.85);
        this.holdBarGfx.fillRoundedRect(bx - 2, by - 2, bw + 4, bh + 4, 6);
        this.holdBarGfx.fillStyle(3794525, 1);
        this.holdBarGfx.fillRoundedRect(bx, by, bw * pct, bh, 4);
      }
    }
    drawComicArrow(x1, y1, x2, y2, color, thickness) {
      const dir = x2 >= x1 ? 1 : -1;
      const headLen = 18;
      const shaftEnd = x2 - dir * headLen;
      this.vectorGfx.lineStyle(thickness + 6, 0, 1);
      this.vectorGfx.lineBetween(x1, y1, shaftEnd, y2);
      this.vectorGfx.fillStyle(0, 1);
      this.vectorGfx.fillTriangle(
        x2 + dir * 4,
        y2,
        shaftEnd - dir * 2,
        y2 - (thickness + 6),
        shaftEnd - dir * 2,
        y2 + (thickness + 6)
      );
      this.vectorGfx.lineStyle(thickness, color, 1);
      this.vectorGfx.lineBetween(x1, y1, shaftEnd, y2);
      this.vectorGfx.fillStyle(color, 1);
      this.vectorGfx.fillTriangle(
        x2,
        y2,
        shaftEnd,
        y2 - (thickness + 1),
        shaftEnd,
        y2 + (thickness + 1)
      );
    }
    updateTopHud() {
      this.roundBadgeText.setText(`RD ${this.roundIndex + 1}/${ROUNDS.length}`);
      this.scoreText.setText(`SCORE ${this.score}`);
      this.sparksText.setText(`\u26A1 ${this.saveData.sparks}`);
      this.livesText.setText("\u2665".repeat(Math.max(0, this.lives)));
      this.goalText.setText(this.sim.round.goalLabel);
      const { netForce } = this.sim.getForces();
      const absNet = Math.abs(netForce);
      const maxSafe = this.sim.round.maxSafeNetForce;
      const over = absNet > maxSafe;
      this.tensionLabelText.setText(
        over ? `\u26A0 EXCESSIVE TENSION! ${absNet}N > ${maxSafe}N (ROPE ${Math.ceil(this.sim.ropeIntegrity)}%)` : `SAFE LIMIT: ${maxSafe} N  |  ROPE INTEGRITY: ${Math.ceil(this.sim.ropeIntegrity)}%`
      ).setColor(over ? "#ff5c77" : "#d9f2ff");
      const compact = this.viewH < 480 || this.viewW < 880;
      const barW = compact ? 180 : 240;
      const barH = 7;
      const bx = this.viewW * 0.52 - barW / 2;
      const by = this.tensionLabelText.y + (compact ? 10 : 12);
      const pct = import_phaser.default.Math.Clamp(this.sim.ropeIntegrity / 100, 0, 1);
      const barColor = pct > 0.6 ? 3794525 : pct > 0.3 ? 16758531 : 16722507;
      this.tensionBarGfx.clear();
      this.tensionBarGfx.fillStyle(0, 0.85);
      this.tensionBarGfx.fillRoundedRect(bx - 1, by - 1, barW + 2, barH + 2, 4);
      this.tensionBarGfx.fillStyle(barColor, 1);
      this.tensionBarGfx.fillRoundedRect(bx, by, barW * pct, barH, 3);
    }
    // ---------------------------------------------------------------------------
    // FX HELPERS (SPARKS, TIE SHOCKWAVES, FLOATING COMIC CALLOUTS)
    // ---------------------------------------------------------------------------
    emitSparks(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 90 + Math.random() * 240;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          life: 0.35 + Math.random() * 0.35,
          maxLife: 0.7,
          color,
          size: 3 + Math.random() * 4
        });
      }
    }
    spawnCallout(x, y, label, color) {
      const txt = this.add.text(import_phaser.default.Math.Clamp(x, 150, this.viewW - 150), y, label, {
        fontFamily: "Bangers, sans-serif",
        fontSize: "34px",
        color,
        stroke: "#000000",
        strokeThickness: 7,
        letterSpacing: 1
      }).setOrigin(0.5).setDepth(60).setScrollFactor(0);
      this.callouts.push({ text: txt, vy: -48, life: 1.15, maxLife: 1.15 });
    }
    updateFx(dt) {
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 420 * dt;
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.radius += dt * 440;
        sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.radius >= sw.maxRadius) {
          this.shockwaves.splice(i, 1);
        }
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.life -= dt;
        if (c.life <= 0) {
          c.text.destroy();
          this.callouts.splice(i, 1);
          continue;
        }
        c.text.y += c.vy * dt;
        c.text.setAlpha(Math.min(1, c.life * 2));
      }
    }
    drawFx() {
      this.fxGfx.clear();
      for (const sw of this.shockwaves) {
        this.fxGfx.lineStyle(sw.lineWidth, sw.color, sw.alpha);
        this.fxGfx.strokeCircle(sw.x, sw.y, sw.radius);
      }
      for (const p of this.sparks) {
        const alpha = Math.max(0, p.life / p.maxLife);
        this.fxGfx.fillStyle(p.color, alpha);
        this.fxGfx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    }
    // ---------------------------------------------------------------------------
    // COMIC-BOOK OVERLAYS (TITLE, ROUND RESULT, TURBO SHOP, GAME OVER, VICTORY)
    // ---------------------------------------------------------------------------
    clearOverlay() {
      this.overlayContainer.removeAll(true);
    }
    updateOverlayLayout() {
      if (this.screen === "title") this.renderTitleOverlay();
      else if (this.screen === "shop") this.renderTurboShopOverlay();
    }
    renderTitleOverlay() {
      this.clearOverlay();
      this.hudRoot.setVisible(false);
      this.dockContainer.setVisible(false);
      const cx = this.viewW / 2;
      const cy = this.viewH / 2;
      const compact = this.viewH < 480;
      const scrim = this.add.graphics();
      scrim.fillStyle(396572, 0.56);
      scrim.fillRect(0, 0, this.viewW, this.viewH);
      const cardW = Math.min(580, this.viewW - 40);
      const cardH = compact ? 250 : 320;
      const card = this.add.graphics();
      card.fillStyle(924987, 0.94);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 20);
      card.lineStyle(5, 16769075, 1);
      card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 20);
      const titleTxt = this.add.text(cx, cy - cardH * 0.28, "NET FORCE ARENA", {
        fontFamily: "Bangers, sans-serif",
        fontSize: compact ? "48px" : "64px",
        color: "#ffe033",
        stroke: "#000000",
        strokeThickness: 9,
        letterSpacing: 2
      }).setOrigin(0.5);
      const subTxt = this.add.text(cx, cy - cardH * 0.04, "F_net = F_right - F_left   \u2022   ROBOT TUG-OF-WAR", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: compact ? "14px" : "18px",
        color: "#4dd2ff",
        stroke: "#000000",
        strokeThickness: 4
      }).setOrigin(0.5);
      const hintCopy = isCoarsePointer() ? "Tap bots to deploy on Left or Right, then tap Blow Whistle!" : "Click bots to deploy on Left or Right, then click Blow Whistle (or press SPACE)!";
      const howTxt = this.add.text(cx, cy + cardH * 0.1, hintCopy, {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: compact ? "13px" : "15px",
        color: "#e5f2ff",
        align: "center",
        wordWrap: { width: cardW - 48 }
      }).setOrigin(0.5);
      const btnW = 240;
      const btnH = compact ? 52 : 60;
      const btnY = cy + cardH * 0.31;
      const btnBg = this.add.graphics();
      btnBg.fillStyle(16769075, 1);
      btnBg.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 14);
      btnBg.lineStyle(4, 16777215, 1);
      btnBg.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 14);
      const btnTxt = this.add.text(cx, btnY, "START MATCH!", {
        fontFamily: "Bangers, sans-serif",
        fontSize: compact ? "28px" : "34px",
        color: "#0e172a",
        letterSpacing: 2
      }).setOrigin(0.5);
      const btnZone = this.add.zone(cx, btnY, btnW + 20, btnH + 20).setInteractive({ useHandCursor: true });
      btnZone.on("pointerdown", () => this.startGame());
      this.overlayContainer.add([scrim, card, titleTxt, subTxt, howTxt, btnBg, btnTxt, btnZone]);
      if (this.saveData.highScore > 0) {
        const hsTxt = this.add.text(cx, cy + cardH / 2 + 20, `BEST SCORE: ${this.saveData.highScore}`, {
          fontFamily: "Chakra Petch, sans-serif",
          fontSize: "15px",
          color: "#ffe033",
          stroke: "#000000",
          strokeThickness: 4
        }).setOrigin(0.5);
        this.overlayContainer.add(hsTxt);
      }
      this.overlayContainer.setScrollFactor(0, 0, true);
    }
    renderRoundResultOverlay(heading, body, accentHex, ctaLabel, onCta) {
      this.clearOverlay();
      const cx = this.viewW / 2;
      const cy = this.viewH / 2;
      const compact = this.viewH < 480;
      const cardW = Math.min(520, this.viewW - 40);
      const cardH = compact ? 220 : 260;
      const scrim = this.add.graphics();
      scrim.fillStyle(396572, 0.62);
      scrim.fillRect(0, 0, this.viewW, this.viewH);
      const accentColor = import_phaser.default.Display.Color.HexStringToColor(accentHex).color;
      const card = this.add.graphics();
      card.fillStyle(924987, 0.96);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      card.lineStyle(5, accentColor, 1);
      card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      const hTxt = this.add.text(cx, cy - cardH * 0.27, heading, {
        fontFamily: "Bangers, sans-serif",
        fontSize: compact ? "38px" : "48px",
        color: accentHex,
        stroke: "#000000",
        strokeThickness: 7,
        letterSpacing: 1
      }).setOrigin(0.5);
      const bTxt = this.add.text(cx, cy + 2, body, {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: compact ? "14px" : "16px",
        color: "#ffffff",
        align: "center",
        lineSpacing: 6,
        wordWrap: { width: cardW - 44 }
      }).setOrigin(0.5);
      const btnW = 240;
      const btnH = 50;
      const btnY = cy + cardH * 0.31;
      const btnBg = this.add.graphics();
      btnBg.fillStyle(accentColor, 1);
      btnBg.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
      btnBg.lineStyle(3, 16777215, 1);
      btnBg.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
      const btnTxt = this.add.text(cx, btnY, ctaLabel, {
        fontFamily: "Bangers, sans-serif",
        fontSize: "26px",
        color: "#0b152a",
        letterSpacing: 1
      }).setOrigin(0.5);
      const btnZone = this.add.zone(cx, btnY, btnW + 16, btnH + 16).setInteractive({ useHandCursor: true });
      btnZone.on("pointerdown", () => {
        this.audio.play("sfx_click", 0.7);
        onCta();
      });
      this.overlayContainer.add([scrim, card, hTxt, bTxt, btnBg, btnTxt, btnZone]);
      this.overlayContainer.setScrollFactor(0, 0, true);
    }
    renderTurboShopOverlay() {
      this.screen = "shop";
      this.clearOverlay();
      const cx = this.viewW / 2;
      const cy = this.viewH / 2;
      const compact = this.viewH < 480;
      const cardW = Math.min(620, this.viewW - 32);
      const cardH = compact ? 280 : 340;
      const scrim = this.add.graphics();
      scrim.fillStyle(330778, 0.72);
      scrim.fillRect(0, 0, this.viewW, this.viewH);
      const card = this.add.graphics();
      card.fillStyle(793398, 0.97);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      card.lineStyle(5, 58879, 1);
      card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      const title = this.add.text(cx, cy - cardH / 2 + (compact ? 30 : 38), "TURBO ACTUATOR LAB", {
        fontFamily: "Bangers, sans-serif",
        fontSize: compact ? "32px" : "42px",
        color: "#4df3ff",
        stroke: "#000000",
        strokeThickness: 6,
        letterSpacing: 1
      }).setOrigin(0.5);
      const bankTxt = this.add.text(cx, cy - cardH / 2 + (compact ? 58 : 72), `SPARKS: \u26A1 ${this.saveData.sparks}   \u2022   CURRENT: ${TURBO_TIERS[this.saveData.turboLevel].name}`, {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: compact ? "13px" : "15px",
        color: "#ffe033"
      }).setOrigin(0.5);
      this.overlayContainer.add([scrim, card, title, bankTxt]);
      const tierW = Math.floor((cardW - 56) / 3);
      const tierH = compact ? 124 : 150;
      const tierY = cy + (compact ? 6 : 8);
      for (let lvl = 1; lvl <= 3; lvl++) {
        const tier = TURBO_TIERS[lvl];
        const tx = cx + (lvl - 2) * (tierW + 12);
        const owned = this.saveData.turboLevel >= lvl;
        const isNext = this.saveData.turboLevel === lvl - 1;
        const canBuy = isNext && this.saveData.sparks >= tier.cost;
        const tBg = this.add.graphics();
        tBg.fillStyle(owned ? 1064015 : canBuy ? 1387607 : 1121331, 1);
        tBg.fillRoundedRect(tx - tierW / 2, tierY - tierH / 2, tierW, tierH, 12);
        tBg.lineStyle(3, owned ? 3794525 : canBuy ? 58879 : 3820912, 1);
        tBg.strokeRoundedRect(tx - tierW / 2, tierY - tierH / 2, tierW, tierH, 12);
        const tName = this.add.text(tx, tierY - tierH * 0.3, tier.name, {
          fontFamily: "Bangers, sans-serif",
          fontSize: compact ? "18px" : "21px",
          color: "#ffffff",
          stroke: "#000000",
          strokeThickness: 4
        }).setOrigin(0.5);
        const tDesc = this.add.text(tx, tierY - 2, `+${tier.bonusNewtons} N Surge
${tier.chargeSeconds.toFixed(1)}s Charge`, {
          fontFamily: "Chakra Petch, sans-serif",
          fontSize: compact ? "12px" : "13px",
          color: "#cceeff",
          align: "center"
        }).setOrigin(0.5);
        const statusLabel = owned ? "EQUIPPED" : isNext ? `UNLOCK \u26A1${tier.cost}` : `LOCKED (MK ${lvl - 1})`;
        const statusCol = owned ? "#39e65d" : canBuy ? "#ffe033" : "#7b8fa8";
        const tBtn = this.add.text(tx, tierY + tierH * 0.32, statusLabel, {
          fontFamily: "Chakra Petch, sans-serif",
          fontSize: compact ? "12px" : "14px",
          color: statusCol,
          stroke: "#000000",
          strokeThickness: 3
        }).setOrigin(0.5);
        this.overlayContainer.add([tBg, tName, tDesc, tBtn]);
        if (canBuy) {
          const zone = this.add.zone(tx, tierY, tierW, tierH).setInteractive({ useHandCursor: true });
          zone.on("pointerdown", () => {
            this.saveData.sparks -= tier.cost;
            this.saveData.turboLevel = lvl;
            persistSaveData(this.saveData);
            this.audio.play("sfx_turbo", 0.85);
            this.renderTurboShopOverlay();
          });
          this.overlayContainer.add(zone);
        }
      }
      const nextW = 230;
      const nextH = compact ? 44 : 50;
      const nextY = cy + cardH / 2 - (compact ? 30 : 36);
      const nextBg = this.add.graphics();
      nextBg.fillStyle(16769075, 1);
      nextBg.fillRoundedRect(cx - nextW / 2, nextY - nextH / 2, nextW, nextH, 12);
      nextBg.lineStyle(3, 16777215, 1);
      nextBg.strokeRoundedRect(cx - nextW / 2, nextY - nextH / 2, nextW, nextH, 12);
      const nextTxt = this.add.text(cx, nextY, `START ROUND ${this.roundIndex + 2} \u2192`, {
        fontFamily: "Bangers, sans-serif",
        fontSize: compact ? "22px" : "26px",
        color: "#0e172a",
        letterSpacing: 1
      }).setOrigin(0.5);
      const nextZone = this.add.zone(cx, nextY, nextW + 16, nextH + 16).setInteractive({ useHandCursor: true });
      nextZone.on("pointerdown", () => {
        this.audio.play("sfx_click", 0.7);
        this.roundIndex = Math.min(ROUNDS.length - 1, this.roundIndex + 1);
        this.screen = "playing";
        this.clearOverlay();
        this.loadCurrentRound();
      });
      this.overlayContainer.add([nextBg, nextTxt, nextZone]);
      this.overlayContainer.setScrollFactor(0, 0, true);
    }
    showGameOverOverlay() {
      this.screen = "gameover";
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      persistSaveData(this.saveData);
      this.renderRoundResultOverlay(
        "MATCH OVER!",
        `FINAL SCORE: ${this.score}   |   BEST: ${this.saveData.highScore}
MASTER BALANCED & UNBALANCED FORCES TO WIN!`,
        "#ff5c77",
        "PLAY AGAIN",
        () => this.startGame()
      );
    }
    showVictoryOverlay() {
      this.screen = "victory";
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      persistSaveData(this.saveData);
      this.renderRoundResultOverlay(
        "ARENA CHAMPION!",
        `ALL ${ROUNDS.length} ROUNDS CONQUERED!
FINAL SCORE: ${this.score}   |   BEST: ${this.saveData.highScore}`,
        "#ffe033",
        "PLAY AGAIN",
        () => this.startGame()
      );
    }
    // ---------------------------------------------------------------------------
    // KEYBOARD & HARDWARE GAMEPAD INPUT
    // ---------------------------------------------------------------------------
    bindKeyboard() {
      if (!this.input.keyboard) return;
      this.input.keyboard.on("keydown", (ev) => {
        this.audio.unlockAndStartBgm();
        if (this.screen === "title" && (ev.code === "Space" || ev.code === "Enter")) {
          this.startGame();
          return;
        }
        if (this.screen !== "playing") return;
        switch (ev.code) {
          case "Space":
          case "Enter":
            this.triggerWhistle();
            break;
          case "KeyT":
            this.triggerTurbo();
            break;
          case "KeyC":
          case "Backspace": {
            const removed = this.sim.clearUnlockedBots();
            if (removed > 0) {
              this.audio.play("sfx_remove", 0.65);
              this.syncBotVisuals();
            }
            break;
          }
          case "Digit1":
            this.deployBot("left", "bot_10n");
            break;
          case "Digit2":
            this.deployBot("left", "bot_20n");
            break;
          case "Digit3":
            this.deployBot("left", "bot_30n");
            break;
          case "Digit4":
            this.deployBot("left", "bot_50n");
            break;
          case "KeyQ":
          case "Digit7":
            this.deployBot("right", "bot_10n");
            break;
          case "KeyW":
          case "Digit8":
            this.deployBot("right", "bot_20n");
            break;
          case "KeyE":
          case "Digit9":
            this.deployBot("right", "bot_30n");
            break;
          case "KeyR":
          case "Digit0":
            this.deployBot("right", "bot_50n");
            break;
        }
      });
    }
    pollHardwareGamepad() {
      if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const pressed = (idx) => {
        const curr = Boolean(pad.buttons[idx]?.pressed);
        const prev = Boolean(this.padPrevButtons[idx]);
        return curr && !prev;
      };
      if (this.screen === "title" && (pressed(0) || pressed(9))) {
        this.startGame();
      } else if (this.screen === "playing") {
        if (pressed(0) || pressed(9)) this.triggerWhistle();
        if (pressed(3)) this.triggerTurbo();
        if (pressed(4)) this.deployBot("left", "bot_20n");
        if (pressed(5)) this.deployBot("right", "bot_20n");
        if (pressed(1)) {
          if (this.sim.clearUnlockedBots() > 0) this.syncBotVisuals();
        }
      }
      this.padPrevButtons = pad.buttons.map((b) => Boolean(b?.pressed));
    }
    // ---------------------------------------------------------------------------
    // WINDOW.GAME DETERMINISTIC TEST & DEBUG HANDLE
    // ---------------------------------------------------------------------------
    getStateSnapshot() {
      const { leftForce, rightForce, netForce } = this.sim.getForces();
      return {
        screen: this.screen === "victory" ? "gameover" : this.screen,
        phase: this.sim.phase,
        score: this.score,
        lives: this.lives,
        round: this.roundIndex + 1,
        totalRounds: ROUNDS.length,
        sparks: this.saveData.sparks,
        turboLevel: this.saveData.turboLevel,
        turboCharge: Number(this.sim.turboCharge.toFixed(2)),
        turboActive: this.sim.turboActive,
        leftForce,
        rightForce,
        netForce,
        maxSafeNetForce: this.sim.round.maxSafeNetForce,
        ropeIntegrity: Math.round(this.sim.ropeIntegrity),
        knotMeters: Number(this.sim.knotMeters.toFixed(2)),
        velocity: Number(this.sim.velocity.toFixed(2)),
        acceleration: Number(this.sim.acceleration.toFixed(2)),
        player: {
          x: Math.round(this.knotSprite?.x ?? this.viewW / 2),
          y: Math.round(this.knotSprite?.y ?? this.ropeY)
        }
      };
    }
    registerWindowHandle() {
      const scene = this;
      window.game = {
        get state() {
          return scene.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.stepSimulation(dt);
          }
          scene.renderArena(dt);
        },
        pause() {
          scene.isPaused = true;
        },
        resume() {
          scene.isPaused = false;
        },
        startGame() {
          scene.startGame();
        },
        deployBot(side, typeId) {
          return scene.deployBot(side, typeId);
        },
        triggerWhistle() {
          scene.triggerWhistle();
        },
        triggerTurbo() {
          return scene.triggerTurbo();
        }
      };
    }
  };

  // src/scenes/BootScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser2.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const barW = Math.min(360, width * 0.65);
      const barH = 22;
      const cx = width / 2;
      const cy = height / 2;
      this.add.rectangle(cx, cy, width, height, 857641);
      const title = this.add.text(cx, cy - 48, "NET FORCE ARENA", {
        fontFamily: "Bangers, sans-serif",
        fontSize: "42px",
        color: "#ffe033",
        stroke: "#000000",
        strokeThickness: 6
      }).setOrigin(0.5);
      const frame = this.add.rectangle(cx, cy + 12, barW + 8, barH + 8, 0).setStrokeStyle(3, 3725823);
      const fill = this.add.rectangle(cx - barW / 2, cy + 12, 4, barH, 16769075).setOrigin(0, 0.5);
      this.load.on("progress", (val) => {
        fill.width = Math.max(4, barW * val);
      });
      this.load.once("complete", () => {
        title.destroy();
        frame.destroy();
        fill.destroy();
      });
      this.load.image("arena_bg", "assets/backgrounds/arena_bg.png");
      this.load.image("coach", "assets/sprites/coach.png");
      this.load.image("bot_10n", "assets/sprites/bot_10n.png");
      this.load.image("bot_20n", "assets/sprites/bot_20n.png");
      this.load.image("bot_30n", "assets/sprites/bot_30n.png");
      this.load.image("bot_50n", "assets/sprites/bot_50n.png");
      this.load.image("knot_emblem", "assets/sprites/knot_emblem.png");
      this.load.spritesheet("coach_whistle_sheet", "assets/sprites/coach_whistle_anim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("bot_10n_pull_sheet", "assets/sprites/bot_10n_pull_anim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("bot_20n_pull_sheet", "assets/sprites/bot_20n_pull_anim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("bot_30n_pull_sheet", "assets/sprites/bot_30n_pull_anim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("bot_50n_pull_sheet", "assets/sprites/bot_50n_pull_anim_2x2.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.audio("bgm_arena", "assets/audio/bgm_arena.mp3");
      this.load.audio("sfx_whistle", "assets/audio/sfx_whistle.wav");
      this.load.audio("sfx_deploy", "assets/audio/sfx_deploy.wav");
      this.load.audio("sfx_remove", "assets/audio/sfx_remove.wav");
      this.load.audio("sfx_creak", "assets/audio/sfx_creak.wav");
      this.load.audio("sfx_snap", "assets/audio/sfx_snap.wav");
      this.load.audio("sfx_turbo", "assets/audio/sfx_turbo.wav");
      this.load.audio("sfx_shockwave", "assets/audio/sfx_shockwave.wav");
      this.load.audio("sfx_win", "assets/audio/sfx_win.wav");
      this.load.audio("sfx_lose", "assets/audio/sfx_lose.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
    }
    create() {
      this.createAnimations();
      const startArena = () => {
        this.scene.start("ArenaScene");
      };
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 400))
        ]).then(startArena);
      } else {
        startArena();
      }
    }
    createAnimations() {
      if (!this.anims.exists("coach_whistle")) {
        this.anims.create({
          key: "coach_whistle",
          frames: this.anims.generateFrameNumbers("coach_whistle_sheet", { start: 0, end: 27 }),
          frameRate: 12,
          repeat: 0
        });
      }
      if (!this.anims.exists("coach_idle")) {
        this.anims.create({
          key: "coach_idle",
          frames: this.anims.generateFrameNumbers("coach_whistle_sheet", { start: 0, end: 9 }),
          frameRate: 8,
          repeat: -1,
          yoyo: true
        });
      }
      if (!this.anims.exists("bot_10n_pull")) {
        this.anims.create({
          key: "bot_10n_pull",
          frames: this.anims.generateFrameNumbers("bot_10n_pull_sheet", { start: 4, end: 18 }),
          frameRate: 11,
          repeat: -1,
          yoyo: true
        });
      }
      if (!this.anims.exists("bot_20n_pull")) {
        this.anims.create({
          key: "bot_20n_pull",
          frames: this.anims.generateFrameNumbers("bot_20n_pull_sheet", { start: 4, end: 18 }),
          frameRate: 11,
          repeat: -1,
          yoyo: true
        });
      }
      if (!this.anims.exists("bot_30n_pull")) {
        this.anims.create({
          key: "bot_30n_pull",
          frames: this.anims.generateFrameNumbers("bot_30n_pull_sheet", { start: 4, end: 18 }),
          frameRate: 10,
          repeat: -1,
          yoyo: true
        });
      }
      if (!this.anims.exists("bot_50n_pull")) {
        this.anims.create({
          key: "bot_50n_pull",
          frames: this.anims.generateFrameNumbers("bot_50n_pull_sheet", { start: 0, end: 3 }),
          frameRate: 8,
          repeat: -1,
          yoyo: true
        });
      }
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
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#0d1629",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, ArenaScene],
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
  new import_phaser3.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXlxRXhIMy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQXJlbmFTY2VuZS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvcGh5c2ljcy50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9Cb290U2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXJlbmFTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0FyZW5hU2NlbmUnO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcblxuLyoqXG4gKiBQYXRjaCBQaGFzZXIgNCBUaWxlU3ByaXRlIGhhcmR3YXJlLXJlcGVhdCBVVnMgc28gTElORUFSX01JUE1BUF9MSU5FQVJcbiAqIGRvZXMgbm90IGZsYXNoIDEtMnB4IHNlYW1zIGFjcm9zcyBzY3JvbGxpbmcgdGlsZSBib3JkZXJzLlxuICovXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIGJhY2tncm91bmRDb2xvcjogJyMwZDE2MjknLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBBcmVuYVNjZW5lXSxcbiAgY2FsbGJhY2tzOiB7XG4gICAgcG9zdEJvb3Q6IChnYW1lOiBQaGFzZXIuR2FtZSkgPT4ge1xuICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0sXG4gIH0sXG59O1xuXG5uZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBCT1RfQ0FUQUxPRywgQk9UX09SREVSLCBST1VORFMsIFRVUkJPX1RJRVJTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IFR1Z1BoeXNpY3NTaW0gfSBmcm9tICcuLi9waHlzaWNzJztcbmltcG9ydCB7XG4gIERFRkFVTFRfU0FWRSxcbiAgaXNDb2Fyc2VQb2ludGVyLFxuICBsb2FkU2F2ZURhdGEsXG4gIHBlcnNpc3RTYXZlRGF0YSxcbiAgcmVnaXN0ZXJBdXRvU2F2ZSxcbiAgdmlicmF0ZUxpZ2h0LFxufSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBCb3RUeXBlSWQsXG4gIERlcGxveWVkQm90LFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgU2F2ZURhdGEsXG4gIFNpZGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEJvdFZpc3VhbCB7XG4gIHVpZDogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgYmFkZ2VCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBiYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBjb2lsR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGJhc2VTY2FsZTogbnVtYmVyO1xuICBzaWRlOiBTaWRlO1xuICB0eXBlSWQ6IEJvdFR5cGVJZDtcbiAgbG9ja2VkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgRWxlY3RyaWNTcGFyayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU2hvY2t3YXZlUmluZyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGxpbmVXaWR0aDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdDYWxsb3V0IHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5jb25zdCBCT1RfT1BBUVVFX0hFSUdIVDogUmVjb3JkPEJvdFR5cGVJZCwgbnVtYmVyPiA9IHtcbiAgYm90XzEwbjogMjQ4LFxuICBib3RfMjBuOiAyMjcsXG4gIGJvdF8zMG46IDI4OCxcbiAgYm90XzUwbjogMzIwLFxufTtcblxuZXhwb3J0IGNsYXNzIEFyZW5hU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSA9IG5ldyBUdWdQaHlzaWNzU2ltKCk7XG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb0NvbnRyb2xsZXI7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcm91bmRJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNpbUFjY3VtVGltZSA9IDA7XG5cbiAgLy8gV29ybGQgJiBjYW1lcmEgbGF5b3V0IG1ldHJpY3NcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgZmxvb3JZID0gNDcwO1xuICBwcml2YXRlIHJvcGVZID0gNDEwO1xuICBwcml2YXRlIHBpeGVsc1Blck1ldGVyID0gNzY7XG4gIHByaXZhdGUgY2FtZXJhV29ybGRYID0gMDtcblxuICAvLyBXb3JsZCBsYXllcnNcbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBmbG9vckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByb3BlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHZlY3RvckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBDb2FjaCAmIENlbnRlciBLbm90XG4gIHByaXZhdGUgY29hY2hTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGNvYWNoV2hpc3RsZUdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUga25vdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBrbm90U25hcE9mZnNldCA9IDA7XG5cbiAgLy8gVmVjdG9yIGxhYmVscyAod29ybGQtYW5jaG9yZWQpXG4gIHByaXZhdGUgbGVmdFZlY1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByaWdodFZlY1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBuZXRWZWNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUga2luZW1hdGljc1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBob2xkQmFyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIC8vIERlcGxveWVkIGJvdCB2aXN1YWxzXG4gIHByaXZhdGUgYm90VmlzdWFscyA9IG5ldyBNYXA8bnVtYmVyLCBCb3RWaXN1YWw+KCk7XG5cbiAgLy8gUGFydGljbGVzICYgRlhcbiAgcHJpdmF0ZSBzcGFya3M6IEVsZWN0cmljU3BhcmtbXSA9IFtdO1xuICBwcml2YXRlIHNob2Nrd2F2ZXM6IFNob2Nrd2F2ZVJpbmdbXSA9IFtdO1xuICBwcml2YXRlIGNhbGxvdXRzOiBGbG9hdGluZ0NhbGxvdXRbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrbGVTZWVkczogQXJyYXk8eyBtOiBudW1iZXI7IHlPZmY6IG51bWJlcjsgcGhhc2U6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIHNoYWtlVGltZXIgPSAwO1xuICBwcml2YXRlIHNoYWtlSW50ZW5zaXR5ID0gMDtcblxuICAvLyBIVUQgY29udGFpbmVycyAoc2NyZWVuLXNwYWNlLCBzY3JvbGxGYWN0b3IgMClcbiAgcHJpdmF0ZSBodWRSb290ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0b3BIdWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcm91bmRCYWRnZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzcGFya3NUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGl2ZXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZ29hbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0ZW5zaW9uTGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGVuc2lvbkJhckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIGhpbnRCYW5uZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoaW50QmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEJvdHRvbSBDb250cm9sIERvY2tcbiAgcHJpdmF0ZSBkb2NrQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBkb2NrQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGVmdERvY2tUaXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJpZ2h0RG9ja1RpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZG9ja0JvdEJ1dHRvbnM6IEFycmF5PHtcbiAgICBzaWRlOiBTaWRlO1xuICAgIHR5cGVJZDogQm90VHlwZUlkO1xuICAgIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIGljb246IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgem9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIH0+ID0gW107XG5cbiAgLy8gQ2VudGVyIGFjdGlvbiBidXR0b25zXG4gIHByaXZhdGUgd2hpc3RsZUJ0bkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgd2hpc3RsZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdoaXN0bGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgd2hpc3RsZUJ0blpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICBwcml2YXRlIHR1cmJvQnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0dXJib0J0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHR1cmJvQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR1cmJvQnRuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuXG4gIHByaXZhdGUgY2xlYXJCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNsZWFyQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2xlYXJCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2xlYXJCdG5ab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgLy8gT3ZlcmxheXMgKFRpdGxlLCBSb3VuZCBFbmQsIFNob3AsIEdhbWUgT3ZlciAvIFZpY3RvcnkpXG4gIHByaXZhdGUgb3ZlcmxheUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVQdWxzZSA9IDA7XG5cbiAgLy8gR2FtZXBhZCBwb2xsaW5nIHN0YXRlXG4gIHByaXZhdGUgcGFkUHJldkJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQXJlbmFTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zaW1BY2N1bVRpbWUgPSAwO1xuICAgIHRoaXMuY2FtZXJhV29ybGRYID0gMDtcbiAgICB0aGlzLmtub3RTbmFwT2Zmc2V0ID0gMDtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSAwO1xuICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSAwO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5zaG9ja3dhdmVzID0gW107XG4gICAgdGhpcy5jYWxsb3V0cyA9IFtdO1xuICAgIHRoaXMuYm90VmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMuZG9ja0JvdEJ1dHRvbnMgPSBbXTtcbiAgICB0aGlzLnBhZFByZXZCdXR0b25zID0gW107XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgQXVkaW9Db250cm9sbGVyKHRoaXMsIGZhbHNlKTtcblxuICAgIC8vIFByZS1nZW5lcmF0ZSBzcGFya2xlIHNlZWRzIGFsb25nIHRoZSBmbG9vclxuICAgIHRoaXMuc3BhcmtsZVNlZWRzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNDsgaSsrKSB7XG4gICAgICB0aGlzLnNwYXJrbGVTZWVkcy5wdXNoKHtcbiAgICAgICAgbTogLTYuNSArIChpIC8gMzMpICogMTMuMCxcbiAgICAgICAgeU9mZjogKGkgJSAzIC0gMSkgKiAxOCxcbiAgICAgICAgcGhhc2U6IGkgKiAwLjczLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5idWlsZFdvcmxkKCk7XG4gICAgdGhpcy5idWlsZEh1ZCgpO1xuICAgIHRoaXMuYnVpbGRPdmVybGF5Q29udGFpbmVyKCk7XG5cbiAgICAvLyBMb2FkIGluaXRpYWwgcm91bmQgaW4gYmFja2dyb3VuZCBzbyBsaXZlIHdvcmxkIGlzIGFuaW1hdGVkIGJlaGluZCBUaXRsZSBTY3JlZW5cbiAgICB0aGlzLnNpbS5sb2FkUm91bmQoUk9VTkRTWzBdLCB0aGlzLnNhdmVEYXRhLnR1cmJvTGV2ZWwpO1xuICAgIHRoaXMuc3luY0JvdFZpc3VhbHMoKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy5sYXlvdXRBbGwodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcblxuICAgIC8vIEtleWJvYXJkIGNvbnRyb2xzXG4gICAgdGhpcy5iaW5kS2V5Ym9hcmQoKTtcblxuICAgIC8vIEZpcnN0IGdlc3R1cmUgYXVkaW8gdW5sb2NrXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfSk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHN0YXRlIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICAgIGxvYWRTYXZlRGF0YSgpLnRoZW4oKGxvYWRlZCkgPT4ge1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IGxvYWRlZDtcbiAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQobG9hZGVkLm11dGVkKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMucmVuZGVyVGl0bGVPdmVybGF5KCk7XG4gICAgICB9XG4gICAgICB0aGlzLnNwYXJrc1RleHQ/LnNldFRleHQoYFx1MjZBMSAke3RoaXMuc2F2ZURhdGEuc3BhcmtzfWApO1xuICAgIH0pO1xuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoe1xuICAgICAgLi4udGhpcy5zYXZlRGF0YSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgaGlnaGVzdFJvdW5kOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hlc3RSb3VuZCwgdGhpcy5yb3VuZEluZGV4ICsgMSksXG4gICAgICBtdXRlZDogdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgfSkpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCB0aGlzLmhhbmRsZVNodXRkb3duLCB0aGlzKTtcblxuICAgIC8vIFNob3cgVGl0bGUgT3ZlcmxheSBvdmVyIGxpdmUgYW5pbWF0ZWQgYXJlbmFcbiAgICB0aGlzLnJlbmRlclRpdGxlT3ZlcmxheSgpO1xuXG4gICAgLy8gUmVnaXN0ZXIgd2luZG93LmdhbWUgaGFuZGxlXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTaHV0ZG93bigpOiB2b2lkIHtcbiAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpO1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5hdWRpbz8uZGVzdHJveSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3lzIHx8ICF0aGlzLnN5cy5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgdGhpcy5sYXlvdXRBbGwoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gV09STEQgQ09OU1RSVUNUSU9OXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICBwcml2YXRlIGJ1aWxkV29ybGQoKTogdm9pZCB7XG4gICAgdGhpcy5iZ1RpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIDEyODAsIDcyMCwgJ2FyZW5hX2JnJykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDApO1xuXG4gICAgdGhpcy5mbG9vckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5jb2FjaFdoaXN0bGVHbG93ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMuY29hY2hTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSgwLCAwLCAnY29hY2hfd2hpc3RsZV9zaGVldCcsIDApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCg5KTtcbiAgICBpZiAodGhpcy5hbmltcy5leGlzdHMoJ2NvYWNoX2lkbGUnKSkge1xuICAgICAgdGhpcy5jb2FjaFNwcml0ZS5wbGF5KCdjb2FjaF9pZGxlJyk7XG4gICAgfVxuXG4gICAgdGhpcy5yb3BlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5rbm90U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2tub3RfZW1ibGVtJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxNik7XG5cbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNSk7XG4gICAgdGhpcy52ZWN0b3JHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI2KTtcbiAgICB0aGlzLmhvbGRCYXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI3KTtcblxuICAgIGNvbnN0IHZlY1N0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnQmFuZ2Vycywgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIHN0cm9rZTogJyMwMDAwMDAnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgbGV0dGVyU3BhY2luZzogMSxcbiAgICB9O1xuXG4gICAgdGhpcy5sZWZ0VmVjVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHsgLi4udmVjU3R5bGUsIGNvbG9yOiAnI2ZmNmI2YicgfSkuc2V0T3JpZ2luKDEsIDEpLnNldERlcHRoKDI4KTtcbiAgICB0aGlzLnJpZ2h0VmVjVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHsgLi4udmVjU3R5bGUsIGNvbG9yOiAnIzRkZDJmZicgfSkuc2V0T3JpZ2luKDAsIDEpLnNldERlcHRoKDI4KTtcbiAgICB0aGlzLm5ldFZlY1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0JhbmdlcnMsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzMwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmUwMzMnLFxuICAgICAgICBzdHJva2U6ICcjMDAwMDAwJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA3LFxuICAgICAgICBsZXR0ZXJTcGFjaW5nOiAxLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldERlcHRoKDI5KTtcblxuICAgIHRoaXMua2luZW1hdGljc1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwYzE2MmJlMCcsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTAsIHk6IDQgfSxcbiAgICAgICAgc3Ryb2tlOiAnIzAwMDAwMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgIC5zZXREZXB0aCgyOSk7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gSFVEICYgQ09OVFJPTCBET0NLIENPTlNUUlVDVElPTlxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgcHJpdmF0ZSBidWlsZEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFJvb3QgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNDApO1xuICAgIHRoaXMudG9wSHVkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnRlbnNpb25CYXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaGludEJhbm5lckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMucm91bmRCYWRnZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdSRCAxLzgnLCB7XG4gICAgICBmb250RmFtaWx5OiAnQmFuZ2Vycywgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgY29sb3I6ICcjZmZlMDMzJyxcbiAgICAgIHN0cm9rZTogJyMwMDAwMDAnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgIH0pLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTQ09SRSAwJywge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIHN0cm9rZTogJyMwMDAwMDAnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH0pLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5zcGFya3NUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUyNkExIDAnLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBjb2xvcjogJyM0ZGQyZmYnLFxuICAgICAgc3Ryb2tlOiAnIzAwMDAwMCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfSkuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmxpdmVzVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MjY2NVx1MjY2NVx1MjY2NScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmNTI3NycsXG4gICAgICBzdHJva2U6ICcjMDAwMDAwJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICB9KS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuZ29hbFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnQmFuZ2Vycywgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIzcHgnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIHN0cm9rZTogJyMwMDAwMDAnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgbGV0dGVyU3BhY2luZzogMSxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50ZW5zaW9uTGFiZWxUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUk9QRSBTQUZFIExJTUlUOiA0MCBOJywge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgY29sb3I6ICcjZDlmMmZmJyxcbiAgICAgIHN0cm9rZTogJyMwMDAwMDAnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmhpbnRCYW5uZXJUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6ICcjZmZmNmMyJyxcbiAgICAgIHN0cm9rZTogJyMwMDAwMDAnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU0ZYIE9OJywge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIHN0cm9rZTogJyMwMDAwMDAnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNzQsIDQ0KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5tdXRlQnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBuZXh0ID0gIXRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgICAgdGhpcy5hdWRpby5zZXRNdXRlZChuZXh0KTtcbiAgICAgIHRoaXMuc2F2ZURhdGEubXV0ZWQgPSBuZXh0O1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgICBpZiAoIW5leHQpIHRoaXMuYXVkaW8ucGxheSgnc2Z4X2NsaWNrJywgMC42KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkUm9vdC5hZGQoW1xuICAgICAgdGhpcy50b3BIdWRHZngsXG4gICAgICB0aGlzLnRlbnNpb25CYXJHZngsXG4gICAgICB0aGlzLmhpbnRCYW5uZXJCZyxcbiAgICAgIHRoaXMucm91bmRCYWRnZVRleHQsXG4gICAgICB0aGlzLnNjb3JlVGV4dCxcbiAgICAgIHRoaXMuc3BhcmtzVGV4dCxcbiAgICAgIHRoaXMubGl2ZXNUZXh0LFxuICAgICAgdGhpcy5nb2FsVGV4dCxcbiAgICAgIHRoaXMudGVuc2lvbkxhYmVsVGV4dCxcbiAgICAgIHRoaXMuaGludEJhbm5lclRleHQsXG4gICAgICB0aGlzLm11dGVCdG5CZyxcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQsXG4gICAgICB0aGlzLm11dGVCdG5ab25lLFxuICAgIF0pO1xuXG4gICAgLy8gQm90dG9tIERvY2tcbiAgICB0aGlzLmRvY2tDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNDIpO1xuICAgIHRoaXMuZG9ja0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmxlZnREb2NrVGl0bGUgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdcdTIxOTAgREVQTE9ZIExFRlQgQk9UUycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdCYW5nZXJzLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBjb2xvcjogJyNmZjdiN2InLFxuICAgICAgc3Ryb2tlOiAnIzAwMDAwMCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICBsZXR0ZXJTcGFjaW5nOiAxLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnJpZ2h0RG9ja1RpdGxlID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnREVQTE9ZIFJJR0hUIEJPVFMgXHUyMTkyJywge1xuICAgICAgZm9udEZhbWlseTogJ0JhbmdlcnMsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgIGNvbG9yOiAnIzVjZTFmZicsXG4gICAgICBzdHJva2U6ICcjMDAwMDAwJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIGxldHRlclNwYWNpbmc6IDEsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuZG9ja0NvbnRhaW5lci5hZGQoW3RoaXMuZG9ja0JnLCB0aGlzLmxlZnREb2NrVGl0bGUsIHRoaXMucmlnaHREb2NrVGl0bGVdKTtcblxuICAgIC8vIENyZWF0ZSA0IExlZnQgKyA0IFJpZ2h0IGJvdCBkZXBsb3kgYnV0dG9uc1xuICAgIGZvciAoY29uc3Qgc2lkZSBvZiBbJ2xlZnQnLCAncmlnaHQnXSBhcyBTaWRlW10pIHtcbiAgICAgIGZvciAoY29uc3QgdHlwZUlkIG9mIEJPVF9PUkRFUikge1xuICAgICAgICBjb25zdCBlbnRyeSA9IEJPVF9DQVRBTE9HW3R5cGVJZF07XG4gICAgICAgIGNvbnN0IGJ0bkMgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIC0xMCwgZW50cnkudGV4dHVyZUtleSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgICAgaWYgKHNpZGUgPT09ICdyaWdodCcpIGljb24uc2V0RmxpcFgodHJ1ZSk7XG5cbiAgICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDIwLCBgKyR7ZW50cnkuZm9yY2V9IE5gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0JhbmdlcnMsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDAwMDAwJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgICAgY29uc3Qgem9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNzIsIDY4KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICAgIHpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLmRlcGxveUJvdChzaWRlLCB0eXBlSWQpO1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiBidG5DLFxuICAgICAgICAgICAgc2NhbGVYOiAwLjksXG4gICAgICAgICAgICBzY2FsZVk6IDAuOSxcbiAgICAgICAgICAgIGR1cmF0aW9uOiA2NSxcbiAgICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGJ0bkMuYWRkKFtiZywgaWNvbiwgbGFiZWwsIHpvbmVdKTtcbiAgICAgICAgdGhpcy5kb2NrQ29udGFpbmVyLmFkZChidG5DKTtcbiAgICAgICAgdGhpcy5kb2NrQm90QnV0dG9ucy5wdXNoKHsgc2lkZSwgdHlwZUlkLCBjb250YWluZXI6IGJ0bkMsIGJnLCBpY29uLCBsYWJlbCwgem9uZSB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDZW50ZXIgV2hpc3RsZSBCdXR0b25cbiAgICB0aGlzLndoaXN0bGVCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy53aGlzdGxlQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMud2hpc3RsZUJ0blRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdCTE9XIFdISVNUTEUhJywge1xuICAgICAgZm9udEZhbWlseTogJ0JhbmdlcnMsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgIGNvbG9yOiAnIzBlMTcyYScsXG4gICAgICBzdHJva2U6ICcjZmZmN2NjJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMixcbiAgICAgIGxldHRlclNwYWNpbmc6IDEsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLndoaXN0bGVCdG5ab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxNzIsIDQ4KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy53aGlzdGxlQnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnRyaWdnZXJXaGlzdGxlKCk7XG4gICAgfSk7XG4gICAgdGhpcy53aGlzdGxlQnRuQ29udGFpbmVyLmFkZChbdGhpcy53aGlzdGxlQnRuQmcsIHRoaXMud2hpc3RsZUJ0blRleHQsIHRoaXMud2hpc3RsZUJ0blpvbmVdKTtcbiAgICB0aGlzLmRvY2tDb250YWluZXIuYWRkKHRoaXMud2hpc3RsZUJ0bkNvbnRhaW5lcik7XG5cbiAgICAvLyBUdXJibyBBY3R1YXRvciBCdXR0b25cbiAgICB0aGlzLnR1cmJvQnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMudHVyYm9CdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50dXJib0J0blRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdUVVJCTyBMT0NLRUQnLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogJyNhOGQ4ZmYnLFxuICAgICAgc3Ryb2tlOiAnIzAwMDAwMCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnR1cmJvQnRuWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMTA4LCAzNikuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMudHVyYm9CdG5ab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudHJpZ2dlclR1cmJvKCk7XG4gICAgfSk7XG4gICAgdGhpcy50dXJib0J0bkNvbnRhaW5lci5hZGQoW3RoaXMudHVyYm9CdG5CZywgdGhpcy50dXJib0J0blRleHQsIHRoaXMudHVyYm9CdG5ab25lXSk7XG4gICAgdGhpcy5kb2NrQ29udGFpbmVyLmFkZCh0aGlzLnR1cmJvQnRuQ29udGFpbmVyKTtcblxuICAgIC8vIENsZWFyIEJvdHMgQnV0dG9uXG4gICAgdGhpcy5jbGVhckJ0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmNsZWFyQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuY2xlYXJCdG5UZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnQ0xFQVInLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgc3Ryb2tlOiAnIzAwMDAwMCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmNsZWFyQnRuWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNjYsIDM2KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5jbGVhckJ0blpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgcmVtb3ZlZCA9IHRoaXMuc2ltLmNsZWFyVW5sb2NrZWRCb3RzKCk7XG4gICAgICBpZiAocmVtb3ZlZCA+IDApIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfcmVtb3ZlJywgMC42NSk7XG4gICAgICAgIHRoaXMuc3luY0JvdFZpc3VhbHMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmNsZWFyQnRuQ29udGFpbmVyLmFkZChbdGhpcy5jbGVhckJ0bkJnLCB0aGlzLmNsZWFyQnRuVGV4dCwgdGhpcy5jbGVhckJ0blpvbmVdKTtcbiAgICB0aGlzLmRvY2tDb250YWluZXIuYWRkKHRoaXMuY2xlYXJCdG5Db250YWluZXIpO1xuXG4gICAgdGhpcy5odWRSb290LnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgICB0aGlzLmRvY2tDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZE92ZXJsYXlDb250YWluZXIoKTogdm9pZCB7XG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDgwKTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIFJFU1BPTlNJVkUgTEFZT1VUIChEZXNrdG9wIDEyODB4NzIwLCBFZGl0b3IgfjgyMHB4LCBQaG9uZSBMYW5kc2NhcGUgODQ0eDM5MClcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIHByaXZhdGUgbGF5b3V0QWxsKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDMwMCwgaCk7XG5cbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy52aWV3SCA8IDQ4MCB8fCB0aGlzLnZpZXdXIDwgODgwO1xuICAgIGNvbnN0IGRvY2tIID0gY29tcGFjdCA/IDkyIDogMTEyO1xuICAgIGNvbnN0IHRvcEggPSBjb21wYWN0ID8gNTggOiA3NDtcblxuICAgIC8vIEJhY2tncm91bmQgZmlsbHMgdmlld3BvcnQgcHJlc2VydmluZyBmdWxsIGFyZW5hIGhlaWdodFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh0aGlzLnZpZXdIIC8gMTAyNCwgdGhpcy52aWV3VyAvIDIwNDgpO1xuICAgIHRoaXMuYmdUaWxlLnNldFBvc2l0aW9uKDAsIDApO1xuICAgIHRoaXMuYmdUaWxlLnNldFNpemUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0VGlsZVNjYWxlKGJnU2NhbGUsIGJnU2NhbGUpO1xuXG4gICAgLy8gQXJlbmEgZmxvb3IgYW5kIHJvcGUgbGluZXMgc2l0IGNsZWFubHkgYmV0d2VlbiBUb3AgSFVEIGFuZCBCb3R0b20gRG9ja1xuICAgIGNvbnN0IHBsYXlUb3AgPSB0b3BIICsgKGNvbXBhY3QgPyAyNiA6IDM0KTtcbiAgICBjb25zdCBwbGF5Qm90dG9tID0gdGhpcy52aWV3SCAtIGRvY2tIIC0gKGNvbXBhY3QgPyAxMCA6IDE4KTtcbiAgICBjb25zdCBwbGF5SCA9IE1hdGgubWF4KDE1MCwgcGxheUJvdHRvbSAtIHBsYXlUb3ApO1xuXG4gICAgdGhpcy5mbG9vclkgPSBwbGF5VG9wICsgcGxheUggKiAwLjg0O1xuICAgIHRoaXMucm9wZVkgPSB0aGlzLmZsb29yWSAtIHBsYXlIICogMC4xNTU7XG4gICAgdGhpcy5waXhlbHNQZXJNZXRlciA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudmlld1cgLyAxNC41LCA0NCwgODgpO1xuXG4gICAgLy8gU2NhbGUgY29hY2ggJiBrbm90IHByb3BvcnRpb25hbGx5XG4gICAgY29uc3QgY29hY2hUYXJnZXRIID0gUGhhc2VyLk1hdGguQ2xhbXAocGxheUggKiAwLjU2LCA4NiwgMTc1KTtcbiAgICB0aGlzLmNvYWNoU3ByaXRlLnNldFNjYWxlKGNvYWNoVGFyZ2V0SCAvIDMxOCk7XG5cbiAgICBjb25zdCBrbm90VGFyZ2V0SCA9IFBoYXNlci5NYXRoLkNsYW1wKHBsYXlIICogMC4yMiwgNDIsIDc0KTtcbiAgICB0aGlzLmtub3RTcHJpdGUuc2V0U2NhbGUoa25vdFRhcmdldEggLyAyNDgpO1xuXG4gICAgLy8gVXBkYXRlIHRvcCBIVUQgYmFyXG4gICAgdGhpcy50b3BIdWRHZnguY2xlYXIoKTtcbiAgICB0aGlzLnRvcEh1ZEdmeC5maWxsU3R5bGUoMHgwYjE1MmEsIDAuOSk7XG4gICAgdGhpcy50b3BIdWRHZnguZmlsbFJlY3QoMCwgMCwgdGhpcy52aWV3VywgdG9wSCk7XG4gICAgdGhpcy50b3BIdWRHZngubGluZVN0eWxlKDMsIDB4MzhkOWZmLCAxKTtcbiAgICB0aGlzLnRvcEh1ZEdmeC5saW5lQmV0d2VlbigwLCB0b3BILCB0aGlzLnZpZXdXLCB0b3BIKTtcblxuICAgIC8vIExlYXZlIHRvcC1sZWZ0IGJyZWF0aGluZyByb29tIG9uIHBob25lcyAoZm9yIGhvc3QgcGxheSBtZW51KVxuICAgIGNvbnN0IGxlZnRQYWQgPSBjb21wYWN0ID8gNTIgOiAxODtcbiAgICB0aGlzLnJvdW5kQmFkZ2VUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxOXB4JyA6ICcyNHB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0UGFkLCB0b3BIICogMC4zNCk7XG4gICAgdGhpcy5zY29yZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRQYWQsIHRvcEggKiAwLjcyKTtcbiAgICB0aGlzLnNwYXJrc1RleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRQYWQgKyAoY29tcGFjdCA/IDk0IDogMTEyKSwgdG9wSCAqIDAuNzIpO1xuICAgIHRoaXMubGl2ZXNUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNXB4JyA6ICcxOHB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0UGFkICsgKGNvbXBhY3QgPyA4NiA6IDEwNCksIHRvcEggKiAwLjM0KTtcblxuICAgIC8vIENlbnRlciBHb2FsICsgVGVuc2lvbiBiYXJcbiAgICB0aGlzLmdvYWxUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxOHB4JyA6ICcyM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC41MiwgdG9wSCAqIDAuMyk7XG4gICAgdGhpcy50ZW5zaW9uTGFiZWxUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC41MiwgdG9wSCAqIDAuNjQpO1xuXG4gICAgLy8gTXV0ZSBidXR0b24gdG9wLXJpZ2h0XG4gICAgY29uc3QgbXV0ZVcgPSBjb21wYWN0ID8gNjIgOiA3NDtcbiAgICBjb25zdCBtdXRlSCA9IGNvbXBhY3QgPyAzNiA6IDQyO1xuICAgIGNvbnN0IG11dGVYID0gdGhpcy52aWV3VyAtIDE0IC0gbXV0ZVcgLyAyO1xuICAgIGNvbnN0IG11dGVZID0gdG9wSCAvIDI7XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRQb3NpdGlvbihtdXRlWCwgbXV0ZVkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuICAgIHRoaXMubXV0ZUJ0blpvbmUuc2V0UG9zaXRpb24obXV0ZVgsIG11dGVZKS5zZXRTaXplKG11dGVXLCBNYXRoLm1heCg0NCwgbXV0ZUgpKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcblxuICAgIC8vIEhpbnQgYmFubmVyIGp1c3QgYmVsb3cgdG9wIEhVRFxuICAgIGNvbnN0IGhpbnRZID0gdG9wSCArIChjb21wYWN0ID8gMTQgOiAxOCk7XG4gICAgdGhpcy5oaW50QmFubmVyVGV4dC5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgaGludFkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuICAgIHRoaXMucmVkcmF3SGludEJhbm5lcigpO1xuXG4gICAgLy8gQm90dG9tIENvbnRyb2wgRG9ja1xuICAgIGNvbnN0IGRvY2tZID0gdGhpcy52aWV3SCAtIGRvY2tIO1xuICAgIHRoaXMuZG9ja0JnLmNsZWFyKCk7XG4gICAgdGhpcy5kb2NrQmcuZmlsbFN0eWxlKDB4MGIxNTJhLCAwLjk0KTtcbiAgICB0aGlzLmRvY2tCZy5maWxsUmVjdCgwLCBkb2NrWSwgdGhpcy52aWV3VywgZG9ja0gpO1xuICAgIHRoaXMuZG9ja0JnLmxpbmVTdHlsZSg0LCAweGZmZTAzMywgMSk7XG4gICAgdGhpcy5kb2NrQmcubGluZUJldHdlZW4oMCwgZG9ja1ksIHRoaXMudmlld1csIGRvY2tZKTtcblxuICAgIGNvbnN0IGNlbnRlckh1YlcgPSBjb21wYWN0ID8gMTg2IDogMjMyO1xuICAgIGNvbnN0IHNpZGVBcmVhVyA9IE1hdGgubWF4KDE4MCwgKHRoaXMudmlld1cgLSBjZW50ZXJIdWJXIC0gMjQpIC8gMik7XG4gICAgY29uc3QgYnRuR2FwID0gY29tcGFjdCA/IDUgOiA4O1xuICAgIGNvbnN0IGJ0blcgPSBNYXRoLm1pbihjb21wYWN0ID8gNjQgOiA4NCwgTWF0aC5mbG9vcigoc2lkZUFyZWFXIC0gYnRuR2FwICogNSkgLyA0KSk7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA1NiA6IDcwO1xuICAgIGNvbnN0IGJ0blJvd1kgPSBkb2NrWSArIGRvY2tIIC0gYnRuSCAvIDIgLSAoY29tcGFjdCA/IDYgOiA4KTtcbiAgICBjb25zdCB0aXRsZVkgPSBkb2NrWSArIChjb21wYWN0ID8gMTQgOiAxNyk7XG5cbiAgICBjb25zdCBsZWZ0Q2VudGVyWCA9IHNpZGVBcmVhVyAvIDIgKyA4O1xuICAgIGNvbnN0IHJpZ2h0Q2VudGVyWCA9IHRoaXMudmlld1cgLSBzaWRlQXJlYVcgLyAyIC0gODtcblxuICAgIHRoaXMubGVmdERvY2tUaXRsZS5zZXRQb3NpdGlvbihsZWZ0Q2VudGVyWCwgdGl0bGVZKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnKTtcbiAgICB0aGlzLnJpZ2h0RG9ja1RpdGxlLnNldFBvc2l0aW9uKHJpZ2h0Q2VudGVyWCwgdGl0bGVZKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnKTtcblxuICAgIGNvbnN0IHRvdGFsUm93VyA9IGJ0blcgKiA0ICsgYnRuR2FwICogMztcbiAgICBjb25zdCBsZWZ0U3RhcnRYID0gbGVmdENlbnRlclggLSB0b3RhbFJvd1cgLyAyICsgYnRuVyAvIDI7XG4gICAgY29uc3QgcmlnaHRTdGFydFggPSByaWdodENlbnRlclggLSB0b3RhbFJvd1cgLyAyICsgYnRuVyAvIDI7XG5cbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgdGhpcy5kb2NrQm90QnV0dG9ucykge1xuICAgICAgY29uc3QgaWR4ID0gQk9UX09SREVSLmluZGV4T2YoaXRlbS50eXBlSWQpO1xuICAgICAgY29uc3QgYnggPSAoaXRlbS5zaWRlID09PSAnbGVmdCcgPyBsZWZ0U3RhcnRYIDogcmlnaHRTdGFydFgpICsgaWR4ICogKGJ0blcgKyBidG5HYXApO1xuICAgICAgaXRlbS5jb250YWluZXIuc2V0UG9zaXRpb24oYngsIGJ0blJvd1kpO1xuXG4gICAgICBjb25zdCBhY2NlbnQgPSBpdGVtLnNpZGUgPT09ICdsZWZ0JyA/IDB4ZmY0ZDZkIDogMHgyZWM0ZmY7XG4gICAgICBpdGVtLmJnLmNsZWFyKCk7XG4gICAgICBpdGVtLmJnLmZpbGxTdHlsZSgweDE2MjY0NiwgMSk7XG4gICAgICBpdGVtLmJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTApO1xuICAgICAgaXRlbS5iZy5saW5lU3R5bGUoMywgYWNjZW50LCAxKTtcbiAgICAgIGl0ZW0uYmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDEwKTtcblxuICAgICAgY29uc3QgaWNvbk1heEggPSBidG5IICogMC41NjtcbiAgICAgIGNvbnN0IHNyY0ggPSBCT1RfT1BBUVVFX0hFSUdIVFtpdGVtLnR5cGVJZF07XG4gICAgICBpdGVtLmljb24uc2V0U2NhbGUoaWNvbk1heEggLyBzcmNIKS5zZXRQb3NpdGlvbigwLCAtYnRuSCAqIDAuMTQpO1xuICAgICAgaXRlbS5sYWJlbFxuICAgICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNnB4JyA6ICcyMHB4JylcbiAgICAgICAgLnNldFBvc2l0aW9uKDAsIGJ0bkggKiAwLjI4KTtcbiAgICAgIGl0ZW0uem9uZS5zZXRTaXplKE1hdGgubWF4KDQ0LCBidG5XKSwgTWF0aC5tYXgoNDQsIGJ0bkgpKTtcbiAgICB9XG5cbiAgICAvLyBDZW50ZXIgQWN0aW9uIEh1YlxuICAgIGNvbnN0IGh1YlggPSB0aGlzLnZpZXdXIC8gMjtcbiAgICBjb25zdCB3aGlzdGxlVyA9IGNvbXBhY3QgPyAxNjggOiAyMDY7XG4gICAgY29uc3Qgd2hpc3RsZUggPSBjb21wYWN0ID8gNDIgOiA0ODtcbiAgICB0aGlzLndoaXN0bGVCdG5Db250YWluZXIuc2V0UG9zaXRpb24oaHViWCwgZG9ja1kgKyAoY29tcGFjdCA/IDI2IDogMzIpKTtcbiAgICB0aGlzLndoaXN0bGVCdG5ab25lLnNldFNpemUod2hpc3RsZVcsIE1hdGgubWF4KDQ0LCB3aGlzdGxlSCkpO1xuICAgIHRoaXMud2hpc3RsZUJ0blRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcyMHB4JyA6ICcyNHB4Jyk7XG5cbiAgICBjb25zdCBzdWJSb3dZID0gZG9ja1kgKyBkb2NrSCAtIChjb21wYWN0ID8gMjIgOiAyNik7XG4gICAgY29uc3QgdHVyYm9XID0gY29tcGFjdCA/IDEwMiA6IDEyNjtcbiAgICBjb25zdCBjbGVhclcgPSBjb21wYWN0ID8gNjAgOiA3MjtcbiAgICBjb25zdCBzdWJIID0gY29tcGFjdCA/IDMyIDogMzY7XG4gICAgdGhpcy50dXJib0J0bkNvbnRhaW5lci5zZXRQb3NpdGlvbihodWJYIC0gY2xlYXJXIC8gMiAtIDQsIHN1YlJvd1kpO1xuICAgIHRoaXMudHVyYm9CdG5ab25lLnNldFNpemUodHVyYm9XLCBNYXRoLm1heCg0NCwgc3ViSCkpO1xuICAgIHRoaXMudHVyYm9CdG5UZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuXG4gICAgdGhpcy5jbGVhckJ0bkNvbnRhaW5lci5zZXRQb3NpdGlvbihodWJYICsgdHVyYm9XIC8gMiArIDQsIHN1YlJvd1kpO1xuICAgIHRoaXMuY2xlYXJCdG5ab25lLnNldFNpemUoY2xlYXJXLCBNYXRoLm1heCg0NCwgc3ViSCkpO1xuICAgIHRoaXMuY2xlYXJCdG5UZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuXG4gICAgdGhpcy5yZWRyYXdBY3Rpb25CdXR0b25zKCk7XG4gICAgdGhpcy5yZXNjYWxlQm90VmlzdWFscygpO1xuICAgIHRoaXMudXBkYXRlT3ZlcmxheUxheW91dCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5tdXRlQnRuQmcgfHwgIXRoaXMubXV0ZUJ0blRleHQpIHJldHVybjtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtdXRlZCA/ICdTRlggT0ZGJyA6ICdTRlggT04nKTtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy52aWV3SCA8IDQ4MCB8fCB0aGlzLnZpZXdXIDwgODgwO1xuICAgIGNvbnN0IHcgPSBjb21wYWN0ID8gNjIgOiA3NDtcbiAgICBjb25zdCBoID0gY29tcGFjdCA/IDM0IDogNDA7XG4gICAgY29uc3QgeCA9IHRoaXMubXV0ZUJ0blRleHQueDtcbiAgICBjb25zdCB5ID0gdGhpcy5tdXRlQnRuVGV4dC55O1xuICAgIHRoaXMubXV0ZUJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFN0eWxlKG11dGVkID8gMHgzYjFkMmUgOiAweDE2MzE0ZiwgMSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KHggLSB3IC8gMiwgeSAtIGggLyAyLCB3LCBoLCA4KTtcbiAgICB0aGlzLm11dGVCdG5CZy5saW5lU3R5bGUoMiwgbXV0ZWQgPyAweGZmNWM3NyA6IDB4MzhkOWZmLCAxKTtcbiAgICB0aGlzLm11dGVCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCh4IC0gdyAvIDIsIHkgLSBoIC8gMiwgdywgaCwgOCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0hpbnRCYW5uZXIoKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMudmlld0ggPCA0ODA7XG4gICAgY29uc3Qgc2hvdyA9XG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICB0aGlzLnNpbS5waGFzZSA9PT0gJ3NldHVwJyAmJlxuICAgICAgIWNvbXBhY3QgJiZcbiAgICAgIEJvb2xlYW4odGhpcy5zaW0ucm91bmQ/LmhpbnQpO1xuICAgIHRoaXMuaGludEJhbm5lckJnLnNldFZpc2libGUoc2hvdyk7XG4gICAgdGhpcy5oaW50QmFubmVyVGV4dC5zZXRWaXNpYmxlKHNob3cpO1xuICAgIGlmICghc2hvdykgcmV0dXJuO1xuXG4gICAgdGhpcy5oaW50QmFubmVyVGV4dC5zZXRUZXh0KHRoaXMuc2ltLnJvdW5kLmhpbnQpO1xuICAgIGNvbnN0IHBhZFggPSAxODtcbiAgICBjb25zdCBidyA9IE1hdGgubWluKHRoaXMudmlld1cgLSAzMiwgdGhpcy5oaW50QmFubmVyVGV4dC53aWR0aCArIHBhZFggKiAyKTtcbiAgICBjb25zdCBiaCA9IHRoaXMuaGludEJhbm5lclRleHQuaGVpZ2h0ICsgODtcbiAgICB0aGlzLmhpbnRCYW5uZXJCZy5jbGVhcigpO1xuICAgIHRoaXMuaGludEJhbm5lckJnLmZpbGxTdHlsZSgweDBiMTUyYSwgMC44NCk7XG4gICAgdGhpcy5oaW50QmFubmVyQmcuZmlsbFJvdW5kZWRSZWN0KHRoaXMudmlld1cgLyAyIC0gYncgLyAyLCB0aGlzLmhpbnRCYW5uZXJUZXh0LnkgLSBiaCAvIDIsIGJ3LCBiaCwgMTIpO1xuICAgIHRoaXMuaGludEJhbm5lckJnLmxpbmVTdHlsZSgyLCAweGZmZTAzMywgMC45KTtcbiAgICB0aGlzLmhpbnRCYW5uZXJCZy5zdHJva2VSb3VuZGVkUmVjdCh0aGlzLnZpZXdXIC8gMiAtIGJ3IC8gMiwgdGhpcy5oaW50QmFubmVyVGV4dC55IC0gYmggLyAyLCBidywgYmgsIDEyKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3QWN0aW9uQnV0dG9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy52aWV3SCA8IDQ4MCB8fCB0aGlzLnZpZXdXIDwgODgwO1xuICAgIGNvbnN0IHdXID0gY29tcGFjdCA/IDE2OCA6IDIwNjtcbiAgICBjb25zdCB3SCA9IGNvbXBhY3QgPyA0MiA6IDQ4O1xuXG4gICAgY29uc3QgY2FuQmxvdyA9IHRoaXMuc2ltLnBoYXNlID09PSAnc2V0dXAnO1xuICAgIGNvbnN0IGlzUHVsbGluZyA9IHRoaXMuc2ltLnBoYXNlID09PSAncHVsbGluZyc7XG5cbiAgICB0aGlzLndoaXN0bGVCdG5CZy5jbGVhcigpO1xuICAgIGNvbnN0IGZpbGxDb2wgPSBjYW5CbG93ID8gMHhmZmUwMzMgOiBpc1B1bGxpbmcgPyAweDI1Yzk3YSA6IDB4NGI1YzdhO1xuICAgIGNvbnN0IHN0cm9rZUNvbCA9IGNhbkJsb3cgPyAweGZmZmZmZiA6IDB4MGIxNTJhO1xuICAgIHRoaXMud2hpc3RsZUJ0bkJnLmZpbGxTdHlsZShmaWxsQ29sLCAxKTtcbiAgICB0aGlzLndoaXN0bGVCdG5CZy5maWxsUm91bmRlZFJlY3QoLXdXIC8gMiwgLXdIIC8gMiwgd1csIHdILCAxMik7XG4gICAgdGhpcy53aGlzdGxlQnRuQmcubGluZVN0eWxlKDMsIHN0cm9rZUNvbCwgMSk7XG4gICAgdGhpcy53aGlzdGxlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXdXIC8gMiwgLXdIIC8gMiwgd1csIHdILCAxMik7XG5cbiAgICBpZiAoY2FuQmxvdykge1xuICAgICAgdGhpcy53aGlzdGxlQnRuVGV4dC5zZXRUZXh0KCdCTE9XIFdISVNUTEUhJykuc2V0Q29sb3IoJyMwZTE3MmEnKTtcbiAgICB9IGVsc2UgaWYgKGlzUHVsbGluZykge1xuICAgICAgY29uc3QgcmVtID0gTWF0aC5tYXgoMCwgdGhpcy5zaW0ucm91bmQudGltZUxpbWl0U2Vjb25kcyAtIHRoaXMuc2ltLmVsYXBzZWRQdWxsVGltZSk7XG4gICAgICB0aGlzLndoaXN0bGVCdG5UZXh0LnNldFRleHQoYFBVTExJTkcgJHtyZW0udG9GaXhlZCgxKX1zYCkuc2V0Q29sb3IoJyNmZmZmZmYnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy53aGlzdGxlQnRuVGV4dC5zZXRUZXh0KCdST1VORCBPVkVSJykuc2V0Q29sb3IoJyNkMGRjZjAnKTtcbiAgICB9XG5cbiAgICAvLyBUdXJibyBCdXR0b25cbiAgICBjb25zdCB0VyA9IGNvbXBhY3QgPyAxMDIgOiAxMjY7XG4gICAgY29uc3QgdEggPSBjb21wYWN0ID8gMzAgOiAzNDtcbiAgICB0aGlzLnR1cmJvQnRuQmcuY2xlYXIoKTtcbiAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2F2ZURhdGEudHVyYm9MZXZlbCA+IDA7XG4gICAgY29uc3QgcmVhZHkgPSB1bmxvY2tlZCAmJiB0aGlzLnNpbS50dXJib0NoYXJnZSA+PSAxLjAgJiYgIXRoaXMuc2ltLnR1cmJvQWN0aXZlO1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuc2ltLnR1cmJvQWN0aXZlO1xuXG4gICAgdGhpcy50dXJib0J0bkJnLmZpbGxTdHlsZShhY3RpdmUgPyAweDAwZTVmZiA6IHJlYWR5ID8gMHgwYjRjOGMgOiAweDE4MjUzZCwgMSk7XG4gICAgdGhpcy50dXJib0J0bkJnLmZpbGxSb3VuZGVkUmVjdCgtdFcgLyAyLCAtdEggLyAyLCB0VywgdEgsIDgpO1xuICAgIGlmICh1bmxvY2tlZCAmJiAhYWN0aXZlKSB7XG4gICAgICBjb25zdCBmaWxsVyA9IE1hdGgubWF4KDAsICh0VyAtIDYpICogdGhpcy5zaW0udHVyYm9DaGFyZ2UpO1xuICAgICAgdGhpcy50dXJib0J0bkJnLmZpbGxTdHlsZSgweDAwYzhmZiwgcmVhZHkgPyAwLjkgOiAwLjQ1KTtcbiAgICAgIHRoaXMudHVyYm9CdG5CZy5maWxsUm91bmRlZFJlY3QoLXRXIC8gMiArIDMsIC10SCAvIDIgKyAzLCBmaWxsVywgdEggLSA2LCA1KTtcbiAgICB9XG4gICAgdGhpcy50dXJib0J0bkJnLmxpbmVTdHlsZSgyLCBhY3RpdmUgfHwgcmVhZHkgPyAweDcwZjVmZiA6IDB4M2I1MzdhLCAxKTtcbiAgICB0aGlzLnR1cmJvQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXRXIC8gMiwgLXRIIC8gMiwgdFcsIHRILCA4KTtcblxuICAgIGlmICghdW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudHVyYm9CdG5UZXh0LnNldFRleHQoJ1RVUkJPIExPQ0tFRCcpLnNldENvbG9yKCcjN2I5M2I4Jyk7XG4gICAgfSBlbHNlIGlmIChhY3RpdmUpIHtcbiAgICAgIHRoaXMudHVyYm9CdG5UZXh0LnNldFRleHQoJ1RVUkJPIFNVUkdFIScpLnNldENvbG9yKCcjMDQxNjI5Jyk7XG4gICAgfSBlbHNlIGlmIChyZWFkeSkge1xuICAgICAgY29uc3QgYm9udXMgPSBUVVJCT19USUVSU1t0aGlzLnNhdmVEYXRhLnR1cmJvTGV2ZWxdLmJvbnVzTmV3dG9ucztcbiAgICAgIHRoaXMudHVyYm9CdG5UZXh0LnNldFRleHQoYFRVUkJPICske2JvbnVzfU5gKS5zZXRDb2xvcignI2ZmZmZmZicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR1cmJvQnRuVGV4dC5zZXRUZXh0KGBDSEFSR0UgJHtNYXRoLmZsb29yKHRoaXMuc2ltLnR1cmJvQ2hhcmdlICogMTAwKX0lYCkuc2V0Q29sb3IoJyNiNWU5ZmYnKTtcbiAgICB9XG5cbiAgICAvLyBDbGVhciBCdXR0b25cbiAgICBjb25zdCBjVyA9IGNvbXBhY3QgPyA2MCA6IDcyO1xuICAgIGNvbnN0IGNIID0gY29tcGFjdCA/IDMwIDogMzQ7XG4gICAgdGhpcy5jbGVhckJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5jbGVhckJ0bkJnLmZpbGxTdHlsZSgweDJkMWUzYiwgMSk7XG4gICAgdGhpcy5jbGVhckJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtY1cgLyAyLCAtY0ggLyAyLCBjVywgY0gsIDgpO1xuICAgIHRoaXMuY2xlYXJCdG5CZy5saW5lU3R5bGUoMiwgMHhmZjZiOGIsIDEpO1xuICAgIHRoaXMuY2xlYXJCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtY1cgLyAyLCAtY0ggLyAyLCBjVywgY0gsIDgpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIEJPVCBERVBMT1lNRU5UICYgVklTVUFMIFNZTkNcbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIHB1YmxpYyBkZXBsb3lCb3Qoc2lkZTogU2lkZSwgdHlwZUlkOiBCb3RUeXBlSWQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGJvdCA9IHRoaXMuc2ltLmRlcGxveUJvdChzaWRlLCB0eXBlSWQpO1xuICAgIGlmICghYm90KSB7XG4gICAgICB0aGlzLnNwYXduQ2FsbG91dChcbiAgICAgICAgdGhpcy52aWV3VyAvIDIsXG4gICAgICAgIHRoaXMucm9wZVkgLSA5MCxcbiAgICAgICAgJ01BWCA1IEJPVFMgUEVSIFNJREUhJyxcbiAgICAgICAgJyNmZjdiN2InXG4gICAgICApO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9kZXBsb3knLCAwLjcyLCAwLjk0ICsgTWF0aC5yYW5kb20oKSAqIDAuMTQpO1xuICAgIHZpYnJhdGVMaWdodCgxMik7XG4gICAgdGhpcy5zeW5jQm90VmlzdWFscygpO1xuICAgIHRoaXMudXBkYXRlVG9wSHVkKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZUJvdEJ5VWlkKHVpZDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5zaW0ucmVtb3ZlQm90KHVpZCkpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3JlbW92ZScsIDAuNyk7XG4gICAgICB2aWJyYXRlTGlnaHQoMTApO1xuICAgICAgdGhpcy5zeW5jQm90VmlzdWFscygpO1xuICAgICAgdGhpcy51cGRhdGVUb3BIdWQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEJvdERpc3BsYXlTY2FsZSh0eXBlSWQ6IEJvdFR5cGVJZCk6IG51bWJlciB7XG4gICAgY29uc3QgcGxheUggPSBNYXRoLm1heCgxNTAsIHRoaXMuZmxvb3JZIC0gMTAwKTtcbiAgICBjb25zdCByZWZIID0gUGhhc2VyLk1hdGguQ2xhbXAocGxheUggKiAwLjQ0LCA3MiwgMTM0KTtcbiAgICBjb25zdCBkZXNpcmVkSCA9IHJlZkggKiBCT1RfQ0FUQUxPR1t0eXBlSWRdLmRpc3BsYXlIZWlnaHRSYXRpbztcbiAgICByZXR1cm4gZGVzaXJlZEggLyBCT1RfT1BBUVVFX0hFSUdIVFt0eXBlSWRdO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNjYWxlQm90VmlzdWFscygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLmJvdFZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIHZpcy5iYXNlU2NhbGUgPSB0aGlzLmdldEJvdERpc3BsYXlTY2FsZSh2aXMudHlwZUlkKTtcbiAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUodmlzLmJhc2VTY2FsZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQm90VmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVVaWRzID0gbmV3IFNldCh0aGlzLnNpbS5ib3RzLm1hcCgoYikgPT4gYi51aWQpKTtcblxuICAgIC8vIERlc3Ryb3kgcmVtb3ZlZCB2aXN1YWxzXG4gICAgZm9yIChjb25zdCBbdWlkLCB2aXNdIG9mIHRoaXMuYm90VmlzdWFscy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlVWlkcy5oYXModWlkKSkge1xuICAgICAgICB2aXMuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5ib3RWaXN1YWxzLmRlbGV0ZSh1aWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBuZXcgdmlzdWFsc1xuICAgIGZvciAoY29uc3QgYm90IG9mIHRoaXMuc2ltLmJvdHMpIHtcbiAgICAgIGlmICh0aGlzLmJvdFZpc3VhbHMuaGFzKGJvdC51aWQpKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGVudHJ5ID0gQk9UX0NBVEFMT0dbYm90LnR5cGVJZF07XG4gICAgICBjb25zdCBiYXNlU2NhbGUgPSB0aGlzLmdldEJvdERpc3BsYXlTY2FsZShib3QudHlwZUlkKTtcblxuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIHRoaXMuZmxvb3JZKS5zZXREZXB0aCgxNCk7XG4gICAgICBjb25zdCBjb2lsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5zcHJpdGUoMCwgMCwgZW50cnkudGV4dHVyZUtleSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAgIC5zZXRTY2FsZShiYXNlU2NhbGUpO1xuXG4gICAgICBpZiAoYm90LnNpZGUgPT09ICdyaWdodCcpIHtcbiAgICAgICAgc3ByaXRlLnNldEZsaXBYKHRydWUpO1xuICAgICAgfVxuXG4gICAgICAvLyBPdmVyc2l6ZWQgY29taWMgTmV3dG9uIGJhZGdlIGFib3ZlIGVhY2ggYm90XG4gICAgICBjb25zdCBiYWRnZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGJhZGdlTGFiZWwgPSBib3QubG9ja2VkID8gYEZJWEVEICR7Ym90LmZvcmNlfSBOYCA6IGAke2JvdC5mb3JjZX0gTmA7XG4gICAgICBjb25zdCBiYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBiYWRnZUxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0JhbmdlcnMsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDAwMDAwJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICAgICAgbGV0dGVyU3BhY2luZzogMSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGJ3ID0gTWF0aC5tYXgoNjYsIGJhZGdlVGV4dC53aWR0aCArIDIwKTtcbiAgICAgIGNvbnN0IGJoID0gMzA7XG4gICAgICBjb25zdCBiYWRnZVkgPSAtQk9UX09QQVFVRV9IRUlHSFRbYm90LnR5cGVJZF0gKiBiYXNlU2NhbGUgLSAyNDtcbiAgICAgIGJhZGdlVGV4dC5zZXRQb3NpdGlvbigwLCBiYWRnZVkpO1xuXG4gICAgICBiYWRnZUJnLmZpbGxTdHlsZShib3Quc2lkZSA9PT0gJ2xlZnQnID8gMHhkNjI4MzkgOiAweDAwNzdjYywgMSk7XG4gICAgICBiYWRnZUJnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCBiYWRnZVkgLSBiaCAvIDIsIGJ3LCBiaCwgOSk7XG4gICAgICBiYWRnZUJnLmxpbmVTdHlsZSgzLCBib3QubG9ja2VkID8gMHhmZmUwMzMgOiAweGZmZmZmZiwgMSk7XG4gICAgICBiYWRnZUJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIGJhZGdlWSAtIGJoIC8gMiwgYncsIGJoLCA5KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbY29pbEdmeCwgc3ByaXRlLCBiYWRnZUJnLCBiYWRnZVRleHRdKTtcblxuICAgICAgaWYgKCFib3QubG9ja2VkKSB7XG4gICAgICAgIHNwcml0ZS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICAgIHNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5yZW1vdmVCb3RCeVVpZChib3QudWlkKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFBvcC1pbiBhbmltYXRpb25cbiAgICAgIGNvbnRhaW5lci5zZXRTY2FsZSgwLjIpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgICBzY2FsZVg6IDEsXG4gICAgICAgIHNjYWxlWTogMSxcbiAgICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcblxuICAgICAgdGhpcy5ib3RWaXN1YWxzLnNldChib3QudWlkLCB7XG4gICAgICAgIHVpZDogYm90LnVpZCxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGJhZGdlQmcsXG4gICAgICAgIGJhZGdlVGV4dCxcbiAgICAgICAgY29pbEdmeCxcbiAgICAgICAgYmFzZVNjYWxlLFxuICAgICAgICBzaWRlOiBib3Quc2lkZSxcbiAgICAgICAgdHlwZUlkOiBib3QudHlwZUlkLFxuICAgICAgICBsb2NrZWQ6IGJvdC5sb2NrZWQsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUJvdEFuaW1hdGlvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQm90QW5pbWF0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBwdWxsaW5nID0gdGhpcy5zaW0ucGhhc2UgPT09ICdwdWxsaW5nJztcbiAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLmJvdFZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IGVudHJ5ID0gQk9UX0NBVEFMT0dbdmlzLnR5cGVJZF07XG4gICAgICBpZiAocHVsbGluZykge1xuICAgICAgICBpZiAodmlzLnNwcml0ZS5hbmltcy5jdXJyZW50QW5pbT8ua2V5ICE9PSBlbnRyeS5hbmltS2V5ICYmIHRoaXMuYW5pbXMuZXhpc3RzKGVudHJ5LmFuaW1LZXkpKSB7XG4gICAgICAgICAgdmlzLnNwcml0ZS5wbGF5KGVudHJ5LmFuaW1LZXkpO1xuICAgICAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUodmlzLmJhc2VTY2FsZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmICh2aXMuc3ByaXRlLmFuaW1zLmlzUGxheWluZykge1xuICAgICAgICAgIHZpcy5zcHJpdGUuc3RvcCgpO1xuICAgICAgICB9XG4gICAgICAgIGlmICh2aXMuc3ByaXRlLnRleHR1cmUua2V5ICE9PSBlbnRyeS50ZXh0dXJlS2V5KSB7XG4gICAgICAgICAgdmlzLnNwcml0ZS5zZXRUZXh0dXJlKGVudHJ5LnRleHR1cmVLZXkpO1xuICAgICAgICB9XG4gICAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUodmlzLmJhc2VTY2FsZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIEdBTUVQTEFZIEFDVElPTlMgKFdISVNUTEUsIFRVUkJPLCBTVEFSVCwgUk9VTkRTKVxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfY2xpY2snLCAwLjcpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucm91bmRJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5jbGVhck92ZXJsYXkoKTtcbiAgICB0aGlzLmxvYWRDdXJyZW50Um91bmQoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEN1cnJlbnRSb3VuZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjb25maWcgPSBST1VORFNbdGhpcy5yb3VuZEluZGV4XSA/PyBST1VORFNbMF07XG4gICAgdGhpcy5zaW0ubG9hZFJvdW5kKGNvbmZpZywgdGhpcy5zYXZlRGF0YS50dXJib0xldmVsKTtcbiAgICB0aGlzLmtub3RTbmFwT2Zmc2V0ID0gMDtcbiAgICB0aGlzLmNhbWVyYVdvcmxkWCA9IHRoaXMuc2ltLmtub3RNZXRlcnMgKiB0aGlzLnBpeGVsc1Blck1ldGVyICogMC40O1xuICAgIHRoaXMuc3luY0JvdFZpc3VhbHMoKTtcbiAgICB0aGlzLnVwZGF0ZVRvcEh1ZCgpO1xuICAgIHRoaXMucmVkcmF3SGludEJhbm5lcigpO1xuICAgIHRoaXMucmVkcmF3QWN0aW9uQnV0dG9ucygpO1xuICAgIHRoaXMuaHVkUm9vdC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuZG9ja0NvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJXaGlzdGxlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnNpbS5zdGFydFB1bGwoKSkgcmV0dXJuO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfd2hpc3RsZScsIDAuODUpO1xuICAgIHZpYnJhdGVMaWdodCgyNSk7XG4gICAgaWYgKHRoaXMuYW5pbXMuZXhpc3RzKCdjb2FjaF93aGlzdGxlJykpIHtcbiAgICAgIHRoaXMuY29hY2hTcHJpdGUucGxheSgnY29hY2hfd2hpc3RsZScpO1xuICAgICAgdGhpcy5jb2FjaFNwcml0ZS5vbmNlKCdhbmltYXRpb25jb21wbGV0ZScsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuY29hY2hTcHJpdGUuYWN0aXZlICYmIHRoaXMuYW5pbXMuZXhpc3RzKCdjb2FjaF9pZGxlJykpIHtcbiAgICAgICAgICB0aGlzLmNvYWNoU3ByaXRlLnBsYXkoJ2NvYWNoX2lkbGUnKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gR2xvd2luZyB3aGlzdGxlIHN0YXJidXJzdCByaW5nc1xuICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgIHg6IHRoaXMuY29hY2hTcHJpdGUueCArIDE4LFxuICAgICAgeTogdGhpcy5jb2FjaFNwcml0ZS55IC0gdGhpcy5jb2FjaFNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC43NixcbiAgICAgIHJhZGl1czogMTAsXG4gICAgICBtYXhSYWRpdXM6IDExMCxcbiAgICAgIGFscGhhOiAxLFxuICAgICAgY29sb3I6IDB4ZmZlMDMzLFxuICAgICAgbGluZVdpZHRoOiA1LFxuICAgIH0pO1xuXG4gICAgdGhpcy5zcGF3bkNhbGxvdXQodGhpcy52aWV3VyAvIDIsIHRoaXMucm9wZVkgLSA0MiwgJ1RXRUVUISBQVUxMIScsICcjZmZlMDMzJyk7XG4gICAgdGhpcy51cGRhdGVCb3RBbmltYXRpb25zKCk7XG4gICAgdGhpcy5yZWRyYXdIaW50QmFubmVyKCk7XG4gICAgdGhpcy5yZWRyYXdBY3Rpb25CdXR0b25zKCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclR1cmJvKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKCF0aGlzLnNpbS5hY3RpdmF0ZVR1cmJvKCkpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3R1cmJvJywgMC44NSk7XG4gICAgdmlicmF0ZUxpZ2h0KDMwKTtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSAwLjI1O1xuICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSA2O1xuICAgIGNvbnN0IGJvbnVzID0gVFVSQk9fVElFUlNbdGhpcy5zYXZlRGF0YS50dXJib0xldmVsXS5ib251c05ld3RvbnM7XG4gICAgdGhpcy5zcGF3bkNhbGxvdXQoXG4gICAgICB0aGlzLnZpZXdXIC8gMixcbiAgICAgIHRoaXMucm9wZVkgLSAxMzUsXG4gICAgICBgVFVSQk8gQ09JTFMhICske2JvbnVzfSBOIWAsXG4gICAgICAnIzRkZjNmZidcbiAgICApO1xuICAgIHRoaXMucmVkcmF3QWN0aW9uQnV0dG9ucygpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIE1BSU4gVVBEQVRFIExPT1AgJiBERVRFUk1JTklTVElDIFNJTSBTVEVQXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnBvbGxIYXJkd2FyZUdhbWVwYWQoKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB0aGlzLnJlbmRlckFyZW5hKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1BY2N1bVRpbWUgKz0gZHQ7XG4gICAgdGhpcy50aXRsZVB1bHNlICs9IGR0ICogMy4yO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IGV2ZW50cyA9IHRoaXMuc2ltLnN0ZXAoZHQpO1xuXG4gICAgICBpZiAoZXZlbnRzLmNyZWFraW5nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNyZWFrVGhyb3R0bGVkKHRoaXMudGltZS5ub3cpO1xuICAgICAgICAvLyBFbWl0IHdhcm5pbmcgc3BhcmtzIG9uIHdlYWtlbmVkIGNlbnRlciBzZWdtZW50XG4gICAgICAgIGNvbnN0IGtub3RTY3JlZW5YID0gdGhpcy53b3JsZE1ldGVyc1RvU2NyZWVuWCh0aGlzLnNpbS5rbm90TWV0ZXJzKTtcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjY1KSB7XG4gICAgICAgICAgdGhpcy5lbWl0U3BhcmtzKGtub3RTY3JlZW5YLCB0aGlzLnJvcGVZLCAyLCAweGZmYWEyMik7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGV2ZW50cy50dXJib1JlYWR5Q2hpbWUpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfY2xpY2snLCAwLjY1LCAxLjQ1KTtcbiAgICAgIH1cblxuICAgICAgaWYgKGV2ZW50cy5zbmFwcGVkKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlUm9wZVNuYXAoZXZlbnRzLnNuYXBQZW5hbHR5U2lkZSA/PyAncmlnaHQnKTtcbiAgICAgIH0gZWxzZSBpZiAoZXZlbnRzLnRpZVNob2Nrd2F2ZSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJUaWVTaG9ja3dhdmUoKTtcbiAgICAgICAgaWYgKGV2ZW50cy53b24pIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZVJvdW5kV2luKHRydWUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuaGFuZGxlUm91bmRUaWVSZXRyeSgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGV2ZW50cy53b24pIHtcbiAgICAgICAgdGhpcy5oYW5kbGVSb3VuZFdpbihmYWxzZSk7XG4gICAgICB9IGVsc2UgaWYgKGV2ZW50cy5mYWlsZWQpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVSb3VuZEZhaWwoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2ltLnBoYXNlID09PSAnc25hcHBlZCcpIHtcbiAgICAgICAgdGhpcy5rbm90U25hcE9mZnNldCA9IE1hdGgubWluKDgwLCB0aGlzLmtub3RTbmFwT2Zmc2V0ICsgZHQgKiAyMTApO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnVwZGF0ZVRvcEh1ZCgpO1xuICAgICAgdGhpcy5yZWRyYXdBY3Rpb25CdXR0b25zKCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIEZYIHBhcnRpY2xlcyAmIHNob2Nrd2F2ZXNcbiAgICB0aGlzLnVwZGF0ZUZ4KGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUm9wZVNuYXAocGVuYWx0eVNpZGU6IFNpZGUpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9zbmFwJywgMC45NSk7XG4gICAgdmlicmF0ZUxpZ2h0KDYwKTtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSAwLjQ1O1xuICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSAxMjtcblxuICAgIGNvbnN0IGtub3RYID0gdGhpcy53b3JsZE1ldGVyc1RvU2NyZWVuWCh0aGlzLnNpbS5rbm90TWV0ZXJzKTtcbiAgICB0aGlzLmVtaXRTcGFya3Moa25vdFgsIHRoaXMucm9wZVksIDI4LCAweDRkZjNmZik7XG4gICAgdGhpcy5lbWl0U3BhcmtzKGtub3RYLCB0aGlzLnJvcGVZLCAxNiwgMHhmZmUwMzMpO1xuXG4gICAgY29uc3QgcGVuYWx0eSA9IDE1MDtcbiAgICB0aGlzLnNjb3JlID0gTWF0aC5tYXgoMCwgdGhpcy5zY29yZSAtIHBlbmFsdHkpO1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG5cbiAgICB0aGlzLnNwYXduQ2FsbG91dChrbm90WCwgdGhpcy5yb3BlWSAtIDk1LCAnWkFQISBST1BFIFNOQVBQRUQhJywgJyM0ZGYzZmYnKTtcbiAgICB0aGlzLnVwZGF0ZUJvdEFuaW1hdGlvbnMoKTtcblxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg5MDAsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICAgIHRoaXMuc2hvd0dhbWVPdmVyT3ZlcmxheSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZW5kZXJSb3VuZFJlc3VsdE92ZXJsYXkoXG4gICAgICAgICAgJ1JPUEUgU05BUFBFRCEnLFxuICAgICAgICAgIGAke3BlbmFsdHlTaWRlLnRvVXBwZXJDYXNlKCl9IFNJREUgUFVMTEVEIFRPTyBIQVJEIVxcbnxGX25ldHwgRVhDRUVERUQgJHt0aGlzLnNpbS5yb3VuZC5tYXhTYWZlTmV0Rm9yY2V9IE4gU0FGRSBMSU1JVCAoLSR7cGVuYWx0eX0gUFRTKWAsXG4gICAgICAgICAgJyM0ZGYzZmYnLFxuICAgICAgICAgICdSRVRSWSBST1VORCcsXG4gICAgICAgICAgKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5jbGVhck92ZXJsYXkoKTtcbiAgICAgICAgICAgIHRoaXMubG9hZEN1cnJlbnRSb3VuZCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclRpZVNob2Nrd2F2ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9zaG9ja3dhdmUnLCAwLjkpO1xuICAgIGNvbnN0IGtub3RYID0gdGhpcy53b3JsZE1ldGVyc1RvU2NyZWVuWCh0aGlzLnNpbS5rbm90TWV0ZXJzKTtcbiAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaChcbiAgICAgIHsgeDoga25vdFgsIHk6IHRoaXMucm9wZVksIHJhZGl1czogMTQsIG1heFJhZGl1czogNDIwLCBhbHBoYTogMSwgY29sb3I6IDB4ZmZmZmZmLCBsaW5lV2lkdGg6IDggfSxcbiAgICAgIHsgeDoga25vdFgsIHk6IHRoaXMucm9wZVksIHJhZGl1czogOCwgbWF4UmFkaXVzOiAzNDAsIGFscGhhOiAwLjk1LCBjb2xvcjogMHhmZmUwMzMsIGxpbmVXaWR0aDogNiB9LFxuICAgICAgeyB4OiBrbm90WCwgeTogdGhpcy5yb3BlWSwgcmFkaXVzOiA0LCBtYXhSYWRpdXM6IDI2MCwgYWxwaGE6IDAuOSwgY29sb3I6IDB4NGRmM2ZmLCBsaW5lV2lkdGg6IDUgfVxuICAgICk7XG4gICAgdGhpcy5lbWl0U3BhcmtzKGtub3RYLCB0aGlzLnJvcGVZLCAyNiwgMHhmZmUwMzMpO1xuICAgIHRoaXMuc3Bhd25DYWxsb3V0KGtub3RYLCB0aGlzLnJvcGVZIC0gMTEwLCAnRVFVSUxJQlJJVU0gU0hPQ0tXQVZFIScsICcjZmZlMDMzJyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJvdW5kVGllUmV0cnkoKTogdm9pZCB7XG4gICAgdGhpcy51cGRhdGVCb3RBbmltYXRpb25zKCk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDkwMCwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMucmVuZGVyUm91bmRSZXN1bHRPdmVybGF5KFxuICAgICAgICAnREVBRCBIRUFUIFRJRSEnLFxuICAgICAgICAnQSBTSE9DS1dBVkUgUklQUExFRCBGUk9NIFRIRSBDRU5URVIgS05PVCFcXG5VTkJBTEFOQ0UgVEhFIEZPUkNFUyBUTyBDUk9TUyBUSEUgVEFSR0VUIExJTkUuJyxcbiAgICAgICAgJyNmZmUwMzMnLFxuICAgICAgICAnVFJZIEFHQUlOJyxcbiAgICAgICAgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuY2xlYXJPdmVybGF5KCk7XG4gICAgICAgICAgdGhpcy5sb2FkQ3VycmVudFJvdW5kKCk7XG4gICAgICAgIH1cbiAgICAgICk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJvdW5kV2luKHdhc0VxdWlsaWJyaXVtOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfd2luJywgMC44NSk7XG4gICAgdmlicmF0ZUxpZ2h0KDMwKTtcbiAgICBjb25zdCBwdHMgPSB0aGlzLnNpbS5yb3VuZC5yZXdhcmRQb2ludHM7XG4gICAgY29uc3Qgc3BhcmtCb251cyA9IE1hdGgucm91bmQocHRzICogMC41NSk7XG4gICAgdGhpcy5zY29yZSArPSBwdHM7XG4gICAgdGhpcy5zYXZlRGF0YS5zcGFya3MgKz0gc3BhcmtCb251cztcbiAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnNhdmVEYXRhLmhpZ2hlc3RSb3VuZCA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaGVzdFJvdW5kLCB0aGlzLnJvdW5kSW5kZXggKyAyKTtcbiAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG5cbiAgICB0aGlzLnVwZGF0ZUJvdEFuaW1hdGlvbnMoKTtcbiAgICBjb25zdCBrbm90WCA9IHRoaXMud29ybGRNZXRlcnNUb1NjcmVlblgodGhpcy5zaW0ua25vdE1ldGVycyk7XG4gICAgdGhpcy5lbWl0U3BhcmtzKGtub3RYLCB0aGlzLnJvcGVZLCAyMiwgMHgzOWU2NWQpO1xuXG4gICAgY29uc3Qgc3VtbWFyeSA9IHdhc0VxdWlsaWJyaXVtXG4gICAgICA/IGBFWEFDVCBFUVVJTElCUklVTSEgRl9uZXQgPSAwIE5cXG4rJHtwdHN9IFBUUyAgIHwgICArJHtzcGFya0JvbnVzfSBcdTI2QTEgU1BBUktTYFxuICAgICAgOiBgVEFSR0VUIENST1NTRUQgV0lUSCBDT05UUk9MTEVEIEZPUkNFIVxcbiske3B0c30gUFRTICAgfCAgICske3NwYXJrQm9udXN9IFx1MjZBMSBTUEFSS1NgO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDg1MCwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnJvdW5kSW5kZXggPj0gUk9VTkRTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgdGhpcy5zaG93VmljdG9yeU92ZXJsYXkoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmVuZGVyUm91bmRSZXN1bHRPdmVybGF5KFxuICAgICAgICAgICdST1VORCBDTEVBUkVEIScsXG4gICAgICAgICAgc3VtbWFyeSxcbiAgICAgICAgICAnIzM5ZTY1ZCcsXG4gICAgICAgICAgJ1RVUkJPIExBQiAmIE5FWFQgXHUyMTkyJyxcbiAgICAgICAgICAoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLnJlbmRlclR1cmJvU2hvcE92ZXJsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJvdW5kRmFpbCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9sb3NlJywgMC44KTtcbiAgICB2aWJyYXRlTGlnaHQoNDApO1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgdGhpcy51cGRhdGVCb3RBbmltYXRpb25zKCk7XG5cbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNzUwLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgICB0aGlzLnNob3dHYW1lT3Zlck92ZXJsYXkoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmVuZGVyUm91bmRSZXN1bHRPdmVybGF5KFxuICAgICAgICAgICdNSVNTRUQgVEFSR0VUIScsXG4gICAgICAgICAgYENIRUNLIEZfbmV0ID0gRl9yaWdodCAtIEZfbGVmdCBBTkQgQURKVVNUIFlPVVIgU1FVQUQhYCxcbiAgICAgICAgICAnI2ZmNWM3NycsXG4gICAgICAgICAgJ1JFVFJZIFJPVU5EJyxcbiAgICAgICAgICAoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLmNsZWFyT3ZlcmxheSgpO1xuICAgICAgICAgICAgdGhpcy5sb2FkQ3VycmVudFJvdW5kKCk7XG4gICAgICAgICAgfVxuICAgICAgICApO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIFJFTkRFUklORzogU0lERS1TQ1JPTExJTkcgQVJFTkEsIFJPUEUsIFZFQ1RPUlMsIEVMRUNUUklDIEFSQ1MsIENPSUxTXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICBwcml2YXRlIHdvcmxkTWV0ZXJzVG9TY3JlZW5YKG1ldGVyczogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCBzaGFrZVggPSB0aGlzLnNoYWtlVGltZXIgPiAwID8gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5zaGFrZUludGVuc2l0eSAqIDIgOiAwO1xuICAgIHJldHVybiB0aGlzLnZpZXdXIC8gMiArIG1ldGVycyAqIHRoaXMucGl4ZWxzUGVyTWV0ZXIgLSB0aGlzLmNhbWVyYVdvcmxkWCArIHNoYWtlWDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQXJlbmEoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFNtb290aCBzaWRlLXNjcm9sbGluZyBjYW1lcmEgZm9sbG93cyB0aGUga25vdFxuICAgIGNvbnN0IHRhcmdldENhbVggPSB0aGlzLnNpbS5rbm90TWV0ZXJzICogdGhpcy5waXhlbHNQZXJNZXRlciAqIDAuNDI7XG4gICAgdGhpcy5jYW1lcmFXb3JsZFggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5jYW1lcmFXb3JsZFgsIHRhcmdldENhbVgsIE1hdGgubWluKDEsIGR0ICogNikpO1xuXG4gICAgLy8gUGFyYWxsYXggc2Nyb2xsIG9uIHN0YWRpdW0gYmFja2dyb3VuZFxuICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLmNhbWVyYVdvcmxkWCAqIDAuNTU7XG5cbiAgICBjb25zdCBzaGFrZVkgPSB0aGlzLnNoYWtlVGltZXIgPiAwID8gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5zaGFrZUludGVuc2l0eSAqIDIgOiAwO1xuICAgIGNvbnN0IHJvcGVZID0gdGhpcy5yb3BlWSArIHNoYWtlWTtcbiAgICBjb25zdCBmbG9vclkgPSB0aGlzLmZsb29yWSArIHNoYWtlWTtcblxuICAgIC8vIFBvc2l0aW9uIGNvYWNoIG9uIHRoZSBzaWRlbGluZXMgY2xlYXIgb2YgbGVmdCBib3RzXG4gICAgY29uc3QgY29hY2hYID0gdGhpcy53b3JsZE1ldGVyc1RvU2NyZWVuWCgtMy4zKTtcbiAgICB0aGlzLmNvYWNoU3ByaXRlLnNldFBvc2l0aW9uKGNvYWNoWCwgZmxvb3JZIC0gMjYpO1xuXG4gICAgLy8gQ29hY2ggZ2xvd2luZyB3aGlzdGxlIGF1cmEgcmlnaHQgb24gdGhlIHdoaXN0bGUgbmVhciBtb3V0aFxuICAgIHRoaXMuY29hY2hXaGlzdGxlR2xvdy5jbGVhcigpO1xuICAgIGNvbnN0IGdsb3dQdWxzZSA9IDAuNTUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5zaW1BY2N1bVRpbWUgKiA2KTtcbiAgICBjb25zdCB3eCA9IGNvYWNoWCAtIHRoaXMuY29hY2hTcHJpdGUuZGlzcGxheVdpZHRoICogMC4wNjtcbiAgICBjb25zdCB3eSA9IHRoaXMuY29hY2hTcHJpdGUueSAtIHRoaXMuY29hY2hTcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuNzI7XG4gICAgdGhpcy5jb2FjaFdoaXN0bGVHbG93LmZpbGxTdHlsZSgweGZmZTAzMywgZ2xvd1B1bHNlICogMC4zMik7XG4gICAgdGhpcy5jb2FjaFdoaXN0bGVHbG93LmZpbGxDaXJjbGUod3gsIHd5LCAxNiArIE1hdGguc2luKHRoaXMuc2ltQWNjdW1UaW1lICogOCkgKiAzKTtcbiAgICB0aGlzLmNvYWNoV2hpc3RsZUdsb3cuZmlsbFN0eWxlKDB4NzBmNWZmLCBnbG93UHVsc2UgKiAwLjU1KTtcbiAgICB0aGlzLmNvYWNoV2hpc3RsZUdsb3cuZmlsbENpcmNsZSh3eCwgd3ksIDcpO1xuXG4gICAgLy8gMS4gRHJhdyBzcGFya2xpbmcgZmxvb3IgbWFya2luZ3MgJiB0YXJnZXQgbGluZXNcbiAgICB0aGlzLmRyYXdGbG9vck1hcmtpbmdzKGZsb29yWSk7XG5cbiAgICAvLyAyLiBQb3NpdGlvbiBib3RzIGFsb25nIGxlZnQgJiByaWdodCBzaWRlcyBvZiB0aGUgcm9wZVxuICAgIGNvbnN0IGtub3RYID0gdGhpcy53b3JsZE1ldGVyc1RvU2NyZWVuWCh0aGlzLnNpbS5rbm90TWV0ZXJzKTtcbiAgICBjb25zdCBzbG90U3BhY2luZyA9IE1hdGgubWF4KDU0LCB0aGlzLnBpeGVsc1Blck1ldGVyICogMC45Mik7XG4gICAgY29uc3QgYmFzZU9mZnNldCA9IE1hdGgubWF4KDgyLCB0aGlzLnBpeGVsc1Blck1ldGVyICogMS4yNSk7XG5cbiAgICBsZXQgbGVmdG1vc3RCb3RYID0ga25vdFggLSBiYXNlT2Zmc2V0O1xuICAgIGxldCByaWdodG1vc3RCb3RYID0ga25vdFggKyBiYXNlT2Zmc2V0O1xuXG4gICAgY29uc3QgcHVsbGluZyA9IHRoaXMuc2ltLnBoYXNlID09PSAncHVsbGluZyc7XG4gICAgY29uc3QgeyBsZWZ0Rm9yY2UsIHJpZ2h0Rm9yY2UsIG5ldEZvcmNlIH0gPSB0aGlzLnNpbS5nZXRGb3JjZXMoKTtcblxuICAgIGZvciAoY29uc3QgYm90IG9mIHRoaXMuc2ltLmJvdHMpIHtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuYm90VmlzdWFscy5nZXQoYm90LnVpZCk7XG4gICAgICBpZiAoIXZpcykgY29udGludWU7XG4gICAgICBjb25zdCBkaXN0ID0gYmFzZU9mZnNldCArIGJvdC5zbG90SW5kZXggKiBzbG90U3BhY2luZyArICh0aGlzLnNpbS5waGFzZSA9PT0gJ3NuYXBwZWQnID8gdGhpcy5rbm90U25hcE9mZnNldCA6IDApO1xuICAgICAgY29uc3QgYnggPSBib3Quc2lkZSA9PT0gJ2xlZnQnID8ga25vdFggLSBkaXN0IDoga25vdFggKyBkaXN0O1xuICAgICAgY29uc3Qgc3RyYWluSml0dGVyID0gcHVsbGluZyAmJiBNYXRoLmFicyhuZXRGb3JjZSkgPiAwID8gTWF0aC5zaW4odGhpcy5zaW1BY2N1bVRpbWUgKiAyOCArIGJvdC51aWQpICogMS44IDogMDtcblxuICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihieCArIHN0cmFpbkppdHRlciwgZmxvb3JZKTtcblxuICAgICAgaWYgKGJvdC5zaWRlID09PSAnbGVmdCcpIGxlZnRtb3N0Qm90WCA9IE1hdGgubWluKGxlZnRtb3N0Qm90WCwgYngpO1xuICAgICAgZWxzZSByaWdodG1vc3RCb3RYID0gTWF0aC5tYXgocmlnaHRtb3N0Qm90WCwgYngpO1xuXG4gICAgICAvLyBEcmF3IGdsb3dpbmcgbmVvbiBibHVlIFR1cmJvIENvaWxzIG9uIGJvdHMgd2hlbiB0dXJibyBpcyB1bmxvY2tlZCAmIGNoYXJnZWQvYWN0aXZlXG4gICAgICB2aXMuY29pbEdmeC5jbGVhcigpO1xuICAgICAgaWYgKHRoaXMuc2F2ZURhdGEudHVyYm9MZXZlbCA+IDAgJiYgKHRoaXMuc2ltLnR1cmJvQ2hhcmdlID49IDEuMCB8fCB0aGlzLnNpbS50dXJib0FjdGl2ZSkpIHtcbiAgICAgICAgY29uc3QgaXNCb29zdGVkU2lkZSA9IHRoaXMuc2ltLnR1cmJvQWN0aXZlXG4gICAgICAgICAgPyBib3Quc2lkZSA9PT0gdGhpcy5zaW0udHVyYm9TaWRlXG4gICAgICAgICAgOiB0cnVlO1xuICAgICAgICBpZiAoaXNCb29zdGVkU2lkZSkge1xuICAgICAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLnNpbUFjY3VtVGltZSAqICh0aGlzLnNpbS50dXJib0FjdGl2ZSA/IDI0IDogOSkpO1xuICAgICAgICAgIGNvbnN0IGNvaWxIID0gQk9UX09QQVFVRV9IRUlHSFRbYm90LnR5cGVJZF0gKiB2aXMuYmFzZVNjYWxlICogMC41NTtcbiAgICAgICAgICB2aXMuY29pbEdmeC5saW5lU3R5bGUodGhpcy5zaW0udHVyYm9BY3RpdmUgPyA1IDogMywgMHgwMGU1ZmYsIHB1bHNlKTtcbiAgICAgICAgICB2aXMuY29pbEdmeC5zdHJva2VDaXJjbGUoMCwgLWNvaWxILCAodGhpcy5zaW0udHVyYm9BY3RpdmUgPyAzNCA6IDI0KSArIHB1bHNlICogNik7XG4gICAgICAgICAgdmlzLmNvaWxHZnguZmlsbFN0eWxlKDB4MzhlOGZmLCBwdWxzZSAqICh0aGlzLnNpbS50dXJib0FjdGl2ZSA/IDAuMzUgOiAwLjE2KSk7XG4gICAgICAgICAgdmlzLmNvaWxHZnguZmlsbENpcmNsZSgwLCAtY29pbEgsIDI0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIERyYXcgVHVnLW9mLVdhciBSb3BlICYgV2Vha2VuZWQgQ2VudGVyIFNlZ21lbnQgKG9yIFNuYXBwZWQgRWxlY3RyaWMgQXJjcyEpXG4gICAgdGhpcy5kcmF3Um9wZUFuZEtub3Qoa25vdFgsIHJvcGVZLCBsZWZ0bW9zdEJvdFggLSAyNCwgcmlnaHRtb3N0Qm90WCArIDI0LCBNYXRoLmFicyhuZXRGb3JjZSkpO1xuXG4gICAgLy8gNC4gRHJhdyBMaXZlIFZlY3RvciBBcnJvd3MgJiBLaW5lbWF0aWNzIEhVRFxuICAgIHRoaXMuZHJhd0xpdmVWZWN0b3JzKGtub3RYLCByb3BlWSwgbGVmdEZvcmNlLCByaWdodEZvcmNlLCBuZXRGb3JjZSk7XG5cbiAgICAvLyA1LiBSZW5kZXIgU3BhcmtzICYgVGllIFNob2Nrd2F2ZXNcbiAgICB0aGlzLmRyYXdGeCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Rmxvb3JNYXJraW5ncyhmbG9vclk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZmxvb3JHZnguY2xlYXIoKTtcbiAgICBjb25zdCB0YXJnZXRNID0gdGhpcy5zaW0ucm91bmQudGFyZ2V0RGlzdGFuY2VNZXRlcnM7XG4gICAgY29uc3QgY2VudGVyWCA9IHRoaXMud29ybGRNZXRlcnNUb1NjcmVlblgoMCk7XG4gICAgY29uc3QgbGVmdFRhcmdldFggPSB0aGlzLndvcmxkTWV0ZXJzVG9TY3JlZW5YKC10YXJnZXRNKTtcbiAgICBjb25zdCByaWdodFRhcmdldFggPSB0aGlzLndvcmxkTWV0ZXJzVG9TY3JlZW5YKHRhcmdldE0pO1xuXG4gICAgLy8gQXJlbmEgdHJhY2sgc3RyaXAgb24gZmxvb3JcbiAgICB0aGlzLmZsb29yR2Z4LmZpbGxTdHlsZSgweDBkMWIzMywgMC41Mik7XG4gICAgdGhpcy5mbG9vckdmeC5maWxsUmVjdChsZWZ0VGFyZ2V0WCAtIDE4MCwgZmxvb3JZIC0gMjAsIHJpZ2h0VGFyZ2V0WCAtIGxlZnRUYXJnZXRYICsgMzYwLCA0NCk7XG4gICAgdGhpcy5mbG9vckdmeC5saW5lU3R5bGUoMywgMHgzOGQ5ZmYsIDAuNjUpO1xuICAgIHRoaXMuZmxvb3JHZngubGluZUJldHdlZW4obGVmdFRhcmdldFggLSAxODAsIGZsb29yWSAtIDIwLCByaWdodFRhcmdldFggKyAxODAsIGZsb29yWSAtIDIwKTtcbiAgICB0aGlzLmZsb29yR2Z4LmxpbmVCZXR3ZWVuKGxlZnRUYXJnZXRYIC0gMTgwLCBmbG9vclkgKyAyNCwgcmlnaHRUYXJnZXRYICsgMTgwLCBmbG9vclkgKyAyNCk7XG5cbiAgICAvLyBDZW50ZXIgRXF1aWxpYnJpdW0gWm9uZSBoaWdobGlnaHRcbiAgICBjb25zdCBlcUhhbGZXID0gdGhpcy5waXhlbHNQZXJNZXRlciAqIDAuNzU7XG4gICAgY29uc3QgZXFQdWxzZSA9IDAuMjggKyAwLjE2ICogTWF0aC5zaW4odGhpcy5zaW1BY2N1bVRpbWUgKiA1KTtcbiAgICB0aGlzLmZsb29yR2Z4LmZpbGxTdHlsZSgweGZmZTAzMywgZXFQdWxzZSk7XG4gICAgdGhpcy5mbG9vckdmeC5maWxsUmVjdChjZW50ZXJYIC0gZXFIYWxmVywgZmxvb3JZIC0gMjAsIGVxSGFsZlcgKiAyLCA0NCk7XG4gICAgdGhpcy5mbG9vckdmeC5saW5lU3R5bGUoNCwgMHhmZmUwMzMsIDAuOTUpO1xuICAgIHRoaXMuZmxvb3JHZngubGluZUJldHdlZW4oY2VudGVyWCwgZmxvb3JZIC0gMjgsIGNlbnRlclgsIGZsb29yWSArIDMyKTtcblxuICAgIC8vIE1ldGVyIHRpY2sgbWFya3NcbiAgICBmb3IgKGxldCBtID0gLTY7IG0gPD0gNjsgbSsrKSB7XG4gICAgICBjb25zdCB0eCA9IHRoaXMud29ybGRNZXRlcnNUb1NjcmVlblgobSk7XG4gICAgICBjb25zdCBpc1RhcmdldCA9IE1hdGguYWJzKG0pID09PSB0YXJnZXRNO1xuICAgICAgdGhpcy5mbG9vckdmeC5saW5lU3R5bGUoaXNUYXJnZXQgPyA1IDogMiwgaXNUYXJnZXQgPyAweGZmZmZmZiA6IDB4NzBjNGZmLCBpc1RhcmdldCA/IDEgOiAwLjU1KTtcbiAgICAgIHRoaXMuZmxvb3JHZngubGluZUJldHdlZW4odHgsIGZsb29yWSAtIChpc1RhcmdldCA/IDI4IDogMTQpLCB0eCwgZmxvb3JZICsgKGlzVGFyZ2V0ID8gMzAgOiAxNikpO1xuICAgIH1cblxuICAgIC8vIExlZnQgJiBSaWdodCBnbG93aW5nIHRhcmdldCBwaWxsYXJzL21hcmtlcnNcbiAgICB0aGlzLmZsb29yR2Z4LmZpbGxTdHlsZSgweGZmNGQ2ZCwgMC4zNSk7XG4gICAgdGhpcy5mbG9vckdmeC5maWxsUmVjdChsZWZ0VGFyZ2V0WCAtIDI0LCBmbG9vclkgLSAyNCwgMjQsIDUwKTtcbiAgICB0aGlzLmZsb29yR2Z4LmxpbmVTdHlsZSg1LCAweGZmNGQ2ZCwgMSk7XG4gICAgdGhpcy5mbG9vckdmeC5saW5lQmV0d2VlbihsZWZ0VGFyZ2V0WCwgZmxvb3JZIC0gNjQsIGxlZnRUYXJnZXRYLCBmbG9vclkgKyAzMik7XG5cbiAgICB0aGlzLmZsb29yR2Z4LmZpbGxTdHlsZSgweDJlYzRmZiwgMC4zNSk7XG4gICAgdGhpcy5mbG9vckdmeC5maWxsUmVjdChyaWdodFRhcmdldFgsIGZsb29yWSAtIDI0LCAyNCwgNTApO1xuICAgIHRoaXMuZmxvb3JHZngubGluZVN0eWxlKDUsIDB4MmVjNGZmLCAxKTtcbiAgICB0aGlzLmZsb29yR2Z4LmxpbmVCZXR3ZWVuKHJpZ2h0VGFyZ2V0WCwgZmxvb3JZIC0gNjQsIHJpZ2h0VGFyZ2V0WCwgZmxvb3JZICsgMzIpO1xuXG4gICAgLy8gU3BhcmtsaW5nIGNvbWljIGZsb29yIHN0YXJzIVxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwYXJrbGVTZWVkcykge1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLndvcmxkTWV0ZXJzVG9TY3JlZW5YKHMubSk7XG4gICAgICBpZiAoc3ggPCAtMjAgfHwgc3ggPiB0aGlzLnZpZXdXICsgMjApIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdHdpbmtsZSA9IDAuMjUgKyAwLjc1ICogTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5zaW1BY2N1bVRpbWUgKiAzLjQgKyBzLnBoYXNlKSk7XG4gICAgICBjb25zdCBzeSA9IGZsb29yWSArIHMueU9mZjtcbiAgICAgIGNvbnN0IHIgPSAyICsgdHdpbmtsZSAqIDMuNTtcbiAgICAgIHRoaXMuZmxvb3JHZnguZmlsbFN0eWxlKDB4ZmZmNmE4LCB0d2lua2xlICogMC45KTtcbiAgICAgIHRoaXMuZmxvb3JHZnguZmlsbFJlY3Qoc3ggLSByLCBzeSAtIDEsIHIgKiAyLCAyKTtcbiAgICAgIHRoaXMuZmxvb3JHZnguZmlsbFJlY3Qoc3ggLSAxLCBzeSAtIHIsIDIsIHIgKiAyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdSb3BlQW5kS25vdChcbiAgICBrbm90WDogbnVtYmVyLFxuICAgIHJvcGVZOiBudW1iZXIsXG4gICAgbGVmdEVuZFg6IG51bWJlcixcbiAgICByaWdodEVuZFg6IG51bWJlcixcbiAgICBhYnNOZXRGb3JjZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIHRoaXMucm9wZUdmeC5jbGVhcigpO1xuXG4gICAgY29uc3Qgb3ZlckxpbWl0ID0gYWJzTmV0Rm9yY2UgPiB0aGlzLnNpbS5yb3VuZC5tYXhTYWZlTmV0Rm9yY2U7XG4gICAgY29uc3QgZGFuZ2VyUmF0aW8gPSAxIC0gdGhpcy5zaW0ucm9wZUludGVncml0eSAvIDEwMDtcbiAgICBjb25zdCBpc1NuYXBwZWQgPSB0aGlzLnNpbS5waGFzZSA9PT0gJ3NuYXBwZWQnO1xuXG4gICAgaWYgKCFpc1NuYXBwZWQpIHtcbiAgICAgIC8vIE1haW4gYnJhaWRlZCBjb21pYyByb3BlICh0aGljayBibGFjayBvdXRsaW5lICsgd2FybSB0YW4gY29yZSlcbiAgICAgIHRoaXMucm9wZUdmeC5saW5lU3R5bGUoMTYsIDB4MDAwMDAwLCAxKTtcbiAgICAgIHRoaXMucm9wZUdmeC5saW5lQmV0d2VlbihsZWZ0RW5kWCwgcm9wZVksIHJpZ2h0RW5kWCwgcm9wZVkpO1xuXG4gICAgICB0aGlzLnJvcGVHZngubGluZVN0eWxlKDEwLCAweGQ0OWI1NCwgMSk7XG4gICAgICB0aGlzLnJvcGVHZngubGluZUJldHdlZW4obGVmdEVuZFgsIHJvcGVZLCByaWdodEVuZFgsIHJvcGVZKTtcblxuICAgICAgLy8gRGlhZ29uYWwgYnJhaWQgbm90Y2hlc1xuICAgICAgdGhpcy5yb3BlR2Z4LmxpbmVTdHlsZSgyLCAweDdjNGQxZiwgMC44NSk7XG4gICAgICBmb3IgKGxldCB4ID0gbGVmdEVuZFggKyAxMDsgeCA8IHJpZ2h0RW5kWCAtIDEwOyB4ICs9IDE0KSB7XG4gICAgICAgIHRoaXMucm9wZUdmeC5saW5lQmV0d2Vlbih4IC0gMywgcm9wZVkgLSA0LCB4ICsgMywgcm9wZVkgKyA0KTtcbiAgICAgIH1cblxuICAgICAgLy8gV2Vha2VuZWQgY2VudGVyIHNlZ21lbnQgdmlzdWFsIGluZGljYXRvciAoZ2xvd3MgJiBmcmF5cyB3aGVuIG92ZXIgc2FmZSB0ZW5zaW9uISlcbiAgICAgIGNvbnN0IHdlYWtIYWxmVyA9IDU0O1xuICAgICAgY29uc3QgZnJheUppdHRlciA9IG92ZXJMaW1pdCA/IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqICgzICsgZGFuZ2VyUmF0aW8gKiA3KSA6IDA7XG4gICAgICBjb25zdCBzZWdDb2xvciA9IG92ZXJMaW1pdFxuICAgICAgICA/IGRhbmdlclJhdGlvID4gMC41XG4gICAgICAgICAgPyAweGZmMmE0YlxuICAgICAgICAgIDogMHhmZjhjMWFcbiAgICAgICAgOiAweGU2Yjg2ZTtcblxuICAgICAgdGhpcy5yb3BlR2Z4LmxpbmVTdHlsZSgxMiwgc2VnQ29sb3IsIDEpO1xuICAgICAgdGhpcy5yb3BlR2Z4LmxpbmVCZXR3ZWVuKGtub3RYIC0gd2Vha0hhbGZXLCByb3BlWSArIGZyYXlKaXR0ZXIsIGtub3RYICsgd2Vha0hhbGZXLCByb3BlWSAtIGZyYXlKaXR0ZXIpO1xuXG4gICAgICBpZiAob3ZlckxpbWl0IHx8IGRhbmdlclJhdGlvID4gMC4wNSkge1xuICAgICAgICAvLyBGcmF5aW5nIGxvb3NlIHN0cmFuZHNcbiAgICAgICAgdGhpcy5yb3BlR2Z4LmxpbmVTdHlsZSgyLCAweGZmZDE2NiwgMC45NSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAtMzsgaSA8PSAzOyBpKyspIHtcbiAgICAgICAgICBjb25zdCBmeCA9IGtub3RYICsgaSAqIDE0O1xuICAgICAgICAgIGNvbnN0IGZ5ID0gcm9wZVkgKyAoaSAlIDIgPT09IDAgPyAtMSA6IDEpICogKDkgKyBkYW5nZXJSYXRpbyAqIDEyKTtcbiAgICAgICAgICB0aGlzLnJvcGVHZngubGluZUJldHdlZW4oZngsIHJvcGVZLCBmeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LCBmeSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgdGhpcy5rbm90U3ByaXRlLnNldFZpc2libGUodHJ1ZSkuc2V0UG9zaXRpb24oa25vdFgsIHJvcGVZICsgZnJheUppdHRlciAqIDAuNSk7XG4gICAgICB0aGlzLmtub3RTcHJpdGUuc2V0QW5nbGUob3ZlckxpbWl0ID8gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAgOiAwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU25hcHBlZCByb3BlISBUd28gcmVjb2lsaW5nIGVuZHMgd2l0aCBlbGVjdHJpYyBhcmNzIGp1bXBpbmcgYmV0d2VlbiB0aGVtIVxuICAgICAgY29uc3QgZ2FwID0gMjQgKyB0aGlzLmtub3RTbmFwT2Zmc2V0O1xuICAgICAgY29uc3QgbGVmdFRpcCA9IGtub3RYIC0gZ2FwO1xuICAgICAgY29uc3QgcmlnaHRUaXAgPSBrbm90WCArIGdhcDtcblxuICAgICAgdGhpcy5yb3BlR2Z4LmxpbmVTdHlsZSgxNiwgMHgwMDAwMDAsIDEpO1xuICAgICAgdGhpcy5yb3BlR2Z4LmxpbmVCZXR3ZWVuKGxlZnRFbmRYLCByb3BlWSwgbGVmdFRpcCwgcm9wZVkgKyA4KTtcbiAgICAgIHRoaXMucm9wZUdmeC5saW5lQmV0d2VlbihyaWdodFRpcCwgcm9wZVkgKyA4LCByaWdodEVuZFgsIHJvcGVZKTtcblxuICAgICAgdGhpcy5yb3BlR2Z4LmxpbmVTdHlsZSgxMCwgMHhkNDliNTQsIDEpO1xuICAgICAgdGhpcy5yb3BlR2Z4LmxpbmVCZXR3ZWVuKGxlZnRFbmRYLCByb3BlWSwgbGVmdFRpcCwgcm9wZVkgKyA4KTtcbiAgICAgIHRoaXMucm9wZUdmeC5saW5lQmV0d2VlbihyaWdodFRpcCwgcm9wZVkgKyA4LCByaWdodEVuZFgsIHJvcGVZKTtcblxuICAgICAgLy8gSmFnZ2VkIGVsZWN0cmljIGFyY3MganVtcGluZyBiZXR3ZWVuIGJyb2tlbiBlbmRzXG4gICAgICBmb3IgKGxldCBhID0gMDsgYSA8IDM7IGErKykge1xuICAgICAgICB0aGlzLnJvcGVHZngubGluZVN0eWxlKGEgPT09IDAgPyA0IDogMiwgYSA9PT0gMCA/IDB4ZmZmZmZmIDogMHg0ZGYzZmYsIDAuOTUpO1xuICAgICAgICB0aGlzLnJvcGVHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMucm9wZUdmeC5tb3ZlVG8obGVmdFRpcCwgcm9wZVkgKyA4KTtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSA2O1xuICAgICAgICBmb3IgKGxldCBzID0gMTsgcyA8IHN0ZXBzOyBzKyspIHtcbiAgICAgICAgICBjb25zdCB0ID0gcyAvIHN0ZXBzO1xuICAgICAgICAgIGNvbnN0IGF4ID0gUGhhc2VyLk1hdGguTGluZWFyKGxlZnRUaXAsIHJpZ2h0VGlwLCB0KTtcbiAgICAgICAgICBjb25zdCBheSA9IHJvcGVZICsgOCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM0O1xuICAgICAgICAgIHRoaXMucm9wZUdmeC5saW5lVG8oYXgsIGF5KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJvcGVHZngubGluZVRvKHJpZ2h0VGlwLCByb3BlWSArIDgpO1xuICAgICAgICB0aGlzLnJvcGVHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmtub3RTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGl2ZVZlY3RvcnMoXG4gICAga25vdFg6IG51bWJlcixcbiAgICByb3BlWTogbnVtYmVyLFxuICAgIGxlZnRGb3JjZTogbnVtYmVyLFxuICAgIHJpZ2h0Rm9yY2U6IG51bWJlcixcbiAgICBuZXRGb3JjZTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIHRoaXMudmVjdG9yR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5ob2xkQmFyR2Z4LmNsZWFyKCk7XG5cbiAgICBjb25zdCBzaG93VmVjdG9ycyA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy5sZWZ0VmVjVGV4dC5zZXRWaXNpYmxlKHNob3dWZWN0b3JzKTtcbiAgICB0aGlzLnJpZ2h0VmVjVGV4dC5zZXRWaXNpYmxlKHNob3dWZWN0b3JzKTtcbiAgICB0aGlzLm5ldFZlY1RleHQuc2V0VmlzaWJsZShzaG93VmVjdG9ycyk7XG4gICAgdGhpcy5raW5lbWF0aWNzVGV4dC5zZXRWaXNpYmxlKHNob3dWZWN0b3JzKTtcbiAgICBpZiAoIXNob3dWZWN0b3JzKSByZXR1cm47XG5cbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy52aWV3SCA8IDQ4MDtcbiAgICBjb25zdCB0b3BIID0gY29tcGFjdCA/IDU4IDogNzQ7XG4gICAgY29uc3QgZG9ja0ggPSBjb21wYWN0ID8gOTIgOiAxMTI7XG4gICAgY29uc3QgbWluTmV0WSA9IHRvcEggKyAoY29tcGFjdCA/IDI2IDogNTgpO1xuXG4gICAgY29uc3QgdmVjWSA9IE1hdGgubWF4KG1pbk5ldFkgKyAoY29tcGFjdCA/IDM4IDogNjApLCByb3BlWSAtIChjb21wYWN0ID8gNzQgOiAxMjgpKTtcbiAgICBjb25zdCBtYXhBcnJvd0xlbiA9IE1hdGgubWluKGNvbXBhY3QgPyAxMzAgOiAyMDAsIHRoaXMudmlld1cgKiAwLjIyKTtcblxuICAgIHRoaXMubGVmdFZlY1RleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxOHB4JyA6ICcyNnB4Jyk7XG4gICAgdGhpcy5yaWdodFZlY1RleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxOHB4JyA6ICcyNnB4Jyk7XG4gICAgdGhpcy5uZXRWZWNUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjFweCcgOiAnMzBweCcpO1xuICAgIHRoaXMua2luZW1hdGljc1RleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4Jyk7XG5cbiAgICAvLyBMZWZ0IEZvcmNlIEFycm93IChwb2ludHMgTEVGVClcbiAgICBjb25zdCBsZWZ0TGVuID0gTWF0aC5taW4obWF4QXJyb3dMZW4sIE1hdGgubWF4KDI2LCBsZWZ0Rm9yY2UgKiAoY29tcGFjdCA/IDEuMyA6IDEuOSkpKTtcbiAgICBpZiAobGVmdEZvcmNlID4gMCkge1xuICAgICAgdGhpcy5kcmF3Q29taWNBcnJvdyhrbm90WCAtIDM2LCB2ZWNZLCBrbm90WCAtIDM2IC0gbGVmdExlbiwgdmVjWSwgMHhmZjRkNmQsIGNvbXBhY3QgPyAxMCA6IDE0KTtcbiAgICB9XG4gICAgdGhpcy5sZWZ0VmVjVGV4dFxuICAgICAgLnNldFRleHQoYDwtIEZfbGVmdCA9ICR7bGVmdEZvcmNlfSBOYClcbiAgICAgIC5zZXRQb3NpdGlvbihrbm90WCAtIDQ0LCB2ZWNZIC0gKGNvbXBhY3QgPyAxMiA6IDE4KSk7XG5cbiAgICAvLyBSaWdodCBGb3JjZSBBcnJvdyAocG9pbnRzIFJJR0hUKVxuICAgIGNvbnN0IHJpZ2h0TGVuID0gTWF0aC5taW4obWF4QXJyb3dMZW4sIE1hdGgubWF4KDI2LCByaWdodEZvcmNlICogKGNvbXBhY3QgPyAxLjMgOiAxLjkpKSk7XG4gICAgaWYgKHJpZ2h0Rm9yY2UgPiAwKSB7XG4gICAgICB0aGlzLmRyYXdDb21pY0Fycm93KGtub3RYICsgMzYsIHZlY1ksIGtub3RYICsgMzYgKyByaWdodExlbiwgdmVjWSwgMHgyZWM0ZmYsIGNvbXBhY3QgPyAxMCA6IDE0KTtcbiAgICB9XG4gICAgdGhpcy5yaWdodFZlY1RleHRcbiAgICAgIC5zZXRUZXh0KGBGX3JpZ2h0ID0gJHtyaWdodEZvcmNlfSBOIC0+YClcbiAgICAgIC5zZXRQb3NpdGlvbihrbm90WCArIDQ0LCB2ZWNZIC0gKGNvbXBhY3QgPyAxMiA6IDE4KSk7XG5cbiAgICAvLyBOZXQgRm9yY2UgVmVjdG9yIEFycm93ICYgRXF1YXRpb24gQmFubmVyIGRpcmVjdGx5IGFib3ZlIGNlbnRlciBrbm90XG4gICAgY29uc3QgbmV0WSA9IE1hdGgubWF4KG1pbk5ldFksIHZlY1kgLSAoY29tcGFjdCA/IDQwIDogNjIpKTtcbiAgICBjb25zdCBpc0JhbGFuY2VkID0gbmV0Rm9yY2UgPT09IDA7XG4gICAgY29uc3Qgb3ZlckxpbWl0ID0gTWF0aC5hYnMobmV0Rm9yY2UpID4gdGhpcy5zaW0ucm91bmQubWF4U2FmZU5ldEZvcmNlO1xuXG4gICAgaWYgKCFpc0JhbGFuY2VkKSB7XG4gICAgICBjb25zdCBkaXIgPSBNYXRoLnNpZ24obmV0Rm9yY2UpO1xuICAgICAgY29uc3QgbmV0TGVuID0gTWF0aC5taW4obWF4QXJyb3dMZW4gKiAwLjg1LCBNYXRoLm1heCgzMiwgTWF0aC5hYnMobmV0Rm9yY2UpICogKGNvbXBhY3QgPyAxLjUgOiAyLjIpKSk7XG4gICAgICBjb25zdCBjb2wgPSBvdmVyTGltaXQgPyAweGZmMmE0YiA6IDB4ZmZlMDMzO1xuICAgICAgdGhpcy5kcmF3Q29taWNBcnJvdyhrbm90WCwgbmV0WSArIChjb21wYWN0ID8gOCA6IDEyKSwga25vdFggKyBkaXIgKiBuZXRMZW4sIG5ldFkgKyAoY29tcGFjdCA/IDggOiAxMiksIGNvbCwgY29tcGFjdCA/IDExIDogMTYpO1xuICAgIH1cblxuICAgIGNvbnN0IHNpZ25TdHIgPSBuZXRGb3JjZSA+IDAgPyBgKyR7bmV0Rm9yY2V9YCA6IGAke25ldEZvcmNlfWA7XG4gICAgY29uc3QgZGlyTGFiZWwgPSBuZXRGb3JjZSA9PT0gMCA/ICdCQUxBTkNFRCEnIDogbmV0Rm9yY2UgPiAwID8gJ1JJR0hUIC0+JyA6ICc8LSBMRUZUJztcbiAgICBjb25zdCB3YXJuU3VmZml4ID0gb3ZlckxpbWl0ID8gJyAgISEgU05BUCBSSVNLICEhJyA6ICcnO1xuICAgIHRoaXMubmV0VmVjVGV4dFxuICAgICAgLnNldFRleHQoYEZfbmV0ID0gJHtyaWdodEZvcmNlfSAtICR7bGVmdEZvcmNlfSA9ICR7c2lnblN0cn0gTiAoJHtkaXJMYWJlbH0pJHt3YXJuU3VmZml4fWApXG4gICAgICAuc2V0Q29sb3Iob3ZlckxpbWl0ID8gJyNmZjRkNmQnIDogaXNCYWxhbmNlZCA/ICcjMzllNjVkJyA6ICcjZmZlMDMzJylcbiAgICAgIC5zZXRQb3NpdGlvbihQaGFzZXIuTWF0aC5DbGFtcChrbm90WCwgMjAwLCB0aGlzLnZpZXdXIC0gMjAwKSwgbmV0WSAtIChjb21wYWN0ID8gMiA6IDYpKTtcblxuICAgIC8vIExpdmUgdmVsb2NpdHkgJiBhY2NlbGVyYXRpb24gdGVsZW1ldHJ5IGJlbG93IGtub3QsIGNsYW1wZWQgc2FmZWx5IGFib3ZlIGJvdHRvbSBkb2NrXG4gICAgY29uc3QgdlNpZ24gPSB0aGlzLnNpbS52ZWxvY2l0eSA+PSAwID8gJysnIDogJyc7XG4gICAgY29uc3QgYVNpZ24gPSB0aGlzLnNpbS5hY2NlbGVyYXRpb24gPj0gMCA/ICcrJyA6ICcnO1xuICAgIGNvbnN0IGtpblkgPSBNYXRoLm1pbih0aGlzLnZpZXdIIC0gZG9ja0ggLSAoY29tcGFjdCA/IDI0IDogMzIpLCB0aGlzLmZsb29yWSArIChjb21wYWN0ID8gMTQgOiAyNikpO1xuICAgIHRoaXMua2luZW1hdGljc1RleHRcbiAgICAgIC5zZXRUZXh0KGB2ID0gJHt2U2lnbn0ke3RoaXMuc2ltLnZlbG9jaXR5LnRvRml4ZWQoMSl9IG0vcyAgIHwgICBhID0gJHthU2lnbn0ke3RoaXMuc2ltLmFjY2VsZXJhdGlvbi50b0ZpeGVkKDEpfSBtL3NcdTAwQjJgKVxuICAgICAgLnNldFBvc2l0aW9uKFBoYXNlci5NYXRoLkNsYW1wKGtub3RYLCAxNTAsIHRoaXMudmlld1cgLSAxNTApLCBraW5ZKTtcblxuICAgIC8vIEVxdWlsaWJyaXVtIGhvbGQgcHJvZ3Jlc3MgYmFyIGlmIGdvYWwgaXMgJ2JhbGFuY2UnXG4gICAgaWYgKHRoaXMuc2ltLnJvdW5kLmdvYWxUeXBlID09PSAnYmFsYW5jZScgJiYgdGhpcy5zaW0ucGhhc2UgPT09ICdwdWxsaW5nJyAmJiB0aGlzLnNpbS5ob2xkVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBwY3QgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnNpbS5ob2xkVGltZXIgLyB0aGlzLnNpbS5yb3VuZC5ob2xkU2Vjb25kcywgMCwgMSk7XG4gICAgICBjb25zdCBidyA9IDE0MDtcbiAgICAgIGNvbnN0IGJoID0gMTI7XG4gICAgICBjb25zdCBieCA9IGtub3RYIC0gYncgLyAyO1xuICAgICAgY29uc3QgYnkgPSByb3BlWSAtIDU2O1xuICAgICAgdGhpcy5ob2xkQmFyR2Z4LmZpbGxTdHlsZSgweDAwMDAwMCwgMC44NSk7XG4gICAgICB0aGlzLmhvbGRCYXJHZnguZmlsbFJvdW5kZWRSZWN0KGJ4IC0gMiwgYnkgLSAyLCBidyArIDQsIGJoICsgNCwgNik7XG4gICAgICB0aGlzLmhvbGRCYXJHZnguZmlsbFN0eWxlKDB4MzllNjVkLCAxKTtcbiAgICAgIHRoaXMuaG9sZEJhckdmeC5maWxsUm91bmRlZFJlY3QoYngsIGJ5LCBidyAqIHBjdCwgYmgsIDQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvbWljQXJyb3coXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIHRoaWNrbmVzczogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGRpciA9IHgyID49IHgxID8gMSA6IC0xO1xuICAgIGNvbnN0IGhlYWRMZW4gPSAxODtcbiAgICBjb25zdCBzaGFmdEVuZCA9IHgyIC0gZGlyICogaGVhZExlbjtcblxuICAgIC8vIFRoaWNrIGJsYWNrIGluayBvdXRsaW5lXG4gICAgdGhpcy52ZWN0b3JHZngubGluZVN0eWxlKHRoaWNrbmVzcyArIDYsIDB4MDAwMDAwLCAxKTtcbiAgICB0aGlzLnZlY3RvckdmeC5saW5lQmV0d2Vlbih4MSwgeTEsIHNoYWZ0RW5kLCB5Mik7XG4gICAgdGhpcy52ZWN0b3JHZnguZmlsbFN0eWxlKDB4MDAwMDAwLCAxKTtcbiAgICB0aGlzLnZlY3RvckdmeC5maWxsVHJpYW5nbGUoXG4gICAgICB4MiArIGRpciAqIDQsXG4gICAgICB5MixcbiAgICAgIHNoYWZ0RW5kIC0gZGlyICogMixcbiAgICAgIHkyIC0gKHRoaWNrbmVzcyArIDYpLFxuICAgICAgc2hhZnRFbmQgLSBkaXIgKiAyLFxuICAgICAgeTIgKyAodGhpY2tuZXNzICsgNilcbiAgICApO1xuXG4gICAgLy8gVmlicmFudCBjb21pYyBmaWxsXG4gICAgdGhpcy52ZWN0b3JHZngubGluZVN0eWxlKHRoaWNrbmVzcywgY29sb3IsIDEpO1xuICAgIHRoaXMudmVjdG9yR2Z4LmxpbmVCZXR3ZWVuKHgxLCB5MSwgc2hhZnRFbmQsIHkyKTtcbiAgICB0aGlzLnZlY3RvckdmeC5maWxsU3R5bGUoY29sb3IsIDEpO1xuICAgIHRoaXMudmVjdG9yR2Z4LmZpbGxUcmlhbmdsZShcbiAgICAgIHgyLFxuICAgICAgeTIsXG4gICAgICBzaGFmdEVuZCxcbiAgICAgIHkyIC0gKHRoaWNrbmVzcyArIDEpLFxuICAgICAgc2hhZnRFbmQsXG4gICAgICB5MiArICh0aGlja25lc3MgKyAxKVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRvcEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLnJvdW5kQmFkZ2VUZXh0LnNldFRleHQoYFJEICR7dGhpcy5yb3VuZEluZGV4ICsgMX0vJHtST1VORFMubGVuZ3RofWApO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7dGhpcy5zY29yZX1gKTtcbiAgICB0aGlzLnNwYXJrc1RleHQuc2V0VGV4dChgXHUyNkExICR7dGhpcy5zYXZlRGF0YS5zcGFya3N9YCk7XG4gICAgdGhpcy5saXZlc1RleHQuc2V0VGV4dCgnXHUyNjY1Jy5yZXBlYXQoTWF0aC5tYXgoMCwgdGhpcy5saXZlcykpKTtcbiAgICB0aGlzLmdvYWxUZXh0LnNldFRleHQodGhpcy5zaW0ucm91bmQuZ29hbExhYmVsKTtcblxuICAgIGNvbnN0IHsgbmV0Rm9yY2UgfSA9IHRoaXMuc2ltLmdldEZvcmNlcygpO1xuICAgIGNvbnN0IGFic05ldCA9IE1hdGguYWJzKG5ldEZvcmNlKTtcbiAgICBjb25zdCBtYXhTYWZlID0gdGhpcy5zaW0ucm91bmQubWF4U2FmZU5ldEZvcmNlO1xuICAgIGNvbnN0IG92ZXIgPSBhYnNOZXQgPiBtYXhTYWZlO1xuICAgIHRoaXMudGVuc2lvbkxhYmVsVGV4dFxuICAgICAgLnNldFRleHQoXG4gICAgICAgIG92ZXJcbiAgICAgICAgICA/IGBcdTI2QTAgRVhDRVNTSVZFIFRFTlNJT04hICR7YWJzTmV0fU4gPiAke21heFNhZmV9TiAoUk9QRSAke01hdGguY2VpbCh0aGlzLnNpbS5yb3BlSW50ZWdyaXR5KX0lKWBcbiAgICAgICAgICA6IGBTQUZFIExJTUlUOiAke21heFNhZmV9IE4gIHwgIFJPUEUgSU5URUdSSVRZOiAke01hdGguY2VpbCh0aGlzLnNpbS5yb3BlSW50ZWdyaXR5KX0lYFxuICAgICAgKVxuICAgICAgLnNldENvbG9yKG92ZXIgPyAnI2ZmNWM3NycgOiAnI2Q5ZjJmZicpO1xuXG4gICAgLy8gRHJhdyByb3BlIGludGVncml0eSBiYXIgdW5kZXIgdGVuc2lvbiBsYWJlbFxuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDgwIHx8IHRoaXMudmlld1cgPCA4ODA7XG4gICAgY29uc3QgYmFyVyA9IGNvbXBhY3QgPyAxODAgOiAyNDA7XG4gICAgY29uc3QgYmFySCA9IDc7XG4gICAgY29uc3QgYnggPSB0aGlzLnZpZXdXICogMC41MiAtIGJhclcgLyAyO1xuICAgIGNvbnN0IGJ5ID0gdGhpcy50ZW5zaW9uTGFiZWxUZXh0LnkgKyAoY29tcGFjdCA/IDEwIDogMTIpO1xuICAgIGNvbnN0IHBjdCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc2ltLnJvcGVJbnRlZ3JpdHkgLyAxMDAsIDAsIDEpO1xuICAgIGNvbnN0IGJhckNvbG9yID0gcGN0ID4gMC42ID8gMHgzOWU2NWQgOiBwY3QgPiAwLjMgPyAweGZmYjcwMyA6IDB4ZmYyYTRiO1xuXG4gICAgdGhpcy50ZW5zaW9uQmFyR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy50ZW5zaW9uQmFyR2Z4LmZpbGxTdHlsZSgweDAwMDAwMCwgMC44NSk7XG4gICAgdGhpcy50ZW5zaW9uQmFyR2Z4LmZpbGxSb3VuZGVkUmVjdChieCAtIDEsIGJ5IC0gMSwgYmFyVyArIDIsIGJhckggKyAyLCA0KTtcbiAgICB0aGlzLnRlbnNpb25CYXJHZnguZmlsbFN0eWxlKGJhckNvbG9yLCAxKTtcbiAgICB0aGlzLnRlbnNpb25CYXJHZnguZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgYmFyVyAqIHBjdCwgYmFySCwgMyk7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgLy8gRlggSEVMUEVSUyAoU1BBUktTLCBUSUUgU0hPQ0tXQVZFUywgRkxPQVRJTkcgQ09NSUMgQ0FMTE9VVFMpXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICBwcml2YXRlIGVtaXRTcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDkwICsgTWF0aC5yYW5kb20oKSAqIDI0MDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSA2MCxcbiAgICAgICAgbGlmZTogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBtYXhMaWZlOiAwLjcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ2FsbG91dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbGFiZWw6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChQaGFzZXIuTWF0aC5DbGFtcCh4LCAxNTAsIHRoaXMudmlld1cgLSAxNTApLCB5LCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQmFuZ2Vycywgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzRweCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDAwMDAwJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA3LFxuICAgICAgICBsZXR0ZXJTcGFjaW5nOiAxLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDYwKVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKTtcbiAgICB0aGlzLmNhbGxvdXRzLnB1c2goeyB0ZXh0OiB0eHQsIHZ5OiAtNDgsIGxpZmU6IDEuMTUsIG1heExpZmU6IDEuMTUgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZ4KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaGFrZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaGFrZVRpbWVyIC0gZHQpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnkgKz0gNDIwICogZHQ7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hvY2t3YXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc3cgPSB0aGlzLnNob2Nrd2F2ZXNbaV07XG4gICAgICBzdy5yYWRpdXMgKz0gZHQgKiA0NDA7XG4gICAgICBzdy5hbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBzdy5yYWRpdXMgLyBzdy5tYXhSYWRpdXMpO1xuICAgICAgaWYgKHN3LnJhZGl1cyA+PSBzdy5tYXhSYWRpdXMpIHtcbiAgICAgICAgdGhpcy5zaG9ja3dhdmVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5jYWxsb3V0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY2FsbG91dHNbaV07XG4gICAgICBjLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAoYy5saWZlIDw9IDApIHtcbiAgICAgICAgYy50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jYWxsb3V0cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgYy50ZXh0LnkgKz0gYy52eSAqIGR0O1xuICAgICAgYy50ZXh0LnNldEFscGhhKE1hdGgubWluKDEsIGMubGlmZSAqIDIpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdGeCgpOiB2b2lkIHtcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG5cbiAgICBmb3IgKGNvbnN0IHN3IG9mIHRoaXMuc2hvY2t3YXZlcykge1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoc3cubGluZVdpZHRoLCBzdy5jb2xvciwgc3cuYWxwaGEpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUoc3cueCwgc3cueSwgc3cucmFkaXVzKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFJlY3QocC54IC0gcC5zaXplIC8gMiwgcC55IC0gcC5zaXplIC8gMiwgcC5zaXplLCBwLnNpemUpO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICAvLyBDT01JQy1CT09LIE9WRVJMQVlTIChUSVRMRSwgUk9VTkQgUkVTVUxULCBUVVJCTyBTSE9QLCBHQU1FIE9WRVIsIFZJQ1RPUlkpXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLVxuICBwcml2YXRlIGNsZWFyT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVPdmVybGF5TGF5b3V0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5yZW5kZXJUaXRsZU92ZXJsYXkoKTtcbiAgICBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3Nob3AnKSB0aGlzLnJlbmRlclR1cmJvU2hvcE92ZXJsYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJPdmVybGF5KCk7XG4gICAgdGhpcy5odWRSb290LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZG9ja0NvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IGN4ID0gdGhpcy52aWV3VyAvIDI7XG4gICAgY29uc3QgY3kgPSB0aGlzLnZpZXdIIC8gMjtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy52aWV3SCA8IDQ4MDtcblxuICAgIC8vIFN1YnRsZSBkYXJrIHZpZ25ldHRlIHNjcmltIHNvIGxpdmUgYW5pbWF0ZWQgYXJlbmEgc3RheXMgYnJpZ2h0IGJlaGluZCB0aXRsZVxuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzY3JpbS5maWxsU3R5bGUoMHgwNjBkMWMsIDAuNTYpO1xuICAgIHNjcmltLmZpbGxSZWN0KDAsIDAsIHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuXG4gICAgLy8gQ29taWMgaGVybyBwbGFxdWVcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKDU4MCwgdGhpcy52aWV3VyAtIDQwKTtcbiAgICBjb25zdCBjYXJkSCA9IGNvbXBhY3QgPyAyNTAgOiAzMjA7XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2FyZC5maWxsU3R5bGUoMHgwZTFkM2IsIDAuOTQpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAyMCk7XG4gICAgY2FyZC5saW5lU3R5bGUoNSwgMHhmZmUwMzMsIDEpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDIwKTtcblxuICAgIGNvbnN0IHRpdGxlVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIGNhcmRIICogMC4yOCwgJ05FVCBGT1JDRSBBUkVOQScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0JhbmdlcnMsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICc0OHB4JyA6ICc2NHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlMDMzJyxcbiAgICAgICAgc3Ryb2tlOiAnIzAwMDAwMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogOSxcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdWJUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gY2FyZEggKiAwLjA0LCAnRl9uZXQgPSBGX3JpZ2h0IC0gRl9sZWZ0ICAgXHUyMDIyICAgUk9CT1QgVFVHLU9GLVdBUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyM0ZGQyZmYnLFxuICAgICAgICBzdHJva2U6ICcjMDAwMDAwJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGhpbnRDb3B5ID0gaXNDb2Fyc2VQb2ludGVyKClcbiAgICAgID8gJ1RhcCBib3RzIHRvIGRlcGxveSBvbiBMZWZ0IG9yIFJpZ2h0LCB0aGVuIHRhcCBCbG93IFdoaXN0bGUhJ1xuICAgICAgOiAnQ2xpY2sgYm90cyB0byBkZXBsb3kgb24gTGVmdCBvciBSaWdodCwgdGhlbiBjbGljayBCbG93IFdoaXN0bGUgKG9yIHByZXNzIFNQQUNFKSEnO1xuXG4gICAgY29uc3QgaG93VHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSArIGNhcmRIICogMC4xLCBoaW50Q29weSwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2U1ZjJmZicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gNDggfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBCaWcgQ29taWMgU3RhcnQgQ1RBIEJ1dHRvblxuICAgIGNvbnN0IGJ0blcgPSAyNDA7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA1MiA6IDYwO1xuICAgIGNvbnN0IGJ0blkgPSBjeSArIGNhcmRIICogMC4zMTtcbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYnRuQmcuZmlsbFN0eWxlKDB4ZmZlMDMzLCAxKTtcbiAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoY3ggLSBidG5XIC8gMiwgYnRuWSAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAxNCk7XG4gICAgYnRuQmcubGluZVN0eWxlKDQsIDB4ZmZmZmZmLCAxKTtcbiAgICBidG5CZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGJ0blcgLyAyLCBidG5ZIC0gYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDE0KTtcblxuICAgIGNvbnN0IGJ0blR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgYnRuWSwgJ1NUQVJUIE1BVENIIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0JhbmdlcnMsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyOHB4JyA6ICczNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMGUxNzJhJyxcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5ab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKGN4LCBidG5ZLCBidG5XICsgMjAsIGJ0bkggKyAyMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcblxuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQoW3NjcmltLCBjYXJkLCB0aXRsZVR4dCwgc3ViVHh0LCBob3dUeHQsIGJ0bkJnLCBidG5UeHQsIGJ0blpvbmVdKTtcblxuICAgIGlmICh0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA+IDApIHtcbiAgICAgIGNvbnN0IGhzVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIGN5ICsgY2FyZEggLyAyICsgMjAsIGBCRVNUIFNDT1JFOiAke3RoaXMuc2F2ZURhdGEuaGlnaFNjb3JlfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZTAzMycsXG4gICAgICAgICAgc3Ryb2tlOiAnIzAwMDAwMCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKGhzVHh0KTtcbiAgICB9XG5cbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSb3VuZFJlc3VsdE92ZXJsYXkoXG4gICAgaGVhZGluZzogc3RyaW5nLFxuICAgIGJvZHk6IHN0cmluZyxcbiAgICBhY2NlbnRIZXg6IHN0cmluZyxcbiAgICBjdGFMYWJlbDogc3RyaW5nLFxuICAgIG9uQ3RhOiAoKSA9PiB2b2lkXG4gICk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJPdmVybGF5KCk7XG4gICAgY29uc3QgY3ggPSB0aGlzLnZpZXdXIC8gMjtcbiAgICBjb25zdCBjeSA9IHRoaXMudmlld0ggLyAyO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDgwO1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4oNTIwLCB0aGlzLnZpZXdXIC0gNDApO1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IDIyMCA6IDI2MDtcblxuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzY3JpbS5maWxsU3R5bGUoMHgwNjBkMWMsIDAuNjIpO1xuICAgIHNjcmltLmZpbGxSZWN0KDAsIDAsIHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuXG4gICAgY29uc3QgYWNjZW50Q29sb3IgPSBQaGFzZXIuRGlzcGxheS5Db2xvci5IZXhTdHJpbmdUb0NvbG9yKGFjY2VudEhleCkuY29sb3I7XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2FyZC5maWxsU3R5bGUoMHgwZTFkM2IsIDAuOTYpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxOCk7XG4gICAgY2FyZC5saW5lU3R5bGUoNSwgYWNjZW50Q29sb3IsIDEpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE4KTtcblxuICAgIGNvbnN0IGhUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gY2FyZEggKiAwLjI3LCBoZWFkaW5nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdCYW5nZXJzLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMzhweCcgOiAnNDhweCcsXG4gICAgICAgIGNvbG9yOiBhY2NlbnRIZXgsXG4gICAgICAgIHN0cm9rZTogJyMwMDAwMDAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDcsXG4gICAgICAgIGxldHRlclNwYWNpbmc6IDEsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYlR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgKyAyLCBib2R5LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogNixcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gNDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5XID0gMjQwO1xuICAgIGNvbnN0IGJ0bkggPSA1MDtcbiAgICBjb25zdCBidG5ZID0gY3kgKyBjYXJkSCAqIDAuMzE7XG4gICAgY29uc3QgYnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJ0bkJnLmZpbGxTdHlsZShhY2NlbnRDb2xvciwgMSk7XG4gICAgYnRuQmcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gYnRuVyAvIDIsIGJ0blkgLSBidG5IIC8gMiwgYnRuVywgYnRuSCwgMTIpO1xuICAgIGJ0bkJnLmxpbmVTdHlsZSgzLCAweGZmZmZmZiwgMSk7XG4gICAgYnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBidG5XIC8gMiwgYnRuWSAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAxMik7XG5cbiAgICBjb25zdCBidG5UeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGJ0blksIGN0YUxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdCYW5nZXJzLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgY29sb3I6ICcjMGIxNTJhJyxcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5ab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKGN4LCBidG5ZLCBidG5XICsgMTYsIGJ0bkggKyAxNilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9jbGljaycsIDAuNyk7XG4gICAgICBvbkN0YSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChbc2NyaW0sIGNhcmQsIGhUeHQsIGJUeHQsIGJ0bkJnLCBidG5UeHQsIGJ0blpvbmVdKTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUdXJib1Nob3BPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3Nob3AnO1xuICAgIHRoaXMuY2xlYXJPdmVybGF5KCk7XG4gICAgY29uc3QgY3ggPSB0aGlzLnZpZXdXIC8gMjtcbiAgICBjb25zdCBjeSA9IHRoaXMudmlld0ggLyAyO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDgwO1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4oNjIwLCB0aGlzLnZpZXdXIC0gMzIpO1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IDI4MCA6IDM0MDtcblxuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzY3JpbS5maWxsU3R5bGUoMHgwNTBjMWEsIDAuNzIpO1xuICAgIHNjcmltLmZpbGxSZWN0KDAsIDAsIHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2FyZC5maWxsU3R5bGUoMHgwYzFiMzYsIDAuOTcpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxOCk7XG4gICAgY2FyZC5saW5lU3R5bGUoNSwgMHgwMGU1ZmYsIDEpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE4KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIGNhcmRIIC8gMiArIChjb21wYWN0ID8gMzAgOiAzOCksICdUVVJCTyBBQ1RVQVRPUiBMQUInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdCYW5nZXJzLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMzJweCcgOiAnNDJweCcsXG4gICAgICAgIGNvbG9yOiAnIzRkZjNmZicsXG4gICAgICAgIHN0cm9rZTogJyMwMDAwMDAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICAgIGxldHRlclNwYWNpbmc6IDEsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYmFua1R4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBjYXJkSCAvIDIgKyAoY29tcGFjdCA/IDU4IDogNzIpLCBgU1BBUktTOiBcdTI2QTEgJHt0aGlzLnNhdmVEYXRhLnNwYXJrc30gICBcdTIwMjIgICBDVVJSRU5UOiAke1RVUkJPX1RJRVJTW3RoaXMuc2F2ZURhdGEudHVyYm9MZXZlbF0ubmFtZX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlMDMzJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKFtzY3JpbSwgY2FyZCwgdGl0bGUsIGJhbmtUeHRdKTtcblxuICAgIC8vIDMgVXBncmFkZSBjYXJkcyBzaWRlLWJ5LXNpZGVcbiAgICBjb25zdCB0aWVyVyA9IE1hdGguZmxvb3IoKGNhcmRXIC0gNTYpIC8gMyk7XG4gICAgY29uc3QgdGllckggPSBjb21wYWN0ID8gMTI0IDogMTUwO1xuICAgIGNvbnN0IHRpZXJZID0gY3kgKyAoY29tcGFjdCA/IDYgOiA4KTtcblxuICAgIGZvciAobGV0IGx2bCA9IDE7IGx2bCA8PSAzOyBsdmwrKykge1xuICAgICAgY29uc3QgdGllciA9IFRVUkJPX1RJRVJTW2x2bF07XG4gICAgICBjb25zdCB0eCA9IGN4ICsgKGx2bCAtIDIpICogKHRpZXJXICsgMTIpO1xuICAgICAgY29uc3Qgb3duZWQgPSB0aGlzLnNhdmVEYXRhLnR1cmJvTGV2ZWwgPj0gbHZsO1xuICAgICAgY29uc3QgaXNOZXh0ID0gdGhpcy5zYXZlRGF0YS50dXJib0xldmVsID09PSBsdmwgLSAxO1xuICAgICAgY29uc3QgY2FuQnV5ID0gaXNOZXh0ICYmIHRoaXMuc2F2ZURhdGEuc3BhcmtzID49IHRpZXIuY29zdDtcblxuICAgICAgY29uc3QgdEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIHRCZy5maWxsU3R5bGUob3duZWQgPyAweDEwM2M0ZiA6IGNhbkJ1eSA/IDB4MTUyYzU3IDogMHgxMTFjMzMsIDEpO1xuICAgICAgdEJnLmZpbGxSb3VuZGVkUmVjdCh0eCAtIHRpZXJXIC8gMiwgdGllclkgLSB0aWVySCAvIDIsIHRpZXJXLCB0aWVySCwgMTIpO1xuICAgICAgdEJnLmxpbmVTdHlsZSgzLCBvd25lZCA/IDB4MzllNjVkIDogY2FuQnV5ID8gMHgwMGU1ZmYgOiAweDNhNGQ3MCwgMSk7XG4gICAgICB0Qmcuc3Ryb2tlUm91bmRlZFJlY3QodHggLSB0aWVyVyAvIDIsIHRpZXJZIC0gdGllckggLyAyLCB0aWVyVywgdGllckgsIDEyKTtcblxuICAgICAgY29uc3QgdE5hbWUgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh0eCwgdGllclkgLSB0aWVySCAqIDAuMywgdGllci5uYW1lLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0JhbmdlcnMsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE4cHgnIDogJzIxcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzAwMDAwMCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IHREZXNjID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQodHgsIHRpZXJZIC0gMiwgYCske3RpZXIuYm9udXNOZXd0b25zfSBOIFN1cmdlXFxuJHt0aWVyLmNoYXJnZVNlY29uZHMudG9GaXhlZCgxKX1zIENoYXJnZWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNjY2VlZmYnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBzdGF0dXNMYWJlbCA9IG93bmVkXG4gICAgICAgID8gJ0VRVUlQUEVEJ1xuICAgICAgICA6IGlzTmV4dFxuICAgICAgICA/IGBVTkxPQ0sgXHUyNkExJHt0aWVyLmNvc3R9YFxuICAgICAgICA6IGBMT0NLRUQgKE1LICR7bHZsIC0gMX0pYDtcbiAgICAgIGNvbnN0IHN0YXR1c0NvbCA9IG93bmVkID8gJyMzOWU2NWQnIDogY2FuQnV5ID8gJyNmZmUwMzMnIDogJyM3YjhmYTgnO1xuXG4gICAgICBjb25zdCB0QnRuID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQodHgsIHRpZXJZICsgdGllckggKiAwLjMyLCBzdGF0dXNMYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiBzdGF0dXNDb2wsXG4gICAgICAgICAgc3Ryb2tlOiAnIzAwMDAwMCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQoW3RCZywgdE5hbWUsIHREZXNjLCB0QnRuXSk7XG5cbiAgICAgIGlmIChjYW5CdXkpIHtcbiAgICAgICAgY29uc3Qgem9uZSA9IHRoaXMuYWRkLnpvbmUodHgsIHRpZXJZLCB0aWVyVywgdGllckgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgICAgem9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zYXZlRGF0YS5zcGFya3MgLT0gdGllci5jb3N0O1xuICAgICAgICAgIHRoaXMuc2F2ZURhdGEudHVyYm9MZXZlbCA9IGx2bDtcbiAgICAgICAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfdHVyYm8nLCAwLjg1KTtcbiAgICAgICAgICB0aGlzLnJlbmRlclR1cmJvU2hvcE92ZXJsYXkoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQoem9uZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTmV4dCBSb3VuZCBDVEFcbiAgICBjb25zdCBuZXh0VyA9IDIzMDtcbiAgICBjb25zdCBuZXh0SCA9IGNvbXBhY3QgPyA0NCA6IDUwO1xuICAgIGNvbnN0IG5leHRZID0gY3kgKyBjYXJkSCAvIDIgLSAoY29tcGFjdCA/IDMwIDogMzYpO1xuICAgIGNvbnN0IG5leHRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbmV4dEJnLmZpbGxTdHlsZSgweGZmZTAzMywgMSk7XG4gICAgbmV4dEJnLmZpbGxSb3VuZGVkUmVjdChjeCAtIG5leHRXIC8gMiwgbmV4dFkgLSBuZXh0SCAvIDIsIG5leHRXLCBuZXh0SCwgMTIpO1xuICAgIG5leHRCZy5saW5lU3R5bGUoMywgMHhmZmZmZmYsIDEpO1xuICAgIG5leHRCZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIG5leHRXIC8gMiwgbmV4dFkgLSBuZXh0SCAvIDIsIG5leHRXLCBuZXh0SCwgMTIpO1xuXG4gICAgY29uc3QgbmV4dFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgbmV4dFksIGBTVEFSVCBST1VORCAke3RoaXMucm91bmRJbmRleCArIDJ9IFx1MjE5MmAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0JhbmdlcnMsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyMnB4JyA6ICcyNnB4JyxcbiAgICAgICAgY29sb3I6ICcjMGUxNzJhJyxcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBuZXh0Wm9uZSA9IHRoaXMuYWRkLnpvbmUoY3gsIG5leHRZLCBuZXh0VyArIDE2LCBuZXh0SCArIDE2KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgbmV4dFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfY2xpY2snLCAwLjcpO1xuICAgICAgdGhpcy5yb3VuZEluZGV4ID0gTWF0aC5taW4oUk9VTkRTLmxlbmd0aCAtIDEsIHRoaXMucm91bmRJbmRleCArIDEpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmNsZWFyT3ZlcmxheSgpO1xuICAgICAgdGhpcy5sb2FkQ3VycmVudFJvdW5kKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKFtuZXh0QmcsIG5leHRUeHQsIG5leHRab25lXSk7XG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0dhbWVPdmVyT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMucmVuZGVyUm91bmRSZXN1bHRPdmVybGF5KFxuICAgICAgJ01BVENIIE9WRVIhJyxcbiAgICAgIGBGSU5BTCBTQ09SRTogJHt0aGlzLnNjb3JlfSAgIHwgICBCRVNUOiAke3RoaXMuc2F2ZURhdGEuaGlnaFNjb3JlfVxcbk1BU1RFUiBCQUxBTkNFRCAmIFVOQkFMQU5DRUQgRk9SQ0VTIFRPIFdJTiFgLFxuICAgICAgJyNmZjVjNzcnLFxuICAgICAgJ1BMQVkgQUdBSU4nLFxuICAgICAgKCkgPT4gdGhpcy5zdGFydEdhbWUoKVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHNob3dWaWN0b3J5T3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICB0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG4gICAgdGhpcy5yZW5kZXJSb3VuZFJlc3VsdE92ZXJsYXkoXG4gICAgICAnQVJFTkEgQ0hBTVBJT04hJyxcbiAgICAgIGBBTEwgJHtST1VORFMubGVuZ3RofSBST1VORFMgQ09OUVVFUkVEIVxcbkZJTkFMIFNDT1JFOiAke3RoaXMuc2NvcmV9ICAgfCAgIEJFU1Q6ICR7dGhpcy5zYXZlRGF0YS5oaWdoU2NvcmV9YCxcbiAgICAgICcjZmZlMDMzJyxcbiAgICAgICdQTEFZIEFHQUlOJyxcbiAgICAgICgpID0+IHRoaXMuc3RhcnRHYW1lKClcbiAgICApO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIEtFWUJPQVJEICYgSEFSRFdBUkUgR0FNRVBBRCBJTlBVVFxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgcHJpdmF0ZSBiaW5kS2V5Ym9hcmQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmlucHV0LmtleWJvYXJkKSByZXR1cm47XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZC5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGV2LmNvZGUgPT09ICdTcGFjZScgfHwgZXYuY29kZSA9PT0gJ0VudGVyJykpIHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgc3dpdGNoIChldi5jb2RlKSB7XG4gICAgICAgIGNhc2UgJ1NwYWNlJzpcbiAgICAgICAgY2FzZSAnRW50ZXInOlxuICAgICAgICAgIHRoaXMudHJpZ2dlcldoaXN0bGUoKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnS2V5VCc6XG4gICAgICAgICAgdGhpcy50cmlnZ2VyVHVyYm8oKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnS2V5Qyc6XG4gICAgICAgIGNhc2UgJ0JhY2tzcGFjZSc6IHtcbiAgICAgICAgICBjb25zdCByZW1vdmVkID0gdGhpcy5zaW0uY2xlYXJVbmxvY2tlZEJvdHMoKTtcbiAgICAgICAgICBpZiAocmVtb3ZlZCA+IDApIHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3JlbW92ZScsIDAuNjUpO1xuICAgICAgICAgICAgdGhpcy5zeW5jQm90VmlzdWFscygpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgICBjYXNlICdEaWdpdDEnOlxuICAgICAgICAgIHRoaXMuZGVwbG95Qm90KCdsZWZ0JywgJ2JvdF8xMG4nKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnRGlnaXQyJzpcbiAgICAgICAgICB0aGlzLmRlcGxveUJvdCgnbGVmdCcsICdib3RfMjBuJyk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ0RpZ2l0Myc6XG4gICAgICAgICAgdGhpcy5kZXBsb3lCb3QoJ2xlZnQnLCAnYm90XzMwbicpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdEaWdpdDQnOlxuICAgICAgICAgIHRoaXMuZGVwbG95Qm90KCdsZWZ0JywgJ2JvdF81MG4nKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnS2V5USc6XG4gICAgICAgIGNhc2UgJ0RpZ2l0Nyc6XG4gICAgICAgICAgdGhpcy5kZXBsb3lCb3QoJ3JpZ2h0JywgJ2JvdF8xMG4nKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnS2V5Vyc6XG4gICAgICAgIGNhc2UgJ0RpZ2l0OCc6XG4gICAgICAgICAgdGhpcy5kZXBsb3lCb3QoJ3JpZ2h0JywgJ2JvdF8yMG4nKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnS2V5RSc6XG4gICAgICAgIGNhc2UgJ0RpZ2l0OSc6XG4gICAgICAgICAgdGhpcy5kZXBsb3lCb3QoJ3JpZ2h0JywgJ2JvdF8zMG4nKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnS2V5Uic6XG4gICAgICAgIGNhc2UgJ0RpZ2l0MCc6XG4gICAgICAgICAgdGhpcy5kZXBsb3lCb3QoJ3JpZ2h0JywgJ2JvdF81MG4nKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEhhcmR3YXJlR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciA9PT0gJ3VuZGVmaW5lZCcgfHwgdHlwZW9mIG5hdmlnYXRvci5nZXRHYW1lcGFkcyAhPT0gJ2Z1bmN0aW9uJykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IHByZXNzZWQgPSAoaWR4OiBudW1iZXIpOiBib29sZWFuID0+IHtcbiAgICAgIGNvbnN0IGN1cnIgPSBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgICAgY29uc3QgcHJldiA9IEJvb2xlYW4odGhpcy5wYWRQcmV2QnV0dG9uc1tpZHhdKTtcbiAgICAgIHJldHVybiBjdXJyICYmICFwcmV2O1xuICAgIH07XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKHByZXNzZWQoMCkgfHwgcHJlc3NlZCg5KSkpIHtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAocHJlc3NlZCgwKSB8fCBwcmVzc2VkKDkpKSB0aGlzLnRyaWdnZXJXaGlzdGxlKCk7XG4gICAgICBpZiAocHJlc3NlZCgzKSkgdGhpcy50cmlnZ2VyVHVyYm8oKTtcbiAgICAgIGlmIChwcmVzc2VkKDQpKSB0aGlzLmRlcGxveUJvdCgnbGVmdCcsICdib3RfMjBuJyk7XG4gICAgICBpZiAocHJlc3NlZCg1KSkgdGhpcy5kZXBsb3lCb3QoJ3JpZ2h0JywgJ2JvdF8yMG4nKTtcbiAgICAgIGlmIChwcmVzc2VkKDEpKSB7XG4gICAgICAgIGlmICh0aGlzLnNpbS5jbGVhclVubG9ja2VkQm90cygpID4gMCkgdGhpcy5zeW5jQm90VmlzdWFscygpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucGFkUHJldkJ1dHRvbnMgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IEJvb2xlYW4oYj8ucHJlc3NlZCkpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tXG4gIC8vIFdJTkRPVy5HQU1FIERFVEVSTUlOSVNUSUMgVEVTVCAmIERFQlVHIEhBTkRMRVxuICAvLyAtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS1cbiAgcHJpdmF0ZSBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCB7IGxlZnRGb3JjZSwgcmlnaHRGb3JjZSwgbmV0Rm9yY2UgfSA9IHRoaXMuc2ltLmdldEZvcmNlcygpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuID09PSAndmljdG9yeScgPyAnZ2FtZW92ZXInIDogdGhpcy5zY3JlZW4sXG4gICAgICBwaGFzZTogdGhpcy5zaW0ucGhhc2UsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgcm91bmQ6IHRoaXMucm91bmRJbmRleCArIDEsXG4gICAgICB0b3RhbFJvdW5kczogUk9VTkRTLmxlbmd0aCxcbiAgICAgIHNwYXJrczogdGhpcy5zYXZlRGF0YS5zcGFya3MsXG4gICAgICB0dXJib0xldmVsOiB0aGlzLnNhdmVEYXRhLnR1cmJvTGV2ZWwsXG4gICAgICB0dXJib0NoYXJnZTogTnVtYmVyKHRoaXMuc2ltLnR1cmJvQ2hhcmdlLnRvRml4ZWQoMikpLFxuICAgICAgdHVyYm9BY3RpdmU6IHRoaXMuc2ltLnR1cmJvQWN0aXZlLFxuICAgICAgbGVmdEZvcmNlLFxuICAgICAgcmlnaHRGb3JjZSxcbiAgICAgIG5ldEZvcmNlLFxuICAgICAgbWF4U2FmZU5ldEZvcmNlOiB0aGlzLnNpbS5yb3VuZC5tYXhTYWZlTmV0Rm9yY2UsXG4gICAgICByb3BlSW50ZWdyaXR5OiBNYXRoLnJvdW5kKHRoaXMuc2ltLnJvcGVJbnRlZ3JpdHkpLFxuICAgICAga25vdE1ldGVyczogTnVtYmVyKHRoaXMuc2ltLmtub3RNZXRlcnMudG9GaXhlZCgyKSksXG4gICAgICB2ZWxvY2l0eTogTnVtYmVyKHRoaXMuc2ltLnZlbG9jaXR5LnRvRml4ZWQoMikpLFxuICAgICAgYWNjZWxlcmF0aW9uOiBOdW1iZXIodGhpcy5zaW0uYWNjZWxlcmF0aW9uLnRvRml4ZWQoMikpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5rbm90U3ByaXRlPy54ID8/IHRoaXMudmlld1cgLyAyKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmtub3RTcHJpdGU/LnkgPz8gdGhpcy5yb3BlWSksXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjZW5lID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgICBzY2VuZS5yZW5kZXJBcmVuYShkdCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNjZW5lLmlzUGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNjZW5lLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCkge1xuICAgICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICBkZXBsb3lCb3Qoc2lkZTogU2lkZSwgdHlwZUlkOiBCb3RUeXBlSWQpIHtcbiAgICAgICAgcmV0dXJuIHNjZW5lLmRlcGxveUJvdChzaWRlLCB0eXBlSWQpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJXaGlzdGxlKCkge1xuICAgICAgICBzY2VuZS50cmlnZ2VyV2hpc3RsZSgpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJUdXJibygpIHtcbiAgICAgICAgcmV0dXJuIHNjZW5lLnRyaWdnZXJUdXJibygpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzZnhfd2hpc3RsZSdcbiAgfCAnc2Z4X2RlcGxveSdcbiAgfCAnc2Z4X3JlbW92ZSdcbiAgfCAnc2Z4X2NyZWFrJ1xuICB8ICdzZnhfc25hcCdcbiAgfCAnc2Z4X3R1cmJvJ1xuICB8ICdzZnhfc2hvY2t3YXZlJ1xuICB8ICdzZnhfd2luJ1xuICB8ICdzZnhfbG9zZSdcbiAgfCAnc2Z4X2NsaWNrJztcblxuZXhwb3J0IGNsYXNzIEF1ZGlvQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2NlbmU6IFBoYXNlci5TY2VuZTtcbiAgcHJpdmF0ZSBiZ206IFBoYXNlci5Tb3VuZC5CYXNlU291bmQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdENyZWFrTXMgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUsIG11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICBjb25zdCBtZ3IgPSB0aGlzLnNjZW5lLnNvdW5kIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kTWFuYWdlcjtcbiAgICAgIGlmIChtZ3I/LmNvbnRleHQgJiYgbWdyLmNvbnRleHQuc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIG1nci5jb250ZXh0LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5lbnN1cmVCZ21QbGF5aW5nKCk7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZUJnbVBsYXlpbmcoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdiZ21fYXJlbmEnKSkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtID0gdGhpcy5zY2VuZS5zb3VuZC5hZGQoJ2JnbV9hcmVuYScsIHtcbiAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgdm9sdW1lOiAwLjMyLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gd2FpdCBmb3IgbmV4dCBnZXN0dXJlXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIHRoaXMuc2NlbmUuc291bmQubXV0ZSA9IG11dGVkO1xuICAgIGlmICghbXV0ZWQgJiYgdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy5lbnN1cmVCZ21QbGF5aW5nKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSwgdm9sdW1lID0gMC43MiwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuc2NlbmUuc291bmQucGxheShrZXksIHsgdm9sdW1lLCByYXRlIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlIGJlZm9yZSBnZXN0dXJlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlDcmVha1Rocm90dGxlZChub3dNczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKG5vd01zIC0gdGhpcy5sYXN0Q3JlYWtNcyA8IDM2MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdENyZWFrTXMgPSBub3dNcztcbiAgICB0aGlzLnBsYXkoJ3NmeF9jcmVhaycsIDAuNDUsIDAuOTIgKyBNYXRoLnJhbmRvbSgpICogMC4yKTtcbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20uc3RvcCgpO1xuICAgICAgdGhpcy5iZ20uZGVzdHJveSgpO1xuICAgICAgdGhpcy5iZ20gPSBudWxsO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IEJvdENhdGFsb2dFbnRyeSwgQm90VHlwZUlkLCBSb3VuZENvbmZpZywgVHVyYm9VcGdyYWRlVGllciB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQk9UX0NBVEFMT0c6IFJlY29yZDxCb3RUeXBlSWQsIEJvdENhdGFsb2dFbnRyeT4gPSB7XG4gIGJvdF8xMG46IHtcbiAgICBpZDogJ2JvdF8xMG4nLFxuICAgIG5hbWU6ICdTQ09VVCcsXG4gICAgZm9yY2U6IDEwLFxuICAgIG1hc3M6IDIsXG4gICAgdGV4dHVyZUtleTogJ2JvdF8xMG4nLFxuICAgIGFuaW1LZXk6ICdib3RfMTBuX3B1bGwnLFxuICAgIGNvbG9yOiAweDM5ZTY1ZCxcbiAgICBiYWRnZUhleDogJyMzOWU2NWQnLFxuICAgIGRpc3BsYXlIZWlnaHRSYXRpbzogMC43OCxcbiAgfSxcbiAgYm90XzIwbjoge1xuICAgIGlkOiAnYm90XzIwbicsXG4gICAgbmFtZTogJ0JSQVdMRVInLFxuICAgIGZvcmNlOiAyMCxcbiAgICBtYXNzOiAzLFxuICAgIHRleHR1cmVLZXk6ICdib3RfMjBuJyxcbiAgICBhbmltS2V5OiAnYm90XzIwbl9wdWxsJyxcbiAgICBjb2xvcjogMHhmZjhjMWEsXG4gICAgYmFkZ2VIZXg6ICcjZmY4YzFhJyxcbiAgICBkaXNwbGF5SGVpZ2h0UmF0aW86IDAuODgsXG4gIH0sXG4gIGJvdF8zMG46IHtcbiAgICBpZDogJ2JvdF8zMG4nLFxuICAgIG5hbWU6ICdDUkFORScsXG4gICAgZm9yY2U6IDMwLFxuICAgIG1hc3M6IDQsXG4gICAgdGV4dHVyZUtleTogJ2JvdF8zMG4nLFxuICAgIGFuaW1LZXk6ICdib3RfMzBuX3B1bGwnLFxuICAgIGNvbG9yOiAweDM4YjZmZixcbiAgICBiYWRnZUhleDogJyMzOGI2ZmYnLFxuICAgIGRpc3BsYXlIZWlnaHRSYXRpbzogMC45OCxcbiAgfSxcbiAgYm90XzUwbjoge1xuICAgIGlkOiAnYm90XzUwbicsXG4gICAgbmFtZTogJ0hBVUxFUicsXG4gICAgZm9yY2U6IDUwLFxuICAgIG1hc3M6IDYsXG4gICAgdGV4dHVyZUtleTogJ2JvdF81MG4nLFxuICAgIGFuaW1LZXk6ICdib3RfNTBuX3B1bGwnLFxuICAgIGNvbG9yOiAweGM4NGJmZixcbiAgICBiYWRnZUhleDogJyNjODRiZmYnLFxuICAgIGRpc3BsYXlIZWlnaHRSYXRpbzogMS4xMixcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBCT1RfT1JERVI6IEJvdFR5cGVJZFtdID0gWydib3RfMTBuJywgJ2JvdF8yMG4nLCAnYm90XzMwbicsICdib3RfNTBuJ107XG5cbmV4cG9ydCBjb25zdCBUVVJCT19USUVSUzogVHVyYm9VcGdyYWRlVGllcltdID0gW1xuICB7XG4gICAgbGV2ZWw6IDAsXG4gICAgbmFtZTogJ1VOSU5TVEFMTEVEJyxcbiAgICBib251c05ld3RvbnM6IDAsXG4gICAgY2hhcmdlU2Vjb25kczogOTksXG4gICAgZHVyYXRpb25TZWNvbmRzOiAwLFxuICAgIGNvc3Q6IDAsXG4gICAgZGVzY3JpcHRpb246ICdVbmxvY2sgbmVvbiBibHVlIGNvaWxzIGZvciBleHBsb3NpdmUgcHVsbHMhJyxcbiAgfSxcbiAge1xuICAgIGxldmVsOiAxLFxuICAgIG5hbWU6ICdUVVJCTyBDT0lMIE1LIEknLFxuICAgIGJvbnVzTmV3dG9uczogMjAsXG4gICAgY2hhcmdlU2Vjb25kczogMi4yLFxuICAgIGR1cmF0aW9uU2Vjb25kczogMi4yLFxuICAgIGNvc3Q6IDEyMCxcbiAgICBkZXNjcmlwdGlvbjogJysyMCBOIG5lb24gYmx1ZSBzdXJnZSB3aGVuIGNoYXJnZWQhJyxcbiAgfSxcbiAge1xuICAgIGxldmVsOiAyLFxuICAgIG5hbWU6ICdUVVJCTyBDT0lMIE1LIElJJyxcbiAgICBib251c05ld3RvbnM6IDMwLFxuICAgIGNoYXJnZVNlY29uZHM6IDEuNyxcbiAgICBkdXJhdGlvblNlY29uZHM6IDIuNixcbiAgICBjb3N0OiAyMjAsXG4gICAgZGVzY3JpcHRpb246ICcrMzAgTiBzdXBlcmNoYXJnZWQgc3VyZ2UgJiBmYXN0ZXIgY29pbHMhJyxcbiAgfSxcbiAge1xuICAgIGxldmVsOiAzLFxuICAgIG5hbWU6ICdUVVJCTyBDT0lMIE1LIElJSScsXG4gICAgYm9udXNOZXd0b25zOiA0MCxcbiAgICBjaGFyZ2VTZWNvbmRzOiAxLjMsXG4gICAgZHVyYXRpb25TZWNvbmRzOiAzLjAsXG4gICAgY29zdDogMzUwLFxuICAgIGRlc2NyaXB0aW9uOiAnKzQwIE4gaHlwZXItY29pbCBzdXJnZSBmb3IgbWF4IGNvbnRyb2whJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBST1VORFM6IFJvdW5kQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aXRsZTogJ1JPVU5EIDE6IFBFUkZFQ1QgQkFMQU5DRScsXG4gICAgc3VidGl0bGU6ICdFUVVJTElCUklVTSBDSEVDSycsXG4gICAgZ29hbFR5cGU6ICdiYWxhbmNlJyxcbiAgICBnb2FsTGFiZWw6ICdGUkVFWkUgS05PVCBBVCBDRU5URVIgKEZfbmV0ID0gMCBOKScsXG4gICAgaGludDogJ1JpZ2h0IHB1bGxzIDMwIE4hIEFkZCAzMCBOIG9uIExFRlQgc28gRl9uZXQgPSAwIE4sIHRoZW4gYmxvdyB0aGUgd2hpc3RsZSEnLFxuICAgIGxvY2tlZExlZnQ6IFtdLFxuICAgIGxvY2tlZFJpZ2h0OiBbJ2JvdF8zMG4nXSxcbiAgICBpbml0aWFsS25vdE1ldGVyczogMCxcbiAgICBpbml0aWFsVmVsb2NpdHk6IDAsXG4gICAgdGFyZ2V0RGlzdGFuY2VNZXRlcnM6IDUuMCxcbiAgICBtYXhTYWZlTmV0Rm9yY2U6IDQ1LFxuICAgIGhvbGRTZWNvbmRzOiAyLjIsXG4gICAgdGltZUxpbWl0U2Vjb25kczogMTAsXG4gICAgYmFzZU1hc3M6IDIwLFxuICAgIHJld2FyZFBvaW50czogMTgwLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgdGl0bGU6ICdST1VORCAyOiBDT05UUk9MTEVEIFBVTEwnLFxuICAgIHN1YnRpdGxlOiAnVU5CQUxBTkNFRCBGT1JDRScsXG4gICAgZ29hbFR5cGU6ICdwdWxsX3JpZ2h0JyxcbiAgICBnb2FsTGFiZWw6ICdQVUxMIFJJR0hUIFBBU1QgKzVtIChNQVggRl9uZXQ6IDQwIE4pJyxcbiAgICBoaW50OiAnTWFrZSBGX3JpZ2h0ID4gRl9sZWZ0LCBidXQga2VlcCBGX25ldCA8PSA0MCBOIHNvIHRoZSBmcmF5ZWQgcm9wZSBkb2VzIG5vdCBzbmFwIScsXG4gICAgbG9ja2VkTGVmdDogWydib3RfMjBuJ10sXG4gICAgbG9ja2VkUmlnaHQ6IFtdLFxuICAgIGluaXRpYWxLbm90TWV0ZXJzOiAwLFxuICAgIGluaXRpYWxWZWxvY2l0eTogMCxcbiAgICB0YXJnZXREaXN0YW5jZU1ldGVyczogNS4wLFxuICAgIG1heFNhZmVOZXRGb3JjZTogNDAsXG4gICAgaG9sZFNlY29uZHM6IDAsXG4gICAgdGltZUxpbWl0U2Vjb25kczogMTIsXG4gICAgYmFzZU1hc3M6IDE4LFxuICAgIHJld2FyZFBvaW50czogMjIwLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdST1VORCAzOiBDT05TVEFOVCBHTElERScsXG4gICAgc3VidGl0bGU6ICdORVdUT05cdTIwMTlTIEZJUlNUIExBVycsXG4gICAgZ29hbFR5cGU6ICdwdWxsX3JpZ2h0JyxcbiAgICBnb2FsTGFiZWw6ICdHTElERSBSSUdIVCBBVCBDT05TVEFOVCBWRUxPQ0lUWSAoRl9uZXQgPSAwIE4pJyxcbiAgICBoaW50OiAnS25vdCBzdGFydHMgbW92aW5nIFJJR0hUIGF0ICsyLjAgbS9zISBCYWxhbmNlIEZfbmV0ID0gMCBOIHRvIGtlZXAgdmVsb2NpdHkgY29uc3RhbnQhJyxcbiAgICBsb2NrZWRMZWZ0OiBbXSxcbiAgICBsb2NrZWRSaWdodDogWydib3RfMjBuJywgJ2JvdF8yMG4nXSxcbiAgICBpbml0aWFsS25vdE1ldGVyczogLTEuMCxcbiAgICBpbml0aWFsVmVsb2NpdHk6IDIuMCxcbiAgICB0YXJnZXREaXN0YW5jZU1ldGVyczogNS4wLFxuICAgIG1heFNhZmVOZXRGb3JjZTogMzAsXG4gICAgaG9sZFNlY29uZHM6IDAsXG4gICAgdGltZUxpbWl0U2Vjb25kczogMTAsXG4gICAgYmFzZU1hc3M6IDIyLFxuICAgIHJld2FyZFBvaW50czogMjYwLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgdGl0bGU6ICdST1VORCA0OiBGUkFHSUxFIFRFTlNJT04nLFxuICAgIHN1YnRpdGxlOiAnQVZPSUQgUk9QRSBTTkFQJyxcbiAgICBnb2FsVHlwZTogJ3B1bGxfbGVmdCcsXG4gICAgZ29hbExhYmVsOiAnUFVMTCBMRUZUIFBBU1QgLTVtIChNQVggRl9uZXQ6IDMwIE4pJyxcbiAgICBoaW50OiAnV2Vha2VuZWQgY2VudGVyIHJvcGUhIEtlZXAgfEZfbmV0fCA8PSAzMCBOIHdoaWxlIG92ZXJwb3dlcmluZyB0aGUgNTAgTiBSaWdodCBib3QhJyxcbiAgICBsb2NrZWRMZWZ0OiBbXSxcbiAgICBsb2NrZWRSaWdodDogWydib3RfNTBuJ10sXG4gICAgaW5pdGlhbEtub3RNZXRlcnM6IDAsXG4gICAgaW5pdGlhbFZlbG9jaXR5OiAwLFxuICAgIHRhcmdldERpc3RhbmNlTWV0ZXJzOiA1LjAsXG4gICAgbWF4U2FmZU5ldEZvcmNlOiAzMCxcbiAgICBob2xkU2Vjb25kczogMCxcbiAgICB0aW1lTGltaXRTZWNvbmRzOiAxMixcbiAgICBiYXNlTWFzczogMTYsXG4gICAgcmV3YXJkUG9pbnRzOiAyODAsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICB0aXRsZTogJ1JPVU5EIDU6IFRJRSBTSE9DS1dBVkUnLFxuICAgIHN1YnRpdGxlOiAnTVVMVEktQk9UIFNVTU1BVElPTicsXG4gICAgZ29hbFR5cGU6ICdiYWxhbmNlJyxcbiAgICBnb2FsTGFiZWw6ICdNQVRDSCBGT1JDRVMgRVhBQ1RMWSAoRl9uZXQgPSAwIE4pJyxcbiAgICBoaW50OiAnTGVmdCBoYXMgMzAgTiwgUmlnaHQgaGFzIDcwIE4uIEJhbGFuY2UgYm90aCBzaWRlcyB0byB0cmlnZ2VyIGEgVGllIFNob2Nrd2F2ZSEnLFxuICAgIGxvY2tlZExlZnQ6IFsnYm90XzMwbiddLFxuICAgIGxvY2tlZFJpZ2h0OiBbJ2JvdF81MG4nLCAnYm90XzIwbiddLFxuICAgIGluaXRpYWxLbm90TWV0ZXJzOiAwLFxuICAgIGluaXRpYWxWZWxvY2l0eTogMCxcbiAgICB0YXJnZXREaXN0YW5jZU1ldGVyczogNS4wLFxuICAgIG1heFNhZmVOZXRGb3JjZTogNDAsXG4gICAgaG9sZFNlY29uZHM6IDIuMixcbiAgICB0aW1lTGltaXRTZWNvbmRzOiAxMCxcbiAgICBiYXNlTWFzczogMjIsXG4gICAgcmV3YXJkUG9pbnRzOiAzMDAsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICB0aXRsZTogJ1JPVU5EIDY6IFRVUkJPIFNVUkdFJyxcbiAgICBzdWJ0aXRsZTogJ0hFQVZZIFNMRUQgQUNDRUxFUkFUSU9OJyxcbiAgICBnb2FsVHlwZTogJ3B1bGxfcmlnaHQnLFxuICAgIGdvYWxMYWJlbDogJ1BVTEwgUklHSFQgUEFTVCArNW0gKE1BWCBGX25ldDogNTUgTiknLFxuICAgIGhpbnQ6ICdIZWF2eSBzbGVkISBEZXBsb3kgc3Ryb25nIFJpZ2h0IGJvdHMgb3IgZmlyZSBjaGFyZ2VkIFR1cmJvIENvaWxzIHdpdGhvdXQgc25hcHBpbmchJyxcbiAgICBsb2NrZWRMZWZ0OiBbJ2JvdF81MG4nLCAnYm90XzEwbiddLFxuICAgIGxvY2tlZFJpZ2h0OiBbXSxcbiAgICBpbml0aWFsS25vdE1ldGVyczogLTEuMCxcbiAgICBpbml0aWFsVmVsb2NpdHk6IDAsXG4gICAgdGFyZ2V0RGlzdGFuY2VNZXRlcnM6IDUuMCxcbiAgICBtYXhTYWZlTmV0Rm9yY2U6IDU1LFxuICAgIGhvbGRTZWNvbmRzOiAwLFxuICAgIHRpbWVMaW1pdFNlY29uZHM6IDExLFxuICAgIGJhc2VNYXNzOiAyNixcbiAgICByZXdhcmRQb2ludHM6IDM0MCxcbiAgfSxcbiAge1xuICAgIGlkOiA3LFxuICAgIHRpdGxlOiAnUk9VTkQgNzogUkVWRVJTRSBJTkVSVElBJyxcbiAgICBzdWJ0aXRsZTogJ0NPVU5URVItQUNDRUxFUkFUSU9OJyxcbiAgICBnb2FsVHlwZTogJ3B1bGxfcmlnaHQnLFxuICAgIGdvYWxMYWJlbDogJ1NUT1AgTEVGVCBEUklGVCAmIENST1NTICs1bSAoTUFYIEZfbmV0OiA0NSBOKScsXG4gICAgaGludDogJ0tub3Qgc2xpZGVzIExFRlQgYXQgLTIuMiBtL3MhIEFwcGx5IHBvc2l0aXZlIEZfbmV0IHRvIGJyYWtlIGFuZCByZXZlcnNlIGl0IHJpZ2h0IScsXG4gICAgbG9ja2VkTGVmdDogWydib3RfMjBuJywgJ2JvdF8xMG4nXSxcbiAgICBsb2NrZWRSaWdodDogW10sXG4gICAgaW5pdGlhbEtub3RNZXRlcnM6IDAuNSxcbiAgICBpbml0aWFsVmVsb2NpdHk6IC0yLjIsXG4gICAgdGFyZ2V0RGlzdGFuY2VNZXRlcnM6IDUuMCxcbiAgICBtYXhTYWZlTmV0Rm9yY2U6IDQ1LFxuICAgIGhvbGRTZWNvbmRzOiAwLFxuICAgIHRpbWVMaW1pdFNlY29uZHM6IDEyLFxuICAgIGJhc2VNYXNzOiAxOCxcbiAgICByZXdhcmRQb2ludHM6IDM4MCxcbiAgfSxcbiAge1xuICAgIGlkOiA4LFxuICAgIHRpdGxlOiAnUk9VTkQgODogQVJFTkEgRklOQUxTJyxcbiAgICBzdWJ0aXRsZTogJ0NIQU1QSU9OU0hJUCBQUkVDSVNJT04nLFxuICAgIGdvYWxUeXBlOiAncHVsbF9sZWZ0JyxcbiAgICBnb2FsTGFiZWw6ICdQVUxMIExFRlQgUEFTVCAtNW0gKE1BWCBGX25ldDogMzUgTiknLFxuICAgIGhpbnQ6ICdGaW5hbCBtYXRjaCEgT3ZlcnBvd2VyIDgwIE4gUmlnaHQgd2l0aCBwcmVjaXNpb24gc28gfEZfbmV0fCBzdGF5cyA8PSAzNSBOIScsXG4gICAgbG9ja2VkTGVmdDogWydib3RfMTBuJ10sXG4gICAgbG9ja2VkUmlnaHQ6IFsnYm90XzUwbicsICdib3RfMzBuJ10sXG4gICAgaW5pdGlhbEtub3RNZXRlcnM6IDAuOCxcbiAgICBpbml0aWFsVmVsb2NpdHk6IDAsXG4gICAgdGFyZ2V0RGlzdGFuY2VNZXRlcnM6IDUuMCxcbiAgICBtYXhTYWZlTmV0Rm9yY2U6IDM1LFxuICAgIGhvbGRTZWNvbmRzOiAwLFxuICAgIHRpbWVMaW1pdFNlY29uZHM6IDEyLFxuICAgIGJhc2VNYXNzOiAxOCxcbiAgICByZXdhcmRQb2ludHM6IDUwMCxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgQk9UX0NBVEFMT0csIFRVUkJPX1RJRVJTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgRGVwbG95ZWRCb3QsIFJvdW5kQ29uZmlnLCBSb3VuZFBoYXNlLCBTaWRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltRXZlbnRzIHtcbiAgc25hcHBlZDogYm9vbGVhbjtcbiAgc25hcFBlbmFsdHlTaWRlOiBTaWRlIHwgbnVsbDtcbiAgY3JlYWtpbmc6IGJvb2xlYW47XG4gIHdvbjogYm9vbGVhbjtcbiAgZmFpbGVkOiBib29sZWFuO1xuICB0aWVTaG9ja3dhdmU6IGJvb2xlYW47XG4gIHR1cmJvRXhwaXJlZDogYm9vbGVhbjtcbiAgdHVyYm9SZWFkeUNoaW1lOiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgVHVnUGh5c2ljc1NpbSB7XG4gIHB1YmxpYyByb3VuZCE6IFJvdW5kQ29uZmlnO1xuICBwdWJsaWMgcGhhc2U6IFJvdW5kUGhhc2UgPSAnc2V0dXAnO1xuICBwdWJsaWMgYm90czogRGVwbG95ZWRCb3RbXSA9IFtdO1xuICBwdWJsaWMga25vdE1ldGVycyA9IDA7XG4gIHB1YmxpYyB2ZWxvY2l0eSA9IDA7XG4gIHB1YmxpYyBhY2NlbGVyYXRpb24gPSAwO1xuICBwdWJsaWMgcm9wZUludGVncml0eSA9IDEwMDsgLy8gMC4uMTAwXG4gIHB1YmxpYyBob2xkVGltZXIgPSAwO1xuICBwdWJsaWMgZWxhcHNlZFB1bGxUaW1lID0gMDtcblxuICAvLyBUdXJibyBBY3R1YXRvciBzdGF0ZVxuICBwdWJsaWMgdHVyYm9MZXZlbCA9IDA7XG4gIHB1YmxpYyB0dXJib0NoYXJnZSA9IDA7IC8vIDAuLjFcbiAgcHVibGljIHR1cmJvQWN0aXZlID0gZmFsc2U7XG4gIHB1YmxpYyB0dXJib0FjdGl2ZVRpbWVyID0gMDtcbiAgcHVibGljIHR1cmJvU2lkZTogU2lkZSA9ICdyaWdodCc7XG4gIHByaXZhdGUgdHVyYm9XYXNSZWFkeSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgbmV4dFVpZCA9IDE7XG5cbiAgcHVibGljIGxvYWRSb3VuZChjb25maWc6IFJvdW5kQ29uZmlnLCB0dXJib0xldmVsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJvdW5kID0gY29uZmlnO1xuICAgIHRoaXMucGhhc2UgPSAnc2V0dXAnO1xuICAgIHRoaXMuYm90cyA9IFtdO1xuICAgIHRoaXMua25vdE1ldGVycyA9IGNvbmZpZy5pbml0aWFsS25vdE1ldGVycztcbiAgICB0aGlzLnZlbG9jaXR5ID0gY29uZmlnLmluaXRpYWxWZWxvY2l0eTtcbiAgICB0aGlzLmFjY2VsZXJhdGlvbiA9IDA7XG4gICAgdGhpcy5yb3BlSW50ZWdyaXR5ID0gMTAwO1xuICAgIHRoaXMuaG9sZFRpbWVyID0gMDtcbiAgICB0aGlzLmVsYXBzZWRQdWxsVGltZSA9IDA7XG4gICAgdGhpcy50dXJib0xldmVsID0gdHVyYm9MZXZlbDtcbiAgICB0aGlzLnR1cmJvQ2hhcmdlID0gdHVyYm9MZXZlbCA+IDAgPyAxLjAgOiAwOyAvLyBzdGFydHMgY2hhcmdlZCBhdCByb3VuZCBzdGFydCB3aGVuIHVubG9ja2VkIVxuICAgIHRoaXMudHVyYm9BY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnR1cmJvQWN0aXZlVGltZXIgPSAwO1xuICAgIHRoaXMudHVyYm9TaWRlID0gY29uZmlnLmdvYWxUeXBlID09PSAncHVsbF9sZWZ0JyA/ICdsZWZ0JyA6ICdyaWdodCc7XG4gICAgdGhpcy50dXJib1dhc1JlYWR5ID0gdHVyYm9MZXZlbCA+IDA7XG5cbiAgICBjb25maWcubG9ja2VkTGVmdC5mb3JFYWNoKCh0eXBlSWQsIGlkeCkgPT4ge1xuICAgICAgdGhpcy5ib3RzLnB1c2goe1xuICAgICAgICB1aWQ6IHRoaXMubmV4dFVpZCsrLFxuICAgICAgICB0eXBlSWQsXG4gICAgICAgIHNpZGU6ICdsZWZ0JyxcbiAgICAgICAgZm9yY2U6IEJPVF9DQVRBTE9HW3R5cGVJZF0uZm9yY2UsXG4gICAgICAgIGxvY2tlZDogdHJ1ZSxcbiAgICAgICAgc2xvdEluZGV4OiBpZHgsXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGNvbmZpZy5sb2NrZWRSaWdodC5mb3JFYWNoKCh0eXBlSWQsIGlkeCkgPT4ge1xuICAgICAgdGhpcy5ib3RzLnB1c2goe1xuICAgICAgICB1aWQ6IHRoaXMubmV4dFVpZCsrLFxuICAgICAgICB0eXBlSWQsXG4gICAgICAgIHNpZGU6ICdyaWdodCcsXG4gICAgICAgIGZvcmNlOiBCT1RfQ0FUQUxPR1t0eXBlSWRdLmZvcmNlLFxuICAgICAgICBsb2NrZWQ6IHRydWUsXG4gICAgICAgIHNsb3RJbmRleDogaWR4LFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2lkZUJvdHMoc2lkZTogU2lkZSk6IERlcGxveWVkQm90W10ge1xuICAgIHJldHVybiB0aGlzLmJvdHMuZmlsdGVyKChiKSA9PiBiLnNpZGUgPT09IHNpZGUpO1xuICB9XG5cbiAgcHVibGljIGRlcGxveUJvdChzaWRlOiBTaWRlLCB0eXBlSWQ6IGtleW9mIHR5cGVvZiBCT1RfQ0FUQUxPRyk6IERlcGxveWVkQm90IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd3b24nIHx8IHRoaXMucGhhc2UgPT09ICdmYWlsZWQnIHx8IHRoaXMucGhhc2UgPT09ICdzbmFwcGVkJyB8fCB0aGlzLnBoYXNlID09PSAndGllJykge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICAgIGNvbnN0IGV4aXN0aW5nID0gdGhpcy5nZXRTaWRlQm90cyhzaWRlKTtcbiAgICBpZiAoZXhpc3RpbmcubGVuZ3RoID49IDUpIHJldHVybiBudWxsOyAvLyBtYXggNSBib3RzIHBlciBzaWRlIGZvciBjbGVhbiB2aXN1YWwgc3BhY2luZ1xuXG4gICAgY29uc3QgYm90OiBEZXBsb3llZEJvdCA9IHtcbiAgICAgIHVpZDogdGhpcy5uZXh0VWlkKyssXG4gICAgICB0eXBlSWQsXG4gICAgICBzaWRlLFxuICAgICAgZm9yY2U6IEJPVF9DQVRBTE9HW3R5cGVJZF0uZm9yY2UsXG4gICAgICBsb2NrZWQ6IGZhbHNlLFxuICAgICAgc2xvdEluZGV4OiBleGlzdGluZy5sZW5ndGgsXG4gICAgfTtcbiAgICB0aGlzLmJvdHMucHVzaChib3QpO1xuICAgIHJldHVybiBib3Q7XG4gIH1cblxuICBwdWJsaWMgcmVtb3ZlQm90KHVpZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd3b24nIHx8IHRoaXMucGhhc2UgPT09ICdmYWlsZWQnIHx8IHRoaXMucGhhc2UgPT09ICdzbmFwcGVkJyB8fCB0aGlzLnBoYXNlID09PSAndGllJykge1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBjb25zdCBpZHggPSB0aGlzLmJvdHMuZmluZEluZGV4KChiKSA9PiBiLnVpZCA9PT0gdWlkKTtcbiAgICBpZiAoaWR4IDwgMCB8fCB0aGlzLmJvdHNbaWR4XS5sb2NrZWQpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBzaWRlID0gdGhpcy5ib3RzW2lkeF0uc2lkZTtcbiAgICB0aGlzLmJvdHMuc3BsaWNlKGlkeCwgMSk7XG4gICAgLy8gUmUtaW5kZXggc2xvdHMgb24gdGhhdCBzaWRlXG4gICAgbGV0IHNsb3QgPSAwO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJvdHMpIHtcbiAgICAgIGlmIChiLnNpZGUgPT09IHNpZGUpIGIuc2xvdEluZGV4ID0gc2xvdCsrO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhclVubG9ja2VkQm90cygpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnc2V0dXAnICYmIHRoaXMucGhhc2UgIT09ICdwdWxsaW5nJykgcmV0dXJuIDA7XG4gICAgY29uc3QgYmVmb3JlID0gdGhpcy5ib3RzLmxlbmd0aDtcbiAgICB0aGlzLmJvdHMgPSB0aGlzLmJvdHMuZmlsdGVyKChiKSA9PiBiLmxvY2tlZCk7XG4gICAgZm9yIChjb25zdCBzaWRlIG9mIFsnbGVmdCcsICdyaWdodCddIGFzIFNpZGVbXSkge1xuICAgICAgbGV0IHNsb3QgPSAwO1xuICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm90cykge1xuICAgICAgICBpZiAoYi5zaWRlID09PSBzaWRlKSBiLnNsb3RJbmRleCA9IHNsb3QrKztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlZm9yZSAtIHRoaXMuYm90cy5sZW5ndGg7XG4gIH1cblxuICBwdWJsaWMgZ2V0VHVyYm9Cb251cyhzaWRlOiBTaWRlKTogbnVtYmVyIHtcbiAgICBpZiAoIXRoaXMudHVyYm9BY3RpdmUgfHwgdGhpcy50dXJib0xldmVsIDw9IDApIHJldHVybiAwO1xuICAgIGlmICh0aGlzLnR1cmJvU2lkZSAhPT0gc2lkZSkgcmV0dXJuIDA7XG4gICAgcmV0dXJuIFRVUkJPX1RJRVJTW3RoaXMudHVyYm9MZXZlbF0/LmJvbnVzTmV3dG9ucyA/PyAwO1xuICB9XG5cbiAgcHVibGljIGdldEZvcmNlcygpOiB7IGxlZnRGb3JjZTogbnVtYmVyOyByaWdodEZvcmNlOiBudW1iZXI7IG5ldEZvcmNlOiBudW1iZXIgfSB7XG4gICAgbGV0IGxlZnRGb3JjZSA9IDA7XG4gICAgbGV0IHJpZ2h0Rm9yY2UgPSAwO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJvdHMpIHtcbiAgICAgIGlmIChiLnNpZGUgPT09ICdsZWZ0JykgbGVmdEZvcmNlICs9IGIuZm9yY2U7XG4gICAgICBlbHNlIHJpZ2h0Rm9yY2UgKz0gYi5mb3JjZTtcbiAgICB9XG4gICAgbGVmdEZvcmNlICs9IHRoaXMuZ2V0VHVyYm9Cb251cygnbGVmdCcpO1xuICAgIHJpZ2h0Rm9yY2UgKz0gdGhpcy5nZXRUdXJib0JvbnVzKCdyaWdodCcpO1xuICAgIHJldHVybiB7XG4gICAgICBsZWZ0Rm9yY2UsXG4gICAgICByaWdodEZvcmNlLFxuICAgICAgbmV0Rm9yY2U6IHJpZ2h0Rm9yY2UgLSBsZWZ0Rm9yY2UsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRUb3RhbE1hc3MoKTogbnVtYmVyIHtcbiAgICBsZXQgbWFzcyA9IHRoaXMucm91bmQuYmFzZU1hc3M7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm90cykge1xuICAgICAgbWFzcyArPSBCT1RfQ0FUQUxPR1tiLnR5cGVJZF0ubWFzcztcbiAgICB9XG4gICAgcmV0dXJuIE1hdGgubWF4KDgsIG1hc3MpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0UHVsbCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3NldHVwJykgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMucGhhc2UgPSAncHVsbGluZyc7XG4gICAgdGhpcy5lbGFwc2VkUHVsbFRpbWUgPSAwO1xuICAgIHRoaXMuaG9sZFRpbWVyID0gMDtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBhY3RpdmF0ZVR1cmJvKHByZWZlcnJlZFNpZGU/OiBTaWRlKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMudHVyYm9MZXZlbCA8PSAwIHx8IHRoaXMudHVyYm9BY3RpdmUgfHwgdGhpcy50dXJib0NoYXJnZSA8IDEuMCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncHVsbGluZycgJiYgdGhpcy5waGFzZSAhPT0gJ3NldHVwJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHRpZXIgPSBUVVJCT19USUVSU1t0aGlzLnR1cmJvTGV2ZWxdO1xuICAgIGlmICghdGllciB8fCB0aWVyLmJvbnVzTmV3dG9ucyA8PSAwKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLnR1cmJvU2lkZSA9XG4gICAgICBwcmVmZXJyZWRTaWRlID8/XG4gICAgICAodGhpcy5yb3VuZC5nb2FsVHlwZSA9PT0gJ3B1bGxfbGVmdCcgPyAnbGVmdCcgOiAncmlnaHQnKTtcbiAgICB0aGlzLnR1cmJvQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnR1cmJvQWN0aXZlVGltZXIgPSB0aWVyLmR1cmF0aW9uU2Vjb25kcztcbiAgICB0aGlzLnR1cmJvQ2hhcmdlID0gMDtcbiAgICB0aGlzLnR1cmJvV2FzUmVhZHkgPSBmYWxzZTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiBTaW1FdmVudHMge1xuICAgIGNvbnN0IGV2ZW50czogU2ltRXZlbnRzID0ge1xuICAgICAgc25hcHBlZDogZmFsc2UsXG4gICAgICBzbmFwUGVuYWx0eVNpZGU6IG51bGwsXG4gICAgICBjcmVha2luZzogZmFsc2UsXG4gICAgICB3b246IGZhbHNlLFxuICAgICAgZmFpbGVkOiBmYWxzZSxcbiAgICAgIHRpZVNob2Nrd2F2ZTogZmFsc2UsXG4gICAgICB0dXJib0V4cGlyZWQ6IGZhbHNlLFxuICAgICAgdHVyYm9SZWFkeUNoaW1lOiBmYWxzZSxcbiAgICB9O1xuXG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjA1KTtcblxuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncHVsbGluZycpIHtcbiAgICAgIGNvbnN0IHsgbmV0Rm9yY2UgfSA9IHRoaXMuZ2V0Rm9yY2VzKCk7XG4gICAgICB0aGlzLmFjY2VsZXJhdGlvbiA9IG5ldEZvcmNlIC8gdGhpcy5nZXRUb3RhbE1hc3MoKTtcbiAgICAgIHJldHVybiBldmVudHM7XG4gICAgfVxuXG4gICAgdGhpcy5lbGFwc2VkUHVsbFRpbWUgKz0gY2xhbXBlZER0O1xuXG4gICAgLy8gVHVyYm8gYWN0dWF0b3IgcmVjaGFyZ2UgLyBhY3RpdmUgY291bnRkb3duXG4gICAgaWYgKHRoaXMudHVyYm9MZXZlbCA+IDApIHtcbiAgICAgIGNvbnN0IHRpZXIgPSBUVVJCT19USUVSU1t0aGlzLnR1cmJvTGV2ZWxdO1xuICAgICAgaWYgKHRoaXMudHVyYm9BY3RpdmUpIHtcbiAgICAgICAgdGhpcy50dXJib0FjdGl2ZVRpbWVyIC09IGNsYW1wZWREdDtcbiAgICAgICAgaWYgKHRoaXMudHVyYm9BY3RpdmVUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy50dXJib0FjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMudHVyYm9BY3RpdmVUaW1lciA9IDA7XG4gICAgICAgICAgZXZlbnRzLnR1cmJvRXhwaXJlZCA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy50dXJib0NoYXJnZSA8IDEuMCkge1xuICAgICAgICB0aGlzLnR1cmJvQ2hhcmdlID0gTWF0aC5taW4oMS4wLCB0aGlzLnR1cmJvQ2hhcmdlICsgY2xhbXBlZER0IC8gdGllci5jaGFyZ2VTZWNvbmRzKTtcbiAgICAgICAgaWYgKHRoaXMudHVyYm9DaGFyZ2UgPj0gMS4wICYmICF0aGlzLnR1cmJvV2FzUmVhZHkpIHtcbiAgICAgICAgICB0aGlzLnR1cmJvV2FzUmVhZHkgPSB0cnVlO1xuICAgICAgICAgIGV2ZW50cy50dXJib1JlYWR5Q2hpbWUgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRXhhY3QgTmV3dG9uJ3MgU2Vjb25kIExhdzogRl9uZXQgPSBGX3JpZ2h0IC0gRl9sZWZ0LCBhID0gRl9uZXQgLyBtXG4gICAgY29uc3QgeyBsZWZ0Rm9yY2UsIHJpZ2h0Rm9yY2UsIG5ldEZvcmNlIH0gPSB0aGlzLmdldEZvcmNlcygpO1xuICAgIGNvbnN0IHRvdGFsTWFzcyA9IHRoaXMuZ2V0VG90YWxNYXNzKCk7XG4gICAgdGhpcy5hY2NlbGVyYXRpb24gPSBuZXRGb3JjZSAvIHRvdGFsTWFzcztcblxuICAgIC8vIEV4YWN0IE5ld3RvbidzIEZpcnN0IExhdzogd2hlbiBGX25ldCA9PT0gMCwgdmVsb2NpdHkgcmVtYWlucyBzdHJpY3RseSBjb25zdGFudCFcbiAgICB0aGlzLnZlbG9jaXR5ICs9IHRoaXMuYWNjZWxlcmF0aW9uICogY2xhbXBlZER0O1xuICAgIHRoaXMua25vdE1ldGVycyArPSB0aGlzLnZlbG9jaXR5ICogY2xhbXBlZER0O1xuXG4gICAgLy8gV2Vha2VuZWQgY2VudGVyIHJvcGUgZnJheWluZyAmIHNuYXBwaW5nIGNoZWNrIHdoZW4gfEZfbmV0fCA+IG1heFNhZmVOZXRGb3JjZVxuICAgIGNvbnN0IGFic05ldCA9IE1hdGguYWJzKG5ldEZvcmNlKTtcbiAgICBpZiAoYWJzTmV0ID4gdGhpcy5yb3VuZC5tYXhTYWZlTmV0Rm9yY2UpIHtcbiAgICAgIGNvbnN0IGV4Y2VzcyA9IGFic05ldCAtIHRoaXMucm91bmQubWF4U2FmZU5ldEZvcmNlO1xuICAgICAgLy8gRHJhaW4gaW50ZWdyaXR5IGZhc3RlciB0aGUgbW9yZSBleGNlc3MgdGVuc2lvbiBpcyBhcHBsaWVkXG4gICAgICBjb25zdCBkcmFpblJhdGUgPSAzOCArIGV4Y2VzcyAqIDIuNDtcbiAgICAgIHRoaXMucm9wZUludGVncml0eSA9IE1hdGgubWF4KDAsIHRoaXMucm9wZUludGVncml0eSAtIGRyYWluUmF0ZSAqIGNsYW1wZWREdCk7XG4gICAgICBldmVudHMuY3JlYWtpbmcgPSB0cnVlO1xuXG4gICAgICBpZiAodGhpcy5yb3BlSW50ZWdyaXR5IDw9IDApIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdzbmFwcGVkJztcbiAgICAgICAgZXZlbnRzLnNuYXBwZWQgPSB0cnVlO1xuICAgICAgICBldmVudHMuc25hcFBlbmFsdHlTaWRlID0gcmlnaHRGb3JjZSA+PSBsZWZ0Rm9yY2UgPyAncmlnaHQnIDogJ2xlZnQnO1xuICAgICAgICByZXR1cm4gZXZlbnRzO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5yb3BlSW50ZWdyaXR5IDwgMTAwKSB7XG4gICAgICAvLyBTbGlnaHQgcmVjb3ZlcnkgaWYgdGVuc2lvbiBicm91Z2h0IGJhY2sgaW50byBzYWZlIHpvbmVcbiAgICAgIHRoaXMucm9wZUludGVncml0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5yb3BlSW50ZWdyaXR5ICsgMTIgKiBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMucm91bmQudGFyZ2V0RGlzdGFuY2VNZXRlcnM7XG5cbiAgICAvLyBFdmFsdWF0ZSByb3VuZCBnb2Fsc1xuICAgIGlmICh0aGlzLnJvdW5kLmdvYWxUeXBlID09PSAnYmFsYW5jZScpIHtcbiAgICAgIGNvbnN0IGluQ2VudGVyWm9uZSA9IE1hdGguYWJzKHRoaXMua25vdE1ldGVycykgPD0gMC43NTtcbiAgICAgIGNvbnN0IGlzQmFsYW5jZWQgPSBuZXRGb3JjZSA9PT0gMCAmJiBNYXRoLmFicyh0aGlzLnZlbG9jaXR5KSA8IDAuMDg7XG4gICAgICBpZiAoaW5DZW50ZXJab25lICYmIGlzQmFsYW5jZWQpIHtcbiAgICAgICAgdGhpcy5ob2xkVGltZXIgKz0gY2xhbXBlZER0O1xuICAgICAgICBpZiAodGhpcy5ob2xkVGltZXIgPj0gdGhpcy5yb3VuZC5ob2xkU2Vjb25kcykge1xuICAgICAgICAgIHRoaXMucGhhc2UgPSAnd29uJztcbiAgICAgICAgICBldmVudHMud29uID0gdHJ1ZTtcbiAgICAgICAgICBldmVudHMudGllU2hvY2t3YXZlID0gdHJ1ZTsgLy8gRXhhY3QgZXF1aWxpYnJpdW0gdGllIHNob2Nrd2F2ZSFcbiAgICAgICAgICByZXR1cm4gZXZlbnRzO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmhvbGRUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuaG9sZFRpbWVyIC0gY2xhbXBlZER0ICogMC44KTtcbiAgICAgIH1cblxuICAgICAgaWYgKE1hdGguYWJzKHRoaXMua25vdE1ldGVycykgPj0gdGFyZ2V0KSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnZmFpbGVkJztcbiAgICAgICAgZXZlbnRzLmZhaWxlZCA9IHRydWU7XG4gICAgICAgIHJldHVybiBldmVudHM7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnJvdW5kLmdvYWxUeXBlID09PSAncHVsbF9yaWdodCcpIHtcbiAgICAgIGlmICh0aGlzLmtub3RNZXRlcnMgPj0gdGFyZ2V0KSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnd29uJztcbiAgICAgICAgZXZlbnRzLndvbiA9IHRydWU7XG4gICAgICAgIHJldHVybiBldmVudHM7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5rbm90TWV0ZXJzIDw9IC10YXJnZXQpIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdmYWlsZWQnO1xuICAgICAgICBldmVudHMuZmFpbGVkID0gdHJ1ZTtcbiAgICAgICAgcmV0dXJuIGV2ZW50cztcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucm91bmQuZ29hbFR5cGUgPT09ICdwdWxsX2xlZnQnKSB7XG4gICAgICBpZiAodGhpcy5rbm90TWV0ZXJzIDw9IC10YXJnZXQpIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICd3b24nO1xuICAgICAgICBldmVudHMud29uID0gdHJ1ZTtcbiAgICAgICAgcmV0dXJuIGV2ZW50cztcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmtub3RNZXRlcnMgPj0gdGFyZ2V0KSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnZmFpbGVkJztcbiAgICAgICAgZXZlbnRzLmZhaWxlZCA9IHRydWU7XG4gICAgICAgIHJldHVybiBldmVudHM7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVGltZSBsaW1pdCBjaGVjazogaWYgdGltZSBleHBpcmVzIHdpdGgga25vdCBuZWFyIGRlYWQgY2VudGVyLCB0cmlnZ2VyIFRpZSBTaG9ja3dhdmUhXG4gICAgaWYgKHRoaXMuZWxhcHNlZFB1bGxUaW1lID49IHRoaXMucm91bmQudGltZUxpbWl0U2Vjb25kcykge1xuICAgICAgaWYgKE1hdGguYWJzKHRoaXMua25vdE1ldGVycykgPD0gMC42KSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAndGllJztcbiAgICAgICAgZXZlbnRzLnRpZVNob2Nrd2F2ZSA9IHRydWU7XG4gICAgICAgIGlmICh0aGlzLnJvdW5kLmdvYWxUeXBlID09PSAnYmFsYW5jZScpIHtcbiAgICAgICAgICB0aGlzLnBoYXNlID0gJ3dvbic7XG4gICAgICAgICAgZXZlbnRzLndvbiA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucGhhc2UgPSAnZmFpbGVkJztcbiAgICAgICAgZXZlbnRzLmZhaWxlZCA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIGV2ZW50cztcbiAgfVxufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGhpZ2hlc3RSb3VuZDogMSxcbiAgdHVyYm9MZXZlbDogMCxcbiAgc3BhcmtzOiAwLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICduZXRfZm9yY2VfYXJlbmFfc2F2ZV92MSc7XG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5mdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKG9iai5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihOdW1iZXIob2JqLmhpZ2hTY29yZSkpKSA6IDAsXG4gICAgaGlnaGVzdFJvdW5kOiBOdW1iZXIuaXNGaW5pdGUob2JqLmhpZ2hlc3RSb3VuZCkgPyBNYXRoLm1heCgxLCBNYXRoLmZsb29yKE51bWJlcihvYmouaGlnaGVzdFJvdW5kKSkpIDogMSxcbiAgICB0dXJib0xldmVsOiBOdW1iZXIuaXNGaW5pdGUob2JqLnR1cmJvTGV2ZWwpID8gTWF0aC5taW4oMywgTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihOdW1iZXIob2JqLnR1cmJvTGV2ZWwpKSkpIDogMCxcbiAgICBzcGFya3M6IE51bWJlci5pc0Zpbml0ZShvYmouc3BhcmtzKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IoTnVtYmVyKG9iai5zcGFya3MpKSkgOiAwLFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHRpbWVvdXQgPSBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKTtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbc3RvcmFnZS5nZXQoU1RPUkFHRV9LRVksIG51bGwpLCB0aW1lb3V0XSk7XG4gICAgICByZXR1cm4gc2FuaXRpemVTYXZlKHJhdyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBjb25zdCBzdHIgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oU1RPUkFHRV9LRVkpO1xuICAgIGlmIChzdHIpIHJldHVybiBzYW5pdGl6ZVNhdmUoSlNPTi5wYXJzZShzdHIpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gc2FuZGJveGVkIGlmcmFtZSBmYWxsYmFja1xuICB9XG4gIHJldHVybiBzYW5pdGl6ZVNhdmUobWVtb3J5RmFsbGJhY2suZ2V0KFNUT1JBR0VfS0VZKSk7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoZGF0YTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgY2xlYW4gPSBzYW5pdGl6ZVNhdmUoZGF0YSk7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChTVE9SQUdFX0tFWSwgY2xlYW4pO1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBjbGVhbik7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgSVBDIGVycm9yc1xuICAgIH1cbiAgICByZXR1cm47XG4gIH1cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIEpTT04uc3RyaW5naWZ5KGNsZWFuKSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZSBTZWN1cml0eUVycm9yIGluIHNhbmRib3hlZCBpZnJhbWVzXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0RGF0YTogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoeyBbU1RPUkFHRV9LRVldOiBzYW5pdGl6ZVNhdmUoZ2V0RGF0YSgpKSB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdmlicmF0ZUxpZ2h0KG1zID0gMTUpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgdHlwZW9mIG5hdmlnYXRvci52aWJyYXRlID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZShtcyk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBpZ25vcmUgdW5zdXBwb3J0ZWRcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDb2Fyc2VQb2ludGVyKCk6IGJvb2xlYW4ge1xuICB0cnkge1xuICAgIHJldHVybiB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWluKDM2MCwgd2lkdGggKiAwLjY1KTtcbiAgICBjb25zdCBiYXJIID0gMjI7XG4gICAgY29uc3QgY3ggPSB3aWR0aCAvIDI7XG4gICAgY29uc3QgY3kgPSBoZWlnaHQgLyAyO1xuXG4gICAgdGhpcy5hZGQucmVjdGFuZ2xlKGN4LCBjeSwgd2lkdGgsIGhlaWdodCwgMHgwZDE2MjkpO1xuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIDQ4LCAnTkVUIEZPUkNFIEFSRU5BJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQmFuZ2Vycywgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTAzMycsXG4gICAgICAgIHN0cm9rZTogJyMwMDAwMDAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgZnJhbWUgPSB0aGlzLmFkZC5yZWN0YW5nbGUoY3gsIGN5ICsgMTIsIGJhclcgKyA4LCBiYXJIICsgOCwgMHgwMDAwMDApLnNldFN0cm9rZVN0eWxlKDMsIDB4MzhkOWZmKTtcbiAgICBjb25zdCBmaWxsID0gdGhpcy5hZGQucmVjdGFuZ2xlKGN4IC0gYmFyVyAvIDIsIGN5ICsgMTIsIDQsIGJhckgsIDB4ZmZlMDMzKS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodmFsOiBudW1iZXIpID0+IHtcbiAgICAgIGZpbGwud2lkdGggPSBNYXRoLm1heCg0LCBiYXJXICogdmFsKTtcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQub25jZSgnY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICB0aXRsZS5kZXN0cm95KCk7XG4gICAgICBmcmFtZS5kZXN0cm95KCk7XG4gICAgICBmaWxsLmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIC8vIEJhY2tncm91bmRcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FyZW5hX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9hcmVuYV9iZy5wbmcnKTtcblxuICAgIC8vIFN0YXRpYyBiYXNlIHNwcml0ZXNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvYWNoJywgJ2Fzc2V0cy9zcHJpdGVzL2NvYWNoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm90XzEwbicsICdhc3NldHMvc3ByaXRlcy9ib3RfMTBuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm90XzIwbicsICdhc3NldHMvc3ByaXRlcy9ib3RfMjBuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm90XzMwbicsICdhc3NldHMvc3ByaXRlcy9ib3RfMzBuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm90XzUwbicsICdhc3NldHMvc3ByaXRlcy9ib3RfNTBuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgna25vdF9lbWJsZW0nLCAnYXNzZXRzL3Nwcml0ZXMva25vdF9lbWJsZW0ucG5nJyk7XG5cbiAgICAvLyBBbmltYXRlZCBzcHJpdGVzaGVldHNcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2NvYWNoX3doaXN0bGVfc2hlZXQnLCAnYXNzZXRzL3Nwcml0ZXMvY29hY2hfd2hpc3RsZV9hbmltXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYm90XzEwbl9wdWxsX3NoZWV0JywgJ2Fzc2V0cy9zcHJpdGVzL2JvdF8xMG5fcHVsbF9hbmltXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYm90XzIwbl9wdWxsX3NoZWV0JywgJ2Fzc2V0cy9zcHJpdGVzL2JvdF8yMG5fcHVsbF9hbmltXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYm90XzMwbl9wdWxsX3NoZWV0JywgJ2Fzc2V0cy9zcHJpdGVzL2JvdF8zMG5fcHVsbF9hbmltXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYm90XzUwbl9wdWxsX3NoZWV0JywgJ2Fzc2V0cy9zcHJpdGVzL2JvdF81MG5fcHVsbF9hbmltXzJ4Mi5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuXG4gICAgLy8gQXVkaW9cbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2JnbV9hcmVuYScsICdhc3NldHMvYXVkaW8vYmdtX2FyZW5hLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3doaXN0bGUnLCAnYXNzZXRzL2F1ZGlvL3NmeF93aGlzdGxlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2RlcGxveScsICdhc3NldHMvYXVkaW8vc2Z4X2RlcGxveS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9yZW1vdmUnLCAnYXNzZXRzL2F1ZGlvL3NmeF9yZW1vdmUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY3JlYWsnLCAnYXNzZXRzL2F1ZGlvL3NmeF9jcmVhay53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zbmFwJywgJ2Fzc2V0cy9hdWRpby9zZnhfc25hcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF90dXJibycsICdhc3NldHMvYXVkaW8vc2Z4X3R1cmJvLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3Nob2Nrd2F2ZScsICdhc3NldHMvYXVkaW8vc2Z4X3Nob2Nrd2F2ZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF93aW4nLCAnYXNzZXRzL2F1ZGlvL3NmeF93aW4ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfbG9zZScsICdhc3NldHMvYXVkaW8vc2Z4X2xvc2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jcmVhdGVBbmltYXRpb25zKCk7XG5cbiAgICAvLyBFbnN1cmUgY3VzdG9tIHdlYiBmb250cyBhcmUgcmVhZHkgYmVmb3JlIHJlbmRlcmluZyBjb21pYyBIVUQgdGV4dFxuICAgIGNvbnN0IHN0YXJ0QXJlbmEgPSAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdBcmVuYVNjZW5lJyk7XG4gICAgfTtcblxuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDQwMCkpLFxuICAgICAgXSkudGhlbihzdGFydEFyZW5hKTtcbiAgICB9IGVsc2Uge1xuICAgICAgc3RhcnRBcmVuYSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQW5pbWF0aW9ucygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdjb2FjaF93aGlzdGxlJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnY29hY2hfd2hpc3RsZScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnY29hY2hfd2hpc3RsZV9zaGVldCcsIHsgc3RhcnQ6IDAsIGVuZDogMjcgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTIsXG4gICAgICAgIHJlcGVhdDogMCxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdjb2FjaF9pZGxlJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnY29hY2hfaWRsZScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnY29hY2hfd2hpc3RsZV9zaGVldCcsIHsgc3RhcnQ6IDAsIGVuZDogOSB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiA4LFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2JvdF8xMG5fcHVsbCcpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2JvdF8xMG5fcHVsbCcsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnYm90XzEwbl9wdWxsX3NoZWV0JywgeyBzdGFydDogNCwgZW5kOiAxOCB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMSxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdib3RfMjBuX3B1bGwnKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdib3RfMjBuX3B1bGwnLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ2JvdF8yMG5fcHVsbF9zaGVldCcsIHsgc3RhcnQ6IDQsIGVuZDogMTggfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTEsXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnYm90XzMwbl9wdWxsJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnYm90XzMwbl9wdWxsJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdib3RfMzBuX3B1bGxfc2hlZXQnLCB7IHN0YXJ0OiA0LCBlbmQ6IDE4IH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEwLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2JvdF81MG5fcHVsbCcpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2JvdF81MG5fcHVsbCcsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnYm90XzUwbl9wdWxsX3NoZWV0JywgeyBzdGFydDogMCwgZW5kOiAzIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDgsXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDY1osTUFBTSxrQkFBTixNQUFzQjtBQUFBLElBQ25CO0FBQUEsSUFDQSxNQUFxQztBQUFBLElBQ3JDLFFBQVE7QUFBQSxJQUNSLFdBQVc7QUFBQSxJQUNYLGNBQWM7QUFBQSxJQUV0QixZQUFZLE9BQXFCLFFBQVEsT0FBTztBQUM5QyxXQUFLLFFBQVE7QUFDYixXQUFLLFFBQVE7QUFBQSxJQUNmO0FBQUEsSUFFTyxvQkFBMEI7QUFDL0IsVUFBSSxDQUFDLEtBQUssVUFBVTtBQUNsQixhQUFLLFdBQVc7QUFDaEIsY0FBTSxNQUFNLEtBQUssTUFBTTtBQUN2QixZQUFJLEtBQUssV0FBVyxJQUFJLFFBQVEsVUFBVSxhQUFhO0FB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QUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLElBQzNCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0EsT0FBTyxDQUFDLFdBQVcsVUFBVTtBQUFBLElBQzdCLFdBQVc7QUFBQSxNQUNULFVBQVUsQ0FBQyxTQUFzQjtBQUMvQix1Q0FBK0IsSUFBSTtBQUNuQyxjQUFNLFNBQVMsS0FBSztBQUNwQixZQUFJLFFBQVE7QUFDVixpQkFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxjQUFFLGVBQWU7QUFBQSxVQUNuQixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE1BQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiY29uZmlnIiwgIm5ldEZvcmNlIiwgIlBoYXNlciIsICJjb25maWciLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
