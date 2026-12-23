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

  // ../tmp/pf-build-phaser-shim-RRJFZH/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-RRJFZH/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const barW = Math.min(340, width * 0.65);
      const barH = 16;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const bg = this.add.rectangle(cx, cy, barW + 8, barH + 8, 3810069, 0.9).setStrokeStyle(2, 13145142);
      const fill = this.add.rectangle(cx - barW * 0.5, cy, 4, barH, 15911012).setOrigin(0, 0.5);
      this.load.on("progress", (p) => {
        fill.width = Math.max(4, barW * p);
      });
      this.load.on("complete", () => {
        bg.destroy();
        fill.destroy();
      });
      this.load.image("river_water", "assets/backgrounds/river_water.png");
      this.load.image("bank_grass", "assets/backgrounds/bank_grass.png");
      this.load.image("ferry", "assets/sprites/ferry.png");
      this.load.image("dock_pier", "assets/sprites/dock_pier.png");
      this.load.image("floating_log", "assets/sprites/floating_log.png");
      this.load.image("debris_crate", "assets/sprites/debris_crate.png");
      this.load.image("river_rock", "assets/sprites/river_rock.png");
      this.load.image("whirlpool", "assets/sprites/whirlpool.png");
      this.load.audio("bgm_river", "assets/audio/bgm_river.mp3");
      this.load.audio("sfx_water", "assets/audio/sfx_water.wav");
      this.load.audio("sfx_engine", "assets/audio/sfx_engine.wav");
      this.load.audio("sfx_splash_bump", "assets/audio/sfx_splash_bump.wav");
      this.load.audio("sfx_dock_bell", "assets/audio/sfx_dock_bell.wav");
      this.load.audio("sfx_low_fuel", "assets/audio/sfx_low_fuel.wav");
      this.load.audio("sfx_upgrade", "assets/audio/sfx_upgrade.wav");
      this.load.audio("sfx_fail", "assets/audio/sfx_fail.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
    }
    create() {
      this.scene.start("RiverScene");
    }
  };

  // src/scenes/RiverScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var WORLD_W = 1280;
  var WORLD_H = 720;
  var LEFT_BANK_X = 152;
  var RIGHT_BANK_X = 1128;
  var BASE_FERRY_SPEED = 235;
  var BASE_FUEL_BURN = 9.2;
  var IDLE_FUEL_BURN = 1.6;
  var BASE_TURN_RATE = 2.45;
  var UPGRADE_CATALOG = [
    {
      key: "boiler",
      title: "Steam Boiler",
      desc: "Boosts max engine thrust (+16% per tier) to cut across heavy rapids.",
      maxTier: 4,
      costs: [45, 75, 115, 165],
      statLabel: (tier) => `${Math.round(getMaxFerrySpeed(tier))} kn`
    },
    {
      key: "condenser",
      title: "Fuel Condenser",
      desc: "Recovers steam pressure (-14% fuel burn per tier) for longer crossings.",
      maxTier: 4,
      costs: [40, 65, 100, 145],
      statLabel: (tier) => `${Math.round((1 - getFuelBurnMultiplier(tier)) * 100)}% saved`
    },
    {
      key: "rudder",
      title: "Oak Rudder",
      desc: "Sharpens helm turn rate (+18%) and reduces debris knockback.",
      maxTier: 4,
      costs: [35, 60, 95, 135],
      statLabel: (tier) => `${Math.round((1 + tier * 0.18) * 100)}% helm`
    }
  ];
  function getMaxFerrySpeed(boilerTier) {
    return BASE_FERRY_SPEED * (1 + boilerTier * 0.16);
  }
  function getFuelBurnMultiplier(condenserTier) {
    return Math.pow(0.86, condenserTier);
  }
  function getTurnRate(rudderTier) {
    return BASE_TURN_RATE * (1 + rudderTier * 0.18);
  }
  function getDebrisResistance(rudderTier) {
    return Math.pow(0.84, rudderTier);
  }
  function getDefaultUpgrades() {
    return { boiler: 0, condenser: 0, rudder: 0 };
  }
  var LEVELS = [
    {
      id: 1,
      name: "Willow Bend",
      subtitle: "Steady southward current. Aim upstream to align your green Resultant arrow with the pier.",
      currentVx: 0,
      currentVy: 105,
      startY: 0.52,
      targetY: 0.52,
      dockTolerance: 58,
      fuelBudget: 100,
      logSpawnRate: 0.45,
      debrisRatio: 0.2,
      windCorridors: [],
      whirlpools: [],
      rocks: [
        { x: 640, y: 230, scale: 0.32 }
      ],
      baseReward: 55
    },
    {
      id: 2,
      name: "Timber Rapids",
      subtitle: "Brisk current with drifting timber and a mid-channel whirlpool vortex.",
      currentVx: 0,
      currentVy: 145,
      startY: 0.56,
      targetY: 0.44,
      dockTolerance: 54,
      fuelBudget: 100,
      logSpawnRate: 0.72,
      debrisRatio: 0.35,
      windCorridors: [],
      whirlpools: [
        { x: 650, y: 390, radius: 112, swirlSpeed: 92, pullSpeed: 38, clockwise: true }
      ],
      rocks: [
        { x: 460, y: 210, scale: 0.3 },
        { x: 830, y: 520, scale: 0.33 }
      ],
      baseReward: 75
    },
    {
      id: 3,
      name: "Gale Narrows",
      subtitle: "A crosswind air corridor cuts through mid-river, adding an extra southward gust vector!",
      currentVx: 0,
      currentVy: 155,
      startY: 0.5,
      targetY: 0.42,
      dockTolerance: 52,
      fuelBudget: 105,
      logSpawnRate: 0.68,
      debrisRatio: 0.35,
      windCorridors: [
        { xMin: 500, xMax: 780, vx: -32, vy: 85, label: "CROSSWIND CORRIDOR" }
      ],
      whirlpools: [],
      rocks: [
        { x: 390, y: 470, scale: 0.3 },
        { x: 890, y: 250, scale: 0.32 }
      ],
      baseReward: 95
    },
    {
      id: 4,
      name: "Vortex Gorge",
      subtitle: "Twin counter-rotating whirlpools bend the local water vectors mid-crossing.",
      currentVx: 0,
      currentVy: 180,
      startY: 0.58,
      targetY: 0.38,
      dockTolerance: 50,
      fuelBudget: 108,
      logSpawnRate: 0.82,
      debrisRatio: 0.42,
      windCorridors: [],
      whirlpools: [
        { x: 520, y: 310, radius: 115, swirlSpeed: 108, pullSpeed: 42, clockwise: true },
        { x: 775, y: 445, radius: 118, swirlSpeed: 112, pullSpeed: 44, clockwise: false }
      ],
      rocks: [
        { x: 645, y: 575, scale: 0.32 },
        { x: 650, y: 155, scale: 0.3 }
      ],
      baseReward: 115
    },
    {
      id: 5,
      name: "Tempest Strait",
      subtitle: "Heavy rapids, shifting crosswind corridor, and swirling debris. Upgrade your boiler!",
      currentVx: 0,
      currentVy: 205,
      startY: 0.62,
      targetY: 0.36,
      dockTolerance: 48,
      fuelBudget: 112,
      logSpawnRate: 0.95,
      debrisRatio: 0.48,
      windCorridors: [
        { xMin: 430, xMax: 670, vx: -42, vy: 95, label: "GALE CORRIDOR" }
      ],
      whirlpools: [
        { x: 820, y: 340, radius: 120, swirlSpeed: 118, pullSpeed: 46, clockwise: true }
      ],
      rocks: [
        { x: 360, y: 270, scale: 0.31 },
        { x: 700, y: 540, scale: 0.33 }
      ],
      baseReward: 140
    },
    {
      id: 6,
      name: "Grand Cataract",
      subtitle: "Raging cataract current with dual vortexes and a headwind air corridor. Master the vectors!",
      currentVx: 0,
      currentVy: 235,
      startY: 0.64,
      targetY: 0.34,
      dockTolerance: 46,
      fuelBudget: 116,
      logSpawnRate: 1.08,
      debrisRatio: 0.5,
      windCorridors: [
        { xMin: 560, xMax: 830, vx: -52, vy: 100, label: "CATARACT GALE" }
      ],
      whirlpools: [
        { x: 460, y: 380, radius: 116, swirlSpeed: 125, pullSpeed: 48, clockwise: false },
        { x: 880, y: 290, radius: 116, swirlSpeed: 125, pullSpeed: 48, clockwise: true }
      ],
      rocks: [
        { x: 660, y: 210, scale: 0.31 },
        { x: 640, y: 530, scale: 0.32 }
      ],
      baseReward: 180
    }
  ];

  // src/audio.ts
  var AudioController = class {
    sound;
    bgm;
    waterLoop;
    engineLoop;
    unlocked = false;
    muted = false;
    lowFuelCooldown = 0;
    constructor(sound, initiallyMuted = false) {
      this.sound = sound;
      this.muted = initiallyMuted;
      this.sound.mute = initiallyMuted;
    }
    unlockAndStartLoops() {
      if (this.unlocked) return;
      this.unlocked = true;
      const webAudio = this.sound;
      if (webAudio.context && webAudio.context.state === "suspended") {
        void webAudio.context.resume().catch(() => {
        });
      }
      try {
        if (!this.bgm && this.sound.game.cache.audio.exists("bgm_river")) {
          this.bgm = this.sound.add("bgm_river", { loop: true, volume: 0.3 });
          this.bgm.play();
        }
        if (!this.waterLoop && this.sound.game.cache.audio.exists("sfx_water")) {
          this.waterLoop = this.sound.add("sfx_water", { loop: true, volume: 0.18 });
          this.waterLoop.play();
        }
        if (!this.engineLoop && this.sound.game.cache.audio.exists("sfx_engine")) {
          this.engineLoop = this.sound.add("sfx_engine", { loop: true, volume: 0 });
          this.engineLoop.play();
        }
      } catch {
      }
    }
    setMuted(mute) {
      this.muted = mute;
      this.sound.mute = mute;
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    updateContinuous(throttle, isPlaying, lowFuel, dt) {
      if (!this.unlocked) return;
      if (this.engineLoop) {
        const targetVol = isPlaying ? 0.04 + throttle * 0.26 : 0;
        const targetRate = 0.72 + throttle * 0.72;
        const snd = this.engineLoop;
        if (typeof snd.setVolume === "function") snd.setVolume(targetVol);
        if (typeof snd.setRate === "function") snd.setRate(targetRate);
      }
      if (this.waterLoop) {
        const snd = this.waterLoop;
        if (typeof snd.setVolume === "function") {
          snd.setVolume(isPlaying ? 0.22 : 0.1);
        }
      }
      if (isPlaying && lowFuel) {
        this.lowFuelCooldown -= dt;
        if (this.lowFuelCooldown <= 0) {
          this.lowFuelCooldown = 1.15;
          this.playOneShot("sfx_low_fuel", 0.34);
        }
      } else {
        this.lowFuelCooldown = 0.2;
      }
    }
    playSplashBump() {
      this.playOneShot("sfx_splash_bump", 0.65);
    }
    playDockBell() {
      this.playOneShot("sfx_dock_bell", 0.72);
    }
    playUpgrade() {
      this.playOneShot("sfx_upgrade", 0.62);
    }
    playFail() {
      this.playOneShot("sfx_fail", 0.58);
    }
    playClick() {
      this.playOneShot("sfx_click", 0.45);
    }
    playOneShot(key, volume) {
      if (!this.unlocked || this.muted) return;
      if (!this.sound.game.cache.audio.exists(key)) return;
      try {
        this.sound.play(key, { volume });
      } catch {
      }
    }
    destroy() {
      this.bgm?.stop();
      this.waterLoop?.stop();
      this.engineLoop?.stop();
    }
  };

  // src/ui.ts
  var GameUI = class {
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    hudLevel = document.getElementById("hud-level");
    hudGold = document.getElementById("hud-gold");
    hudScore = document.getElementById("hud-score");
    fuelGaugeWrap = document.getElementById("fuel-gauge-wrap");
    fuelArc = document.getElementById("fuel-arc");
    fuelNeedle = document.getElementById("fuel-needle");
    fuelPctText = document.getElementById("fuel-pct-text");
    fuelLowBadge = document.getElementById("fuel-low-badge");
    vecBoatVal = document.getElementById("vec-boat-val");
    vecCurrVal = document.getElementById("vec-curr-val");
    vecResVal = document.getElementById("vec-res-val");
    vecHdgVal = document.getElementById("vec-hdg-val");
    hintText = document.getElementById("hint-text");
    throttleBtn = document.getElementById("throttle-btn");
    muteBtn = document.getElementById("btn-mute");
    retryBtn = document.getElementById("btn-retry");
    titleOverlay = document.getElementById("title-overlay");
    startBtn = document.getElementById("btn-start");
    shopOverlay = document.getElementById("shop-overlay");
    shopHeading = document.getElementById("shop-heading");
    shopSub = document.getElementById("shop-sub");
    shopReward = document.getElementById("shop-reward");
    shopFuel = document.getElementById("shop-fuel");
    shopGold = document.getElementById("shop-gold");
    shopGrid = document.getElementById("shop-grid");
    nextLevelBtn = document.getElementById("btn-next-level");
    failOverlay = document.getElementById("fail-overlay");
    failHeading = document.getElementById("fail-heading");
    failReason = document.getElementById("fail-reason");
    failLevel = document.getElementById("fail-level");
    failScore = document.getElementById("fail-score");
    failRetryBtn = document.getElementById("btn-fail-retry");
    failShopBtn = document.getElementById("btn-fail-shop");
    callbacks;
    constructor(callbacks) {
      this.callbacks = callbacks;
      const isTouch = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      this.hintText.textContent = isTouch ? "Drag on River to Aim & Steer" : "A/D Steer \xB7 W/S Throttle \xB7 Drag to Aim";
      this.startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!this.startBtn.disabled) this.callbacks.onStartGame();
      });
      this.titleOverlay.addEventListener("click", () => {
        if (!this.startBtn.disabled) this.callbacks.onStartGame();
      });
      this.retryBtn.addEventListener("click", () => this.callbacks.onRetryCrossing());
      this.failRetryBtn.addEventListener("click", () => this.callbacks.onRetryCrossing());
      this.failShopBtn.addEventListener("click", () => this.callbacks.onOpenShopFromFail());
      this.nextLevelBtn.addEventListener("click", () => this.callbacks.onNextCrossing());
      this.muteBtn.addEventListener("click", () => this.callbacks.onToggleMute());
      this.throttleBtn.addEventListener("click", () => this.callbacks.onToggleThrottle());
    }
    setReadyToPlay() {
      this.startBtn.disabled = false;
      this.startBtn.textContent = "Start Crossing";
    }
    setMutedIcon(muted) {
      this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
    setScreen(screen) {
      this.titleOverlay.classList.toggle("visible", screen === "title");
      this.shopOverlay.classList.toggle("visible", screen === "shop" || screen === "victory");
      this.failOverlay.classList.toggle("visible", screen === "gameover");
      const showHud = screen === "playing";
      this.hudTop.classList.toggle("visible", showHud);
      this.hudBottom.classList.toggle("visible", showHud);
    }
    updateHudHeader(levelIndex, level, gold, score) {
      this.hudLevel.textContent = `${levelIndex + 1}/${LEVELS.length} \xB7 ${level.name}`;
      this.hudGold.textContent = `${gold}`;
      this.hudScore.textContent = `${score}`;
    }
    updateTelemetry(t) {
      const pct = Math.max(0, Math.min(1, t.fuel / Math.max(1, t.maxFuel)));
      const pctInt = Math.round(pct * 100);
      const lowFuel = pct <= 0.25;
      const arcLen = 198;
      this.fuelArc.setAttribute("stroke-dashoffset", `${(1 - pct) * arcLen}`);
      this.fuelArc.setAttribute("stroke", lowFuel ? "#ff5747" : pct <= 0.5 ? "#f5a938" : "#f0c854");
      const needleDeg = -125 + pct * 250;
      this.fuelNeedle.setAttribute("transform", `rotate(${needleDeg.toFixed(1)} 60 60)`);
      this.fuelPctText.textContent = `${pctInt}%`;
      this.fuelLowBadge.textContent = lowFuel ? "LOW FUEL!" : "STEAM";
      this.fuelGaugeWrap.classList.toggle("low-fuel", lowFuel);
      this.vecBoatVal.textContent = `${Math.round(t.boatSpeed)}`;
      this.vecCurrVal.textContent = `${Math.round(t.currentSpeed)}`;
      this.vecResVal.textContent = `${Math.round(t.resultantSpeed)}`;
      const hdgSign = t.headingDeg > 0 ? "+" : "";
      this.vecHdgVal.textContent = `${hdgSign}${Math.round(t.headingDeg)}\xB0`;
      const pctThrottle = Math.round(t.throttle * 100);
      this.throttleBtn.textContent = pctThrottle > 10 ? `STEAM ${pctThrottle}%` : "FULL STEAM";
    }
    showShop(params) {
      this.shopHeading.textContent = params.heading;
      this.shopSub.textContent = params.subtitle;
      this.shopReward.textContent = params.rewardGold > 0 ? `+${params.rewardGold} Gold` : "Drydock";
      this.shopFuel.textContent = `${params.fuelPct}%`;
      this.shopGold.textContent = `${params.totalGold} Gold`;
      this.nextLevelBtn.textContent = params.nextButtonLabel;
      this.renderShopCards(params.totalGold, params.upgrades);
      this.setScreen(params.isVictory ? "victory" : "shop");
    }
    renderShopCards(totalGold, upgrades) {
      this.shopGold.textContent = `${totalGold} Gold`;
      this.shopGrid.innerHTML = "";
      for (const spec of UPGRADE_CATALOG) {
        const tier = upgrades[spec.key];
        const maxed = tier >= spec.maxTier;
        const cost = maxed ? 0 : spec.costs[tier];
        const canAfford = !maxed && totalGold >= cost;
        const card = document.createElement("div");
        card.className = "upgrade-card";
        const pips = Array.from(
          { length: spec.maxTier },
          (_, i) => `<span class="tier-pip ${i < tier ? "filled" : ""}"></span>`
        ).join("");
        card.innerHTML = `
        <div>
          <h3 class="upgrade-title">${spec.title}</h3>
          <p class="upgrade-desc">${spec.desc}</p>
        </div>
        <div>
          <div class="tier-pips">${pips}</div>
          <p class="upgrade-desc" style="margin-top:6px;color:#ffe59c;">Current: ${spec.statLabel(tier)}</p>
        </div>
      `;
        const btn = document.createElement("button");
        btn.className = "brass-btn upgrade-btn";
        btn.textContent = maxed ? "MAXED" : `Tune \xB7 ${cost}g`;
        btn.disabled = !canAfford;
        btn.addEventListener("click", () => this.callbacks.onPurchaseUpgrade(spec.key));
        card.appendChild(btn);
        this.shopGrid.appendChild(card);
      }
    }
    showFailure(heading, reason, levelIndex, score) {
      this.failHeading.textContent = heading;
      this.failReason.textContent = reason;
      this.failLevel.textContent = `${levelIndex + 1}/${LEVELS.length}`;
      this.failScore.textContent = `${score}`;
      this.setScreen("gameover");
    }
  };

  // src/platform.ts
  var SAVE_KEY = "current_crossing_quest_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  function getDefaultSave() {
    return {
      gold: 0,
      score: 0,
      bestScore: 0,
      highestLevel: 0,
      upgrades: getDefaultUpgrades(),
      muted: false
    };
  }
  async function loadSaveData() {
    const defaults = getDefaultSave();
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        const result = await Promise.race([
          storage.get(SAVE_KEY, void 0),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (result && typeof result === "object") {
          return mergeSave(defaults, result);
        }
        return defaults;
      }
      try {
        const raw = window.localStorage.getItem(SAVE_KEY);
        if (raw) {
          return mergeSave(defaults, JSON.parse(raw));
        }
      } catch {
        const mem = memoryFallback.get(SAVE_KEY);
        if (mem) return mergeSave(defaults, mem);
      }
    } catch {
    }
    return defaults;
  }
  function persistSaveData(data) {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        void storage.set(SAVE_KEY, data).catch(() => {
        });
        return;
      }
      try {
        window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      } catch {
        memoryFallback.set(SAVE_KEY, data);
      }
    } catch {
      memoryFallback.set(SAVE_KEY, data);
    }
  }
  function mergeSave(defaults, partial) {
    return {
      gold: typeof partial.gold === "number" ? partial.gold : defaults.gold,
      score: typeof partial.score === "number" ? partial.score : defaults.score,
      bestScore: typeof partial.bestScore === "number" ? partial.bestScore : defaults.bestScore,
      highestLevel: typeof partial.highestLevel === "number" ? partial.highestLevel : defaults.highestLevel,
      muted: typeof partial.muted === "boolean" ? partial.muted : defaults.muted,
      upgrades: {
        boiler: typeof partial.upgrades?.boiler === "number" ? partial.upgrades.boiler : 0,
        condenser: typeof partial.upgrades?.condenser === "number" ? partial.upgrades.condenser : 0,
        rudder: typeof partial.upgrades?.rudder === "number" ? partial.upgrades.rudder : 0
      }
    };
  }

  // src/scenes/RiverScene.ts
  var RiverScene = class extends import_phaser2.default.Scene {
    audio;
    ui;
    save = getDefaultSave();
    screen = "title";
    levelIndex = 0;
    level = LEVELS[0];
    launched = false;
    simPaused = false;
    // World display objects
    riverTile;
    riverRippleTile;
    leftBankTile;
    rightBankTile;
    shoreGfx;
    windGfx;
    windLabels = [];
    streakGfx;
    wakeGfx;
    vectorGfx;
    pierMarkerGfx;
    startDock;
    targetDock;
    targetSign;
    ferry;
    // Ferry physics state
    ferryX = LEFT_BANK_X + 64;
    ferryY = WORLD_H * 0.5;
    heading = -0.35;
    // radians (0 = due East/right, negative = angled upstream/North)
    throttle = 0;
    fuel = 100;
    maxFuel = 100;
    impulseVx = 0;
    impulseVy = 0;
    resVx = 0;
    resVy = 0;
    boatVx = 0;
    boatVy = 0;
    localCurrVx = 0;
    localCurrVy = 0;
    hullHits = 0;
    hitFlashTimer = 0;
    elapsedTime = 0;
    // Hazards & particles
    currentStreaks = [];
    windStreaks = [];
    wakePoints = [];
    smokePuffs = [];
    driftingHazards = [];
    staticRocks = [];
    whirlpools = [];
    logSpawnTimer = 0;
    wakeEmitTimer = 0;
    smokeEmitTimer = 0;
    // Input state
    keys;
    pointerAiming = false;
    pointerWorldX = 0;
    pointerWorldY = 0;
    // Bound resize handler for clean teardown
    resizeHandler;
    hudSyncAccum = 0;
    constructor() {
      super({ key: "RiverScene" });
    }
    init() {
      this.screen = "title";
      this.launched = false;
      this.simPaused = false;
      this.pointerAiming = false;
      this.driftingHazards = [];
      this.staticRocks = [];
      this.whirlpools = [];
      this.wakePoints = [];
      this.smokePuffs = [];
    }
    create() {
      this.audio = new AudioController(this.sound, this.save.muted);
      this.ui = new GameUI({
        onStartGame: () => {
          this.audio.unlockAndStartLoops();
          this.audio.playClick();
          this.startCrossing(this.levelIndex);
        },
        onRetryCrossing: () => {
          this.audio.unlockAndStartLoops();
          this.audio.playClick();
          this.startCrossing(this.levelIndex);
        },
        onNextCrossing: () => {
          this.audio.unlockAndStartLoops();
          this.audio.playClick();
          if (this.screen === "victory") {
            this.levelIndex = 0;
          }
          this.startCrossing(this.levelIndex);
        },
        onOpenShopFromFail: () => {
          this.audio.unlockAndStartLoops();
          this.audio.playClick();
          this.ui.showShop({
            isVictory: false,
            heading: "Riverside Drydock",
            subtitle: "Upgrade your steamboat engine, condenser, or rudder before trying again.",
            rewardGold: 0,
            fuelPct: 0,
            totalGold: this.save.gold,
            upgrades: this.save.upgrades,
            nextButtonLabel: `Retry ${this.level.name}`
          });
          this.screen = "shop";
        },
        onPurchaseUpgrade: (key) => {
          this.purchaseUpgrade(key);
        },
        onToggleMute: () => {
          this.audio.unlockAndStartLoops();
          const muted = this.audio.toggleMute();
          this.save.muted = muted;
          this.ui.setMutedIcon(muted);
          persistSaveData(this.save);
        },
        onToggleThrottle: () => {
          this.audio.unlockAndStartLoops();
          this.audio.playClick();
          if (this.screen !== "playing") return;
          this.launched = true;
          this.throttle = this.throttle > 0.15 ? 0 : 0.88;
        }
      });
      this.buildEnvironmentLayers();
      this.setupInput();
      this.setupLevelGeometry(0);
      this.applyCameraLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.applyCameraLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.audio.destroy();
      });
      void loadSaveData().then((loaded) => {
        this.save = loaded;
        this.audio.setMuted(loaded.muted);
        this.ui.setMutedIcon(loaded.muted);
        this.ui.updateHudHeader(this.levelIndex, this.level, this.save.gold, this.save.score);
      });
      this.ui.setReadyToPlay();
      this.ui.setScreen("title");
      this.syncWindowGameHandle();
    }
    buildEnvironmentLayers() {
      this.riverTile = this.add.tileSprite(
        WORLD_W * 0.5,
        WORLD_H * 0.5,
        WORLD_W + 400,
        WORLD_H + 400,
        "river_water"
      ).setDepth(0);
      this.riverRippleTile = this.add.tileSprite(
        WORLD_W * 0.5,
        WORLD_H * 0.5,
        WORLD_W + 400,
        WORLD_H + 400,
        "river_water"
      ).setDepth(1).setAlpha(0.32).setFlipX(true);
      this.riverRippleTile.tilePositionX = 340;
      this.riverRippleTile.tilePositionY = 512;
      this.windGfx = this.add.graphics().setDepth(2);
      this.streakGfx = this.add.graphics().setDepth(3);
      this.leftBankTile = this.add.tileSprite(
        LEFT_BANK_X * 0.5 - 120,
        WORLD_H * 0.5,
        LEFT_BANK_X + 240,
        WORLD_H + 400,
        "bank_grass"
      ).setDepth(5);
      this.rightBankTile = this.add.tileSprite(
        RIGHT_BANK_X + (WORLD_W - RIGHT_BANK_X) * 0.5 + 120,
        WORLD_H * 0.5,
        WORLD_W - RIGHT_BANK_X + 240,
        WORLD_H + 400,
        "bank_grass"
      ).setDepth(5);
      this.shoreGfx = this.add.graphics().setDepth(6);
      this.drawShorelines();
      this.wakeGfx = this.add.graphics().setDepth(8);
      this.startDock = this.add.image(LEFT_BANK_X + 26, WORLD_H * 0.5, "dock_pier").setScale(0.36).setDepth(10);
      this.targetDock = this.add.image(RIGHT_BANK_X - 26, WORLD_H * 0.5, "dock_pier").setScale(0.36).setFlipX(true).setDepth(10);
      this.pierMarkerGfx = this.add.graphics().setDepth(11);
      this.targetSign = this.add.text(RIGHT_BANK_X + 12, WORLD_H * 0.5 - 64, "RESCUE\nPIER", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffe8a3",
        stroke: "#3a200c",
        strokeThickness: 5,
        align: "center"
      }).setOrigin(0, 0.5).setDepth(14);
      this.ferry = this.add.image(this.ferryX, this.ferryY, "ferry").setScale(0.3).setDepth(20);
      this.vectorGfx = this.add.graphics().setDepth(26);
      this.currentStreaks = [];
      for (let i = 0; i < 42; i++) {
        this.currentStreaks.push({
          x: LEFT_BANK_X + 28 + Math.random() * (RIGHT_BANK_X - LEFT_BANK_X - 56),
          y: Math.random() * WORLD_H,
          len: 28 + Math.random() * 44,
          alpha: 0.22 + Math.random() * 0.28,
          width: 2 + Math.random() * 2.2,
          speedMul: 0.85 + Math.random() * 0.35
        });
      }
    }
    drawShorelines() {
      const g = this.shoreGfx;
      g.clear();
      const drawEdge = (baseX, dir) => {
        g.fillStyle(16777215, 0.34);
        g.beginPath();
        g.moveTo(baseX + dir * 16, -200);
        for (let y = -200; y <= WORLD_H + 200; y += 24) {
          const wobble = Math.sin(y * 0.032) * 8 + Math.cos(y * 0.075) * 4;
          g.lineTo(baseX + dir * (12 + wobble), y);
        }
        g.lineTo(baseX - dir * 12, WORLD_H + 200);
        g.lineTo(baseX - dir * 12, -200);
        g.closePath();
        g.fillPath();
        g.fillStyle(8217926, 0.88);
        g.beginPath();
        g.moveTo(baseX + dir * 4, -200);
        for (let y = -200; y <= WORLD_H + 200; y += 20) {
          const wobble = Math.sin(y * 0.032) * 7 + Math.cos(y * 0.075) * 3;
          g.lineTo(baseX + dir * wobble, y);
        }
        g.lineTo(baseX - dir * 18, WORLD_H + 200);
        g.lineTo(baseX - dir * 18, -200);
        g.closePath();
        g.fillPath();
        g.lineStyle(2.5, 3877402, 0.65);
        g.beginPath();
        for (let y = -200; y <= WORLD_H + 200; y += 20) {
          const wobble = Math.sin(y * 0.032) * 7 + Math.cos(y * 0.075) * 3;
          if (y === -200) g.moveTo(baseX + dir * wobble, y);
          else g.lineTo(baseX + dir * wobble, y);
        }
        g.strokePath();
      };
      drawEdge(LEFT_BANK_X, 1);
      drawEdge(RIGHT_BANK_X, -1);
    }
    setupInput() {
      const kb = this.input.keyboard;
      this.keys = {
        left: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.LEFT),
        right: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.RIGHT),
        up: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.UP),
        down: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.DOWN),
        a: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.A),
        d: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.D),
        w: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.W),
        s: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.S),
        space: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SPACE),
        r: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.R)
      };
      this.keys.space.on("down", () => {
        this.audio.unlockAndStartLoops();
        if (this.screen === "title") {
          this.audio.playClick();
          this.startCrossing(this.levelIndex);
          return;
        }
        if (this.screen === "gameover") {
          this.audio.playClick();
          this.startCrossing(this.levelIndex);
          return;
        }
        if (this.screen === "playing") {
          this.launched = true;
          this.throttle = this.throttle > 0.15 ? 0 : 0.88;
        }
      });
      kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.ENTER).on("down", () => {
        this.audio.unlockAndStartLoops();
        if (this.screen === "title" || this.screen === "gameover") {
          this.audio.playClick();
          this.startCrossing(this.levelIndex);
        }
      });
      this.keys.r.on("down", () => {
        if (this.screen === "playing" || this.screen === "gameover") {
          this.audio.unlockAndStartLoops();
          this.startCrossing(this.levelIndex);
        }
      });
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing") return;
        this.audio.unlockAndStartLoops();
        this.pointerAiming = true;
        this.launched = true;
        this.pointerWorldX = pointer.worldX;
        this.pointerWorldY = pointer.worldY;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.pointerAiming || this.screen !== "playing") return;
        this.pointerWorldX = pointer.worldX;
        this.pointerWorldY = pointer.worldY;
      });
      this.input.on("pointerup", () => {
        this.pointerAiming = false;
      });
    }
    applyCameraLayout(viewW, viewH) {
      const cam = this.cameras.main;
      if (!cam) return;
      const zoom = Math.min(viewW / WORLD_W, viewH / WORLD_H);
      cam.setZoom(Math.max(0.35, zoom));
      cam.centerOn(WORLD_W * 0.5, WORLD_H * 0.5);
    }
    startCrossing(idx) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
      this.setupLevelGeometry(this.levelIndex);
      this.screen = "playing";
      this.launched = false;
      this.simPaused = false;
      this.ui.setScreen("playing");
      this.ui.updateHudHeader(this.levelIndex, this.level, this.save.gold, this.save.score);
      this.syncWindowGameHandle();
    }
    setupLevelGeometry(idx) {
      this.level = LEVELS[idx];
      for (const h of this.driftingHazards) h.sprite.destroy();
      for (const r of this.staticRocks) r.sprite.destroy();
      for (const w of this.whirlpools) w.sprite.destroy();
      for (const wl of this.windLabels) wl.destroy();
      this.driftingHazards = [];
      this.staticRocks = [];
      this.whirlpools = [];
      this.windLabels = [];
      this.wakePoints = [];
      this.smokePuffs = [];
      const startY = WORLD_H * this.level.startY;
      const targetY = WORLD_H * this.level.targetY;
      this.startDock.setPosition(LEFT_BANK_X + 26, startY);
      this.targetDock.setPosition(RIGHT_BANK_X - 26, targetY);
      this.targetSign.setPosition(RIGHT_BANK_X + 10, targetY - 56);
      this.ferryX = LEFT_BANK_X + 76;
      this.ferryY = startY;
      this.heading = -0.42;
      this.throttle = 0;
      this.fuel = this.level.fuelBudget;
      this.maxFuel = this.level.fuelBudget;
      this.impulseVx = 0;
      this.impulseVy = 0;
      this.hullHits = 0;
      this.hitFlashTimer = 0;
      this.ferry.setPosition(this.ferryX, this.ferryY).setRotation(this.heading).clearTint();
      for (const r of this.level.rocks) {
        const sprite = this.add.image(r.x, r.y, "river_rock").setScale(r.scale).setDepth(12);
        this.staticRocks.push({
          sprite,
          x: r.x,
          y: r.y,
          radius: 108 * r.scale
        });
      }
      for (const wp of this.level.whirlpools) {
        const sprite = this.add.image(wp.x, wp.y, "whirlpool").setScale(wp.radius * 2 / 248).setAlpha(0.84).setDepth(7);
        this.whirlpools.push({
          sprite,
          ...wp
        });
      }
      this.windStreaks = [];
      for (let c = 0; c < this.level.windCorridors.length; c++) {
        const cor = this.level.windCorridors[c];
        const label = this.add.text((cor.xMin + cor.xMax) * 0.5, 92, cor.label, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#e8fbff",
          stroke: "#164d5c",
          strokeThickness: 4
        }).setOrigin(0.5).setDepth(14).setAlpha(0.92);
        this.windLabels.push(label);
        for (let i = 0; i < 18; i++) {
          this.windStreaks.push({
            x: cor.xMin + Math.random() * (cor.xMax - cor.xMin),
            y: Math.random() * WORLD_H,
            len: 36 + Math.random() * 40,
            alpha: 0.25 + Math.random() * 0.3,
            corridorIdx: c
          });
        }
      }
      for (let i = 0; i < 3; i++) {
        this.spawnDriftingHazard(80 + Math.random() * (WORLD_H - 160));
      }
      this.computeVectors();
      this.updateTelemetryUI();
    }
    spawnDriftingHazard(initialY = -50) {
      const margin = 105;
      let x = LEFT_BANK_X + margin + Math.random() * (RIGHT_BANK_X - LEFT_BANK_X - margin * 2);
      for (const r of this.staticRocks) {
        if (Math.abs(x - r.x) < 62) {
          x = x < WORLD_W * 0.5 ? r.x + 74 : r.x - 74;
        }
      }
      const isDebris = Math.random() < this.level.debrisRatio;
      const key = isDebris ? "debris_crate" : "floating_log";
      const scale = isDebris ? 0.28 : 0.34;
      const sprite = this.add.image(x, initialY, key).setScale(scale).setRotation((Math.random() - 0.5) * 0.9).setDepth(13);
      this.driftingHazards.push({
        sprite,
        x,
        y: initialY,
        radius: isDebris ? 28 : 24,
        isDebris,
        rotSpeed: (Math.random() - 0.5) * 0.6,
        hitCooldown: 0
      });
    }
    update(_time, delta) {
      if (this.simPaused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsedTime += dt;
      this.riverTile.tilePositionX -= this.level.currentVx * dt;
      this.riverTile.tilePositionY -= this.level.currentVy * dt;
      this.riverRippleTile.tilePositionX -= this.level.currentVx * 1.24 * dt;
      this.riverRippleTile.tilePositionY -= this.level.currentVy * 1.24 * dt;
      for (const wp of this.whirlpools) {
        wp.sprite.rotation += (wp.clockwise ? 1.8 : -1.8) * dt;
      }
      this.updateAndDrawStreaks(dt);
      this.updateHazards(dt);
      if (this.screen === "playing") {
        this.handleControls(dt);
        this.updateFerryPhysics(dt);
      } else {
        this.ferry.setPosition(
          this.ferryX,
          this.ferryY + Math.sin(this.elapsedTime * 2.5) * 2.5
        );
        this.computeVectors();
      }
      this.updateAndDrawWakes(dt);
      this.drawPierBeacon();
      this.drawVectorOverlay();
      const lowFuel = this.fuel / Math.max(1, this.maxFuel) <= 0.25 && this.launched;
      this.audio.updateContinuous(this.throttle, this.screen === "playing" && this.launched, lowFuel, dt);
      this.hudSyncAccum += dt;
      if (this.hudSyncAccum >= 0.05) {
        this.hudSyncAccum = 0;
        this.updateTelemetryUI();
      }
      this.syncWindowGameHandle();
    }
    handleControls(dt) {
      const turnRate = getTurnRate(this.save.upgrades.rudder);
      let steerInput = 0;
      if (this.keys.left.isDown || this.keys.a.isDown) steerInput -= 1;
      if (this.keys.right.isDown || this.keys.d.isDown) steerInput += 1;
      let throttleDelta = 0;
      if (this.keys.up.isDown || this.keys.w.isDown) {
        throttleDelta += 1.25;
        this.launched = true;
      }
      if (this.keys.down.isDown || this.keys.s.isDown) {
        throttleDelta -= 1.35;
      }
      const pads = navigator.getGamepads?.();
      const pad = pads ? pads[0] : null;
      if (pad) {
        const lx = pad.axes[0] ?? 0;
        const ly = pad.axes[1] ?? 0;
        if (Math.abs(lx) > 0.18) steerInput += lx;
        if (ly < -0.25 || pad.buttons[7]?.pressed || pad.buttons[0]?.pressed) {
          throttleDelta += 1.25;
          this.launched = true;
        }
        if (ly > 0.25 || pad.buttons[6]?.pressed || pad.buttons[1]?.pressed) {
          throttleDelta -= 1.35;
        }
      }
      if (this.pointerAiming) {
        const dx = this.pointerWorldX - this.ferryX;
        const dy = this.pointerWorldY - this.ferryY;
        const dist = Math.hypot(dx, dy);
        if (dist > 14) {
          const desiredAngle = Math.atan2(dy, dx);
          const diff = import_phaser2.default.Math.Angle.Wrap(desiredAngle - this.heading);
          const maxStep = turnRate * 1.45 * dt;
          this.heading = import_phaser2.default.Math.Angle.Wrap(
            this.heading + import_phaser2.default.Math.Clamp(diff, -maxStep, maxStep)
          );
          const targetThrottle = import_phaser2.default.Math.Clamp((dist - 24) / 180, 0.35, 1);
          this.throttle += (targetThrottle - this.throttle) * Math.min(1, dt * 7);
        }
      } else {
        if (steerInput !== 0) {
          this.heading = import_phaser2.default.Math.Angle.Wrap(this.heading + steerInput * turnRate * dt);
        }
        if (throttleDelta !== 0) {
          this.throttle = import_phaser2.default.Math.Clamp(this.throttle + throttleDelta * dt, 0, 1);
        }
      }
    }
    computeVectors() {
      const maxSpeed = getMaxFerrySpeed(this.save.upgrades.boiler);
      const activeThrottle = this.fuel > 0 ? this.throttle : 0;
      this.boatVx = Math.cos(this.heading) * (activeThrottle * maxSpeed);
      this.boatVy = Math.sin(this.heading) * (activeThrottle * maxSpeed);
      let currVx = this.level.currentVx;
      let currVy = this.level.currentVy;
      for (const cor of this.level.windCorridors) {
        if (this.ferryX >= cor.xMin && this.ferryX <= cor.xMax) {
          const gust = 0.9 + 0.16 * Math.sin(this.elapsedTime * 3.1);
          currVx += cor.vx * gust;
          currVy += cor.vy * gust;
        }
      }
      for (const wp of this.whirlpools) {
        const dx = this.ferryX - wp.x;
        const dy = this.ferryY - wp.y;
        const dist = Math.hypot(dx, dy);
        if (dist < wp.radius && dist > 2) {
          const strength = 1 - dist / wp.radius;
          const nx = dx / dist;
          const ny = dy / dist;
          const tx = wp.clockwise ? -ny : ny;
          const ty = wp.clockwise ? nx : -nx;
          currVx += (tx * wp.swirlSpeed - nx * wp.pullSpeed) * strength;
          currVy += (ty * wp.swirlSpeed - ny * wp.pullSpeed) * strength;
        }
      }
      this.localCurrVx = currVx;
      this.localCurrVy = currVy;
      this.resVx = this.boatVx + this.localCurrVx + this.impulseVx;
      this.resVy = this.boatVy + this.localCurrVy + this.impulseVy;
    }
    updateFerryPhysics(dt) {
      this.computeVectors();
      const decay = Math.exp(-dt * 4.2);
      this.impulseVx *= decay;
      this.impulseVy *= decay;
      if (this.hitFlashTimer > 0) {
        this.hitFlashTimer -= dt;
        if (this.hitFlashTimer <= 0) {
          this.ferry.clearTint().setTintMode(import_phaser2.default.TintModes.MULTIPLY);
        }
      }
      if (this.launched) {
        this.ferryX += this.resVx * dt;
        this.ferryY += this.resVy * dt;
        const burnMul = getFuelBurnMultiplier(this.save.upgrades.condenser);
        const burnRate = (IDLE_FUEL_BURN + this.throttle * BASE_FUEL_BURN) * burnMul;
        this.fuel = Math.max(0, this.fuel - burnRate * dt);
        if (this.fuel <= 0) {
          this.throttle = 0;
        }
        this.wakeEmitTimer -= dt;
        if (this.wakeEmitTimer <= 0) {
          this.wakeEmitTimer = 0.045;
          const sternX = this.ferryX - Math.cos(this.heading) * 34;
          const sternY = this.ferryY - Math.sin(this.heading) * 34;
          this.wakePoints.push({
            x: sternX,
            y: sternY,
            age: 0,
            maxAge: 0.95,
            radius: 7 + this.throttle * 7
          });
        }
        if (this.throttle > 0.1 && this.fuel > 0) {
          this.smokeEmitTimer -= dt;
          if (this.smokeEmitTimer <= 0) {
            this.smokeEmitTimer = 0.14 - this.throttle * 0.06;
            this.smokePuffs.push({
              x: this.ferryX + Math.cos(this.heading) * 4,
              y: this.ferryY + Math.sin(this.heading) * 4,
              vx: (Math.random() - 0.5) * 16 - this.resVx * 0.12,
              vy: -14 + Math.random() * 12,
              age: 0,
              maxAge: 0.85,
              radius: 5 + Math.random() * 4
            });
          }
        }
      }
      if (this.ferryX < LEFT_BANK_X + 34) {
        this.ferryX = LEFT_BANK_X + 34;
      }
      this.ferry.setPosition(this.ferryX, this.ferryY);
      this.ferry.setRotation(this.heading);
      this.checkHazardCollisions();
      const targetY = WORLD_H * this.level.targetY;
      if (this.ferryX >= RIGHT_BANK_X - 58) {
        const distY = Math.abs(this.ferryY - targetY);
        if (distY <= this.level.dockTolerance) {
          this.handleDockingSuccess(distY);
          return;
        } else if (this.ferryX >= RIGHT_BANK_X - 24) {
          this.handleCrossingFailure(
            "Missed the Rescue Pier!",
            this.ferryY > targetY ? "The current carried you downstream of the pier. Aim further upstream so the green Resultant arrow points right at the dock!" : "You aimed too far upstream and struck the rocky bank above the pier. Ease your heading angle slightly!"
          );
          return;
        }
      }
      if (this.ferryY > WORLD_H + 32) {
        this.handleCrossingFailure(
          "Swept Downstream!",
          "The river current swept your ferry past the crossing zone. Aim upstream to counter the downward drift!"
        );
        return;
      }
      if (this.ferryY < -32) {
        this.handleCrossingFailure(
          "Drifted Off Course!",
          "Your ferry sailed past the upstream boundary. Align the green Resultant arrow with the opposite pier!"
        );
        return;
      }
      if (this.fuel <= 0 && this.ferryY > targetY + this.level.dockTolerance + 40) {
        this.handleCrossingFailure(
          "Out of Steam Fuel!",
          "Your boiler ran dry before reaching the Rescue Pier. Take a straighter resultant line or upgrade your Fuel Condenser!"
        );
      }
    }
    updateHazards(dt) {
      this.logSpawnTimer -= dt;
      if (this.logSpawnTimer <= 0) {
        this.logSpawnTimer = 1 / Math.max(0.2, this.level.logSpawnRate);
        if (this.driftingHazards.length < 14) {
          this.spawnDriftingHazard(-48);
        }
      }
      for (let i = this.driftingHazards.length - 1; i >= 0; i--) {
        const h = this.driftingHazards[i];
        h.x += this.level.currentVx * dt;
        h.y += this.level.currentVy * 0.92 * dt;
        h.sprite.setPosition(h.x, h.y);
        h.sprite.rotation += h.rotSpeed * dt;
        if (h.hitCooldown > 0) h.hitCooldown -= dt;
        if (h.y > WORLD_H + 80) {
          h.sprite.destroy();
          this.driftingHazards.splice(i, 1);
        }
      }
    }
    checkHazardCollisions() {
      if (!this.launched) return;
      const ferryRadius = 24;
      const knockResistance = getDebrisResistance(this.save.upgrades.rudder);
      for (const h of this.driftingHazards) {
        if (h.hitCooldown > 0) continue;
        const dx = this.ferryX - h.x;
        const dy = this.ferryY - h.y;
        const dist = Math.hypot(dx, dy);
        if (dist < ferryRadius + h.radius) {
          h.hitCooldown = 0.75;
          const nx = dist > 1 ? dx / dist : -1;
          const ny = dist > 1 ? dy / dist : 1;
          const push = (h.isDebris ? 185 : 145) * knockResistance;
          this.impulseVx += nx * push - 25;
          this.impulseVy += ny * push + 55;
          this.onHullBump(h.x, h.y);
        }
      }
      for (const r of this.staticRocks) {
        const dx = this.ferryX - r.x;
        const dy = this.ferryY - r.y;
        const dist = Math.hypot(dx, dy);
        const minDist = ferryRadius + r.radius;
        if (dist < minDist) {
          const nx = dist > 1 ? dx / dist : -1;
          const ny = dist > 1 ? dy / dist : 0;
          this.ferryX = r.x + nx * (minDist + 2);
          this.ferryY = r.y + ny * (minDist + 2);
          this.impulseVx = nx * 165 * knockResistance;
          this.impulseVy = ny * 165 * knockResistance;
          this.onHullBump(r.x, r.y);
        }
      }
    }
    onHullBump(hx, hy) {
      this.hullHits += 1;
      this.audio.playSplashBump();
      this.cameras.main.shake(150, 6e-3);
      this.hitFlashTimer = 0.16;
      this.ferry.setTint(16747622);
      navigator.vibrate?.(18);
      for (let i = 0; i < 6; i++) {
        this.wakePoints.push({
          x: (this.ferryX + hx) * 0.5 + (Math.random() - 0.5) * 24,
          y: (this.ferryY + hy) * 0.5 + (Math.random() - 0.5) * 24,
          age: 0,
          maxAge: 0.65,
          radius: 12 + Math.random() * 10
        });
      }
    }
    handleDockingSuccess(distY) {
      this.screen = "shop";
      this.throttle = 0;
      this.pointerAiming = false;
      this.audio.playDockBell();
      const fuelPct = Math.round(this.fuel / Math.max(1, this.maxFuel) * 100);
      const fuelBonus = Math.round(fuelPct * 0.45);
      const precisionBonus = distY < 18 ? 25 : distY < 34 ? 12 : 0;
      const rewardGold = this.level.baseReward + fuelBonus + precisionBonus;
      const crossingScore = rewardGold * 10 + (this.hullHits === 0 ? 150 : 0);
      this.save.gold += rewardGold;
      this.save.score += crossingScore;
      if (this.save.score > this.save.bestScore) {
        this.save.bestScore = this.save.score;
      }
      const isFinalLevel = this.levelIndex >= LEVELS.length - 1;
      if (!isFinalLevel) {
        this.levelIndex += 1;
        if (this.levelIndex > this.save.highestLevel) {
          this.save.highestLevel = this.levelIndex;
        }
      }
      persistSaveData(this.save);
      this.ui.updateHudHeader(this.levelIndex, this.level, this.save.gold, this.save.score);
      this.ui.showShop({
        isVictory: isFinalLevel,
        heading: isFinalLevel ? "All Crossings Mastered!" : "Rescue Pier Reached!",
        subtitle: isFinalLevel ? `Bravo, Captain! You conquered all ${LEVELS.length} rivers and crosswind straits. Total Score: ${this.save.score}.` : `${precisionBonus >= 25 ? "Bull's-eye docking! " : ""}Spend your gold on engine tuning before ${LEVELS[this.levelIndex].name}.`,
        rewardGold,
        fuelPct,
        totalGold: this.save.gold,
        upgrades: this.save.upgrades,
        nextButtonLabel: isFinalLevel ? "Sail Again" : `Next: ${LEVELS[this.levelIndex].name}`
      });
      if (isFinalLevel) {
        this.screen = "victory";
      }
      this.syncWindowGameHandle();
    }
    handleCrossingFailure(heading, reason) {
      this.screen = "gameover";
      this.throttle = 0;
      this.pointerAiming = false;
      this.audio.playFail();
      this.ui.showFailure(heading, reason, this.levelIndex, this.save.score);
      this.syncWindowGameHandle();
    }
    purchaseUpgrade(key) {
      const spec = UPGRADE_CATALOG.find((u) => u.key === key);
      if (!spec) return;
      const tier = this.save.upgrades[key];
      if (tier >= spec.maxTier) return;
      const cost = spec.costs[tier];
      if (this.save.gold < cost) return;
      this.save.gold -= cost;
      this.save.upgrades[key] = tier + 1;
      this.audio.playUpgrade();
      persistSaveData(this.save);
      this.ui.renderShopCards(this.save.gold, this.save.upgrades);
      this.ui.updateHudHeader(this.levelIndex, this.level, this.save.gold, this.save.score);
    }
    updateAndDrawStreaks(dt) {
      const sg = this.streakGfx;
      sg.clear();
      for (const s of this.currentStreaks) {
        s.x += this.level.currentVx * s.speedMul * dt;
        s.y += this.level.currentVy * s.speedMul * dt;
        if (s.y > WORLD_H + 60) {
          s.y = -60;
          s.x = LEFT_BANK_X + 28 + Math.random() * (RIGHT_BANK_X - LEFT_BANK_X - 56);
        }
        sg.lineStyle(s.width, 14679039, s.alpha);
        sg.beginPath();
        sg.moveTo(s.x, s.y - s.len * 0.5);
        sg.lineTo(s.x, s.y + s.len * 0.5);
        sg.strokePath();
      }
      const wg = this.windGfx;
      wg.clear();
      for (let c = 0; c < this.level.windCorridors.length; c++) {
        const cor = this.level.windCorridors[c];
        wg.fillStyle(13169919, 0.14);
        wg.fillRect(cor.xMin, 0, cor.xMax - cor.xMin, WORLD_H);
        wg.lineStyle(2, 10087679, 0.35);
        wg.strokeRect(cor.xMin, -10, cor.xMax - cor.xMin, WORLD_H + 20);
      }
      for (const ws of this.windStreaks) {
        const cor = this.level.windCorridors[ws.corridorIdx];
        if (!cor) continue;
        ws.x += cor.vx * 1.9 * dt;
        ws.y += cor.vy * 1.9 * dt;
        if (ws.x < cor.xMin) ws.x = cor.xMax;
        if (ws.x > cor.xMax) ws.x = cor.xMin;
        if (ws.y > WORLD_H + 50) ws.y = -50;
        if (ws.y < -50) ws.y = WORLD_H + 50;
        const angle = Math.atan2(cor.vy, cor.vx);
        const dx = Math.cos(angle) * ws.len * 0.5;
        const dy = Math.sin(angle) * ws.len * 0.5;
        wg.lineStyle(2.5, 16777215, ws.alpha);
        wg.beginPath();
        wg.moveTo(ws.x - dx, ws.y - dy);
        wg.lineTo(ws.x + dx, ws.y + dy);
        wg.strokePath();
      }
    }
    updateAndDrawWakes(dt) {
      const g = this.wakeGfx;
      g.clear();
      const wave = Math.sin(this.elapsedTime * 5.2);
      for (const r of this.staticRocks) {
        g.lineStyle(3.5, 16777215, 0.52);
        g.beginPath();
        g.arc(r.x, r.y - 4, r.radius + 5 + wave * 2, Math.PI * 1.05, Math.PI * 1.95);
        g.strokePath();
        g.lineStyle(2.5, 15269375, 0.38);
        g.beginPath();
        g.moveTo(r.x - r.radius * 0.85, r.y);
        g.lineTo(r.x - r.radius * 1.15 - wave * 3, r.y + r.radius * 2.1);
        g.moveTo(r.x + r.radius * 0.85, r.y);
        g.lineTo(r.x + r.radius * 1.15 + wave * 3, r.y + r.radius * 2.1);
        g.strokePath();
      }
      for (let i = this.wakePoints.length - 1; i >= 0; i--) {
        const p = this.wakePoints[i];
        p.age += dt;
        p.y += this.level.currentVy * 0.35 * dt;
        if (p.age >= p.maxAge) {
          this.wakePoints.splice(i, 1);
          continue;
        }
        const t = p.age / p.maxAge;
        const alpha = (1 - t) * 0.55;
        const rad = p.radius + t * 18;
        g.lineStyle(2.5 * (1 - t * 0.5), 16777215, alpha);
        g.strokeCircle(p.x, p.y, rad);
      }
      for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
        const s = this.smokePuffs[i];
        s.age += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.age >= s.maxAge) {
          this.smokePuffs.splice(i, 1);
          continue;
        }
        const t = s.age / s.maxAge;
        g.fillStyle(16315628, (1 - t) * 0.42);
        g.fillCircle(s.x, s.y, s.radius + t * 11);
      }
    }
    drawPierBeacon() {
      const g = this.pierMarkerGfx;
      g.clear();
      const targetY = WORLD_H * this.level.targetY;
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 4.2);
      g.fillStyle(5829278, 0.14 + pulse * 0.12);
      g.fillRoundedRect(
        RIGHT_BANK_X - 96,
        targetY - this.level.dockTolerance,
        78,
        this.level.dockTolerance * 2,
        14
      );
      g.lineStyle(3, 16770186, 0.55 + pulse * 0.35);
      g.strokeRoundedRect(
        RIGHT_BANK_X - 96,
        targetY - this.level.dockTolerance,
        78,
        this.level.dockTolerance * 2,
        14
      );
    }
    drawVectorOverlay() {
      const g = this.vectorGfx;
      g.clear();
      const scale = 0.58;
      const sx = this.ferryX;
      const sy = this.ferryY;
      const previewFactor = !this.launched && this.throttle < 0.05 ? 0.85 : 0;
      const maxSpeed = getMaxFerrySpeed(this.save.upgrades.boiler);
      const bVx = previewFactor > 0 ? Math.cos(this.heading) * maxSpeed * previewFactor : this.boatVx;
      const bVy = previewFactor > 0 ? Math.sin(this.heading) * maxSpeed * previewFactor : this.boatVy;
      const cVx = this.localCurrVx;
      const cVy = this.localCurrVy;
      const rVx = bVx + cVx;
      const rVy = bVy + cVy;
      const bx = sx + bVx * scale;
      const by = sy + bVy * scale;
      const rx = sx + rVx * scale;
      const ry = sy + rVy * scale;
      const rMag = Math.hypot(rVx, rVy);
      if (rMag > 12) {
        const nx = rVx / rMag;
        const ny = rVy / rMag;
        for (let d = 28; d < 540; d += 22) {
          const x1 = sx + nx * d;
          const y1 = sy + ny * d;
          const x2 = sx + nx * Math.min(d + 11, 540);
          const y2 = sy + ny * Math.min(d + 11, 540);
          if (x1 > RIGHT_BANK_X - 10) break;
          g.lineStyle(5, 735790, 0.38);
          g.beginPath();
          g.moveTo(x1, y1);
          g.lineTo(x2, y2);
          g.strokePath();
          g.lineStyle(2.8, 7536562, 0.85);
          g.beginPath();
          g.moveTo(x1, y1);
          g.lineTo(x2, y2);
          g.strokePath();
        }
      }
      this.drawGlowingArrow(g, sx, sy, bx, by, 16760379, 4.5);
      this.drawGlowingArrow(g, bx, by, rx, ry, 5104383, 4);
      this.drawGlowingArrow(g, sx, sy, rx, ry, 5829278, 5.2);
      if (this.pointerAiming && this.screen === "playing") {
        g.lineStyle(2, 16771235, 0.65);
        g.strokeCircle(this.pointerWorldX, this.pointerWorldY, 16);
        g.fillStyle(16771235, 0.8);
        g.fillCircle(this.pointerWorldX, this.pointerWorldY, 3);
      }
    }
    drawGlowingArrow(g, x1, y1, x2, y2, color, width) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 6) return;
      const angle = Math.atan2(dy, dx);
      const headLen = Math.min(16, len * 0.42);
      const headSpread = 0.48;
      g.lineStyle(width + 5, color, 0.24);
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.strokePath();
      g.lineStyle(width, color, 0.95);
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.strokePath();
      g.fillStyle(color, 0.98);
      g.beginPath();
      g.moveTo(x2, y2);
      g.lineTo(
        x2 - Math.cos(angle - headSpread) * headLen,
        y2 - Math.sin(angle - headSpread) * headLen
      );
      g.lineTo(
        x2 - Math.cos(angle + headSpread) * headLen,
        y2 - Math.sin(angle + headSpread) * headLen
      );
      g.closePath();
      g.fillPath();
    }
    updateTelemetryUI() {
      const t = {
        x: this.ferryX,
        y: this.ferryY,
        headingDeg: import_phaser2.default.Math.RadToDeg(-this.heading),
        // positive = upstream (North)
        throttle: this.throttle,
        fuel: this.fuel,
        maxFuel: this.maxFuel,
        boatSpeed: Math.hypot(this.boatVx, this.boatVy),
        currentSpeed: Math.hypot(this.localCurrVx, this.localCurrVy),
        resultantSpeed: Math.hypot(this.resVx, this.resVy),
        inWind: this.level.windCorridors.some((c) => this.ferryX >= c.xMin && this.ferryX <= c.xMax),
        inWhirlpool: this.whirlpools.some((w) => Math.hypot(this.ferryX - w.x, this.ferryY - w.y) < w.radius),
        hullHits: this.hullHits
      };
      this.ui.updateTelemetry(t);
    }
    setSimPaused(paused) {
      this.simPaused = paused;
    }
    syncWindowGameHandle() {
      window.game = {
        state: {
          screen: this.screen,
          levelIndex: this.levelIndex,
          levelName: this.level.name,
          score: this.save.score,
          gold: this.save.gold,
          lives: this.fuel > 0 ? 1 : 0,
          fuel: Math.round(this.fuel),
          player: {
            x: Math.round(this.ferryX),
            y: Math.round(this.ferryY),
            heading: Number(this.heading.toFixed(3)),
            throttle: Number(this.throttle.toFixed(2)),
            vx: Math.round(this.resVx),
            vy: Math.round(this.resVy)
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(stepDt);
          }
        },
        pause: () => this.setSimPaused(true),
        resume: () => this.setSimPaused(false),
        startCrossing: (idx) => this.startCrossing(idx ?? this.levelIndex)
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
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const config = {
      type: import_phaser3.default.AUTO,
      parent: "game-container",
      backgroundColor: "#1d7e8d",
      scale: {
        mode: import_phaser3.default.Scale.RESIZE,
        width: window.innerWidth || 1280,
        height: window.innerHeight || 720
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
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
      },
      scene: [BootScene, RiverScene]
    };
    new import_phaser3.default.Game(config);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVJSSkZaSC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvUml2ZXJTY2VuZS50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBSaXZlclNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUml2ZXJTY2VuZSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMge1xuICAgIHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKG5hbWU6IHN0cmluZykgPT4gUmVjb3JkPHN0cmluZywgYW55PiB8IHVuZGVmaW5lZCB9O1xuICB9KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmIGYudjAgPT09IDEgJiYgZi51MSA9PT0gMSAmJiBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICBdKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnRzIEFQSSBpcyB1bmF2YWlsYWJsZVxuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWQ3ZThkJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZ2FtZTogUGhhc2VyLkdhbWUpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9LFxuICAgIHNjZW5lOiBbQm9vdFNjZW5lLCBSaXZlclNjZW5lXSxcbiAgfTtcblxuICBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbigzNDAsIHdpZHRoICogMC42NSk7XG4gICAgY29uc3QgYmFySCA9IDE2O1xuICAgIGNvbnN0IGN4ID0gd2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoZWlnaHQgKiAwLjU7XG5cbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCwgY3ksIGJhclcgKyA4LCBiYXJIICsgOCwgMHgzYTIzMTUsIDAuOSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGM4OTQzNik7XG4gICAgY29uc3QgZmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCAtIGJhclcgKiAwLjUsIGN5LCA0LCBiYXJILCAweGYyYzg2NCkuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ3Byb2dyZXNzJywgKHA6IG51bWJlcikgPT4ge1xuICAgICAgZmlsbC53aWR0aCA9IE1hdGgubWF4KDQsIGJhclcgKiBwKTtcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQub24oJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgYmcuZGVzdHJveSgpO1xuICAgICAgZmlsbC5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kcyAocG93ZXItb2YtdHdvIDEwMjR4MTAyNCBzZWFtbGVzcyB3YXRlcmNvbG9yIHRpbGVzKVxuICAgIHRoaXMubG9hZC5pbWFnZSgncml2ZXJfd2F0ZXInLCAnYXNzZXRzL2JhY2tncm91bmRzL3JpdmVyX3dhdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFua19ncmFzcycsICdhc3NldHMvYmFja2dyb3VuZHMvYmFua19ncmFzcy5wbmcnKTtcblxuICAgIC8vIEZvcmVncm91bmQgc3ByaXRlcyAodHJhbnNwYXJlbnQgY3V0b3V0cywgcG93ZXItb2YtdHdvIGNhbnZhc2VzKVxuICAgIHRoaXMubG9hZC5pbWFnZSgnZmVycnknLCAnYXNzZXRzL3Nwcml0ZXMvZmVycnkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkb2NrX3BpZXInLCAnYXNzZXRzL3Nwcml0ZXMvZG9ja19waWVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmxvYXRpbmdfbG9nJywgJ2Fzc2V0cy9zcHJpdGVzL2Zsb2F0aW5nX2xvZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlYnJpc19jcmF0ZScsICdhc3NldHMvc3ByaXRlcy9kZWJyaXNfY3JhdGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyaXZlcl9yb2NrJywgJ2Fzc2V0cy9zcHJpdGVzL3JpdmVyX3JvY2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3aGlybHBvb2wnLCAnYXNzZXRzL3Nwcml0ZXMvd2hpcmxwb29sLnBuZycpO1xuXG4gICAgLy8gQXVkaW9cbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2JnbV9yaXZlcicsICdhc3NldHMvYXVkaW8vYmdtX3JpdmVyLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3dhdGVyJywgJ2Fzc2V0cy9hdWRpby9zZnhfd2F0ZXIud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZW5naW5lJywgJ2Fzc2V0cy9hdWRpby9zZnhfZW5naW5lLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3NwbGFzaF9idW1wJywgJ2Fzc2V0cy9hdWRpby9zZnhfc3BsYXNoX2J1bXAud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZG9ja19iZWxsJywgJ2Fzc2V0cy9hdWRpby9zZnhfZG9ja19iZWxsLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2xvd19mdWVsJywgJ2Fzc2V0cy9hdWRpby9zZnhfbG93X2Z1ZWwud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdXBncmFkZScsICdhc3NldHMvYXVkaW8vc2Z4X3VwZ3JhZGUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZmFpbCcsICdhc3NldHMvYXVkaW8vc2Z4X2ZhaWwud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnUml2ZXJTY2VuZScpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgRmVycnlUZWxlbWV0cnksXG4gIEdhbWVTY3JlZW4sXG4gIExldmVsQ29uZmlnLFxuICBTYXZlRGF0YSxcbiAgVXBncmFkZUtleSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgQkFTRV9GVUVMX0JVUk4sXG4gIGdldERlYnJpc1Jlc2lzdGFuY2UsXG4gIGdldEZ1ZWxCdXJuTXVsdGlwbGllcixcbiAgZ2V0TWF4RmVycnlTcGVlZCxcbiAgZ2V0VHVyblJhdGUsXG4gIElETEVfRlVFTF9CVVJOLFxuICBMRUZUX0JBTktfWCxcbiAgTEVWRUxTLFxuICBSSUdIVF9CQU5LX1gsXG4gIFVQR1JBREVfQ0FUQUxPRyxcbiAgV09STERfSCxcbiAgV09STERfVyxcbn0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IEF1ZGlvQ29udHJvbGxlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IEdhbWVVSSB9IGZyb20gJy4uL3VpJztcbmltcG9ydCB7IGdldERlZmF1bHRTYXZlLCBsb2FkU2F2ZURhdGEsIHBlcnNpc3RTYXZlRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcblxuaW50ZXJmYWNlIEN1cnJlbnRTdHJlYWsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgbGVuOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHdpZHRoOiBudW1iZXI7XG4gIHNwZWVkTXVsOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBXaW5kU3RyZWFrIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGxlbjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBjb3JyaWRvcklkeDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgV2FrZVBvaW50IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBtYXhBZ2U6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTbW9rZVB1ZmYge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIERyaWZ0aW5nSGF6YXJkIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgaXNEZWJyaXM6IGJvb2xlYW47XG4gIHJvdFNwZWVkOiBudW1iZXI7XG4gIGhpdENvb2xkb3duOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTdGF0aWNSb2NrIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEFjdGl2ZVdoaXJscG9vbCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHN3aXJsU3BlZWQ6IG51bWJlcjtcbiAgcHVsbFNwZWVkOiBudW1iZXI7XG4gIGNsb2Nrd2lzZTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIFJpdmVyU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9Db250cm9sbGVyO1xuICBwcml2YXRlIHVpITogR2FtZVVJO1xuICBwcml2YXRlIHNhdmU6IFNhdmVEYXRhID0gZ2V0RGVmYXVsdFNhdmUoKTtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgbGV2ZWw6IExldmVsQ29uZmlnID0gTEVWRUxTWzBdO1xuICBwcml2YXRlIGxhdW5jaGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc2ltUGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gV29ybGQgZGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgcml2ZXJUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgcml2ZXJSaXBwbGVUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgbGVmdEJhbmtUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgcmlnaHRCYW5rVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHNob3JlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdpbmRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2luZExhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHN0cmVha0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3YWtlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHZlY3RvckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwaWVyTWFya2VyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgc3RhcnREb2NrITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRhcmdldERvY2shOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdGFyZ2V0U2lnbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZlcnJ5ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIC8vIEZlcnJ5IHBoeXNpY3Mgc3RhdGVcbiAgcHJpdmF0ZSBmZXJyeVggPSBMRUZUX0JBTktfWCArIDY0O1xuICBwcml2YXRlIGZlcnJ5WSA9IFdPUkxEX0ggKiAwLjU7XG4gIHByaXZhdGUgaGVhZGluZyA9IC0wLjM1OyAvLyByYWRpYW5zICgwID0gZHVlIEVhc3QvcmlnaHQsIG5lZ2F0aXZlID0gYW5nbGVkIHVwc3RyZWFtL05vcnRoKVxuICBwcml2YXRlIHRocm90dGxlID0gMDtcbiAgcHJpdmF0ZSBmdWVsID0gMTAwO1xuICBwcml2YXRlIG1heEZ1ZWwgPSAxMDA7XG4gIHByaXZhdGUgaW1wdWxzZVZ4ID0gMDtcbiAgcHJpdmF0ZSBpbXB1bHNlVnkgPSAwO1xuICBwcml2YXRlIHJlc1Z4ID0gMDtcbiAgcHJpdmF0ZSByZXNWeSA9IDA7XG4gIHByaXZhdGUgYm9hdFZ4ID0gMDtcbiAgcHJpdmF0ZSBib2F0VnkgPSAwO1xuICBwcml2YXRlIGxvY2FsQ3VyclZ4ID0gMDtcbiAgcHJpdmF0ZSBsb2NhbEN1cnJWeSA9IDA7XG4gIHByaXZhdGUgaHVsbEhpdHMgPSAwO1xuICBwcml2YXRlIGhpdEZsYXNoVGltZXIgPSAwO1xuICBwcml2YXRlIGVsYXBzZWRUaW1lID0gMDtcblxuICAvLyBIYXphcmRzICYgcGFydGljbGVzXG4gIHByaXZhdGUgY3VycmVudFN0cmVha3M6IEN1cnJlbnRTdHJlYWtbXSA9IFtdO1xuICBwcml2YXRlIHdpbmRTdHJlYWtzOiBXaW5kU3RyZWFrW10gPSBbXTtcbiAgcHJpdmF0ZSB3YWtlUG9pbnRzOiBXYWtlUG9pbnRbXSA9IFtdO1xuICBwcml2YXRlIHNtb2tlUHVmZnM6IFNtb2tlUHVmZltdID0gW107XG4gIHByaXZhdGUgZHJpZnRpbmdIYXphcmRzOiBEcmlmdGluZ0hhemFyZFtdID0gW107XG4gIHByaXZhdGUgc3RhdGljUm9ja3M6IFN0YXRpY1JvY2tbXSA9IFtdO1xuICBwcml2YXRlIHdoaXJscG9vbHM6IEFjdGl2ZVdoaXJscG9vbFtdID0gW107XG4gIHByaXZhdGUgbG9nU3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgd2FrZUVtaXRUaW1lciA9IDA7XG4gIHByaXZhdGUgc21va2VFbWl0VGltZXIgPSAwO1xuXG4gIC8vIElucHV0IHN0YXRlXG4gIHByaXZhdGUga2V5cyE6IHtcbiAgICBsZWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHJpZ2h0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHVwOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGRvd246IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgczogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzcGFjZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICByOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuICBwcml2YXRlIHBvaW50ZXJBaW1pbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwb2ludGVyV29ybGRYID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyV29ybGRZID0gMDtcblxuICAvLyBCb3VuZCByZXNpemUgaGFuZGxlciBmb3IgY2xlYW4gdGVhcmRvd25cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIGh1ZFN5bmNBY2N1bSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdSaXZlclNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLmxhdW5jaGVkID0gZmFsc2U7XG4gICAgdGhpcy5zaW1QYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBvaW50ZXJBaW1pbmcgPSBmYWxzZTtcbiAgICB0aGlzLmRyaWZ0aW5nSGF6YXJkcyA9IFtdO1xuICAgIHRoaXMuc3RhdGljUm9ja3MgPSBbXTtcbiAgICB0aGlzLndoaXJscG9vbHMgPSBbXTtcbiAgICB0aGlzLndha2VQb2ludHMgPSBbXTtcbiAgICB0aGlzLnNtb2tlUHVmZnMgPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBBdWRpb0NvbnRyb2xsZXIodGhpcy5zb3VuZCwgdGhpcy5zYXZlLm11dGVkKTtcblxuICAgIHRoaXMudWkgPSBuZXcgR2FtZVVJKHtcbiAgICAgIG9uU3RhcnRHYW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRMb29wcygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnN0YXJ0Q3Jvc3NpbmcodGhpcy5sZXZlbEluZGV4KTtcbiAgICAgIH0sXG4gICAgICBvblJldHJ5Q3Jvc3Npbmc6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydExvb3BzKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc3RhcnRDcm9zc2luZyh0aGlzLmxldmVsSW5kZXgpO1xuICAgICAgfSxcbiAgICAgIG9uTmV4dENyb3NzaW5nOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRMb29wcygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgICAgIHRoaXMubGV2ZWxJbmRleCA9IDA7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zdGFydENyb3NzaW5nKHRoaXMubGV2ZWxJbmRleCk7XG4gICAgICB9LFxuICAgICAgb25PcGVuU2hvcEZyb21GYWlsOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRMb29wcygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnVpLnNob3dTaG9wKHtcbiAgICAgICAgICBpc1ZpY3Rvcnk6IGZhbHNlLFxuICAgICAgICAgIGhlYWRpbmc6ICdSaXZlcnNpZGUgRHJ5ZG9jaycsXG4gICAgICAgICAgc3VidGl0bGU6ICdVcGdyYWRlIHlvdXIgc3RlYW1ib2F0IGVuZ2luZSwgY29uZGVuc2VyLCBvciBydWRkZXIgYmVmb3JlIHRyeWluZyBhZ2Fpbi4nLFxuICAgICAgICAgIHJld2FyZEdvbGQ6IDAsXG4gICAgICAgICAgZnVlbFBjdDogMCxcbiAgICAgICAgICB0b3RhbEdvbGQ6IHRoaXMuc2F2ZS5nb2xkLFxuICAgICAgICAgIHVwZ3JhZGVzOiB0aGlzLnNhdmUudXBncmFkZXMsXG4gICAgICAgICAgbmV4dEJ1dHRvbkxhYmVsOiBgUmV0cnkgJHt0aGlzLmxldmVsLm5hbWV9YCxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ3Nob3AnO1xuICAgICAgfSxcbiAgICAgIG9uUHVyY2hhc2VVcGdyYWRlOiAoa2V5OiBVcGdyYWRlS2V5KSA9PiB7XG4gICAgICAgIHRoaXMucHVyY2hhc2VVcGdyYWRlKGtleSk7XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRMb29wcygpO1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnNhdmUubXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgdGhpcy51aS5zZXRNdXRlZEljb24obXV0ZWQpO1xuICAgICAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlKTtcbiAgICAgIH0sXG4gICAgICBvblRvZ2dsZVRocm90dGxlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRMb29wcygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICB0aGlzLmxhdW5jaGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy50aHJvdHRsZSA9IHRoaXMudGhyb3R0bGUgPiAwLjE1ID8gMCA6IDAuODg7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgLy8gQnVpbGQgdmlzdWFsIGxheWVycyBiYWNrLXRvLWZyb250XG4gICAgdGhpcy5idWlsZEVudmlyb25tZW50TGF5ZXJzKCk7XG4gICAgdGhpcy5zZXR1cElucHV0KCk7XG4gICAgdGhpcy5zZXR1cExldmVsR2VvbWV0cnkoMCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGNhbWVyYSBmcmFtaW5nXG4gICAgdGhpcy5hcHBseUNhbWVyYUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmFwcGx5Q2FtZXJhTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgICB0aGlzLmF1ZGlvLmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIC8vIEh5ZHJhdGUgc2F2ZWQgcHJvZ3Jlc3Npb24gYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgdm9pZCBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIHRoaXMuc2F2ZSA9IGxvYWRlZDtcbiAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQobG9hZGVkLm11dGVkKTtcbiAgICAgIHRoaXMudWkuc2V0TXV0ZWRJY29uKGxvYWRlZC5tdXRlZCk7XG4gICAgICB0aGlzLnVpLnVwZGF0ZUh1ZEhlYWRlcih0aGlzLmxldmVsSW5kZXgsIHRoaXMubGV2ZWwsIHRoaXMuc2F2ZS5nb2xkLCB0aGlzLnNhdmUuc2NvcmUpO1xuICAgIH0pO1xuXG4gICAgLy8gU2lnbmFsIHRpdGxlIGJ1dHRvbiByZWFkeVxuICAgIHRoaXMudWkuc2V0UmVhZHlUb1BsYXkoKTtcbiAgICB0aGlzLnVpLnNldFNjcmVlbigndGl0bGUnKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRW52aXJvbm1lbnRMYXllcnMoKTogdm9pZCB7XG4gICAgLy8gMS4gU2VhbWxlc3Mgc2Nyb2xsaW5nIHdhdGVyY29sb3Igcml2ZXIgdGlsZSArIG9mZnNldCBsYXllcmVkIHNoaW1tZXJcbiAgICB0aGlzLnJpdmVyVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoXG4gICAgICBXT1JMRF9XICogMC41LFxuICAgICAgV09STERfSCAqIDAuNSxcbiAgICAgIFdPUkxEX1cgKyA0MDAsXG4gICAgICBXT1JMRF9IICsgNDAwLFxuICAgICAgJ3JpdmVyX3dhdGVyJ1xuICAgICkuc2V0RGVwdGgoMCk7XG5cbiAgICB0aGlzLnJpdmVyUmlwcGxlVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoXG4gICAgICBXT1JMRF9XICogMC41LFxuICAgICAgV09STERfSCAqIDAuNSxcbiAgICAgIFdPUkxEX1cgKyA0MDAsXG4gICAgICBXT1JMRF9IICsgNDAwLFxuICAgICAgJ3JpdmVyX3dhdGVyJ1xuICAgICkuc2V0RGVwdGgoMSkuc2V0QWxwaGEoMC4zMikuc2V0RmxpcFgodHJ1ZSk7XG4gICAgdGhpcy5yaXZlclJpcHBsZVRpbGUudGlsZVBvc2l0aW9uWCA9IDM0MDtcbiAgICB0aGlzLnJpdmVyUmlwcGxlVGlsZS50aWxlUG9zaXRpb25ZID0gNTEyO1xuXG4gICAgLy8gMi4gV2luZCBjb3JyaWRvciBzaGFkaW5nICsgYW5pbWF0ZWQgY3VycmVudCBzdHJlYWtzXG4gICAgdGhpcy53aW5kR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLnN0cmVha0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG5cbiAgICAvLyAzLiBMZWZ0ICYgcmlnaHQgbHVzaCB3YXRlcmNvbG9yIGdyYXNzIHJpdmVyYmFua3NcbiAgICB0aGlzLmxlZnRCYW5rVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoXG4gICAgICBMRUZUX0JBTktfWCAqIDAuNSAtIDEyMCxcbiAgICAgIFdPUkxEX0ggKiAwLjUsXG4gICAgICBMRUZUX0JBTktfWCArIDI0MCxcbiAgICAgIFdPUkxEX0ggKyA0MDAsXG4gICAgICAnYmFua19ncmFzcydcbiAgICApLnNldERlcHRoKDUpO1xuXG4gICAgdGhpcy5yaWdodEJhbmtUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZShcbiAgICAgIFJJR0hUX0JBTktfWCArIChXT1JMRF9XIC0gUklHSFRfQkFOS19YKSAqIDAuNSArIDEyMCxcbiAgICAgIFdPUkxEX0ggKiAwLjUsXG4gICAgICAoV09STERfVyAtIFJJR0hUX0JBTktfWCkgKyAyNDAsXG4gICAgICBXT1JMRF9IICsgNDAwLFxuICAgICAgJ2JhbmtfZ3Jhc3MnXG4gICAgKS5zZXREZXB0aCg1KTtcblxuICAgIC8vIDQuIEhhbmQtcGFpbnRlZCBzaG9yZWxpbmUgZWRnZSAmIGZvYW0gZ3JhcGhpY3NcbiAgICB0aGlzLnNob3JlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmRyYXdTaG9yZWxpbmVzKCk7XG5cbiAgICAvLyA1LiBXYWtlIHRyYWlscyAmIHJvY2sgZm9hbSBsYXllclxuICAgIHRoaXMud2FrZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyA2LiBEZXBhcnR1cmUgJiBSZXNjdWUgUGllcnNcbiAgICB0aGlzLnN0YXJ0RG9jayA9IHRoaXMuYWRkLmltYWdlKExFRlRfQkFOS19YICsgMjYsIFdPUkxEX0ggKiAwLjUsICdkb2NrX3BpZXInKVxuICAgICAgLnNldFNjYWxlKDAuMzYpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy50YXJnZXREb2NrID0gdGhpcy5hZGQuaW1hZ2UoUklHSFRfQkFOS19YIC0gMjYsIFdPUkxEX0ggKiAwLjUsICdkb2NrX3BpZXInKVxuICAgICAgLnNldFNjYWxlKDAuMzYpXG4gICAgICAuc2V0RmxpcFgodHJ1ZSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLnBpZXJNYXJrZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDExKTtcblxuICAgIHRoaXMudGFyZ2V0U2lnbiA9IHRoaXMuYWRkLnRleHQoUklHSFRfQkFOS19YICsgMTIsIFdPUkxEX0ggKiAwLjUgLSA2NCwgJ1JFU0NVRVxcblBJRVInLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZThhMycsXG4gICAgICBzdHJva2U6ICcjM2EyMDBjJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICB9KS5zZXRPcmlnaW4oMCwgMC41KS5zZXREZXB0aCgxNCk7XG5cbiAgICAvLyA3LiBQbGF5ZXIgUmVzY3VlIEZlcnJ5XG4gICAgLy8gU291cmNlIGZlcnJ5LnBuZyBpcyA1MTJ4MjU2IHdpdGggb3BhcXVlIGh1bGwgMzIweDExOSBjZW50ZXJlZCAtPiBzY2FsZSAwLjMwIGdpdmVzIH45NnB4IGxvbmcgZmVycnlcbiAgICB0aGlzLmZlcnJ5ID0gdGhpcy5hZGQuaW1hZ2UodGhpcy5mZXJyeVgsIHRoaXMuZmVycnlZLCAnZmVycnknKVxuICAgICAgLnNldFNjYWxlKDAuMzApXG4gICAgICAuc2V0RGVwdGgoMjApO1xuXG4gICAgLy8gOC4gR2xvd2luZyBWZWN0b3IgQWRkaXRpb24gT3ZlcmxheSAoYm9hdCwgY3VycmVudCwgcmVzdWx0YW50IGFycm93cylcbiAgICB0aGlzLnZlY3RvckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjYpO1xuXG4gICAgLy8gSW5pdGlhbGl6ZSBjdXJyZW50IHN0cmVha3NcbiAgICB0aGlzLmN1cnJlbnRTdHJlYWtzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICB0aGlzLmN1cnJlbnRTdHJlYWtzLnB1c2goe1xuICAgICAgICB4OiBMRUZUX0JBTktfWCArIDI4ICsgTWF0aC5yYW5kb20oKSAqIChSSUdIVF9CQU5LX1ggLSBMRUZUX0JBTktfWCAtIDU2KSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIFdPUkxEX0gsXG4gICAgICAgIGxlbjogMjggKyBNYXRoLnJhbmRvbSgpICogNDQsXG4gICAgICAgIGFscGhhOiAwLjIyICsgTWF0aC5yYW5kb20oKSAqIDAuMjgsXG4gICAgICAgIHdpZHRoOiAyICsgTWF0aC5yYW5kb20oKSAqIDIuMixcbiAgICAgICAgc3BlZWRNdWw6IDAuODUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Nob3JlbGluZXMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuc2hvcmVHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gU29mdCBzYW5keS9wZWJibGUgZW1iYW5rbWVudCBhbG9uZyBib3RoIHNob3Jlc1xuICAgIGNvbnN0IGRyYXdFZGdlID0gKGJhc2VYOiBudW1iZXIsIGRpcjogbnVtYmVyKSA9PiB7XG4gICAgICAvLyBXYXRlciBmb2FtIHNoYWRvd1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuMzQpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKGJhc2VYICsgZGlyICogMTYsIC0yMDApO1xuICAgICAgZm9yIChsZXQgeSA9IC0yMDA7IHkgPD0gV09STERfSCArIDIwMDsgeSArPSAyNCkge1xuICAgICAgICBjb25zdCB3b2JibGUgPSBNYXRoLnNpbih5ICogMC4wMzIpICogOCArIE1hdGguY29zKHkgKiAwLjA3NSkgKiA0O1xuICAgICAgICBnLmxpbmVUbyhiYXNlWCArIGRpciAqICgxMiArIHdvYmJsZSksIHkpO1xuICAgICAgfVxuICAgICAgZy5saW5lVG8oYmFzZVggLSBkaXIgKiAxMiwgV09STERfSCArIDIwMCk7XG4gICAgICBnLmxpbmVUbyhiYXNlWCAtIGRpciAqIDEyLCAtMjAwKTtcbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAgIC8vIEVhcnRoeSByaXZlcmJhbmsgcmltXG4gICAgICBnLmZpbGxTdHlsZSgweDdkNjU0NiwgMC44OCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oYmFzZVggKyBkaXIgKiA0LCAtMjAwKTtcbiAgICAgIGZvciAobGV0IHkgPSAtMjAwOyB5IDw9IFdPUkxEX0ggKyAyMDA7IHkgKz0gMjApIHtcbiAgICAgICAgY29uc3Qgd29iYmxlID0gTWF0aC5zaW4oeSAqIDAuMDMyKSAqIDcgKyBNYXRoLmNvcyh5ICogMC4wNzUpICogMztcbiAgICAgICAgZy5saW5lVG8oYmFzZVggKyBkaXIgKiB3b2JibGUsIHkpO1xuICAgICAgfVxuICAgICAgZy5saW5lVG8oYmFzZVggLSBkaXIgKiAxOCwgV09STERfSCArIDIwMCk7XG4gICAgICBnLmxpbmVUbyhiYXNlWCAtIGRpciAqIDE4LCAtMjAwKTtcbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAgIC8vIEhhbmQtZHJhd24gaW5rIHNob3JlbGluZSBjb250b3VyXG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4M2IyYTFhLCAwLjY1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCB5ID0gLTIwMDsgeSA8PSBXT1JMRF9IICsgMjAwOyB5ICs9IDIwKSB7XG4gICAgICAgIGNvbnN0IHdvYmJsZSA9IE1hdGguc2luKHkgKiAwLjAzMikgKiA3ICsgTWF0aC5jb3MoeSAqIDAuMDc1KSAqIDM7XG4gICAgICAgIGlmICh5ID09PSAtMjAwKSBnLm1vdmVUbyhiYXNlWCArIGRpciAqIHdvYmJsZSwgeSk7XG4gICAgICAgIGVsc2UgZy5saW5lVG8oYmFzZVggKyBkaXIgKiB3b2JibGUsIHkpO1xuICAgICAgfVxuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfTtcblxuICAgIGRyYXdFZGdlKExFRlRfQkFOS19YLCAxKTtcbiAgICBkcmF3RWRnZShSSUdIVF9CQU5LX1gsIC0xKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dCgpOiB2b2lkIHtcbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQhO1xuICAgIHRoaXMua2V5cyA9IHtcbiAgICAgIGxlZnQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTEVGVCksXG4gICAgICByaWdodDoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SSUdIVCksXG4gICAgICB1cDoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5VUCksXG4gICAgICBkb3duOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkRPV04pLFxuICAgICAgYToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgIGQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICB3OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgczoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgIHNwYWNlOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgIHI6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUiksXG4gICAgfTtcblxuICAgIHRoaXMua2V5cy5zcGFjZS5vbignZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRMb29wcygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc3RhcnRDcm9zc2luZyh0aGlzLmxldmVsSW5kZXgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5zdGFydENyb3NzaW5nKHRoaXMubGV2ZWxJbmRleCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMubGF1bmNoZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLnRocm90dGxlID0gdGhpcy50aHJvdHRsZSA+IDAuMTUgPyAwIDogMC44ODtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydExvb3BzKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5zdGFydENyb3NzaW5nKHRoaXMubGV2ZWxJbmRleCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmtleXMuci5vbignZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRMb29wcygpO1xuICAgICAgICB0aGlzLnN0YXJ0Q3Jvc3NpbmcodGhpcy5sZXZlbEluZGV4KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIERpcmVjdCB0b3VjaCAmIG1vdXNlIGFpbWluZyBvbiB0aGUgcml2ZXIgY2FudmFzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0TG9vcHMoKTtcbiAgICAgIHRoaXMucG9pbnRlckFpbWluZyA9IHRydWU7XG4gICAgICB0aGlzLmxhdW5jaGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMucG9pbnRlcldvcmxkWCA9IHBvaW50ZXIud29ybGRYO1xuICAgICAgdGhpcy5wb2ludGVyV29ybGRZID0gcG9pbnRlci53b3JsZFk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLnBvaW50ZXJBaW1pbmcgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5wb2ludGVyV29ybGRYID0gcG9pbnRlci53b3JsZFg7XG4gICAgICB0aGlzLnBvaW50ZXJXb3JsZFkgPSBwb2ludGVyLndvcmxkWTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlckFpbWluZyA9IGZhbHNlO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUNhbWVyYUxheW91dCh2aWV3VzogbnVtYmVyLCB2aWV3SDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICBjb25zdCB6b29tID0gTWF0aC5taW4odmlld1cgLyBXT1JMRF9XLCB2aWV3SCAvIFdPUkxEX0gpO1xuICAgIGNhbS5zZXRab29tKE1hdGgubWF4KDAuMzUsIHpvb20pKTtcbiAgICBjYW0uY2VudGVyT24oV09STERfVyAqIDAuNSwgV09STERfSCAqIDAuNSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRDcm9zc2luZyhpZHg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpZHgpKTtcbiAgICB0aGlzLnNldHVwTGV2ZWxHZW9tZXRyeSh0aGlzLmxldmVsSW5kZXgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubGF1bmNoZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNpbVBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMudWkuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgdGhpcy51aS51cGRhdGVIdWRIZWFkZXIodGhpcy5sZXZlbEluZGV4LCB0aGlzLmxldmVsLCB0aGlzLnNhdmUuZ29sZCwgdGhpcy5zYXZlLnNjb3JlKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwTGV2ZWxHZW9tZXRyeShpZHg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGV2ZWwgPSBMRVZFTFNbaWR4XTtcblxuICAgIC8vIENsZWFyIGV4aXN0aW5nIGhhemFyZHNcbiAgICBmb3IgKGNvbnN0IGggb2YgdGhpcy5kcmlmdGluZ0hhemFyZHMpIGguc3ByaXRlLmRlc3Ryb3koKTtcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5zdGF0aWNSb2Nrcykgci5zcHJpdGUuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLndoaXJscG9vbHMpIHcuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICBmb3IgKGNvbnN0IHdsIG9mIHRoaXMud2luZExhYmVscykgd2wuZGVzdHJveSgpO1xuICAgIHRoaXMuZHJpZnRpbmdIYXphcmRzID0gW107XG4gICAgdGhpcy5zdGF0aWNSb2NrcyA9IFtdO1xuICAgIHRoaXMud2hpcmxwb29scyA9IFtdO1xuICAgIHRoaXMud2luZExhYmVscyA9IFtdO1xuICAgIHRoaXMud2FrZVBvaW50cyA9IFtdO1xuICAgIHRoaXMuc21va2VQdWZmcyA9IFtdO1xuXG4gICAgLy8gUG9zaXRpb24gZG9ja3NcbiAgICBjb25zdCBzdGFydFkgPSBXT1JMRF9IICogdGhpcy5sZXZlbC5zdGFydFk7XG4gICAgY29uc3QgdGFyZ2V0WSA9IFdPUkxEX0ggKiB0aGlzLmxldmVsLnRhcmdldFk7XG4gICAgdGhpcy5zdGFydERvY2suc2V0UG9zaXRpb24oTEVGVF9CQU5LX1ggKyAyNiwgc3RhcnRZKTtcbiAgICB0aGlzLnRhcmdldERvY2suc2V0UG9zaXRpb24oUklHSFRfQkFOS19YIC0gMjYsIHRhcmdldFkpO1xuICAgIHRoaXMudGFyZ2V0U2lnbi5zZXRQb3NpdGlvbihSSUdIVF9CQU5LX1ggKyAxMCwgdGFyZ2V0WSAtIDU2KTtcblxuICAgIC8vIFBvc2l0aW9uIGZlcnJ5IGF0IHN0YXJ0aW5nIGRvY2ssIHByZS1haW1lZCBzbGlnaHRseSB1cHN0cmVhbSBzbyBzdHVkZW50IHNlZXMgdGhlIHZlY3RvciB0cmlhbmdsZSBpbW1lZGlhdGVseVxuICAgIHRoaXMuZmVycnlYID0gTEVGVF9CQU5LX1ggKyA3NjtcbiAgICB0aGlzLmZlcnJ5WSA9IHN0YXJ0WTtcbiAgICB0aGlzLmhlYWRpbmcgPSAtMC40MjtcbiAgICB0aGlzLnRocm90dGxlID0gMC4wO1xuICAgIHRoaXMuZnVlbCA9IHRoaXMubGV2ZWwuZnVlbEJ1ZGdldDtcbiAgICB0aGlzLm1heEZ1ZWwgPSB0aGlzLmxldmVsLmZ1ZWxCdWRnZXQ7XG4gICAgdGhpcy5pbXB1bHNlVnggPSAwO1xuICAgIHRoaXMuaW1wdWxzZVZ5ID0gMDtcbiAgICB0aGlzLmh1bGxIaXRzID0gMDtcbiAgICB0aGlzLmhpdEZsYXNoVGltZXIgPSAwO1xuICAgIHRoaXMuZmVycnkuc2V0UG9zaXRpb24odGhpcy5mZXJyeVgsIHRoaXMuZmVycnlZKS5zZXRSb3RhdGlvbih0aGlzLmhlYWRpbmcpLmNsZWFyVGludCgpO1xuXG4gICAgLy8gU3Bhd24gc3RhdGljIHJpdmVyIHJvY2tzXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMubGV2ZWwucm9ja3MpIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHIueCwgci55LCAncml2ZXJfcm9jaycpXG4gICAgICAgIC5zZXRTY2FsZShyLnNjYWxlKVxuICAgICAgICAuc2V0RGVwdGgoMTIpO1xuICAgICAgdGhpcy5zdGF0aWNSb2Nrcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICB4OiByLngsXG4gICAgICAgIHk6IHIueSxcbiAgICAgICAgcmFkaXVzOiAxMDggKiByLnNjYWxlLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gc3dpcmxpbmcgd2hpcmxwb29sIHZvcnRleGVzXG4gICAgZm9yIChjb25zdCB3cCBvZiB0aGlzLmxldmVsLndoaXJscG9vbHMpIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHdwLngsIHdwLnksICd3aGlybHBvb2wnKVxuICAgICAgICAuc2V0U2NhbGUoKHdwLnJhZGl1cyAqIDIpIC8gMjQ4KVxuICAgICAgICAuc2V0QWxwaGEoMC44NClcbiAgICAgICAgLnNldERlcHRoKDcpO1xuICAgICAgdGhpcy53aGlybHBvb2xzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIC4uLndwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gSW5pdGlhbGl6ZSB3aW5kIHN0cmVha3MgYW5kIGNvcnJpZG9yIGJhbm5lcnMgZm9yIGNyb3Nzd2luZCBjb3JyaWRvcnNcbiAgICB0aGlzLndpbmRTdHJlYWtzID0gW107XG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCB0aGlzLmxldmVsLndpbmRDb3JyaWRvcnMubGVuZ3RoOyBjKyspIHtcbiAgICAgIGNvbnN0IGNvciA9IHRoaXMubGV2ZWwud2luZENvcnJpZG9yc1tjXTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGQudGV4dCgoY29yLnhNaW4gKyBjb3IueE1heCkgKiAwLjUsIDkyLCBjb3IubGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlOGZiZmYnLFxuICAgICAgICBzdHJva2U6ICcjMTY0ZDVjJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTQpLnNldEFscGhhKDAuOTIpO1xuICAgICAgdGhpcy53aW5kTGFiZWxzLnB1c2gobGFiZWwpO1xuXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgICAgdGhpcy53aW5kU3RyZWFrcy5wdXNoKHtcbiAgICAgICAgICB4OiBjb3IueE1pbiArIE1hdGgucmFuZG9tKCkgKiAoY29yLnhNYXggLSBjb3IueE1pbiksXG4gICAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIFdPUkxEX0gsXG4gICAgICAgICAgbGVuOiAzNiArIE1hdGgucmFuZG9tKCkgKiA0MCxcbiAgICAgICAgICBhbHBoYTogMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjMsXG4gICAgICAgICAgY29ycmlkb3JJZHg6IGMsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFByZS1zZWVkIGEgZmV3IGRyaWZ0aW5nIGxvZ3MgbWlkLXJpdmVyIHNvIHRoZSBzY2VuZSBsb29rcyBhbGl2ZSBpbW1lZGlhdGVseVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICB0aGlzLnNwYXduRHJpZnRpbmdIYXphcmQoODAgKyBNYXRoLnJhbmRvbSgpICogKFdPUkxEX0ggLSAxNjApKTtcbiAgICB9XG5cbiAgICB0aGlzLmNvbXB1dGVWZWN0b3JzKCk7XG4gICAgdGhpcy51cGRhdGVUZWxlbWV0cnlVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkRyaWZ0aW5nSGF6YXJkKGluaXRpYWxZID0gLTUwKTogdm9pZCB7XG4gICAgY29uc3QgbWFyZ2luID0gMTA1O1xuICAgIGxldCB4ID0gTEVGVF9CQU5LX1ggKyBtYXJnaW4gKyBNYXRoLnJhbmRvbSgpICogKFJJR0hUX0JBTktfWCAtIExFRlRfQkFOS19YIC0gbWFyZ2luICogMik7XG5cbiAgICAvLyBBdm9pZCBzcGF3bmluZyByaWdodCBvbiB0b3Agb2YgYSBzdGF0aWMgcm9ja1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnN0YXRpY1JvY2tzKSB7XG4gICAgICBpZiAoTWF0aC5hYnMoeCAtIHIueCkgPCA2Mikge1xuICAgICAgICB4ID0geCA8IFdPUkxEX1cgKiAwLjUgPyByLnggKyA3NCA6IHIueCAtIDc0O1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGlzRGVicmlzID0gTWF0aC5yYW5kb20oKSA8IHRoaXMubGV2ZWwuZGVicmlzUmF0aW87XG4gICAgY29uc3Qga2V5ID0gaXNEZWJyaXMgPyAnZGVicmlzX2NyYXRlJyA6ICdmbG9hdGluZ19sb2cnO1xuICAgIGNvbnN0IHNjYWxlID0gaXNEZWJyaXMgPyAwLjI4IDogMC4zNDtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh4LCBpbml0aWFsWSwga2V5KVxuICAgICAgLnNldFNjYWxlKHNjYWxlKVxuICAgICAgLnNldFJvdGF0aW9uKChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuOSlcbiAgICAgIC5zZXREZXB0aCgxMyk7XG5cbiAgICB0aGlzLmRyaWZ0aW5nSGF6YXJkcy5wdXNoKHtcbiAgICAgIHNwcml0ZSxcbiAgICAgIHgsXG4gICAgICB5OiBpbml0aWFsWSxcbiAgICAgIHJhZGl1czogaXNEZWJyaXMgPyAyOCA6IDI0LFxuICAgICAgaXNEZWJyaXMsXG4gICAgICByb3RTcGVlZDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC42LFxuICAgICAgaGl0Q29vbGRvd246IDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW1QYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgKz0gZHQ7XG5cbiAgICAvLyBTY3JvbGwgd2F0ZXJjb2xvciByaXZlciBzdXJmYWNlIGF0IHRydWUgY3VycmVudCBzcGVlZFxuICAgIHRoaXMucml2ZXJUaWxlLnRpbGVQb3NpdGlvblggLT0gdGhpcy5sZXZlbC5jdXJyZW50VnggKiBkdDtcbiAgICB0aGlzLnJpdmVyVGlsZS50aWxlUG9zaXRpb25ZIC09IHRoaXMubGV2ZWwuY3VycmVudFZ5ICogZHQ7XG4gICAgdGhpcy5yaXZlclJpcHBsZVRpbGUudGlsZVBvc2l0aW9uWCAtPSB0aGlzLmxldmVsLmN1cnJlbnRWeCAqIDEuMjQgKiBkdDtcbiAgICB0aGlzLnJpdmVyUmlwcGxlVGlsZS50aWxlUG9zaXRpb25ZIC09IHRoaXMubGV2ZWwuY3VycmVudFZ5ICogMS4yNCAqIGR0O1xuXG4gICAgLy8gU3BpbiB3aGlybHBvb2xzXG4gICAgZm9yIChjb25zdCB3cCBvZiB0aGlzLndoaXJscG9vbHMpIHtcbiAgICAgIHdwLnNwcml0ZS5yb3RhdGlvbiArPSAod3AuY2xvY2t3aXNlID8gMS44IDogLTEuOCkgKiBkdDtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYW5pbWF0ZWQgY3VycmVudCBzdHJlYWtzICYgY3Jvc3N3aW5kIGNvcnJpZG9yc1xuICAgIHRoaXMudXBkYXRlQW5kRHJhd1N0cmVha3MoZHQpO1xuXG4gICAgLy8gVXBkYXRlIGRyaWZ0aW5nIGxvZ3MgJiBkZWJyaXNcbiAgICB0aGlzLnVwZGF0ZUhhemFyZHMoZHQpO1xuXG4gICAgLy8gVXBkYXRlIGZlcnJ5IHBoeXNpY3Mgd2hlbiBwbGF5aW5nXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuaGFuZGxlQ29udHJvbHMoZHQpO1xuICAgICAgdGhpcy51cGRhdGVGZXJyeVBoeXNpY3MoZHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBHZW50bGUgaWRsZSBib2IgYXQgZG9jayBvbiB0aXRsZS9tZW51c1xuICAgICAgdGhpcy5mZXJyeS5zZXRQb3NpdGlvbihcbiAgICAgICAgdGhpcy5mZXJyeVgsXG4gICAgICAgIHRoaXMuZmVycnlZICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDIuNSkgKiAyLjVcbiAgICAgICk7XG4gICAgICB0aGlzLmNvbXB1dGVWZWN0b3JzKCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHdha2UgdHJhaWxzICYgc3RlYW0gcHVmZnNcbiAgICB0aGlzLnVwZGF0ZUFuZERyYXdXYWtlcyhkdCk7XG5cbiAgICAvLyBEcmF3IHJlc2N1ZSBwaWVyIHB1bHNpbmcgbGFuZGluZyB6b25lXG4gICAgdGhpcy5kcmF3UGllckJlYWNvbigpO1xuXG4gICAgLy8gRHJhdyBnbG93aW5nIHZlY3RvciBhZGRpdGlvbiBvdmVybGF5XG4gICAgdGhpcy5kcmF3VmVjdG9yT3ZlcmxheSgpO1xuXG4gICAgLy8gQ29udGludW91cyBhdWRpbyB1cGRhdGVcbiAgICBjb25zdCBsb3dGdWVsID0gdGhpcy5mdWVsIC8gTWF0aC5tYXgoMSwgdGhpcy5tYXhGdWVsKSA8PSAwLjI1ICYmIHRoaXMubGF1bmNoZWQ7XG4gICAgdGhpcy5hdWRpby51cGRhdGVDb250aW51b3VzKHRoaXMudGhyb3R0bGUsIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5sYXVuY2hlZCwgbG93RnVlbCwgZHQpO1xuXG4gICAgLy8gVGhyb3R0bGUgRE9NIEhVRCB1cGRhdGVzIHRvIH4yMCBIeiBmb3IgY3Jpc3BuZXNzIHdpdGhvdXQgbGF5b3V0IGNodXJuXG4gICAgdGhpcy5odWRTeW5jQWNjdW0gKz0gZHQ7XG4gICAgaWYgKHRoaXMuaHVkU3luY0FjY3VtID49IDAuMDUpIHtcbiAgICAgIHRoaXMuaHVkU3luY0FjY3VtID0gMDtcbiAgICAgIHRoaXMudXBkYXRlVGVsZW1ldHJ5VUkoKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNvbnRyb2xzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0dXJuUmF0ZSA9IGdldFR1cm5SYXRlKHRoaXMuc2F2ZS51cGdyYWRlcy5ydWRkZXIpO1xuXG4gICAgbGV0IHN0ZWVySW5wdXQgPSAwO1xuICAgIGlmICh0aGlzLmtleXMubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzLmEuaXNEb3duKSBzdGVlcklucHV0IC09IDE7XG4gICAgaWYgKHRoaXMua2V5cy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzLmQuaXNEb3duKSBzdGVlcklucHV0ICs9IDE7XG5cbiAgICBsZXQgdGhyb3R0bGVEZWx0YSA9IDA7XG4gICAgaWYgKHRoaXMua2V5cy51cC5pc0Rvd24gfHwgdGhpcy5rZXlzLncuaXNEb3duKSB7XG4gICAgICB0aHJvdHRsZURlbHRhICs9IDEuMjU7XG4gICAgICB0aGlzLmxhdW5jaGVkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKHRoaXMua2V5cy5kb3duLmlzRG93biB8fCB0aGlzLmtleXMucy5pc0Rvd24pIHtcbiAgICAgIHRocm90dGxlRGVsdGEgLT0gMS4zNTtcbiAgICB9XG5cbiAgICAvLyBIYXJkd2FyZSBHYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBjb25zdCBwYWQgPSBwYWRzID8gcGFkc1swXSA6IG51bGw7XG4gICAgaWYgKHBhZCkge1xuICAgICAgY29uc3QgbHggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgY29uc3QgbHkgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgICAgaWYgKE1hdGguYWJzKGx4KSA+IDAuMTgpIHN0ZWVySW5wdXQgKz0gbHg7XG4gICAgICBpZiAobHkgPCAtMC4yNSB8fCBwYWQuYnV0dG9uc1s3XT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkge1xuICAgICAgICB0aHJvdHRsZURlbHRhICs9IDEuMjU7XG4gICAgICAgIHRoaXMubGF1bmNoZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKGx5ID4gMC4yNSB8fCBwYWQuYnV0dG9uc1s2XT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1sxXT8ucHJlc3NlZCkge1xuICAgICAgICB0aHJvdHRsZURlbHRhIC09IDEuMzU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRGlyZWN0IHRvdWNoL21vdXNlIGRyYWctdG8tYWltIHN0ZWVyaW5nXG4gICAgaWYgKHRoaXMucG9pbnRlckFpbWluZykge1xuICAgICAgY29uc3QgZHggPSB0aGlzLnBvaW50ZXJXb3JsZFggLSB0aGlzLmZlcnJ5WDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5wb2ludGVyV29ybGRZIC0gdGhpcy5mZXJyeVk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPiAxNCkge1xuICAgICAgICBjb25zdCBkZXNpcmVkQW5nbGUgPSBNYXRoLmF0YW4yKGR5LCBkeCk7XG4gICAgICAgIGNvbnN0IGRpZmYgPSBQaGFzZXIuTWF0aC5BbmdsZS5XcmFwKGRlc2lyZWRBbmdsZSAtIHRoaXMuaGVhZGluZyk7XG4gICAgICAgIGNvbnN0IG1heFN0ZXAgPSB0dXJuUmF0ZSAqIDEuNDUgKiBkdDtcbiAgICAgICAgdGhpcy5oZWFkaW5nID0gUGhhc2VyLk1hdGguQW5nbGUuV3JhcChcbiAgICAgICAgICB0aGlzLmhlYWRpbmcgKyBQaGFzZXIuTWF0aC5DbGFtcChkaWZmLCAtbWF4U3RlcCwgbWF4U3RlcClcbiAgICAgICAgKTtcbiAgICAgICAgLy8gU2V0IHRocm90dGxlIHNtb290aGx5IGJhc2VkIG9uIGRyYWcgZGlzdGFuY2VcbiAgICAgICAgY29uc3QgdGFyZ2V0VGhyb3R0bGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgoZGlzdCAtIDI0KSAvIDE4MCwgMC4zNSwgMS4wKTtcbiAgICAgICAgdGhpcy50aHJvdHRsZSArPSAodGFyZ2V0VGhyb3R0bGUgLSB0aGlzLnRocm90dGxlKSAqIE1hdGgubWluKDEsIGR0ICogNyk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmIChzdGVlcklucHV0ICE9PSAwKSB7XG4gICAgICAgIHRoaXMuaGVhZGluZyA9IFBoYXNlci5NYXRoLkFuZ2xlLldyYXAodGhpcy5oZWFkaW5nICsgc3RlZXJJbnB1dCAqIHR1cm5SYXRlICogZHQpO1xuICAgICAgfVxuICAgICAgaWYgKHRocm90dGxlRGVsdGEgIT09IDApIHtcbiAgICAgICAgdGhpcy50aHJvdHRsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudGhyb3R0bGUgKyB0aHJvdHRsZURlbHRhICogZHQsIDAsIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZVZlY3RvcnMoKTogdm9pZCB7XG4gICAgY29uc3QgbWF4U3BlZWQgPSBnZXRNYXhGZXJyeVNwZWVkKHRoaXMuc2F2ZS51cGdyYWRlcy5ib2lsZXIpO1xuICAgIGNvbnN0IGFjdGl2ZVRocm90dGxlID0gdGhpcy5mdWVsID4gMCA/IHRoaXMudGhyb3R0bGUgOiAwO1xuXG4gICAgLy8gQm9hdCB2ZWxvY2l0eSB2ZWN0b3IgcmVsYXRpdmUgdG8gd2F0ZXJcbiAgICB0aGlzLmJvYXRWeCA9IE1hdGguY29zKHRoaXMuaGVhZGluZykgKiAoYWN0aXZlVGhyb3R0bGUgKiBtYXhTcGVlZCk7XG4gICAgdGhpcy5ib2F0VnkgPSBNYXRoLnNpbih0aGlzLmhlYWRpbmcpICogKGFjdGl2ZVRocm90dGxlICogbWF4U3BlZWQpO1xuXG4gICAgLy8gQmFzZSByaXZlciBjdXJyZW50XG4gICAgbGV0IGN1cnJWeCA9IHRoaXMubGV2ZWwuY3VycmVudFZ4O1xuICAgIGxldCBjdXJyVnkgPSB0aGlzLmxldmVsLmN1cnJlbnRWeTtcblxuICAgIC8vIENyb3Nzd2luZCBhaXIgY29ycmlkb3IgdmVjdG9yXG4gICAgZm9yIChjb25zdCBjb3Igb2YgdGhpcy5sZXZlbC53aW5kQ29ycmlkb3JzKSB7XG4gICAgICBpZiAodGhpcy5mZXJyeVggPj0gY29yLnhNaW4gJiYgdGhpcy5mZXJyeVggPD0gY29yLnhNYXgpIHtcbiAgICAgICAgY29uc3QgZ3VzdCA9IDAuOSArIDAuMTYgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMy4xKTtcbiAgICAgICAgY3VyclZ4ICs9IGNvci52eCAqIGd1c3Q7XG4gICAgICAgIGN1cnJWeSArPSBjb3IudnkgKiBndXN0O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFdoaXJscG9vbCBsb2NhbCB3YXRlciB2ZWxvY2l0eSBkaXN0b3J0aW9uXG4gICAgZm9yIChjb25zdCB3cCBvZiB0aGlzLndoaXJscG9vbHMpIHtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5mZXJyeVggLSB3cC54O1xuICAgICAgY29uc3QgZHkgPSB0aGlzLmZlcnJ5WSAtIHdwLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPCB3cC5yYWRpdXMgJiYgZGlzdCA+IDIpIHtcbiAgICAgICAgY29uc3Qgc3RyZW5ndGggPSAxIC0gZGlzdCAvIHdwLnJhZGl1cztcbiAgICAgICAgY29uc3QgbnggPSBkeCAvIGRpc3Q7XG4gICAgICAgIGNvbnN0IG55ID0gZHkgLyBkaXN0O1xuICAgICAgICAvLyBUYW5nZW50aWFsIHN3aXJsIHZlY3RvclxuICAgICAgICBjb25zdCB0eCA9IHdwLmNsb2Nrd2lzZSA/IC1ueSA6IG55O1xuICAgICAgICBjb25zdCB0eSA9IHdwLmNsb2Nrd2lzZSA/IG54IDogLW54O1xuICAgICAgICBjdXJyVnggKz0gKHR4ICogd3Auc3dpcmxTcGVlZCAtIG54ICogd3AucHVsbFNwZWVkKSAqIHN0cmVuZ3RoO1xuICAgICAgICBjdXJyVnkgKz0gKHR5ICogd3Auc3dpcmxTcGVlZCAtIG55ICogd3AucHVsbFNwZWVkKSAqIHN0cmVuZ3RoO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMubG9jYWxDdXJyVnggPSBjdXJyVng7XG4gICAgdGhpcy5sb2NhbEN1cnJWeSA9IGN1cnJWeTtcblxuICAgIC8vIFJlc3VsdGFudCBncm91bmQgdmVsb2NpdHkgPSBCb2F0ICsgTG9jYWwgQ3VycmVudC9XaW5kL1ZvcnRleCArIERlYnJpcyBpbXB1bHNlXG4gICAgdGhpcy5yZXNWeCA9IHRoaXMuYm9hdFZ4ICsgdGhpcy5sb2NhbEN1cnJWeCArIHRoaXMuaW1wdWxzZVZ4O1xuICAgIHRoaXMucmVzVnkgPSB0aGlzLmJvYXRWeSArIHRoaXMubG9jYWxDdXJyVnkgKyB0aGlzLmltcHVsc2VWeTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRmVycnlQaHlzaWNzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNvbXB1dGVWZWN0b3JzKCk7XG5cbiAgICAvLyBEZWNheSBkZWJyaXMgaW1wdWxzZSBzbW9vdGhseVxuICAgIGNvbnN0IGRlY2F5ID0gTWF0aC5leHAoLWR0ICogNC4yKTtcbiAgICB0aGlzLmltcHVsc2VWeCAqPSBkZWNheTtcbiAgICB0aGlzLmltcHVsc2VWeSAqPSBkZWNheTtcblxuICAgIGlmICh0aGlzLmhpdEZsYXNoVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmhpdEZsYXNoVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5oaXRGbGFzaFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5mZXJyeS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5sYXVuY2hlZCkge1xuICAgICAgLy8gTW92ZSBmZXJyeSBieSByZXN1bHRhbnQgdmVsb2NpdHlcbiAgICAgIHRoaXMuZmVycnlYICs9IHRoaXMucmVzVnggKiBkdDtcbiAgICAgIHRoaXMuZmVycnlZICs9IHRoaXMucmVzVnkgKiBkdDtcblxuICAgICAgLy8gQ29uc3VtZSBmdWVsXG4gICAgICBjb25zdCBidXJuTXVsID0gZ2V0RnVlbEJ1cm5NdWx0aXBsaWVyKHRoaXMuc2F2ZS51cGdyYWRlcy5jb25kZW5zZXIpO1xuICAgICAgY29uc3QgYnVyblJhdGUgPSAoSURMRV9GVUVMX0JVUk4gKyB0aGlzLnRocm90dGxlICogQkFTRV9GVUVMX0JVUk4pICogYnVybk11bDtcbiAgICAgIHRoaXMuZnVlbCA9IE1hdGgubWF4KDAsIHRoaXMuZnVlbCAtIGJ1cm5SYXRlICogZHQpO1xuICAgICAgaWYgKHRoaXMuZnVlbCA8PSAwKSB7XG4gICAgICAgIHRoaXMudGhyb3R0bGUgPSAwO1xuICAgICAgfVxuXG4gICAgICAvLyBFbWl0IHdoaXRld2F0ZXIgc3Rlcm4gd2FrZSAmIHNtb2tlc3RhY2sgcHVmZnNcbiAgICAgIHRoaXMud2FrZUVtaXRUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLndha2VFbWl0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLndha2VFbWl0VGltZXIgPSAwLjA0NTtcbiAgICAgICAgY29uc3Qgc3Rlcm5YID0gdGhpcy5mZXJyeVggLSBNYXRoLmNvcyh0aGlzLmhlYWRpbmcpICogMzQ7XG4gICAgICAgIGNvbnN0IHN0ZXJuWSA9IHRoaXMuZmVycnlZIC0gTWF0aC5zaW4odGhpcy5oZWFkaW5nKSAqIDM0O1xuICAgICAgICB0aGlzLndha2VQb2ludHMucHVzaCh7XG4gICAgICAgICAgeDogc3Rlcm5YLFxuICAgICAgICAgIHk6IHN0ZXJuWSxcbiAgICAgICAgICBhZ2U6IDAsXG4gICAgICAgICAgbWF4QWdlOiAwLjk1LFxuICAgICAgICAgIHJhZGl1czogNyArIHRoaXMudGhyb3R0bGUgKiA3LFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMudGhyb3R0bGUgPiAwLjEgJiYgdGhpcy5mdWVsID4gMCkge1xuICAgICAgICB0aGlzLnNtb2tlRW1pdFRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5zbW9rZUVtaXRUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zbW9rZUVtaXRUaW1lciA9IDAuMTQgLSB0aGlzLnRocm90dGxlICogMC4wNjtcbiAgICAgICAgICB0aGlzLnNtb2tlUHVmZnMucHVzaCh7XG4gICAgICAgICAgICB4OiB0aGlzLmZlcnJ5WCArIE1hdGguY29zKHRoaXMuaGVhZGluZykgKiA0LFxuICAgICAgICAgICAgeTogdGhpcy5mZXJyeVkgKyBNYXRoLnNpbih0aGlzLmhlYWRpbmcpICogNCxcbiAgICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNiAtIHRoaXMucmVzVnggKiAwLjEyLFxuICAgICAgICAgICAgdnk6IC0xNCArIE1hdGgucmFuZG9tKCkgKiAxMixcbiAgICAgICAgICAgIGFnZTogMCxcbiAgICAgICAgICAgIG1heEFnZTogMC44NSxcbiAgICAgICAgICAgIHJhZGl1czogNSArIE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2xhbXAgbGVmdCBiYW5rIHNvIGZlcnJ5IGRvZXNuJ3QgZHJpdmUgb250byBsYW5kIGJlaGluZCBkZXBhcnR1cmUgcGllclxuICAgIGlmICh0aGlzLmZlcnJ5WCA8IExFRlRfQkFOS19YICsgMzQpIHtcbiAgICAgIHRoaXMuZmVycnlYID0gTEVGVF9CQU5LX1ggKyAzNDtcbiAgICB9XG5cbiAgICB0aGlzLmZlcnJ5LnNldFBvc2l0aW9uKHRoaXMuZmVycnlYLCB0aGlzLmZlcnJ5WSk7XG4gICAgdGhpcy5mZXJyeS5zZXRSb3RhdGlvbih0aGlzLmhlYWRpbmcpO1xuXG4gICAgLy8gQ2hlY2sgY29sbGlzaW9ucyB3aXRoIHJvY2tzICYgZHJpZnRpbmcgaGF6YXJkc1xuICAgIHRoaXMuY2hlY2tIYXphcmRDb2xsaXNpb25zKCk7XG5cbiAgICAvLyBDaGVjayBhcnJpdmFsIGF0IG9wcG9zaXRlIGJhbmsgLyBSZXNjdWUgUGllclxuICAgIGNvbnN0IHRhcmdldFkgPSBXT1JMRF9IICogdGhpcy5sZXZlbC50YXJnZXRZO1xuICAgIGlmICh0aGlzLmZlcnJ5WCA+PSBSSUdIVF9CQU5LX1ggLSA1OCkge1xuICAgICAgY29uc3QgZGlzdFkgPSBNYXRoLmFicyh0aGlzLmZlcnJ5WSAtIHRhcmdldFkpO1xuICAgICAgaWYgKGRpc3RZIDw9IHRoaXMubGV2ZWwuZG9ja1RvbGVyYW5jZSkge1xuICAgICAgICB0aGlzLmhhbmRsZURvY2tpbmdTdWNjZXNzKGRpc3RZKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmZlcnJ5WCA+PSBSSUdIVF9CQU5LX1ggLSAyNCkge1xuICAgICAgICB0aGlzLmhhbmRsZUNyb3NzaW5nRmFpbHVyZShcbiAgICAgICAgICAnTWlzc2VkIHRoZSBSZXNjdWUgUGllciEnLFxuICAgICAgICAgIHRoaXMuZmVycnlZID4gdGFyZ2V0WVxuICAgICAgICAgICAgPyAnVGhlIGN1cnJlbnQgY2FycmllZCB5b3UgZG93bnN0cmVhbSBvZiB0aGUgcGllci4gQWltIGZ1cnRoZXIgdXBzdHJlYW0gc28gdGhlIGdyZWVuIFJlc3VsdGFudCBhcnJvdyBwb2ludHMgcmlnaHQgYXQgdGhlIGRvY2shJ1xuICAgICAgICAgICAgOiAnWW91IGFpbWVkIHRvbyBmYXIgdXBzdHJlYW0gYW5kIHN0cnVjayB0aGUgcm9ja3kgYmFuayBhYm92ZSB0aGUgcGllci4gRWFzZSB5b3VyIGhlYWRpbmcgYW5nbGUgc2xpZ2h0bHkhJ1xuICAgICAgICApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgc3dlcHQgb2ZmIHRvcC9ib3R0b20gb2Ygcml2ZXJcbiAgICBpZiAodGhpcy5mZXJyeVkgPiBXT1JMRF9IICsgMzIpIHtcbiAgICAgIHRoaXMuaGFuZGxlQ3Jvc3NpbmdGYWlsdXJlKFxuICAgICAgICAnU3dlcHQgRG93bnN0cmVhbSEnLFxuICAgICAgICAnVGhlIHJpdmVyIGN1cnJlbnQgc3dlcHQgeW91ciBmZXJyeSBwYXN0IHRoZSBjcm9zc2luZyB6b25lLiBBaW0gdXBzdHJlYW0gdG8gY291bnRlciB0aGUgZG93bndhcmQgZHJpZnQhJ1xuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuZmVycnlZIDwgLTMyKSB7XG4gICAgICB0aGlzLmhhbmRsZUNyb3NzaW5nRmFpbHVyZShcbiAgICAgICAgJ0RyaWZ0ZWQgT2ZmIENvdXJzZSEnLFxuICAgICAgICAnWW91ciBmZXJyeSBzYWlsZWQgcGFzdCB0aGUgdXBzdHJlYW0gYm91bmRhcnkuIEFsaWduIHRoZSBncmVlbiBSZXN1bHRhbnQgYXJyb3cgd2l0aCB0aGUgb3Bwb3NpdGUgcGllciEnXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIHN0cmFuZGVkIG91dCBvZiBmdWVsIG1pZC1yaXZlclxuICAgIGlmICh0aGlzLmZ1ZWwgPD0gMCAmJiB0aGlzLmZlcnJ5WSA+IHRhcmdldFkgKyB0aGlzLmxldmVsLmRvY2tUb2xlcmFuY2UgKyA0MCkge1xuICAgICAgdGhpcy5oYW5kbGVDcm9zc2luZ0ZhaWx1cmUoXG4gICAgICAgICdPdXQgb2YgU3RlYW0gRnVlbCEnLFxuICAgICAgICAnWW91ciBib2lsZXIgcmFuIGRyeSBiZWZvcmUgcmVhY2hpbmcgdGhlIFJlc2N1ZSBQaWVyLiBUYWtlIGEgc3RyYWlnaHRlciByZXN1bHRhbnQgbGluZSBvciB1cGdyYWRlIHlvdXIgRnVlbCBDb25kZW5zZXIhJ1xuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhhemFyZHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFNwYXduIGRyaWZ0aW5nIGxvZ3MgJiBkZWJyaXNcbiAgICB0aGlzLmxvZ1NwYXduVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMubG9nU3Bhd25UaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLmxvZ1NwYXduVGltZXIgPSAxIC8gTWF0aC5tYXgoMC4yLCB0aGlzLmxldmVsLmxvZ1NwYXduUmF0ZSk7XG4gICAgICBpZiAodGhpcy5kcmlmdGluZ0hhemFyZHMubGVuZ3RoIDwgMTQpIHtcbiAgICAgICAgdGhpcy5zcGF3bkRyaWZ0aW5nSGF6YXJkKC00OCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZHJpZnRpbmdIYXphcmRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBoID0gdGhpcy5kcmlmdGluZ0hhemFyZHNbaV07XG4gICAgICBoLnggKz0gdGhpcy5sZXZlbC5jdXJyZW50VnggKiBkdDtcbiAgICAgIGgueSArPSB0aGlzLmxldmVsLmN1cnJlbnRWeSAqIDAuOTIgKiBkdDtcbiAgICAgIGguc3ByaXRlLnNldFBvc2l0aW9uKGgueCwgaC55KTtcbiAgICAgIGguc3ByaXRlLnJvdGF0aW9uICs9IGgucm90U3BlZWQgKiBkdDtcbiAgICAgIGlmIChoLmhpdENvb2xkb3duID4gMCkgaC5oaXRDb29sZG93biAtPSBkdDtcblxuICAgICAgaWYgKGgueSA+IFdPUkxEX0ggKyA4MCkge1xuICAgICAgICBoLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZHJpZnRpbmdIYXphcmRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNoZWNrSGF6YXJkQ29sbGlzaW9ucygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubGF1bmNoZWQpIHJldHVybjtcbiAgICBjb25zdCBmZXJyeVJhZGl1cyA9IDI0O1xuICAgIGNvbnN0IGtub2NrUmVzaXN0YW5jZSA9IGdldERlYnJpc1Jlc2lzdGFuY2UodGhpcy5zYXZlLnVwZ3JhZGVzLnJ1ZGRlcik7XG5cbiAgICAvLyBEcmlmdGluZyBsb2dzICYgZGVicmlzXG4gICAgZm9yIChjb25zdCBoIG9mIHRoaXMuZHJpZnRpbmdIYXphcmRzKSB7XG4gICAgICBpZiAoaC5oaXRDb29sZG93biA+IDApIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZHggPSB0aGlzLmZlcnJ5WCAtIGgueDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5mZXJyeVkgLSBoLnk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPCBmZXJyeVJhZGl1cyArIGgucmFkaXVzKSB7XG4gICAgICAgIGguaGl0Q29vbGRvd24gPSAwLjc1O1xuICAgICAgICBjb25zdCBueCA9IGRpc3QgPiAxID8gZHggLyBkaXN0IDogLTE7XG4gICAgICAgIGNvbnN0IG55ID0gZGlzdCA+IDEgPyBkeSAvIGRpc3QgOiAxO1xuICAgICAgICBjb25zdCBwdXNoID0gKGguaXNEZWJyaXMgPyAxODUgOiAxNDUpICoga25vY2tSZXNpc3RhbmNlO1xuICAgICAgICB0aGlzLmltcHVsc2VWeCArPSBueCAqIHB1c2ggLSAyNTtcbiAgICAgICAgdGhpcy5pbXB1bHNlVnkgKz0gbnkgKiBwdXNoICsgNTU7XG4gICAgICAgIHRoaXMub25IdWxsQnVtcChoLngsIGgueSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3RhdGljIHJpdmVyIGJvdWxkZXJzXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMuc3RhdGljUm9ja3MpIHtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5mZXJyeVggLSByLng7XG4gICAgICBjb25zdCBkeSA9IHRoaXMuZmVycnlZIC0gci55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGNvbnN0IG1pbkRpc3QgPSBmZXJyeVJhZGl1cyArIHIucmFkaXVzO1xuICAgICAgaWYgKGRpc3QgPCBtaW5EaXN0KSB7XG4gICAgICAgIGNvbnN0IG54ID0gZGlzdCA+IDEgPyBkeCAvIGRpc3QgOiAtMTtcbiAgICAgICAgY29uc3QgbnkgPSBkaXN0ID4gMSA/IGR5IC8gZGlzdCA6IDA7XG4gICAgICAgIHRoaXMuZmVycnlYID0gci54ICsgbnggKiAobWluRGlzdCArIDIpO1xuICAgICAgICB0aGlzLmZlcnJ5WSA9IHIueSArIG55ICogKG1pbkRpc3QgKyAyKTtcbiAgICAgICAgdGhpcy5pbXB1bHNlVnggPSBueCAqIDE2NSAqIGtub2NrUmVzaXN0YW5jZTtcbiAgICAgICAgdGhpcy5pbXB1bHNlVnkgPSBueSAqIDE2NSAqIGtub2NrUmVzaXN0YW5jZTtcbiAgICAgICAgdGhpcy5vbkh1bGxCdW1wKHIueCwgci55KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uSHVsbEJ1bXAoaHg6IG51bWJlciwgaHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaHVsbEhpdHMgKz0gMTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTcGxhc2hCdW1wKCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTUwLCAwLjAwNik7XG4gICAgdGhpcy5oaXRGbGFzaFRpbWVyID0gMC4xNjtcbiAgICB0aGlzLmZlcnJ5LnNldFRpbnQoMHhmZjhjNjYpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTgpO1xuXG4gICAgLy8gQnVyc3Qgc3BsYXNoIHdha2UgcmluZ3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgdGhpcy53YWtlUG9pbnRzLnB1c2goe1xuICAgICAgICB4OiAodGhpcy5mZXJyeVggKyBoeCkgKiAwLjUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNCxcbiAgICAgICAgeTogKHRoaXMuZmVycnlZICsgaHkpICogMC41ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQsXG4gICAgICAgIGFnZTogMCxcbiAgICAgICAgbWF4QWdlOiAwLjY1LFxuICAgICAgICByYWRpdXM6IDEyICsgTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVEb2NraW5nU3VjY2VzcyhkaXN0WTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnc2hvcCc7XG4gICAgdGhpcy50aHJvdHRsZSA9IDA7XG4gICAgdGhpcy5wb2ludGVyQWltaW5nID0gZmFsc2U7XG4gICAgdGhpcy5hdWRpby5wbGF5RG9ja0JlbGwoKTtcblxuICAgIGNvbnN0IGZ1ZWxQY3QgPSBNYXRoLnJvdW5kKCh0aGlzLmZ1ZWwgLyBNYXRoLm1heCgxLCB0aGlzLm1heEZ1ZWwpKSAqIDEwMCk7XG4gICAgY29uc3QgZnVlbEJvbnVzID0gTWF0aC5yb3VuZChmdWVsUGN0ICogMC40NSk7XG4gICAgY29uc3QgcHJlY2lzaW9uQm9udXMgPSBkaXN0WSA8IDE4ID8gMjUgOiBkaXN0WSA8IDM0ID8gMTIgOiAwO1xuICAgIGNvbnN0IHJld2FyZEdvbGQgPSB0aGlzLmxldmVsLmJhc2VSZXdhcmQgKyBmdWVsQm9udXMgKyBwcmVjaXNpb25Cb251cztcbiAgICBjb25zdCBjcm9zc2luZ1Njb3JlID0gcmV3YXJkR29sZCAqIDEwICsgKHRoaXMuaHVsbEhpdHMgPT09IDAgPyAxNTAgOiAwKTtcblxuICAgIHRoaXMuc2F2ZS5nb2xkICs9IHJld2FyZEdvbGQ7XG4gICAgdGhpcy5zYXZlLnNjb3JlICs9IGNyb3NzaW5nU2NvcmU7XG4gICAgaWYgKHRoaXMuc2F2ZS5zY29yZSA+IHRoaXMuc2F2ZS5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuc2F2ZS5iZXN0U2NvcmUgPSB0aGlzLnNhdmUuc2NvcmU7XG4gICAgfVxuXG4gICAgY29uc3QgaXNGaW5hbExldmVsID0gdGhpcy5sZXZlbEluZGV4ID49IExFVkVMUy5sZW5ndGggLSAxO1xuICAgIGlmICghaXNGaW5hbExldmVsKSB7XG4gICAgICB0aGlzLmxldmVsSW5kZXggKz0gMTtcbiAgICAgIGlmICh0aGlzLmxldmVsSW5kZXggPiB0aGlzLnNhdmUuaGlnaGVzdExldmVsKSB7XG4gICAgICAgIHRoaXMuc2F2ZS5oaWdoZXN0TGV2ZWwgPSB0aGlzLmxldmVsSW5kZXg7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gICAgdGhpcy51aS51cGRhdGVIdWRIZWFkZXIodGhpcy5sZXZlbEluZGV4LCB0aGlzLmxldmVsLCB0aGlzLnNhdmUuZ29sZCwgdGhpcy5zYXZlLnNjb3JlKTtcblxuICAgIHRoaXMudWkuc2hvd1Nob3Aoe1xuICAgICAgaXNWaWN0b3J5OiBpc0ZpbmFsTGV2ZWwsXG4gICAgICBoZWFkaW5nOiBpc0ZpbmFsTGV2ZWwgPyAnQWxsIENyb3NzaW5ncyBNYXN0ZXJlZCEnIDogJ1Jlc2N1ZSBQaWVyIFJlYWNoZWQhJyxcbiAgICAgIHN1YnRpdGxlOiBpc0ZpbmFsTGV2ZWxcbiAgICAgICAgPyBgQnJhdm8sIENhcHRhaW4hIFlvdSBjb25xdWVyZWQgYWxsICR7TEVWRUxTLmxlbmd0aH0gcml2ZXJzIGFuZCBjcm9zc3dpbmQgc3RyYWl0cy4gVG90YWwgU2NvcmU6ICR7dGhpcy5zYXZlLnNjb3JlfS5gXG4gICAgICAgIDogYCR7cHJlY2lzaW9uQm9udXMgPj0gMjUgPyAnQnVsbFxcJ3MtZXllIGRvY2tpbmchICcgOiAnJ31TcGVuZCB5b3VyIGdvbGQgb24gZW5naW5lIHR1bmluZyBiZWZvcmUgJHtMRVZFTFNbdGhpcy5sZXZlbEluZGV4XS5uYW1lfS5gLFxuICAgICAgcmV3YXJkR29sZCxcbiAgICAgIGZ1ZWxQY3QsXG4gICAgICB0b3RhbEdvbGQ6IHRoaXMuc2F2ZS5nb2xkLFxuICAgICAgdXBncmFkZXM6IHRoaXMuc2F2ZS51cGdyYWRlcyxcbiAgICAgIG5leHRCdXR0b25MYWJlbDogaXNGaW5hbExldmVsID8gJ1NhaWwgQWdhaW4nIDogYE5leHQ6ICR7TEVWRUxTW3RoaXMubGV2ZWxJbmRleF0ubmFtZX1gLFxuICAgIH0pO1xuXG4gICAgaWYgKGlzRmluYWxMZXZlbCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ3Jvc3NpbmdGYWlsdXJlKGhlYWRpbmc6IHN0cmluZywgcmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy50aHJvdHRsZSA9IDA7XG4gICAgdGhpcy5wb2ludGVyQWltaW5nID0gZmFsc2U7XG4gICAgdGhpcy5hdWRpby5wbGF5RmFpbCgpO1xuICAgIHRoaXMudWkuc2hvd0ZhaWx1cmUoaGVhZGluZywgcmVhc29uLCB0aGlzLmxldmVsSW5kZXgsIHRoaXMuc2F2ZS5zY29yZSk7XG4gICAgdGhpcy5zeW5jV2luZG93R2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwdXJjaGFzZVVwZ3JhZGUoa2V5OiBVcGdyYWRlS2V5KTogdm9pZCB7XG4gICAgY29uc3Qgc3BlYyA9IFVQR1JBREVfQ0FUQUxPRy5maW5kKCh1KSA9PiB1LmtleSA9PT0ga2V5KTtcbiAgICBpZiAoIXNwZWMpIHJldHVybjtcbiAgICBjb25zdCB0aWVyID0gdGhpcy5zYXZlLnVwZ3JhZGVzW2tleV07XG4gICAgaWYgKHRpZXIgPj0gc3BlYy5tYXhUaWVyKSByZXR1cm47XG4gICAgY29uc3QgY29zdCA9IHNwZWMuY29zdHNbdGllcl07XG4gICAgaWYgKHRoaXMuc2F2ZS5nb2xkIDwgY29zdCkgcmV0dXJuO1xuXG4gICAgdGhpcy5zYXZlLmdvbGQgLT0gY29zdDtcbiAgICB0aGlzLnNhdmUudXBncmFkZXNba2V5XSA9IHRpZXIgKyAxO1xuICAgIHRoaXMuYXVkaW8ucGxheVVwZ3JhZGUoKTtcbiAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlKTtcbiAgICB0aGlzLnVpLnJlbmRlclNob3BDYXJkcyh0aGlzLnNhdmUuZ29sZCwgdGhpcy5zYXZlLnVwZ3JhZGVzKTtcbiAgICB0aGlzLnVpLnVwZGF0ZUh1ZEhlYWRlcih0aGlzLmxldmVsSW5kZXgsIHRoaXMubGV2ZWwsIHRoaXMuc2F2ZS5nb2xkLCB0aGlzLnNhdmUuc2NvcmUpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBbmREcmF3U3RyZWFrcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2cgPSB0aGlzLnN0cmVha0dmeDtcbiAgICBzZy5jbGVhcigpO1xuXG4gICAgLy8gQW5pbWF0ZWQgd2F0ZXJjb2xvciByaXZlciBjdXJyZW50IHN0cmVha3NcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5jdXJyZW50U3RyZWFrcykge1xuICAgICAgcy54ICs9IHRoaXMubGV2ZWwuY3VycmVudFZ4ICogcy5zcGVlZE11bCAqIGR0O1xuICAgICAgcy55ICs9IHRoaXMubGV2ZWwuY3VycmVudFZ5ICogcy5zcGVlZE11bCAqIGR0O1xuICAgICAgaWYgKHMueSA+IFdPUkxEX0ggKyA2MCkge1xuICAgICAgICBzLnkgPSAtNjA7XG4gICAgICAgIHMueCA9IExFRlRfQkFOS19YICsgMjggKyBNYXRoLnJhbmRvbSgpICogKFJJR0hUX0JBTktfWCAtIExFRlRfQkFOS19YIC0gNTYpO1xuICAgICAgfVxuXG4gICAgICBzZy5saW5lU3R5bGUocy53aWR0aCwgMHhkZmZiZmYsIHMuYWxwaGEpO1xuICAgICAgc2cuYmVnaW5QYXRoKCk7XG4gICAgICBzZy5tb3ZlVG8ocy54LCBzLnkgLSBzLmxlbiAqIDAuNSk7XG4gICAgICBzZy5saW5lVG8ocy54LCBzLnkgKyBzLmxlbiAqIDAuNSk7XG4gICAgICBzZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gQ3Jvc3N3aW5kIEFpciBDb3JyaWRvciBiYW5kcyAmIGFuaW1hdGVkIHdpbmQgcmliYm9uc1xuICAgIGNvbnN0IHdnID0gdGhpcy53aW5kR2Z4O1xuICAgIHdnLmNsZWFyKCk7XG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCB0aGlzLmxldmVsLndpbmRDb3JyaWRvcnMubGVuZ3RoOyBjKyspIHtcbiAgICAgIGNvbnN0IGNvciA9IHRoaXMubGV2ZWwud2luZENvcnJpZG9yc1tjXTtcbiAgICAgIHdnLmZpbGxTdHlsZSgweGM4ZjRmZiwgMC4xNCk7XG4gICAgICB3Zy5maWxsUmVjdChjb3IueE1pbiwgMCwgY29yLnhNYXggLSBjb3IueE1pbiwgV09STERfSCk7XG4gICAgICB3Zy5saW5lU3R5bGUoMiwgMHg5OWVjZmYsIDAuMzUpO1xuICAgICAgd2cuc3Ryb2tlUmVjdChjb3IueE1pbiwgLTEwLCBjb3IueE1heCAtIGNvci54TWluLCBXT1JMRF9IICsgMjApO1xuICAgIH1cblxuICAgIGZvciAoY29uc3Qgd3Mgb2YgdGhpcy53aW5kU3RyZWFrcykge1xuICAgICAgY29uc3QgY29yID0gdGhpcy5sZXZlbC53aW5kQ29ycmlkb3JzW3dzLmNvcnJpZG9ySWR4XTtcbiAgICAgIGlmICghY29yKSBjb250aW51ZTtcbiAgICAgIHdzLnggKz0gY29yLnZ4ICogMS45ICogZHQ7XG4gICAgICB3cy55ICs9IGNvci52eSAqIDEuOSAqIGR0O1xuXG4gICAgICBpZiAod3MueCA8IGNvci54TWluKSB3cy54ID0gY29yLnhNYXg7XG4gICAgICBpZiAod3MueCA+IGNvci54TWF4KSB3cy54ID0gY29yLnhNaW47XG4gICAgICBpZiAod3MueSA+IFdPUkxEX0ggKyA1MCkgd3MueSA9IC01MDtcbiAgICAgIGlmICh3cy55IDwgLTUwKSB3cy55ID0gV09STERfSCArIDUwO1xuXG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIoY29yLnZ5LCBjb3IudngpO1xuICAgICAgY29uc3QgZHggPSBNYXRoLmNvcyhhbmdsZSkgKiB3cy5sZW4gKiAwLjU7XG4gICAgICBjb25zdCBkeSA9IE1hdGguc2luKGFuZ2xlKSAqIHdzLmxlbiAqIDAuNTtcbiAgICAgIHdnLmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCB3cy5hbHBoYSk7XG4gICAgICB3Zy5iZWdpblBhdGgoKTtcbiAgICAgIHdnLm1vdmVUbyh3cy54IC0gZHgsIHdzLnkgLSBkeSk7XG4gICAgICB3Zy5saW5lVG8od3MueCArIGR4LCB3cy55ICsgZHkpO1xuICAgICAgd2cuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQW5kRHJhd1dha2VzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy53YWtlR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIEN1cnZpbmcgd2hpdGV3YXRlciB3YWtlcyBhcm91bmQgc3RhdGljIHJpdmVyIHJvY2tzXG4gICAgY29uc3Qgd2F2ZSA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiA1LjIpO1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnN0YXRpY1JvY2tzKSB7XG4gICAgICBnLmxpbmVTdHlsZSgzLjUsIDB4ZmZmZmZmLCAwLjUyKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLmFyYyhyLngsIHIueSAtIDQsIHIucmFkaXVzICsgNSArIHdhdmUgKiAyLCBNYXRoLlBJICogMS4wNSwgTWF0aC5QSSAqIDEuOTUpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIERvd25zdHJlYW0gVi13YWtlIHJpYmJvbnNcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHhlOGZkZmYsIDAuMzgpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHIueCAtIHIucmFkaXVzICogMC44NSwgci55KTtcbiAgICAgIGcubGluZVRvKHIueCAtIHIucmFkaXVzICogMS4xNSAtIHdhdmUgKiAzLCByLnkgKyByLnJhZGl1cyAqIDIuMSk7XG4gICAgICBnLm1vdmVUbyhyLnggKyByLnJhZGl1cyAqIDAuODUsIHIueSk7XG4gICAgICBnLmxpbmVUbyhyLnggKyByLnJhZGl1cyAqIDEuMTUgKyB3YXZlICogMywgci55ICsgci5yYWRpdXMgKiAyLjEpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gRmVycnkgd2hpdGV3YXRlciB3YWtlIHJpbmdzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMud2FrZVBvaW50cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMud2FrZVBvaW50c1tpXTtcbiAgICAgIHAuYWdlICs9IGR0O1xuICAgICAgcC55ICs9IHRoaXMubGV2ZWwuY3VycmVudFZ5ICogMC4zNSAqIGR0O1xuICAgICAgaWYgKHAuYWdlID49IHAubWF4QWdlKSB7XG4gICAgICAgIHRoaXMud2FrZVBvaW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgdCA9IHAuYWdlIC8gcC5tYXhBZ2U7XG4gICAgICBjb25zdCBhbHBoYSA9ICgxIC0gdCkgKiAwLjU1O1xuICAgICAgY29uc3QgcmFkID0gcC5yYWRpdXMgKyB0ICogMTg7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUgKiAoMSAtIHQgKiAwLjUpLCAweGZmZmZmZiwgYWxwaGEpO1xuICAgICAgZy5zdHJva2VDaXJjbGUocC54LCBwLnksIHJhZCk7XG4gICAgfVxuXG4gICAgLy8gU3RlYW1ib2F0IGNoaW1uZXkgcHVmZnNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zbW9rZVB1ZmZzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zbW9rZVB1ZmZzW2ldO1xuICAgICAgcy5hZ2UgKz0gZHQ7XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIGlmIChzLmFnZSA+PSBzLm1heEFnZSkge1xuICAgICAgICB0aGlzLnNtb2tlUHVmZnMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHQgPSBzLmFnZSAvIHMubWF4QWdlO1xuICAgICAgZy5maWxsU3R5bGUoMHhmOGY0ZWMsICgxIC0gdCkgKiAwLjQyKTtcbiAgICAgIGcuZmlsbENpcmNsZShzLngsIHMueSwgcy5yYWRpdXMgKyB0ICogMTEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BpZXJCZWFjb24oKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucGllck1hcmtlckdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgdGFyZ2V0WSA9IFdPUkxEX0ggKiB0aGlzLmxldmVsLnRhcmdldFk7XG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogNC4yKTtcblxuICAgIC8vIEdsb3dpbmcgZW1lcmFsZC9nb2xkIGRvY2tpbmcgem9uZSByaWdodCBiZXNpZGUgdGhlIG9wcG9zaXRlIHBpZXJcbiAgICBnLmZpbGxTdHlsZSgweDU4ZjI5ZSwgMC4xNCArIHB1bHNlICogMC4xMik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoXG4gICAgICBSSUdIVF9CQU5LX1ggLSA5NixcbiAgICAgIHRhcmdldFkgLSB0aGlzLmxldmVsLmRvY2tUb2xlcmFuY2UsXG4gICAgICA3OCxcbiAgICAgIHRoaXMubGV2ZWwuZG9ja1RvbGVyYW5jZSAqIDIsXG4gICAgICAxNFxuICAgICk7XG5cbiAgICBnLmxpbmVTdHlsZSgzLCAweGZmZTQ4YSwgMC41NSArIHB1bHNlICogMC4zNSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIFJJR0hUX0JBTktfWCAtIDk2LFxuICAgICAgdGFyZ2V0WSAtIHRoaXMubGV2ZWwuZG9ja1RvbGVyYW5jZSxcbiAgICAgIDc4LFxuICAgICAgdGhpcy5sZXZlbC5kb2NrVG9sZXJhbmNlICogMixcbiAgICAgIDE0XG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1ZlY3Rvck92ZXJsYXkoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMudmVjdG9yR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFNjYWxlIHZlbG9jaXR5IChweC9zKSB0byBjcmlzcCB2aXN1YWwgYXJyb3cgbGVuZ3RocyBpbiBwaXhlbHNcbiAgICBjb25zdCBzY2FsZSA9IDAuNTg7XG4gICAgY29uc3Qgc3ggPSB0aGlzLmZlcnJ5WDtcbiAgICBjb25zdCBzeSA9IHRoaXMuZmVycnlZO1xuXG4gICAgLy8gUHJldmlldyBib2F0IHZlY3RvciBhdCA4NSUgY3J1aXNlIHRocm90dGxlIHdoaWxlIGlkbGluZyBhdCBzdGFydCBkb2NrIHNvIHRoZSB2ZWN0b3IgdHJpYW5nbGUgaXMgdmlzaWJsZSByaWdodCBhd2F5XG4gICAgY29uc3QgcHJldmlld0ZhY3RvciA9ICF0aGlzLmxhdW5jaGVkICYmIHRoaXMudGhyb3R0bGUgPCAwLjA1ID8gMC44NSA6IDA7XG4gICAgY29uc3QgbWF4U3BlZWQgPSBnZXRNYXhGZXJyeVNwZWVkKHRoaXMuc2F2ZS51cGdyYWRlcy5ib2lsZXIpO1xuICAgIGNvbnN0IGJWeCA9IHByZXZpZXdGYWN0b3IgPiAwID8gTWF0aC5jb3ModGhpcy5oZWFkaW5nKSAqIG1heFNwZWVkICogcHJldmlld0ZhY3RvciA6IHRoaXMuYm9hdFZ4O1xuICAgIGNvbnN0IGJWeSA9IHByZXZpZXdGYWN0b3IgPiAwID8gTWF0aC5zaW4odGhpcy5oZWFkaW5nKSAqIG1heFNwZWVkICogcHJldmlld0ZhY3RvciA6IHRoaXMuYm9hdFZ5O1xuXG4gICAgY29uc3QgY1Z4ID0gdGhpcy5sb2NhbEN1cnJWeDtcbiAgICBjb25zdCBjVnkgPSB0aGlzLmxvY2FsQ3VyclZ5O1xuICAgIGNvbnN0IHJWeCA9IGJWeCArIGNWeDtcbiAgICBjb25zdCByVnkgPSBiVnkgKyBjVnk7XG5cbiAgICBjb25zdCBieCA9IHN4ICsgYlZ4ICogc2NhbGU7XG4gICAgY29uc3QgYnkgPSBzeSArIGJWeSAqIHNjYWxlO1xuICAgIGNvbnN0IHJ4ID0gc3ggKyByVnggKiBzY2FsZTtcbiAgICBjb25zdCByeSA9IHN5ICsgclZ5ICogc2NhbGU7XG5cbiAgICAvLyAxLiBEb3R0ZWQgUmVzdWx0YW50IFNpZ2h0bGluZSBwcm9qZWN0aW5nIGFoZWFkIHRvd2FyZCBvcHBvc2l0ZSBiYW5rXG4gICAgY29uc3Qgck1hZyA9IE1hdGguaHlwb3QoclZ4LCByVnkpO1xuICAgIGlmIChyTWFnID4gMTIpIHtcbiAgICAgIGNvbnN0IG54ID0gclZ4IC8gck1hZztcbiAgICAgIGNvbnN0IG55ID0gclZ5IC8gck1hZztcbiAgICAgIGZvciAobGV0IGQgPSAyODsgZCA8IDU0MDsgZCArPSAyMikge1xuICAgICAgICBjb25zdCB4MSA9IHN4ICsgbnggKiBkO1xuICAgICAgICBjb25zdCB5MSA9IHN5ICsgbnkgKiBkO1xuICAgICAgICBjb25zdCB4MiA9IHN4ICsgbnggKiBNYXRoLm1pbihkICsgMTEsIDU0MCk7XG4gICAgICAgIGNvbnN0IHkyID0gc3kgKyBueSAqIE1hdGgubWluKGQgKyAxMSwgNTQwKTtcbiAgICAgICAgaWYgKHgxID4gUklHSFRfQkFOS19YIC0gMTApIGJyZWFrO1xuICAgICAgICBnLmxpbmVTdHlsZSg1LCAweDBiM2EyZSwgMC4zOCk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHgxLCB5MSk7XG4gICAgICAgIGcubGluZVRvKHgyLCB5Mik7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLjgsIDB4NzJmZmIyLCAwLjg1KTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oeDEsIHkxKTtcbiAgICAgICAgZy5saW5lVG8oeDIsIHkyKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQm9hdCBWZWxvY2l0eSBWZWN0b3IgKEFtYmVyLUdvbGQpXG4gICAgdGhpcy5kcmF3R2xvd2luZ0Fycm93KGcsIHN4LCBzeSwgYngsIGJ5LCAweGZmYmUzYiwgNC41KTtcblxuICAgIC8vIDMuIEN1cnJlbnQgLyBXaW5kIFZlY3RvciBkcmF3biBIZWFkLXRvLVRhaWwgZnJvbSBCb2F0IHRpcCAoQ3lhbilcbiAgICB0aGlzLmRyYXdHbG93aW5nQXJyb3coZywgYngsIGJ5LCByeCwgcnksIDB4NGRlMmZmLCA0LjApO1xuXG4gICAgLy8gNC4gUmVzdWx0YW50IFZlbG9jaXR5IFZlY3RvciAoQnJpZ2h0IEVtZXJhbGQtV2hpdGUpXG4gICAgdGhpcy5kcmF3R2xvd2luZ0Fycm93KGcsIHN4LCBzeSwgcngsIHJ5LCAweDU4ZjI5ZSwgNS4yKTtcblxuICAgIC8vIFRvdWNoL21vdXNlIGFpbSByZXRpY2xlXG4gICAgaWYgKHRoaXMucG9pbnRlckFpbWluZyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGZmZThhMywgMC42NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZSh0aGlzLnBvaW50ZXJXb3JsZFgsIHRoaXMucG9pbnRlcldvcmxkWSwgMTYpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmU4YTMsIDAuOCk7XG4gICAgICBnLmZpbGxDaXJjbGUodGhpcy5wb2ludGVyV29ybGRYLCB0aGlzLnBvaW50ZXJXb3JsZFksIDMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dsb3dpbmdBcnJvdyhcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIHdpZHRoOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZHggPSB4MiAtIHgxO1xuICAgIGNvbnN0IGR5ID0geTIgLSB5MTtcbiAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgaWYgKGxlbiA8IDYpIHJldHVybjtcblxuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5hdGFuMihkeSwgZHgpO1xuICAgIGNvbnN0IGhlYWRMZW4gPSBNYXRoLm1pbigxNiwgbGVuICogMC40Mik7XG4gICAgY29uc3QgaGVhZFNwcmVhZCA9IDAuNDg7XG5cbiAgICAvLyBTb2Z0IG91dGVyIGdsb3dcbiAgICBnLmxpbmVTdHlsZSh3aWR0aCArIDUsIGNvbG9yLCAwLjI0KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHgxLCB5MSk7XG4gICAgZy5saW5lVG8oeDIsIHkyKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIENyaXNwIGNvcmUgc2hhZnRcbiAgICBnLmxpbmVTdHlsZSh3aWR0aCwgY29sb3IsIDAuOTUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oeDEsIHkxKTtcbiAgICBnLmxpbmVUbyh4MiwgeTIpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gQXJyb3doZWFkXG4gICAgZy5maWxsU3R5bGUoY29sb3IsIDAuOTgpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oeDIsIHkyKTtcbiAgICBnLmxpbmVUbyhcbiAgICAgIHgyIC0gTWF0aC5jb3MoYW5nbGUgLSBoZWFkU3ByZWFkKSAqIGhlYWRMZW4sXG4gICAgICB5MiAtIE1hdGguc2luKGFuZ2xlIC0gaGVhZFNwcmVhZCkgKiBoZWFkTGVuXG4gICAgKTtcbiAgICBnLmxpbmVUbyhcbiAgICAgIHgyIC0gTWF0aC5jb3MoYW5nbGUgKyBoZWFkU3ByZWFkKSAqIGhlYWRMZW4sXG4gICAgICB5MiAtIE1hdGguc2luKGFuZ2xlICsgaGVhZFNwcmVhZCkgKiBoZWFkTGVuXG4gICAgKTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGVsZW1ldHJ5VUkoKTogdm9pZCB7XG4gICAgY29uc3QgdDogRmVycnlUZWxlbWV0cnkgPSB7XG4gICAgICB4OiB0aGlzLmZlcnJ5WCxcbiAgICAgIHk6IHRoaXMuZmVycnlZLFxuICAgICAgaGVhZGluZ0RlZzogUGhhc2VyLk1hdGguUmFkVG9EZWcoLXRoaXMuaGVhZGluZyksIC8vIHBvc2l0aXZlID0gdXBzdHJlYW0gKE5vcnRoKVxuICAgICAgdGhyb3R0bGU6IHRoaXMudGhyb3R0bGUsXG4gICAgICBmdWVsOiB0aGlzLmZ1ZWwsXG4gICAgICBtYXhGdWVsOiB0aGlzLm1heEZ1ZWwsXG4gICAgICBib2F0U3BlZWQ6IE1hdGguaHlwb3QodGhpcy5ib2F0VngsIHRoaXMuYm9hdFZ5KSxcbiAgICAgIGN1cnJlbnRTcGVlZDogTWF0aC5oeXBvdCh0aGlzLmxvY2FsQ3VyclZ4LCB0aGlzLmxvY2FsQ3VyclZ5KSxcbiAgICAgIHJlc3VsdGFudFNwZWVkOiBNYXRoLmh5cG90KHRoaXMucmVzVngsIHRoaXMucmVzVnkpLFxuICAgICAgaW5XaW5kOiB0aGlzLmxldmVsLndpbmRDb3JyaWRvcnMuc29tZSgoYykgPT4gdGhpcy5mZXJyeVggPj0gYy54TWluICYmIHRoaXMuZmVycnlYIDw9IGMueE1heCksXG4gICAgICBpbldoaXJscG9vbDogdGhpcy53aGlybHBvb2xzLnNvbWUoKHcpID0+IE1hdGguaHlwb3QodGhpcy5mZXJyeVggLSB3LngsIHRoaXMuZmVycnlZIC0gdy55KSA8IHcucmFkaXVzKSxcbiAgICAgIGh1bGxIaXRzOiB0aGlzLmh1bGxIaXRzLFxuICAgIH07XG4gICAgdGhpcy51aS51cGRhdGVUZWxlbWV0cnkodCk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2ltUGF1c2VkKHBhdXNlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2ltUGF1c2VkID0gcGF1c2VkO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93R2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgICAgbGV2ZWxOYW1lOiB0aGlzLmxldmVsLm5hbWUsXG4gICAgICAgIHNjb3JlOiB0aGlzLnNhdmUuc2NvcmUsXG4gICAgICAgIGdvbGQ6IHRoaXMuc2F2ZS5nb2xkLFxuICAgICAgICBsaXZlczogdGhpcy5mdWVsID4gMCA/IDEgOiAwLFxuICAgICAgICBmdWVsOiBNYXRoLnJvdW5kKHRoaXMuZnVlbCksXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5mZXJyeVgpLFxuICAgICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5mZXJyeVkpLFxuICAgICAgICAgIGhlYWRpbmc6IE51bWJlcih0aGlzLmhlYWRpbmcudG9GaXhlZCgzKSksXG4gICAgICAgICAgdGhyb3R0bGU6IE51bWJlcih0aGlzLnRocm90dGxlLnRvRml4ZWQoMikpLFxuICAgICAgICAgIHZ4OiBNYXRoLnJvdW5kKHRoaXMucmVzVngpLFxuICAgICAgICAgIHZ5OiBNYXRoLnJvdW5kKHRoaXMucmVzVnkpLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IHN0ZXBEdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHRoaXMuc2V0U2ltUGF1c2VkKHRydWUpLFxuICAgICAgcmVzdW1lOiAoKSA9PiB0aGlzLnNldFNpbVBhdXNlZChmYWxzZSksXG4gICAgICBzdGFydENyb3NzaW5nOiAoaWR4PzogbnVtYmVyKSA9PiB0aGlzLnN0YXJ0Q3Jvc3NpbmcoaWR4ID8/IHRoaXMubGV2ZWxJbmRleCksXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IExldmVsQ29uZmlnLCBVcGdyYWRlS2V5LCBVcGdyYWRlU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1cgPSAxMjgwO1xuZXhwb3J0IGNvbnN0IFdPUkxEX0ggPSA3MjA7XG5leHBvcnQgY29uc3QgTEVGVF9CQU5LX1ggPSAxNTI7XG5leHBvcnQgY29uc3QgUklHSFRfQkFOS19YID0gMTEyODtcblxuZXhwb3J0IGNvbnN0IEJBU0VfRkVSUllfU1BFRUQgPSAyMzU7ICAgICAvLyBweC9zIGF0IDEwMCUgdGhyb3R0bGUsIHRpZXIgMFxuZXhwb3J0IGNvbnN0IEJBU0VfRlVFTF9CVVJOID0gOS4yOyAgICAgICAvLyBmdWVsIHVuaXRzL3NlYyBhdCAxMDAlIHRocm90dGxlXG5leHBvcnQgY29uc3QgSURMRV9GVUVMX0JVUk4gPSAxLjY7ICAgICAgIC8vIGZ1ZWwgdW5pdHMvc2VjIHdoZW4gaWRsaW5nIG9uIHJpdmVyXG5leHBvcnQgY29uc3QgQkFTRV9UVVJOX1JBVEUgPSAyLjQ1OyAgICAgIC8vIHJhZC9zXG5cbmV4cG9ydCBpbnRlcmZhY2UgVXBncmFkZVNwZWMge1xuICBrZXk6IFVwZ3JhZGVLZXk7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIGRlc2M6IHN0cmluZztcbiAgbWF4VGllcjogbnVtYmVyO1xuICBjb3N0czogbnVtYmVyW107XG4gIHN0YXRMYWJlbDogKHRpZXI6IG51bWJlcikgPT4gc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgVVBHUkFERV9DQVRBTE9HOiBVcGdyYWRlU3BlY1tdID0gW1xuICB7XG4gICAga2V5OiAnYm9pbGVyJyxcbiAgICB0aXRsZTogJ1N0ZWFtIEJvaWxlcicsXG4gICAgZGVzYzogJ0Jvb3N0cyBtYXggZW5naW5lIHRocnVzdCAoKzE2JSBwZXIgdGllcikgdG8gY3V0IGFjcm9zcyBoZWF2eSByYXBpZHMuJyxcbiAgICBtYXhUaWVyOiA0LFxuICAgIGNvc3RzOiBbNDUsIDc1LCAxMTUsIDE2NV0sXG4gICAgc3RhdExhYmVsOiAodGllcikgPT4gYCR7TWF0aC5yb3VuZChnZXRNYXhGZXJyeVNwZWVkKHRpZXIpKX0ga25gLFxuICB9LFxuICB7XG4gICAga2V5OiAnY29uZGVuc2VyJyxcbiAgICB0aXRsZTogJ0Z1ZWwgQ29uZGVuc2VyJyxcbiAgICBkZXNjOiAnUmVjb3ZlcnMgc3RlYW0gcHJlc3N1cmUgKC0xNCUgZnVlbCBidXJuIHBlciB0aWVyKSBmb3IgbG9uZ2VyIGNyb3NzaW5ncy4nLFxuICAgIG1heFRpZXI6IDQsXG4gICAgY29zdHM6IFs0MCwgNjUsIDEwMCwgMTQ1XSxcbiAgICBzdGF0TGFiZWw6ICh0aWVyKSA9PiBgJHtNYXRoLnJvdW5kKCgxIC0gZ2V0RnVlbEJ1cm5NdWx0aXBsaWVyKHRpZXIpKSAqIDEwMCl9JSBzYXZlZGAsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdydWRkZXInLFxuICAgIHRpdGxlOiAnT2FrIFJ1ZGRlcicsXG4gICAgZGVzYzogJ1NoYXJwZW5zIGhlbG0gdHVybiByYXRlICgrMTglKSBhbmQgcmVkdWNlcyBkZWJyaXMga25vY2tiYWNrLicsXG4gICAgbWF4VGllcjogNCxcbiAgICBjb3N0czogWzM1LCA2MCwgOTUsIDEzNV0sXG4gICAgc3RhdExhYmVsOiAodGllcikgPT4gYCR7TWF0aC5yb3VuZCgoMSArIHRpZXIgKiAwLjE4KSAqIDEwMCl9JSBoZWxtYCxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRNYXhGZXJyeVNwZWVkKGJvaWxlclRpZXI6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBCQVNFX0ZFUlJZX1NQRUVEICogKDEgKyBib2lsZXJUaWVyICogMC4xNik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRGdWVsQnVybk11bHRpcGxpZXIoY29uZGVuc2VyVGllcjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgucG93KDAuODYsIGNvbmRlbnNlclRpZXIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VHVyblJhdGUocnVkZGVyVGllcjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIEJBU0VfVFVSTl9SQVRFICogKDEgKyBydWRkZXJUaWVyICogMC4xOCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXREZWJyaXNSZXNpc3RhbmNlKHJ1ZGRlclRpZXI6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLnBvdygwLjg0LCBydWRkZXJUaWVyKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldERlZmF1bHRVcGdyYWRlcygpOiBVcGdyYWRlU3RhdGUge1xuICByZXR1cm4geyBib2lsZXI6IDAsIGNvbmRlbnNlcjogMCwgcnVkZGVyOiAwIH07XG59XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnV2lsbG93IEJlbmQnLFxuICAgIHN1YnRpdGxlOiAnU3RlYWR5IHNvdXRod2FyZCBjdXJyZW50LiBBaW0gdXBzdHJlYW0gdG8gYWxpZ24geW91ciBncmVlbiBSZXN1bHRhbnQgYXJyb3cgd2l0aCB0aGUgcGllci4nLFxuICAgIGN1cnJlbnRWeDogMCxcbiAgICBjdXJyZW50Vnk6IDEwNSxcbiAgICBzdGFydFk6IDAuNTIsXG4gICAgdGFyZ2V0WTogMC41MixcbiAgICBkb2NrVG9sZXJhbmNlOiA1OCxcbiAgICBmdWVsQnVkZ2V0OiAxMDAsXG4gICAgbG9nU3Bhd25SYXRlOiAwLjQ1LFxuICAgIGRlYnJpc1JhdGlvOiAwLjIsXG4gICAgd2luZENvcnJpZG9yczogW10sXG4gICAgd2hpcmxwb29sczogW10sXG4gICAgcm9ja3M6IFtcbiAgICAgIHsgeDogNjQwLCB5OiAyMzAsIHNjYWxlOiAwLjMyIH0sXG4gICAgXSxcbiAgICBiYXNlUmV3YXJkOiA1NSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdUaW1iZXIgUmFwaWRzJyxcbiAgICBzdWJ0aXRsZTogJ0JyaXNrIGN1cnJlbnQgd2l0aCBkcmlmdGluZyB0aW1iZXIgYW5kIGEgbWlkLWNoYW5uZWwgd2hpcmxwb29sIHZvcnRleC4nLFxuICAgIGN1cnJlbnRWeDogMCxcbiAgICBjdXJyZW50Vnk6IDE0NSxcbiAgICBzdGFydFk6IDAuNTYsXG4gICAgdGFyZ2V0WTogMC40NCxcbiAgICBkb2NrVG9sZXJhbmNlOiA1NCxcbiAgICBmdWVsQnVkZ2V0OiAxMDAsXG4gICAgbG9nU3Bhd25SYXRlOiAwLjcyLFxuICAgIGRlYnJpc1JhdGlvOiAwLjM1LFxuICAgIHdpbmRDb3JyaWRvcnM6IFtdLFxuICAgIHdoaXJscG9vbHM6IFtcbiAgICAgIHsgeDogNjUwLCB5OiAzOTAsIHJhZGl1czogMTEyLCBzd2lybFNwZWVkOiA5MiwgcHVsbFNwZWVkOiAzOCwgY2xvY2t3aXNlOiB0cnVlIH0sXG4gICAgXSxcbiAgICByb2NrczogW1xuICAgICAgeyB4OiA0NjAsIHk6IDIxMCwgc2NhbGU6IDAuMzAgfSxcbiAgICAgIHsgeDogODMwLCB5OiA1MjAsIHNjYWxlOiAwLjMzIH0sXG4gICAgXSxcbiAgICBiYXNlUmV3YXJkOiA3NSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICdHYWxlIE5hcnJvd3MnLFxuICAgIHN1YnRpdGxlOiAnQSBjcm9zc3dpbmQgYWlyIGNvcnJpZG9yIGN1dHMgdGhyb3VnaCBtaWQtcml2ZXIsIGFkZGluZyBhbiBleHRyYSBzb3V0aHdhcmQgZ3VzdCB2ZWN0b3IhJyxcbiAgICBjdXJyZW50Vng6IDAsXG4gICAgY3VycmVudFZ5OiAxNTUsXG4gICAgc3RhcnRZOiAwLjUwLFxuICAgIHRhcmdldFk6IDAuNDIsXG4gICAgZG9ja1RvbGVyYW5jZTogNTIsXG4gICAgZnVlbEJ1ZGdldDogMTA1LFxuICAgIGxvZ1NwYXduUmF0ZTogMC42OCxcbiAgICBkZWJyaXNSYXRpbzogMC4zNSxcbiAgICB3aW5kQ29ycmlkb3JzOiBbXG4gICAgICB7IHhNaW46IDUwMCwgeE1heDogNzgwLCB2eDogLTMyLCB2eTogODUsIGxhYmVsOiAnQ1JPU1NXSU5EIENPUlJJRE9SJyB9LFxuICAgIF0sXG4gICAgd2hpcmxwb29sczogW10sXG4gICAgcm9ja3M6IFtcbiAgICAgIHsgeDogMzkwLCB5OiA0NzAsIHNjYWxlOiAwLjMwIH0sXG4gICAgICB7IHg6IDg5MCwgeTogMjUwLCBzY2FsZTogMC4zMiB9LFxuICAgIF0sXG4gICAgYmFzZVJld2FyZDogOTUsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnVm9ydGV4IEdvcmdlJyxcbiAgICBzdWJ0aXRsZTogJ1R3aW4gY291bnRlci1yb3RhdGluZyB3aGlybHBvb2xzIGJlbmQgdGhlIGxvY2FsIHdhdGVyIHZlY3RvcnMgbWlkLWNyb3NzaW5nLicsXG4gICAgY3VycmVudFZ4OiAwLFxuICAgIGN1cnJlbnRWeTogMTgwLFxuICAgIHN0YXJ0WTogMC41OCxcbiAgICB0YXJnZXRZOiAwLjM4LFxuICAgIGRvY2tUb2xlcmFuY2U6IDUwLFxuICAgIGZ1ZWxCdWRnZXQ6IDEwOCxcbiAgICBsb2dTcGF3blJhdGU6IDAuODIsXG4gICAgZGVicmlzUmF0aW86IDAuNDIsXG4gICAgd2luZENvcnJpZG9yczogW10sXG4gICAgd2hpcmxwb29sczogW1xuICAgICAgeyB4OiA1MjAsIHk6IDMxMCwgcmFkaXVzOiAxMTUsIHN3aXJsU3BlZWQ6IDEwOCwgcHVsbFNwZWVkOiA0MiwgY2xvY2t3aXNlOiB0cnVlIH0sXG4gICAgICB7IHg6IDc3NSwgeTogNDQ1LCByYWRpdXM6IDExOCwgc3dpcmxTcGVlZDogMTEyLCBwdWxsU3BlZWQ6IDQ0LCBjbG9ja3dpc2U6IGZhbHNlIH0sXG4gICAgXSxcbiAgICByb2NrczogW1xuICAgICAgeyB4OiA2NDUsIHk6IDU3NSwgc2NhbGU6IDAuMzIgfSxcbiAgICAgIHsgeDogNjUwLCB5OiAxNTUsIHNjYWxlOiAwLjMwIH0sXG4gICAgXSxcbiAgICBiYXNlUmV3YXJkOiAxMTUsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBuYW1lOiAnVGVtcGVzdCBTdHJhaXQnLFxuICAgIHN1YnRpdGxlOiAnSGVhdnkgcmFwaWRzLCBzaGlmdGluZyBjcm9zc3dpbmQgY29ycmlkb3IsIGFuZCBzd2lybGluZyBkZWJyaXMuIFVwZ3JhZGUgeW91ciBib2lsZXIhJyxcbiAgICBjdXJyZW50Vng6IDAsXG4gICAgY3VycmVudFZ5OiAyMDUsXG4gICAgc3RhcnRZOiAwLjYyLFxuICAgIHRhcmdldFk6IDAuMzYsXG4gICAgZG9ja1RvbGVyYW5jZTogNDgsXG4gICAgZnVlbEJ1ZGdldDogMTEyLFxuICAgIGxvZ1NwYXduUmF0ZTogMC45NSxcbiAgICBkZWJyaXNSYXRpbzogMC40OCxcbiAgICB3aW5kQ29ycmlkb3JzOiBbXG4gICAgICB7IHhNaW46IDQzMCwgeE1heDogNjcwLCB2eDogLTQyLCB2eTogOTUsIGxhYmVsOiAnR0FMRSBDT1JSSURPUicgfSxcbiAgICBdLFxuICAgIHdoaXJscG9vbHM6IFtcbiAgICAgIHsgeDogODIwLCB5OiAzNDAsIHJhZGl1czogMTIwLCBzd2lybFNwZWVkOiAxMTgsIHB1bGxTcGVlZDogNDYsIGNsb2Nrd2lzZTogdHJ1ZSB9LFxuICAgIF0sXG4gICAgcm9ja3M6IFtcbiAgICAgIHsgeDogMzYwLCB5OiAyNzAsIHNjYWxlOiAwLjMxIH0sXG4gICAgICB7IHg6IDcwMCwgeTogNTQwLCBzY2FsZTogMC4zMyB9LFxuICAgIF0sXG4gICAgYmFzZVJld2FyZDogMTQwLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgbmFtZTogJ0dyYW5kIENhdGFyYWN0JyxcbiAgICBzdWJ0aXRsZTogJ1JhZ2luZyBjYXRhcmFjdCBjdXJyZW50IHdpdGggZHVhbCB2b3J0ZXhlcyBhbmQgYSBoZWFkd2luZCBhaXIgY29ycmlkb3IuIE1hc3RlciB0aGUgdmVjdG9ycyEnLFxuICAgIGN1cnJlbnRWeDogMCxcbiAgICBjdXJyZW50Vnk6IDIzNSxcbiAgICBzdGFydFk6IDAuNjQsXG4gICAgdGFyZ2V0WTogMC4zNCxcbiAgICBkb2NrVG9sZXJhbmNlOiA0NixcbiAgICBmdWVsQnVkZ2V0OiAxMTYsXG4gICAgbG9nU3Bhd25SYXRlOiAxLjA4LFxuICAgIGRlYnJpc1JhdGlvOiAwLjUsXG4gICAgd2luZENvcnJpZG9yczogW1xuICAgICAgeyB4TWluOiA1NjAsIHhNYXg6IDgzMCwgdng6IC01Miwgdnk6IDEwMCwgbGFiZWw6ICdDQVRBUkFDVCBHQUxFJyB9LFxuICAgIF0sXG4gICAgd2hpcmxwb29sczogW1xuICAgICAgeyB4OiA0NjAsIHk6IDM4MCwgcmFkaXVzOiAxMTYsIHN3aXJsU3BlZWQ6IDEyNSwgcHVsbFNwZWVkOiA0OCwgY2xvY2t3aXNlOiBmYWxzZSB9LFxuICAgICAgeyB4OiA4ODAsIHk6IDI5MCwgcmFkaXVzOiAxMTYsIHN3aXJsU3BlZWQ6IDEyNSwgcHVsbFNwZWVkOiA0OCwgY2xvY2t3aXNlOiB0cnVlIH0sXG4gICAgXSxcbiAgICByb2NrczogW1xuICAgICAgeyB4OiA2NjAsIHk6IDIxMCwgc2NhbGU6IDAuMzEgfSxcbiAgICAgIHsgeDogNjQwLCB5OiA1MzAsIHNjYWxlOiAwLjMyIH0sXG4gICAgXSxcbiAgICBiYXNlUmV3YXJkOiAxODAsXG4gIH0sXG5dO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IGNsYXNzIEF1ZGlvQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc291bmQ6IFBoYXNlci5Tb3VuZC5CYXNlU291bmRNYW5hZ2VyO1xuICBwcml2YXRlIGJnbT86IFBoYXNlci5Tb3VuZC5CYXNlU291bmQ7XG4gIHByaXZhdGUgd2F0ZXJMb29wPzogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZDtcbiAgcHJpdmF0ZSBlbmdpbmVMb29wPzogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG93RnVlbENvb2xkb3duID0gMDtcblxuICBjb25zdHJ1Y3Rvcihzb3VuZDogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZE1hbmFnZXIsIGluaXRpYWxseU11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLnNvdW5kID0gc291bmQ7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxseU11dGVkO1xuICAgIHRoaXMuc291bmQubXV0ZSA9IGluaXRpYWxseU11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0TG9vcHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIGNvbnN0IHdlYkF1ZGlvID0gdGhpcy5zb3VuZCBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZE1hbmFnZXI7XG4gICAgaWYgKHdlYkF1ZGlvLmNvbnRleHQgJiYgd2ViQXVkaW8uY29udGV4dC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHZvaWQgd2ViQXVkaW8uY29udGV4dC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuXG4gICAgdHJ5IHtcbiAgICAgIGlmICghdGhpcy5iZ20gJiYgdGhpcy5zb3VuZC5nYW1lLmNhY2hlLmF1ZGlvLmV4aXN0cygnYmdtX3JpdmVyJykpIHtcbiAgICAgICAgdGhpcy5iZ20gPSB0aGlzLnNvdW5kLmFkZCgnYmdtX3JpdmVyJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzAgfSk7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy53YXRlckxvb3AgJiYgdGhpcy5zb3VuZC5nYW1lLmNhY2hlLmF1ZGlvLmV4aXN0cygnc2Z4X3dhdGVyJykpIHtcbiAgICAgICAgdGhpcy53YXRlckxvb3AgPSB0aGlzLnNvdW5kLmFkZCgnc2Z4X3dhdGVyJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMTggfSk7XG4gICAgICAgIHRoaXMud2F0ZXJMb29wLnBsYXkoKTtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5lbmdpbmVMb29wICYmIHRoaXMuc291bmQuZ2FtZS5jYWNoZS5hdWRpby5leGlzdHMoJ3NmeF9lbmdpbmUnKSkge1xuICAgICAgICB0aGlzLmVuZ2luZUxvb3AgPSB0aGlzLnNvdW5kLmFkZCgnc2Z4X2VuZ2luZScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjAgfSk7XG4gICAgICAgIHRoaXMuZW5naW5lTG9vcC5wbGF5KCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXV0b3BsYXkgZXJyb3JzIGJlZm9yZSBmaXJzdCBnZXN0dXJlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZTtcbiAgICB0aGlzLnNvdW5kLm11dGUgPSBtdXRlO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVDb250aW51b3VzKHRocm90dGxlOiBudW1iZXIsIGlzUGxheWluZzogYm9vbGVhbiwgbG93RnVlbDogYm9vbGVhbiwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuZW5naW5lTG9vcCkge1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gaXNQbGF5aW5nID8gMC4wNCArIHRocm90dGxlICogMC4yNiA6IDA7XG4gICAgICBjb25zdCB0YXJnZXRSYXRlID0gMC43MiArIHRocm90dGxlICogMC43MjtcbiAgICAgIGNvbnN0IHNuZCA9IHRoaXMuZW5naW5lTG9vcCBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygc25kLnNldFZvbHVtZSA9PT0gJ2Z1bmN0aW9uJykgc25kLnNldFZvbHVtZSh0YXJnZXRWb2wpO1xuICAgICAgaWYgKHR5cGVvZiBzbmQuc2V0UmF0ZSA9PT0gJ2Z1bmN0aW9uJykgc25kLnNldFJhdGUodGFyZ2V0UmF0ZSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMud2F0ZXJMb29wKSB7XG4gICAgICBjb25zdCBzbmQgPSB0aGlzLndhdGVyTG9vcCBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygc25kLnNldFZvbHVtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICBzbmQuc2V0Vm9sdW1lKGlzUGxheWluZyA/IDAuMjIgOiAwLjEwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoaXNQbGF5aW5nICYmIGxvd0Z1ZWwpIHtcbiAgICAgIHRoaXMubG93RnVlbENvb2xkb3duIC09IGR0O1xuICAgICAgaWYgKHRoaXMubG93RnVlbENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy5sb3dGdWVsQ29vbGRvd24gPSAxLjE1O1xuICAgICAgICB0aGlzLnBsYXlPbmVTaG90KCdzZnhfbG93X2Z1ZWwnLCAwLjM0KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sb3dGdWVsQ29vbGRvd24gPSAwLjI7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTcGxhc2hCdW1wKCk6IHZvaWQge1xuICAgIHRoaXMucGxheU9uZVNob3QoJ3NmeF9zcGxhc2hfYnVtcCcsIDAuNjUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlEb2NrQmVsbCgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlPbmVTaG90KCdzZnhfZG9ja19iZWxsJywgMC43Mik7XG4gIH1cblxuICBwdWJsaWMgcGxheVVwZ3JhZGUoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5T25lU2hvdCgnc2Z4X3VwZ3JhZGUnLCAwLjYyKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RmFpbCgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlPbmVTaG90KCdzZnhfZmFpbCcsIDAuNTgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlPbmVTaG90KCdzZnhfY2xpY2snLCAwLjQ1KTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheU9uZVNob3Qoa2V5OiBzdHJpbmcsIHZvbHVtZTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc291bmQuZ2FtZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNhZmUgbm8tb3BcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICB0aGlzLmJnbT8uc3RvcCgpO1xuICAgIHRoaXMud2F0ZXJMb29wPy5zdG9wKCk7XG4gICAgdGhpcy5lbmdpbmVMb29wPy5zdG9wKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBGZXJyeVRlbGVtZXRyeSwgR2FtZVNjcmVlbiwgTGV2ZWxDb25maWcsIFVwZ3JhZGVLZXksIFVwZ3JhZGVTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgTEVWRUxTLCBVUEdSQURFX0NBVEFMT0cgfSBmcm9tICcuL2xldmVscyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25SZXRyeUNyb3NzaW5nOiAoKSA9PiB2b2lkO1xuICBvbk5leHRDcm9zc2luZzogKCkgPT4gdm9pZDtcbiAgb25PcGVuU2hvcEZyb21GYWlsOiAoKSA9PiB2b2lkO1xuICBvblB1cmNoYXNlVXBncmFkZTogKGtleTogVXBncmFkZUtleSkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZVRocm90dGxlOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVVJIHtcbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBodWRMZXZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwnKSE7XG4gIHByaXZhdGUgaHVkR29sZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZ29sZCcpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG5cbiAgcHJpdmF0ZSBmdWVsR2F1Z2VXcmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z1ZWwtZ2F1Z2Utd3JhcCcpITtcbiAgcHJpdmF0ZSBmdWVsQXJjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z1ZWwtYXJjJykhO1xuICBwcml2YXRlIGZ1ZWxOZWVkbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZnVlbC1uZWVkbGUnKSE7XG4gIHByaXZhdGUgZnVlbFBjdFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZnVlbC1wY3QtdGV4dCcpITtcbiAgcHJpdmF0ZSBmdWVsTG93QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZnVlbC1sb3ctYmFkZ2UnKSE7XG5cbiAgcHJpdmF0ZSB2ZWNCb2F0VmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZlYy1ib2F0LXZhbCcpITtcbiAgcHJpdmF0ZSB2ZWNDdXJyVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZlYy1jdXJyLXZhbCcpITtcbiAgcHJpdmF0ZSB2ZWNSZXNWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmVjLXJlcy12YWwnKSE7XG4gIHByaXZhdGUgdmVjSGRnVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZlYy1oZGctdmFsJykhO1xuXG4gIHByaXZhdGUgaGludFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludC10ZXh0JykhO1xuICBwcml2YXRlIHRocm90dGxlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rocm90dGxlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZXRyeUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmV0cnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc2hvcE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC1vdmVybGF5JykhO1xuICBwcml2YXRlIHNob3BIZWFkaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nob3AtaGVhZGluZycpITtcbiAgcHJpdmF0ZSBzaG9wU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nob3Atc3ViJykhO1xuICBwcml2YXRlIHNob3BSZXdhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC1yZXdhcmQnKSE7XG4gIHByaXZhdGUgc2hvcEZ1ZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC1mdWVsJykhO1xuICBwcml2YXRlIHNob3BHb2xkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nob3AtZ29sZCcpITtcbiAgcHJpdmF0ZSBzaG9wR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaG9wLWdyaWQnKSE7XG4gIHByaXZhdGUgbmV4dExldmVsQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBmYWlsT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmYWlsLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZmFpbEhlYWRpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmFpbC1oZWFkaW5nJykhO1xuICBwcml2YXRlIGZhaWxSZWFzb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmFpbC1yZWFzb24nKSE7XG4gIHByaXZhdGUgZmFpbExldmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZhaWwtbGV2ZWwnKSE7XG4gIHByaXZhdGUgZmFpbFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZhaWwtc2NvcmUnKSE7XG4gIHByaXZhdGUgZmFpbFJldHJ5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mYWlsLXJldHJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZmFpbFNob3BCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWZhaWwtc2hvcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgY2FsbGJhY2tzOiBVSUNhbGxiYWNrcztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG5cbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcyA/PyBmYWxzZTtcbiAgICB0aGlzLmhpbnRUZXh0LnRleHRDb250ZW50ID0gaXNUb3VjaFxuICAgICAgPyAnRHJhZyBvbiBSaXZlciB0byBBaW0gJiBTdGVlcidcbiAgICAgIDogJ0EvRCBTdGVlciBcdTAwQjcgVy9TIFRocm90dGxlIFx1MDBCNyBEcmFnIHRvIEFpbSc7XG5cbiAgICB0aGlzLnN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBpZiAoIXRoaXMuc3RhcnRCdG4uZGlzYWJsZWQpIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRHYW1lKCk7XG4gICAgfSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc3RhcnRCdG4uZGlzYWJsZWQpIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRHYW1lKCk7XG4gICAgfSk7XG4gICAgdGhpcy5yZXRyeUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uUmV0cnlDcm9zc2luZygpKTtcbiAgICB0aGlzLmZhaWxSZXRyeUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uUmV0cnlDcm9zc2luZygpKTtcbiAgICB0aGlzLmZhaWxTaG9wQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25PcGVuU2hvcEZyb21GYWlsKCkpO1xuICAgIHRoaXMubmV4dExldmVsQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25OZXh0Q3Jvc3NpbmcoKSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCkpO1xuICAgIHRoaXMudGhyb3R0bGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZVRocm90dGxlKCkpO1xuICB9XG5cbiAgcHVibGljIHNldFJlYWR5VG9QbGF5KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXJ0QnRuLnRleHRDb250ZW50ID0gJ1N0YXJ0IENyb3NzaW5nJztcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZEljb24obXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwdWJsaWMgc2V0U2NyZWVuKHNjcmVlbjogR2FtZVNjcmVlbik6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzY3JlZW4gPT09ICd0aXRsZScpO1xuICAgIHRoaXMuc2hvcE92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHNjcmVlbiA9PT0gJ3Nob3AnIHx8IHNjcmVlbiA9PT0gJ3ZpY3RvcnknKTtcbiAgICB0aGlzLmZhaWxPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzY3JlZW4gPT09ICdnYW1lb3ZlcicpO1xuXG4gICAgY29uc3Qgc2hvd0h1ZCA9IHNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzaG93SHVkKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgc2hvd0h1ZCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlSHVkSGVhZGVyKGxldmVsSW5kZXg6IG51bWJlciwgbGV2ZWw6IExldmVsQ29uZmlnLCBnb2xkOiBudW1iZXIsIHNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZExldmVsLnRleHRDb250ZW50ID0gYCR7bGV2ZWxJbmRleCArIDF9LyR7TEVWRUxTLmxlbmd0aH0gXHUwMEI3ICR7bGV2ZWwubmFtZX1gO1xuICAgIHRoaXMuaHVkR29sZC50ZXh0Q29udGVudCA9IGAke2dvbGR9YDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7c2NvcmV9YDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVUZWxlbWV0cnkodDogRmVycnlUZWxlbWV0cnkpOiB2b2lkIHtcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0LmZ1ZWwgLyBNYXRoLm1heCgxLCB0Lm1heEZ1ZWwpKSk7XG4gICAgY29uc3QgcGN0SW50ID0gTWF0aC5yb3VuZChwY3QgKiAxMDApO1xuICAgIGNvbnN0IGxvd0Z1ZWwgPSBwY3QgPD0gMC4yNTtcblxuICAgIC8vIEFyYyBsZW5ndGggaXMgfjE5OCBTVkcgdW5pdHNcbiAgICBjb25zdCBhcmNMZW4gPSAxOTg7XG4gICAgdGhpcy5mdWVsQXJjLnNldEF0dHJpYnV0ZSgnc3Ryb2tlLWRhc2hvZmZzZXQnLCBgJHsoMSAtIHBjdCkgKiBhcmNMZW59YCk7XG4gICAgdGhpcy5mdWVsQXJjLnNldEF0dHJpYnV0ZSgnc3Ryb2tlJywgbG93RnVlbCA/ICcjZmY1NzQ3JyA6IHBjdCA8PSAwLjUgPyAnI2Y1YTkzOCcgOiAnI2YwYzg1NCcpO1xuXG4gICAgLy8gTmVlZGxlIHN3ZWVwcyBmcm9tIC0xMjUgZGVnIChlbXB0eSkgdG8gKzEyNSBkZWcgKGZ1bGwpXG4gICAgY29uc3QgbmVlZGxlRGVnID0gLTEyNSArIHBjdCAqIDI1MDtcbiAgICB0aGlzLmZ1ZWxOZWVkbGUuc2V0QXR0cmlidXRlKCd0cmFuc2Zvcm0nLCBgcm90YXRlKCR7bmVlZGxlRGVnLnRvRml4ZWQoMSl9IDYwIDYwKWApO1xuICAgIHRoaXMuZnVlbFBjdFRleHQudGV4dENvbnRlbnQgPSBgJHtwY3RJbnR9JWA7XG4gICAgdGhpcy5mdWVsTG93QmFkZ2UudGV4dENvbnRlbnQgPSBsb3dGdWVsID8gJ0xPVyBGVUVMIScgOiAnU1RFQU0nO1xuICAgIHRoaXMuZnVlbEdhdWdlV3JhcC5jbGFzc0xpc3QudG9nZ2xlKCdsb3ctZnVlbCcsIGxvd0Z1ZWwpO1xuXG4gICAgdGhpcy52ZWNCb2F0VmFsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0LmJvYXRTcGVlZCl9YDtcbiAgICB0aGlzLnZlY0N1cnJWYWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHQuY3VycmVudFNwZWVkKX1gO1xuICAgIHRoaXMudmVjUmVzVmFsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZCh0LnJlc3VsdGFudFNwZWVkKX1gO1xuICAgIGNvbnN0IGhkZ1NpZ24gPSB0LmhlYWRpbmdEZWcgPiAwID8gJysnIDogJyc7XG4gICAgdGhpcy52ZWNIZGdWYWwudGV4dENvbnRlbnQgPSBgJHtoZGdTaWdufSR7TWF0aC5yb3VuZCh0LmhlYWRpbmdEZWcpfVx1MDBCMGA7XG5cbiAgICBjb25zdCBwY3RUaHJvdHRsZSA9IE1hdGgucm91bmQodC50aHJvdHRsZSAqIDEwMCk7XG4gICAgdGhpcy50aHJvdHRsZUJ0bi50ZXh0Q29udGVudCA9IHBjdFRocm90dGxlID4gMTAgPyBgU1RFQU0gJHtwY3RUaHJvdHRsZX0lYCA6ICdGVUxMIFNURUFNJztcbiAgfVxuXG4gIHB1YmxpYyBzaG93U2hvcChwYXJhbXM6IHtcbiAgICBpc1ZpY3Rvcnk6IGJvb2xlYW47XG4gICAgaGVhZGluZzogc3RyaW5nO1xuICAgIHN1YnRpdGxlOiBzdHJpbmc7XG4gICAgcmV3YXJkR29sZDogbnVtYmVyO1xuICAgIGZ1ZWxQY3Q6IG51bWJlcjtcbiAgICB0b3RhbEdvbGQ6IG51bWJlcjtcbiAgICB1cGdyYWRlczogVXBncmFkZVN0YXRlO1xuICAgIG5leHRCdXR0b25MYWJlbDogc3RyaW5nO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5zaG9wSGVhZGluZy50ZXh0Q29udGVudCA9IHBhcmFtcy5oZWFkaW5nO1xuICAgIHRoaXMuc2hvcFN1Yi50ZXh0Q29udGVudCA9IHBhcmFtcy5zdWJ0aXRsZTtcbiAgICB0aGlzLnNob3BSZXdhcmQudGV4dENvbnRlbnQgPSBwYXJhbXMucmV3YXJkR29sZCA+IDAgPyBgKyR7cGFyYW1zLnJld2FyZEdvbGR9IEdvbGRgIDogJ0RyeWRvY2snO1xuICAgIHRoaXMuc2hvcEZ1ZWwudGV4dENvbnRlbnQgPSBgJHtwYXJhbXMuZnVlbFBjdH0lYDtcbiAgICB0aGlzLnNob3BHb2xkLnRleHRDb250ZW50ID0gYCR7cGFyYW1zLnRvdGFsR29sZH0gR29sZGA7XG4gICAgdGhpcy5uZXh0TGV2ZWxCdG4udGV4dENvbnRlbnQgPSBwYXJhbXMubmV4dEJ1dHRvbkxhYmVsO1xuXG4gICAgdGhpcy5yZW5kZXJTaG9wQ2FyZHMocGFyYW1zLnRvdGFsR29sZCwgcGFyYW1zLnVwZ3JhZGVzKTtcbiAgICB0aGlzLnNldFNjcmVlbihwYXJhbXMuaXNWaWN0b3J5ID8gJ3ZpY3RvcnknIDogJ3Nob3AnKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJTaG9wQ2FyZHModG90YWxHb2xkOiBudW1iZXIsIHVwZ3JhZGVzOiBVcGdyYWRlU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLnNob3BHb2xkLnRleHRDb250ZW50ID0gYCR7dG90YWxHb2xkfSBHb2xkYDtcbiAgICB0aGlzLnNob3BHcmlkLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBzcGVjIG9mIFVQR1JBREVfQ0FUQUxPRykge1xuICAgICAgY29uc3QgdGllciA9IHVwZ3JhZGVzW3NwZWMua2V5XTtcbiAgICAgIGNvbnN0IG1heGVkID0gdGllciA+PSBzcGVjLm1heFRpZXI7XG4gICAgICBjb25zdCBjb3N0ID0gbWF4ZWQgPyAwIDogc3BlYy5jb3N0c1t0aWVyXTtcbiAgICAgIGNvbnN0IGNhbkFmZm9yZCA9ICFtYXhlZCAmJiB0b3RhbEdvbGQgPj0gY29zdDtcblxuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAndXBncmFkZS1jYXJkJztcblxuICAgICAgY29uc3QgcGlwcyA9IEFycmF5LmZyb20oeyBsZW5ndGg6IHNwZWMubWF4VGllciB9LCAoXywgaSkgPT5cbiAgICAgICAgYDxzcGFuIGNsYXNzPVwidGllci1waXAgJHtpIDwgdGllciA/ICdmaWxsZWQnIDogJyd9XCI+PC9zcGFuPmBcbiAgICAgICkuam9pbignJyk7XG5cbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxoMyBjbGFzcz1cInVwZ3JhZGUtdGl0bGVcIj4ke3NwZWMudGl0bGV9PC9oMz5cbiAgICAgICAgICA8cCBjbGFzcz1cInVwZ3JhZGUtZGVzY1wiPiR7c3BlYy5kZXNjfTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpZXItcGlwc1wiPiR7cGlwc308L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cInVwZ3JhZGUtZGVzY1wiIHN0eWxlPVwibWFyZ2luLXRvcDo2cHg7Y29sb3I6I2ZmZTU5YztcIj5DdXJyZW50OiAke3NwZWMuc3RhdExhYmVsKHRpZXIpfTwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuXG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnJhc3MtYnRuIHVwZ3JhZGUtYnRuJztcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IG1heGVkID8gJ01BWEVEJyA6IGBUdW5lIFx1MDBCNyAke2Nvc3R9Z2A7XG4gICAgICBidG4uZGlzYWJsZWQgPSAhY2FuQWZmb3JkO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25QdXJjaGFzZVVwZ3JhZGUoc3BlYy5rZXkpKTtcblxuICAgICAgY2FyZC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy5zaG9wR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd0ZhaWx1cmUoaGVhZGluZzogc3RyaW5nLCByZWFzb246IHN0cmluZywgbGV2ZWxJbmRleDogbnVtYmVyLCBzY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5mYWlsSGVhZGluZy50ZXh0Q29udGVudCA9IGhlYWRpbmc7XG4gICAgdGhpcy5mYWlsUmVhc29uLnRleHRDb250ZW50ID0gcmVhc29uO1xuICAgIHRoaXMuZmFpbExldmVsLnRleHRDb250ZW50ID0gYCR7bGV2ZWxJbmRleCArIDF9LyR7TEVWRUxTLmxlbmd0aH1gO1xuICAgIHRoaXMuZmFpbFNjb3JlLnRleHRDb250ZW50ID0gYCR7c2NvcmV9YDtcbiAgICB0aGlzLnNldFNjcmVlbignZ2FtZW92ZXInKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBnZXREZWZhdWx0VXBncmFkZXMgfSBmcm9tICcuL2xldmVscyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2N1cnJlbnRfY3Jvc3NpbmdfcXVlc3RfdjEnO1xuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldERlZmF1bHRTYXZlKCk6IFNhdmVEYXRhIHtcbiAgcmV0dXJuIHtcbiAgICBnb2xkOiAwLFxuICAgIHNjb3JlOiAwLFxuICAgIGJlc3RTY29yZTogMCxcbiAgICBoaWdoZXN0TGV2ZWw6IDAsXG4gICAgdXBncmFkZXM6IGdldERlZmF1bHRVcGdyYWRlcygpLFxuICAgIG11dGVkOiBmYWxzZSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IGRlZmF1bHRzID0gZ2V0RGVmYXVsdFNhdmUoKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHN0b3JhZ2UpIHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0PFBhcnRpYWw8U2F2ZURhdGE+PihTQVZFX0tFWSwgdW5kZWZpbmVkKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmIChyZXN1bHQgJiYgdHlwZW9mIHJlc3VsdCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgcmV0dXJuIG1lcmdlU2F2ZShkZWZhdWx0cywgcmVzdWx0KTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBkZWZhdWx0cztcbiAgICB9XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTQVZFX0tFWSk7XG4gICAgICBpZiAocmF3KSB7XG4gICAgICAgIHJldHVybiBtZXJnZVNhdmUoZGVmYXVsdHMsIEpTT04ucGFyc2UocmF3KSBhcyBQYXJ0aWFsPFNhdmVEYXRhPik7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICBjb25zdCBtZW0gPSBtZW1vcnlGYWxsYmFjay5nZXQoU0FWRV9LRVkpIGFzIFBhcnRpYWw8U2F2ZURhdGE+IHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKG1lbSkgcmV0dXJuIG1lcmdlU2F2ZShkZWZhdWx0cywgbWVtKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE5vbi1ibG9ja2luZyBmYWxsYmFja1xuICB9XG4gIHJldHVybiBkZWZhdWx0cztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICB0cnkge1xuICAgIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAoc3RvcmFnZSkge1xuICAgICAgdm9pZCBzdG9yYWdlLnNldChTQVZFX0tFWSwgZGF0YSkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNBVkVfS0VZLCBKU09OLnN0cmluZ2lmeShkYXRhKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICBtZW1vcnlGYWxsYmFjay5zZXQoU0FWRV9LRVksIGRhdGEpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgbWVtb3J5RmFsbGJhY2suc2V0KFNBVkVfS0VZLCBkYXRhKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBtZXJnZVNhdmUoZGVmYXVsdHM6IFNhdmVEYXRhLCBwYXJ0aWFsOiBQYXJ0aWFsPFNhdmVEYXRhPik6IFNhdmVEYXRhIHtcbiAgcmV0dXJuIHtcbiAgICBnb2xkOiB0eXBlb2YgcGFydGlhbC5nb2xkID09PSAnbnVtYmVyJyA/IHBhcnRpYWwuZ29sZCA6IGRlZmF1bHRzLmdvbGQsXG4gICAgc2NvcmU6IHR5cGVvZiBwYXJ0aWFsLnNjb3JlID09PSAnbnVtYmVyJyA/IHBhcnRpYWwuc2NvcmUgOiBkZWZhdWx0cy5zY29yZSxcbiAgICBiZXN0U2NvcmU6IHR5cGVvZiBwYXJ0aWFsLmJlc3RTY29yZSA9PT0gJ251bWJlcicgPyBwYXJ0aWFsLmJlc3RTY29yZSA6IGRlZmF1bHRzLmJlc3RTY29yZSxcbiAgICBoaWdoZXN0TGV2ZWw6IHR5cGVvZiBwYXJ0aWFsLmhpZ2hlc3RMZXZlbCA9PT0gJ251bWJlcicgPyBwYXJ0aWFsLmhpZ2hlc3RMZXZlbCA6IGRlZmF1bHRzLmhpZ2hlc3RMZXZlbCxcbiAgICBtdXRlZDogdHlwZW9mIHBhcnRpYWwubXV0ZWQgPT09ICdib29sZWFuJyA/IHBhcnRpYWwubXV0ZWQgOiBkZWZhdWx0cy5tdXRlZCxcbiAgICB1cGdyYWRlczoge1xuICAgICAgYm9pbGVyOiB0eXBlb2YgcGFydGlhbC51cGdyYWRlcz8uYm9pbGVyID09PSAnbnVtYmVyJyA/IHBhcnRpYWwudXBncmFkZXMuYm9pbGVyIDogMCxcbiAgICAgIGNvbmRlbnNlcjogdHlwZW9mIHBhcnRpYWwudXBncmFkZXM/LmNvbmRlbnNlciA9PT0gJ251bWJlcicgPyBwYXJ0aWFsLnVwZ3JhZGVzLmNvbmRlbnNlciA6IDAsXG4gICAgICBydWRkZXI6IHR5cGVvZiBwYXJ0aWFsLnVwZ3JhZGVzPy5ydWRkZXIgPT09ICdudW1iZXInID8gcGFydGlhbC51cGdyYWRlcy5ydWRkZXIgOiAwLFxuICAgIH0sXG4gIH07XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7QUFFWixNQUFNLFlBQU4sY0FBd0IsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDMUMsY0FBYztBQUNaLFlBQU0sRUFBRSxLQUFLLFlBQVksQ0FBQztBQUFBLElBQzVCO0FBQUEsSUFFTyxVQUFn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QUFHLGFBQ0osT0FBTyxVQUFVLGVBQUFDLFFBQU8sU0FBUyxTQUFTLFVBQzFDLE9BQU8sVUFBVSxlQUFBQSxRQUFPLFNBQVMsU0FBUyxVQUMxQyxFQUFFLE9BQU8sS0FBSyxFQUFFLE9BQU8sS0FBSyxFQUFFLE9BQU8sS0FBSyxFQUFFLE9BQU87QUFDckQsZ0JBQVUsZUFBZSxZQUFZLENBQUM7QUFDdEMsVUFBSSxVQUFVO0FBQ1osY0FBTSxJQUFJLEtBQUssU0FBUztBQUN4QixVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxPQUFzQjtBQUNuQyxRQUFJO0FBQ0YsWUFBTSxRQUFRLEtBQUs7QUFBQSxRQUNqQixTQUFTLE1BQU07QUFBQSxRQUNmLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxTQUFTLEdBQUcsQ0FBQztBQUFBLE1BQ3pELENBQUM7QUFBQSxJQUNILFFBQVE7QUFBQSxJQUVSO0FBRUEsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU8sY0FBYztBQUFBLFFBQzVCLFFBQVEsT0FBTyxlQUFlO0FBQUEsTUFDaEM7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1QsVUFBVSxDQUFDLFNBQXNCO0FBQy9CLHlDQUErQixJQUFJO0FBQ25DLGdCQUFNLFNBQVMsS0FBSztBQUNwQixjQUFJLFFBQVE7QUFDVixtQkFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxnQkFBRSxlQUFlO0FBQUEsWUFDbkIsQ0FBQztBQUFBLFVBQ0g7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFdBQVcsVUFBVTtBQUFBLElBQy9CO0FBRUEsUUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUFBLEVBQ3hCO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
