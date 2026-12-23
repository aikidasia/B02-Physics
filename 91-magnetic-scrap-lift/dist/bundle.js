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

  // ../tmp/pf-build-phaser-shim-0zQdSS/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-0zQdSS/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/ScrapyardScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var AudioController = class {
    scene;
    bgm;
    hum;
    muted = false;
    unlocked = false;
    constructor(scene) {
      this.scene = scene;
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          this.bgm.play();
        }
        return;
      }
      this.unlocked = true;
      try {
        const ctx = this.scene.sound.context;
        if (ctx && ctx.state === "suspended") {
          void ctx.resume();
        }
      } catch {
      }
      if (this.scene.cache.audio.exists("bgm") && !this.bgm) {
        this.bgm = this.scene.sound.add("bgm", { loop: true, volume: 0.28 });
        if (!this.muted) {
          this.bgm.play();
        }
      }
      if (this.scene.cache.audio.exists("mag_hum") && !this.hum) {
        this.hum = this.scene.sound.add("mag_hum", { loop: true, volume: 0 });
      }
    }
    setMuted(muted) {
      this.muted = muted;
      this.scene.sound.mute = muted;
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    updateMagnetHum(active, forceNewtons) {
      if (!this.unlocked || !this.hum) return;
      if (active && !this.muted) {
        const norm = import_phaser.default.Math.Clamp(forceNewtons / 3500, 0.08, 1);
        const targetVol = 0.08 + norm * 0.24;
        const targetRate = 0.78 + norm * 0.65;
        if (!this.hum.isPlaying) {
          this.hum.play({ loop: true, volume: targetVol, rate: targetRate });
        } else {
          const webSound = this.hum;
          webSound.setVolume(targetVol);
          webSound.setRate(targetRate);
        }
      } else if (this.hum.isPlaying) {
        this.hum.stop();
      }
    }
    playSfx(key, volume = 0.55, rate = 1) {
      if (!this.unlocked || this.muted) return;
      if (!this.scene.cache.audio.exists(key)) return;
      this.scene.sound.play(key, { volume, rate });
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = void 0;
      }
      if (this.hum) {
        this.hum.stop();
        this.hum.destroy();
        this.hum = void 0;
      }
    }
  };

  // src/hud.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  function readLocalFallback(key, fallback) {
    if (memoryStore.has(key)) {
      return memoryStore.get(key);
    }
    try {
      const raw = window.localStorage.getItem(`msl_${key}`);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        memoryStore.set(key, parsed);
        return parsed;
      }
    } catch {
    }
    return fallback;
  }
  function writeLocalFallback(key, value) {
    memoryStore.set(key, value);
    try {
      window.localStorage.setItem(`msl_${key}`, JSON.stringify(value));
    } catch {
    }
  }
  async function loadHighScore() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const val = await Promise.race([
          storage.get("high_score", 0),
          new Promise((resolve) => setTimeout(() => resolve(0), 600))
        ]);
        const n = Number(val);
        return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
      } catch {
        return 0;
      }
    }
    const fallback = Number(readLocalFallback("high_score", 0));
    return Number.isFinite(fallback) && fallback >= 0 ? Math.floor(fallback) : 0;
  }
  async function saveHighScore(score) {
    const clean = Math.max(0, Math.floor(score));
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set("high_score", clean);
      } catch {
      }
      return;
    }
    writeLocalFallback("high_score", clean);
  }
  function registerAutoSave(getHighScore) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          high_score: Math.max(0, Math.floor(getHighScore()))
        }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }
  function isTouchDevice() {
    try {
      return window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
    } catch {
      return false;
    }
  }
  function triggerHaptic(ms = 14) {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms);
      }
    } catch {
    }
  }

  // src/hud.ts
  var ScrapyardHud = class {
    scene;
    cb;
    topBarHeight = 56;
    bottomDeckHeight = 102;
    root;
    topBg;
    deckBg;
    // Top bar readouts
    shiftText;
    quotaText;
    scoreText;
    timeText;
    forceText;
    integrityGfx;
    muteBtn;
    // Bottom console controls
    turnsTitle;
    turnsVal;
    turnsMinusBtn;
    turnsPlusBtn;
    currentTitle;
    currentVal;
    currentMinusBtn;
    currentPlusBtn;
    coreTitle;
    coreBtn;
    gaugeTitle;
    gaugeGfx;
    gaugeStatusText;
    powerBtn;
    // Overlays
    titleOverlay;
    titleDim;
    titlePanel;
    titleHeading;
    titleSub;
    titleTips;
    titleHighScore;
    startBtn;
    gameOverOverlay;
    overDim;
    overPanel;
    overHeading;
    overReason;
    overStats;
    restartBtn;
    // Banner toast
    bannerBg;
    bannerText;
    bannerTimer = 0;
    viewW = 1280;
    viewH = 720;
    integrityOrigin = { x: 0, y: 0 };
    gaugeRect = { x: 0, y: 0, w: 160, h: 48 };
    lastScreen = "title";
    constructor(scene, callbacks) {
      this.scene = scene;
      this.cb = callbacks;
      this.root = scene.add.container(0, 0).setDepth(200);
      this.topBg = scene.add.graphics();
      this.deckBg = scene.add.graphics();
      this.integrityGfx = scene.add.graphics();
      this.gaugeGfx = scene.add.graphics();
      this.bannerBg = scene.add.graphics();
      this.root.add([this.topBg, this.deckBg, this.integrityGfx, this.gaugeGfx, this.bannerBg]);
      const fontBold = "Chakra Petch, sans-serif";
      const fontMono = "Space Mono, monospace";
      this.shiftText = scene.add.text(0, 0, "SHIFT 1", {
        fontFamily: fontBold,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffbe55"
      }).setOrigin(0, 0.5);
      this.quotaText = scene.add.text(0, 0, "STEEL 0/4", {
        fontFamily: fontMono,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#e8f1f8"
      }).setOrigin(0, 0.5);
      this.scoreText = scene.add.text(0, 0, "SCORE 0", {
        fontFamily: fontMono,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5);
      this.timeText = scene.add.text(0, 0, "90s", {
        fontFamily: fontMono,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#7ee787"
      }).setOrigin(0.5, 0.5);
      this.forceText = scene.add.text(0, 0, "FORCE 720 N", {
        fontFamily: fontMono,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ff9b42"
      }).setOrigin(1, 0.5);
      this.muteBtn = this.createButton(48, 36, "SFX", "", 2503234, 6058895, () => {
        this.cb.onToggleMute();
      });
      this.root.add([
        this.shiftText,
        this.quotaText,
        this.scoreText,
        this.timeText,
        this.forceText,
        this.muteBtn.container
      ]);
      this.turnsTitle = scene.add.text(0, 0, "COIL TURNS (N)", {
        fontFamily: fontBold,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f2b880"
      }).setOrigin(0.5, 0);
      this.turnsVal = scene.add.text(0, 0, "40 T", {
        fontFamily: fontMono,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5);
      this.turnsMinusBtn = this.createButton(44, 44, "\u2212", "", 2765890, 13073219, () => this.cb.onAdjustTurns(-10));
      this.turnsPlusBtn = this.createButton(44, 44, "+", "", 2765890, 13073219, () => this.cb.onAdjustTurns(10));
      this.currentTitle = scene.add.text(0, 0, "CURRENT (I)", {
        fontFamily: fontBold,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#8fd3ff"
      }).setOrigin(0.5, 0);
      this.currentVal = scene.add.text(0, 0, "4 A", {
        fontFamily: fontMono,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5);
      this.currentMinusBtn = this.createButton(44, 44, "\u2212", "", 2765890, 5153753, () => this.cb.onAdjustCurrent(-1));
      this.currentPlusBtn = this.createButton(44, 44, "+", "", 2765890, 5153753, () => this.cb.onAdjustCurrent(1));
      this.coreTitle = scene.add.text(0, 0, "CORE MATERIAL", {
        fontFamily: fontBold,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffd089"
      }).setOrigin(0.5, 0);
      this.coreBtn = this.createButton(134, 48, "SOFT IRON", "4.5x BOOST", 6042653, 16751426, () => this.cb.onToggleCore());
      this.gaugeTitle = scene.add.text(0, 0, "BATTERY / HEAT", {
        fontFamily: fontBold,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#c8d6e5"
      }).setOrigin(0.5, 0);
      this.gaugeStatusText = scene.add.text(0, 0, "READY", {
        fontFamily: fontMono,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#7ee787"
      }).setOrigin(0.5, 0.5);
      this.powerBtn = this.createButton(164, 62, "MAGNET OFF", "SPACE / TAP", 2765890, 8229547, () => this.cb.onTogglePower());
      this.root.add([
        this.turnsTitle,
        this.turnsVal,
        this.turnsMinusBtn.container,
        this.turnsPlusBtn.container,
        this.currentTitle,
        this.currentVal,
        this.currentMinusBtn.container,
        this.currentPlusBtn.container,
        this.coreTitle,
        this.coreBtn.container,
        this.gaugeTitle,
        this.gaugeStatusText,
        this.powerBtn.container
      ]);
      this.bannerText = scene.add.text(0, 0, "", {
        fontFamily: fontBold,
        fontSize: "20px",
        fontStyle: "bold",
        color: "#fff4d6"
      }).setOrigin(0.5, 0.5);
      this.root.add(this.bannerText);
      this.bannerBg.setVisible(false);
      this.bannerText.setVisible(false);
      this.titleOverlay = scene.add.container(0, 0).setDepth(300);
      this.titleDim = scene.add.rectangle(0, 0, 1280, 720, 725015, 0.58).setOrigin(0, 0);
      this.titlePanel = scene.add.graphics();
      this.titleHeading = scene.add.text(0, 0, "MAGNETIC SCRAP LIFT", {
        fontFamily: fontBold,
        fontSize: "42px",
        fontStyle: "bold",
        color: "#ffbe55",
        stroke: "#12171f",
        strokeThickness: 6
      }).setOrigin(0.5, 0.5);
      this.titleSub = scene.add.text(0, 0, "SORT HEAVY STEEL  \u2022  REJECT ALUMINUM  \u2022  SWAT RUST-BOTS", {
        fontFamily: fontBold,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#d6e4f0"
      }).setOrigin(0.5, 0.5);
      const controlHint = isTouchDevice() ? "Drag yard to aim crane  \u2022  Tap MAGNET to lift/drop  \u2022  Tap Rust-Bots to zap!" : "Click/Drag or WASD to move crane  \u2022  SPACE to toggle magnet  \u2022  Click Rust-Bots to zap!";
      this.titleTips = scene.add.text(
        0,
        0,
        `${controlHint}
Lift Force = Coil Turns (N) \xD7 Current (I) \xD7 Core Permeability (Iron = 4.5\xD7)`,
        {
          fontFamily: fontBold,
          fontSize: "14px",
          color: "#a8bfd4",
          align: "center",
          lineSpacing: 6
        }
      ).setOrigin(0.5, 0.5);
      this.titleHighScore = scene.add.text(0, 0, "BEST SCORE: 0", {
        fontFamily: fontMono,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#7ee787"
      }).setOrigin(0.5, 0.5);
      this.startBtn = this.createButton(230, 56, "START SHIFT", "", 14248735, 16765065, () => {
        this.cb.onStartGame();
      });
      this.titleOverlay.add([
        this.titleDim,
        this.titlePanel,
        this.titleHeading,
        this.titleSub,
        this.titleTips,
        this.titleHighScore,
        this.startBtn.container
      ]);
      this.gameOverOverlay = scene.add.container(0, 0).setDepth(310).setVisible(false);
      this.overDim = scene.add.rectangle(0, 0, 1280, 720, 593172, 0.72).setOrigin(0, 0);
      this.overPanel = scene.add.graphics();
      this.overHeading = scene.add.text(0, 0, "SHIFT COMPLETE", {
        fontFamily: fontBold,
        fontSize: "40px",
        fontStyle: "bold",
        color: "#ff7b54",
        stroke: "#12171f",
        strokeThickness: 6
      }).setOrigin(0.5, 0.5);
      this.overReason = scene.add.text(0, 0, "TIME EXPIRED", {
        fontFamily: fontBold,
        fontSize: "17px",
        fontStyle: "bold",
        color: "#ffd089"
      }).setOrigin(0.5, 0.5);
      this.overStats = scene.add.text(0, 0, "", {
        fontFamily: fontMono,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#e8f1f8",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5, 0.5);
      this.restartBtn = this.createButton(230, 56, "PLAY AGAIN", "", 14248735, 16765065, () => {
        this.cb.onRestartGame();
      });
      this.gameOverOverlay.add([
        this.overDim,
        this.overPanel,
        this.overHeading,
        this.overReason,
        this.overStats,
        this.restartBtn.container
      ]);
    }
    createButton(w, h, text, subtext, fillColor, borderColor, onClick) {
      const container = this.scene.add.container(0, 0);
      const bg = this.scene.add.graphics();
      const label = this.scene.add.text(0, subtext ? -7 : 0, text, {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: w >= 150 ? "18px" : "16px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5);
      let sublabel;
      if (subtext) {
        sublabel = this.scene.add.text(0, 12, subtext, {
          fontFamily: "Space Mono, monospace",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#ffe0b5"
        }).setOrigin(0.5, 0.5);
      }
      const hitZone = this.scene.add.zone(0, 0, Math.max(44, w), Math.max(44, h)).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
      container.add(sublabel ? [bg, label, sublabel, hitZone] : [bg, label, hitZone]);
      const btn = {
        container,
        bg,
        label,
        sublabel,
        hitZone,
        w,
        h,
        fillColor,
        borderColor,
        pressed: false
      };
      const draw = () => this.redrawButton(btn);
      draw();
      hitZone.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        btn.pressed = true;
        draw();
        onClick();
      });
      hitZone.on("pointerup", () => {
        btn.pressed = false;
        draw();
      });
      hitZone.on("pointerout", () => {
        if (btn.pressed) {
          btn.pressed = false;
          draw();
        }
      });
      return btn;
    }
    redrawButton(btn) {
      const { bg, w, h, fillColor, borderColor, pressed } = btn;
      bg.clear();
      const yOff = pressed ? 2 : 0;
      bg.fillStyle(790551, 0.85);
      bg.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, 8);
      bg.fillStyle(fillColor, 1);
      bg.fillRoundedRect(-w / 2, -h / 2 + yOff, w, h, 8);
      bg.fillStyle(16777215, pressed ? 0.04 : 0.14);
      bg.fillRoundedRect(-w / 2 + 3, -h / 2 + 2 + yOff, w - 6, h * 0.36, 5);
      bg.lineStyle(2, borderColor, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2 + yOff, w, h, 8);
      btn.label.y = (btn.sublabel ? -8 : 0) + yOff;
      if (btn.sublabel) {
        btn.sublabel.y = 12 + yOff;
      }
    }
    resizeButton(btn, w, h) {
      btn.w = w;
      btn.h = h;
      btn.hitZone.setSize(Math.max(44, w), Math.max(44, h));
      this.redrawButton(btn);
    }
    layout(width, height) {
      this.viewW = width;
      this.viewH = height;
      const compact = width < 900 || height < 460;
      this.topBarHeight = compact ? 46 : 56;
      this.bottomDeckHeight = compact ? 86 : 102;
      this.topBg.clear();
      this.topBg.fillStyle(1251618, 0.92);
      this.topBg.fillRect(0, 0, width, this.topBarHeight);
      this.topBg.lineStyle(2, 3886179, 1);
      this.topBg.lineBetween(0, this.topBarHeight, width, this.topBarHeight);
      this.topBg.lineStyle(1, 14253370, 0.6);
      this.topBg.lineBetween(0, this.topBarHeight - 2, width, this.topBarHeight - 2);
      const topY = this.topBarHeight * 0.5;
      const leftSafe = compact ? 54 : 18;
      const fontScale = compact ? 0.86 : 1;
      this.shiftText.setFontSize(Math.round(18 * fontScale)).setPosition(leftSafe, topY);
      this.quotaText.setFontSize(Math.round(16 * fontScale)).setPosition(leftSafe + (compact ? 84 : 106), topY);
      this.integrityOrigin = { x: leftSafe + (compact ? 196 : 244), y: topY };
      this.scoreText.setFontSize(Math.round(18 * fontScale)).setPosition(width * 0.52, topY);
      this.timeText.setFontSize(Math.round(18 * fontScale)).setPosition(width * 0.67, topY);
      const muteW = compact ? 46 : 54;
      const muteH = compact ? 34 : 38;
      this.resizeButton(this.muteBtn, muteW, muteH);
      this.muteBtn.container.setPosition(width - 14 - muteW / 2, topY);
      this.forceText.setFontSize(Math.round(16 * fontScale)).setPosition(width - 26 - muteW, topY);
      const deckY = height - this.bottomDeckHeight;
      this.deckBg.clear();
      this.deckBg.fillStyle(1317668, 0.96);
      this.deckBg.fillRect(0, deckY, width, this.bottomDeckHeight);
      this.deckBg.lineStyle(3, 4939125, 1);
      this.deckBg.lineBetween(0, deckY, width, deckY);
      this.deckBg.lineStyle(1, 14714427, 0.75);
      this.deckBg.lineBetween(0, deckY + 3, width, deckY + 3);
      const padX = Math.max(12, Math.round(width * 0.018));
      const usableW = width - padX * 2;
      const col1X = padX + usableW * 0.11;
      const col2X = padX + usableW * 0.31;
      const col3X = padX + usableW * 0.5;
      const col4X = padX + usableW * 0.7;
      const col5X = padX + usableW * 0.895;
      this.deckBg.lineStyle(1, 2897993, 0.9);
      for (const frac of [0.21, 0.405, 0.595, 0.795]) {
        const dx = padX + usableW * frac;
        this.deckBg.lineBetween(dx, deckY + 10, dx, height - 10);
      }
      const titleY = deckY + (compact ? 7 : 10);
      const ctrlY = deckY + (compact ? 50 : 58);
      const stepSize = compact ? 40 : 44;
      const stepOffset = compact ? Math.min(54, usableW * 0.068) : Math.min(64, usableW * 0.064);
      const titleFontPx = compact ? 11 : 13;
      const valFontPx = compact ? 15 : 18;
      this.turnsTitle.setFontSize(titleFontPx).setPosition(col1X, titleY);
      this.turnsVal.setFontSize(valFontPx).setPosition(col1X, ctrlY);
      this.resizeButton(this.turnsMinusBtn, stepSize, stepSize);
      this.resizeButton(this.turnsPlusBtn, stepSize, stepSize);
      this.turnsMinusBtn.container.setPosition(col1X - stepOffset, ctrlY);
      this.turnsPlusBtn.container.setPosition(col1X + stepOffset, ctrlY);
      this.currentTitle.setFontSize(titleFontPx).setPosition(col2X, titleY);
      this.currentVal.setFontSize(valFontPx).setPosition(col2X, ctrlY);
      this.resizeButton(this.currentMinusBtn, stepSize, stepSize);
      this.resizeButton(this.currentPlusBtn, stepSize, stepSize);
      this.currentMinusBtn.container.setPosition(col2X - stepOffset, ctrlY);
      this.currentPlusBtn.container.setPosition(col2X + stepOffset, ctrlY);
      this.coreTitle.setFontSize(titleFontPx).setPosition(col3X, titleY);
      const coreW = Math.min(156, Math.max(108, usableW * 0.165));
      const coreH = compact ? 44 : 50;
      this.resizeButton(this.coreBtn, coreW, coreH);
      this.coreBtn.label.setFontSize(compact ? 14 : 16);
      this.coreBtn.container.setPosition(col3X, ctrlY);
      this.gaugeTitle.setFontSize(titleFontPx).setPosition(col4X, titleY);
      const gW = Math.min(180, Math.max(110, usableW * 0.17));
      this.gaugeRect = {
        x: col4X - gW / 2,
        y: deckY + (compact ? 25 : 31),
        w: gW,
        h: compact ? 38 : 44
      };
      this.gaugeStatusText.setFontSize(compact ? 11 : 12).setPosition(col4X, deckY + this.bottomDeckHeight - (compact ? 11 : 14));
      const pwrW = Math.min(176, Math.max(118, usableW * 0.18));
      const pwrH = compact ? 58 : 68;
      this.resizeButton(this.powerBtn, pwrW, pwrH);
      this.powerBtn.label.setFontSize(compact ? 15 : 18);
      this.powerBtn.container.setPosition(col5X, deckY + this.bottomDeckHeight * 0.52);
      this.bannerText.setPosition(width * 0.5, this.topBarHeight + 66);
      this.titleDim.setSize(width, height);
      const panelW = Math.min(640, width - 32);
      const panelH = Math.min(340, height - 36);
      const cx = width * 0.5;
      const cy = height * 0.5;
      this.titlePanel.clear();
      this.titlePanel.fillStyle(1251876, 0.94);
      this.titlePanel.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 14);
      this.titlePanel.lineStyle(3, 14714427, 1);
      this.titlePanel.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 14);
      this.titleHeading.setFontSize(compact ? 28 : 42).setPosition(cx, cy - panelH * 0.3);
      this.titleSub.setFontSize(compact ? 12 : 16).setPosition(cx, cy - panelH * 0.12);
      this.titleTips.setFontSize(compact ? 12 : 14).setWordWrapWidth(panelW - 40).setPosition(cx, cy + panelH * 0.06);
      this.titleHighScore.setFontSize(compact ? 13 : 15).setPosition(cx, cy + panelH * 0.22);
      this.resizeButton(this.startBtn, compact ? 196 : 230, compact ? 48 : 54);
      this.startBtn.container.setPosition(cx, cy + panelH * 0.36);
      this.overDim.setSize(width, height);
      const overW = Math.min(520, width - 32);
      const overH = Math.min(320, height - 36);
      this.overPanel.clear();
      this.overPanel.fillStyle(1251876, 0.95);
      this.overPanel.fillRoundedRect(cx - overW / 2, cy - overH / 2, overW, overH, 14);
      this.overPanel.lineStyle(3, 16743252, 1);
      this.overPanel.strokeRoundedRect(cx - overW / 2, cy - overH / 2, overW, overH, 14);
      this.overHeading.setFontSize(compact ? 28 : 38).setPosition(cx, cy - overH * 0.31);
      this.overReason.setFontSize(compact ? 14 : 17).setPosition(cx, cy - overH * 0.14);
      this.overStats.setFontSize(compact ? 14 : 16).setPosition(cx, cy + overH * 0.08);
      this.resizeButton(this.restartBtn, compact ? 196 : 230, compact ? 48 : 54);
      this.restartBtn.container.setPosition(cx, cy + overH * 0.34);
    }
    showBanner(message, color = "#fff4d6", duration = 2) {
      this.bannerText.setText(message).setColor(color).setVisible(true);
      this.bannerTimer = duration;
      this.redrawBanner();
    }
    redrawBanner() {
      const padX = 20;
      const padY = 8;
      const w = Math.max(180, this.bannerText.width + padX * 2);
      const h = this.bannerText.height + padY * 2;
      const x = this.viewW * 0.5 - w / 2;
      const y = this.topBarHeight + 66 - h / 2;
      this.bannerBg.clear();
      this.bannerBg.fillStyle(1185825, 0.92);
      this.bannerBg.fillRoundedRect(x, y, w, h, 8);
      this.bannerBg.lineStyle(2, 16755021, 0.95);
      this.bannerBg.strokeRoundedRect(x, y, w, h, 8);
      this.bannerBg.setVisible(true);
    }
    update(snapshot, magnet, muted, dt, gameOverReason = "") {
      if (this.bannerTimer > 0) {
        this.bannerTimer = Math.max(0, this.bannerTimer - dt);
        if (this.bannerTimer <= 0) {
          this.bannerBg.setVisible(false);
          this.bannerText.setVisible(false);
        }
      }
      if (snapshot.screen !== this.lastScreen) {
        this.lastScreen = snapshot.screen;
        this.titleOverlay.setVisible(snapshot.screen === "title");
        this.gameOverOverlay.setVisible(snapshot.screen === "gameover");
        if (snapshot.screen === "gameover") {
          this.overReason.setText(gameOverReason || "SHIFT ENDED");
          this.overStats.setText(
            `FINAL SCORE: ${snapshot.score}
BEST SCORE:  ${snapshot.highScore}
SHIFT REACHED: ${snapshot.shift}   \u2022   BOTS ZAPPED: ${snapshot.rustBotsSwatted}`
          );
        }
      }
      this.titleHighScore.setText(`BEST SCORE: ${snapshot.highScore}`);
      this.shiftText.setText(`SHIFT ${snapshot.shift}`);
      this.quotaText.setText(`STEEL ${snapshot.sortedCount}/${snapshot.quota}`);
      this.scoreText.setText(`SCORE ${snapshot.score}`);
      const sec = Math.ceil(snapshot.timeRemaining);
      this.timeText.setText(`${sec}s`);
      this.timeText.setColor(sec <= 15 ? "#ff6b6b" : sec <= 30 ? "#ffbe55" : "#7ee787");
      this.forceText.setText(`FORCE ${magnet.forceNewtons} N`);
      this.muteBtn.label.setText(muted ? "MUTE" : "SFX");
      this.muteBtn.fillColor = muted ? 4858921 : 2503234;
      this.muteBtn.borderColor = muted ? 16739179 : 6058895;
      this.redrawButton(this.muteBtn);
      this.integrityGfx.clear();
      const { x: ix, y: iy } = this.integrityOrigin;
      for (let i = 0; i < 3; i++) {
        const alive = i < snapshot.lives;
        this.integrityGfx.fillStyle(alive ? 16752451 : 2765890, 1);
        this.integrityGfx.fillRoundedRect(ix + i * 20, iy - 8, 14, 16, 3);
        this.integrityGfx.lineStyle(1.5, alive ? 16769187 : 4939125, 1);
        this.integrityGfx.strokeRoundedRect(ix + i * 20, iy - 8, 14, 16, 3);
      }
      this.turnsVal.setText(`${magnet.turns} T`);
      this.currentVal.setText(`${magnet.current} A`);
      const isIron = magnet.core === "iron";
      this.coreBtn.label.setText(isIron ? "SOFT IRON" : "AIR CORE");
      this.coreBtn.sublabel?.setText(isIron ? "4.5x BOOST" : "1.0x BASE");
      this.coreBtn.fillColor = isIron ? 7026712 : 2373709;
      this.coreBtn.borderColor = isIron ? 16755021 : 6797288;
      this.redrawButton(this.coreBtn);
      if (magnet.overheated) {
        this.powerBtn.label.setText("OVERHEAT");
        this.powerBtn.sublabel?.setText(`COOL ${magnet.cooldownRemaining.toFixed(1)}s`);
        this.powerBtn.fillColor = 7216927;
        this.powerBtn.borderColor = 16739179;
      } else if (magnet.powerOn) {
        this.powerBtn.label.setText("MAGNET ON");
        this.powerBtn.sublabel?.setText("CUT TO DROP");
        this.powerBtn.fillColor = 13195796;
        this.powerBtn.borderColor = 16769154;
      } else {
        this.powerBtn.label.setText("MAGNET OFF");
        this.powerBtn.sublabel?.setText(isTouchDevice() ? "TAP TO ENGAGE" : "SPACE / CLICK");
        this.powerBtn.fillColor = 2503234;
        this.powerBtn.borderColor = 7243169;
      }
      this.redrawButton(this.powerBtn);
      const { x: gx, y: gy, w: gw } = this.gaugeRect;
      const barH = 12;
      this.gaugeGfx.clear();
      this.gaugeGfx.fillStyle(856858, 1);
      this.gaugeGfx.fillRoundedRect(gx, gy, gw, barH, 4);
      const battFrac = import_phaser2.default.Math.Clamp(magnet.battery / 100, 0, 1);
      const battCol = battFrac > 0.4 ? 5036411 : battFrac > 0.2 ? 16760405 : 16734558;
      if (battFrac > 0.01) {
        this.gaugeGfx.fillStyle(battCol, 1);
        this.gaugeGfx.fillRoundedRect(gx + 2, gy + 2, (gw - 4) * battFrac, barH - 4, 3);
      }
      this.gaugeGfx.lineStyle(1, 4939125, 1);
      this.gaugeGfx.strokeRoundedRect(gx, gy, gw, barH, 4);
      const heatY = gy + barH + 6;
      this.gaugeGfx.fillStyle(856858, 1);
      this.gaugeGfx.fillRoundedRect(gx, heatY, gw, barH, 4);
      const heatFrac = import_phaser2.default.Math.Clamp(magnet.heat / 100, 0, 1);
      const heatCol = heatFrac < 0.55 ? 5153753 : heatFrac < 0.8 ? 16752451 : 16731471;
      if (heatFrac > 0.01) {
        this.gaugeGfx.fillStyle(heatCol, 1);
        this.gaugeGfx.fillRoundedRect(gx + 2, heatY + 2, (gw - 4) * heatFrac, barH - 4, 3);
      }
      this.gaugeGfx.lineStyle(1, 4939125, 1);
      this.gaugeGfx.strokeRoundedRect(gx, heatY, gw, barH, 4);
      if (magnet.overheated) {
        this.gaugeStatusText.setText("RECHARGING...").setColor("#ff6b6b");
      } else if (magnet.heat > 75) {
        this.gaugeStatusText.setText("HIGH HEAT!").setColor("#ff9f43");
      } else if (magnet.powerOn) {
        this.gaugeStatusText.setText(`BATT ${Math.round(magnet.battery)}%  TEMP ${Math.round(magnet.heat)}%`).setColor("#ffd089");
      } else {
        this.gaugeStatusText.setText(`BATT ${Math.round(magnet.battery)}%  COOL`).setColor("#7ee787");
      }
    }
    isPointInHud(x, y) {
      return y <= this.topBarHeight || y >= this.viewH - this.bottomDeckHeight;
    }
    setCoreHint(_core) {
    }
  };

  // src/physics.ts
  var CORE_PERMEABILITY = {
    air: 1,
    iron: 4.5
  };
  var TURNS_MIN = 10;
  var TURNS_MAX = 100;
  var CURRENT_MIN = 1;
  var CURRENT_MAX = 10;
  var OVERHEAT_COOLDOWN_SEC = 3.2;
  var SCRAP_SPECS = {
    steel_bolt: {
      kind: "steel_bolt",
      label: "Steel Cog",
      materialLabel: "STEEL",
      texture: "steel_bolt",
      isMagnetic: true,
      requiredForce: 150,
      points: 100,
      spriteScale: 0.28,
      hitWidth: 64,
      hitHeight: 62,
      weightClass: "light"
    },
    steel_plate: {
      kind: "steel_plate",
      label: "Steel Plate",
      materialLabel: "STEEL",
      texture: "steel_plate",
      isMagnetic: true,
      requiredForce: 620,
      points: 200,
      spriteScale: 0.31,
      hitWidth: 74,
      hitHeight: 72,
      weightClass: "medium"
    },
    steel_girder: {
      kind: "steel_girder",
      label: "Steel Girder",
      materialLabel: "HEAVY STEEL",
      texture: "steel_girder",
      isMagnetic: true,
      requiredForce: 1800,
      points: 400,
      spriteScale: 0.43,
      hitWidth: 162,
      hitHeight: 66,
      weightClass: "heavy"
    },
    aluminum_scrap: {
      kind: "aluminum_scrap",
      label: "Aluminum Cans",
      materialLabel: "ALUMINUM",
      texture: "aluminum_scrap",
      isMagnetic: false,
      requiredForce: 0,
      points: -150,
      spriteScale: 0.3,
      hitWidth: 70,
      hitHeight: 68,
      weightClass: "light"
    },
    aluminum_frame: {
      kind: "aluminum_frame",
      label: "Alloy Tubing",
      materialLabel: "ALUMINUM",
      texture: "aluminum_frame",
      isMagnetic: false,
      requiredForce: 0,
      points: -150,
      spriteScale: 0.3,
      hitWidth: 92,
      hitHeight: 72,
      weightClass: "medium"
    }
  };
  function computeMagneticForce(turns, current, core) {
    return Math.round(turns * current * CORE_PERMEABILITY[core]);
  }
  function createInitialMagnetState() {
    const turns = 40;
    const current = 4;
    const core = "iron";
    return {
      turns,
      current,
      core,
      powerOn: false,
      forceNewtons: computeMagneticForce(turns, current, core),
      battery: 100,
      heat: 0,
      overheated: false,
      cooldownRemaining: 0
    };
  }
  function stepMagnetThermal(magnet, dt) {
    magnet.forceNewtons = computeMagneticForce(magnet.turns, magnet.current, magnet.core);
    if (magnet.overheated) {
      magnet.powerOn = false;
      magnet.cooldownRemaining = Math.max(0, magnet.cooldownRemaining - dt);
      magnet.heat = Math.max(0, magnet.heat - 32 * dt);
      magnet.battery = Math.min(100, magnet.battery + 30 * dt);
      if (magnet.cooldownRemaining <= 0) {
        magnet.overheated = false;
        magnet.heat = Math.min(magnet.heat, 18);
        magnet.battery = Math.max(magnet.battery, 65);
      }
      return false;
    }
    if (magnet.powerOn) {
      const currentFactor = magnet.current / 10 * (magnet.current / 10);
      const turnsFactor = 0.45 + 0.55 * (magnet.turns / 100);
      const heatRate = (4 + 28 * currentFactor) * turnsFactor;
      const drainRate = (2.8 + 15.5 * (magnet.current / 10)) * turnsFactor;
      magnet.heat = Math.min(100, magnet.heat + heatRate * dt);
      magnet.battery = Math.max(0, magnet.battery - drainRate * dt);
      if (magnet.heat >= 100 || magnet.battery <= 0) {
        magnet.overheated = true;
        magnet.powerOn = false;
        magnet.cooldownRemaining = OVERHEAT_COOLDOWN_SEC;
        return true;
      }
    } else {
      magnet.heat = Math.max(0, magnet.heat - 24 * dt);
      magnet.battery = Math.min(100, magnet.battery + 22 * dt);
    }
    return false;
  }

  // src/scenes/ScrapyardScene.ts
  var WORLD_W = 1280;
  var WORLD_H = 600;
  var RAIL_Y = 34;
  var FLOOR_Y = 556;
  var MIN_TROLLEY_X = 96;
  var MAX_TROLLEY_X = 1164;
  var MIN_CABLE = 56;
  var MAX_CABLE = 424;
  var SMELTER_X = 1096;
  var SMELTER_MOUTH_Y = 398;
  var SMELTER_MOUTH_HALF_W = 86;
  var ScrapyardScene = class extends import_phaser3.default.Scene {
    audio;
    hud;
    // World hierarchy
    bgCover;
    worldContainer;
    railGfx;
    cableGfx;
    fieldGfx;
    sparksGfx;
    hoverTagBg;
    hoverTagText;
    trolleySprite;
    magnetContainer;
    magnetSprite;
    coilGlowGfx;
    coreBadgeGfx;
    smelterSprite;
    smelterLabel;
    // Layout transform
    worldX = 0;
    worldY = 56;
    worldScale = 1;
    shakeTime = 0;
    shakeIntensity = 0;
    // Simulation state
    screen = "title";
    score = 0;
    highScore = 0;
    lives = 3;
    shift = 1;
    sortedCount = 0;
    quota = 4;
    timeRemaining = 90;
    rustBotsSwatted = 0;
    gameOverReason = "";
    paused = false;
    // Crane state
    trolleyX = 460;
    trolleyVx = 0;
    cableLength = 150;
    magnetSway = 0;
    magnetSwayVel = 0;
    targetPointerActive = false;
    targetWorldX = 460;
    targetWorldY = 220;
    magnet = createInitialMagnetState();
    // Entities
    nextEntityId = 1;
    scraps = [];
    rustBots = [];
    sparks = [];
    rustBotSpawnTimer = 7.5;
    emberTimer = 0;
    elapsedTime = 0;
    hasScurryAnim = false;
    hasHurtAnim = false;
    // Input
    keys;
    prevGamepadPower = false;
    prevGamepadCore = false;
    unsubAutoSave;
    onResizeBound;
    constructor() {
      super({ key: "ScrapyardScene" });
    }
    preload() {
      this.load.image("scrapyard_bg", "assets/backgrounds/scrapyard_bg.png");
      this.load.image("crane_trolley", "assets/sprites/crane_trolley.png");
      this.load.image("electromagnet", "assets/sprites/electromagnet.png");
      this.load.image("smelter_bin", "assets/sprites/smelter_bin.png");
      this.load.image("steel_bolt", "assets/sprites/steel_bolt.png");
      this.load.image("steel_plate", "assets/sprites/steel_plate.png");
      this.load.image("steel_girder", "assets/sprites/steel_girder.png");
      this.load.image("aluminum_scrap", "assets/sprites/aluminum_scrap.png");
      this.load.image("aluminum_frame", "assets/sprites/aluminum_frame.png");
      this.load.image("rust_bot", "assets/sprites/rust_bot.png");
      this.load.pack("rust_bot_scurry_pack", "assets/rust_bot_scurry/pack.json");
      this.load.pack("rust_bot_hurt_pack", "assets/rust_bot_hurt/pack.json");
      this.load.audio("bgm", "assets/audio/scrapyard_bgm.mp3");
      this.load.audio("contactor_on", "assets/audio/contactor_on.wav");
      this.load.audio("contactor_off", "assets/audio/contactor_off.wav");
      this.load.audio("mag_hum", "assets/audio/mag_hum.wav");
      this.load.audio("metal_clank", "assets/audio/metal_clank.wav");
      this.load.audio("smelter_drop", "assets/audio/smelter_drop.wav");
      this.load.audio("smelter_bad", "assets/audio/smelter_bad.wav");
      this.load.audio("overheat", "assets/audio/overheat.wav");
      this.load.audio("rustbot_zap", "assets/audio/rustbot_zap.wav");
      this.load.audio("ui_click", "assets/audio/ui_click.wav");
      this.load.audio("wave_clear", "assets/audio/wave_clear.wav");
    }
    create() {
      this.scraps = [];
      this.rustBots = [];
      this.sparks = [];
      this.nextEntityId = 1;
      this.screen = "title";
      this.score = 0;
      this.lives = 3;
      this.shift = 1;
      this.sortedCount = 0;
      this.quota = 4;
      this.timeRemaining = 90;
      this.rustBotsSwatted = 0;
      this.paused = false;
      this.trolleyX = 460;
      this.trolleyVx = 0;
      this.cableLength = 150;
      this.magnetSway = 0;
      this.magnetSwayVel = 0;
      this.targetPointerActive = false;
      this.targetWorldX = 460;
      this.targetWorldY = 220;
      this.magnet = createInitialMagnetState();
      this.hasScurryAnim = this.anims.exists("rust_bot_scurry");
      this.hasHurtAnim = this.anims.exists("rust_bot_hurt");
      this.audio = new AudioController(this);
      this.bgCover = this.add.image(0, 0, "scrapyard_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.worldContainer = this.add.container(0, 0).setDepth(10);
      this.railGfx = this.add.graphics();
      this.fieldGfx = this.add.graphics();
      this.cableGfx = this.add.graphics();
      this.sparksGfx = this.add.graphics();
      this.drawStaticYardStructure();
      this.smelterSprite = this.add.image(SMELTER_X, FLOOR_Y + 6, "smelter_bin").setOrigin(0.5, 1).setScale(0.49);
      this.smelterLabel = this.add.text(SMELTER_X, FLOOR_Y - 34, "STEEL SMELTER", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffcf7d",
        stroke: "#12171f",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      this.trolleySprite = this.add.image(this.trolleyX, RAIL_Y + 12, "crane_trolley").setOrigin(0.5, 0.4).setScale(0.4);
      this.magnetContainer = this.add.container(this.trolleyX, RAIL_Y + this.cableLength);
      this.magnetSprite = this.add.image(0, 0, "electromagnet").setOrigin(0.5, 0.42).setScale(0.44);
      this.coilGlowGfx = this.add.graphics();
      this.coreBadgeGfx = this.add.graphics();
      this.magnetContainer.add([this.magnetSprite, this.coilGlowGfx, this.coreBadgeGfx]);
      this.hoverTagBg = this.add.graphics();
      this.hoverTagText = this.add.text(0, 0, "", {
        fontFamily: "Space Mono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fff4d6"
      }).setOrigin(0.5, 0.5);
      this.hoverTagBg.setVisible(false);
      this.hoverTagText.setVisible(false);
      this.worldContainer.add([
        this.railGfx,
        this.smelterSprite,
        this.smelterLabel,
        this.fieldGfx,
        this.cableGfx,
        this.trolleySprite,
        this.magnetContainer,
        this.sparksGfx,
        this.hoverTagBg,
        this.hoverTagText
      ]);
      this.hud = new ScrapyardHud(this, {
        onAdjustTurns: (delta) => this.adjustTurns(delta),
        onAdjustCurrent: (delta) => this.adjustCurrent(delta),
        onToggleCore: () => this.toggleCore(),
        onTogglePower: () => this.togglePower(),
        onToggleMute: () => {
          this.audio.unlockAndStartBgm();
          this.audio.toggleMute();
        },
        onStartGame: () => this.startGame(),
        onRestartGame: () => this.startGame()
      });
      this.spawnShiftScrap(1);
      this.setupInputs();
      this.handleLayout(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.handleLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      void loadHighScore().then((hs) => {
        if (hs > this.highScore) this.highScore = hs;
      });
      this.unsubAutoSave = registerAutoSave(() => this.highScore);
      this.registerWindowHandle();
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        this.unsubAutoSave?.();
        this.audio.destroy();
      });
    }
    drawStaticYardStructure() {
      const g = this.railGfx;
      g.clear();
      g.fillStyle(2041909, 1);
      g.fillRect(24, RAIL_Y - 14, WORLD_W - 48, 22);
      g.fillStyle(3820129, 1);
      g.fillRect(24, RAIL_Y - 16, WORLD_W - 48, 5);
      g.fillRect(24, RAIL_Y + 5, WORLD_W - 48, 5);
      g.fillStyle(15247416, 1);
      g.fillRect(24, RAIL_Y - 16, 26, 26);
      g.fillRect(WORLD_W - 50, RAIL_Y - 16, 26, 26);
      g.lineStyle(2, 922394, 1);
      g.strokeRect(24, RAIL_Y - 16, WORLD_W - 48, 26);
      g.fillStyle(1844013, 0.92);
      g.fillRect(0, FLOOR_Y, WORLD_W, WORLD_H - FLOOR_Y + 40);
      g.lineStyle(3, 5399933, 1);
      g.lineBetween(0, FLOOR_Y, WORLD_W, FLOOR_Y);
      g.fillStyle(2436925, 0.9);
      g.fillRoundedRect(70, FLOOR_Y + 8, 820, 26, 4);
      g.lineStyle(1.5, 6453137, 0.7);
      g.strokeRoundedRect(70, FLOOR_Y + 8, 820, 26, 4);
    }
    setupInputs() {
      const kb = this.input.keyboard;
      if (kb) {
        this.keys = {
          left: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.LEFT),
          right: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.RIGHT),
          up: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.UP),
          down: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.DOWN),
          a: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.A),
          d: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.D),
          w: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.W),
          s: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.S),
          space: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.SPACE),
          q: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.Q),
          e: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.E),
          z: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.Z),
          c: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.C),
          x: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.X)
        };
        kb.on("keydown-SPACE", () => {
          this.audio.unlockAndStartBgm();
          if (this.screen === "playing") {
            this.togglePower();
          } else if (this.screen === "title" || this.screen === "gameover") {
            this.startGame();
          }
        });
        kb.on("keydown-ENTER", () => {
          this.audio.unlockAndStartBgm();
          if (this.screen === "title" || this.screen === "gameover") {
            this.startGame();
          }
        });
        kb.on("keydown-Q", () => this.screen === "playing" && this.adjustTurns(-10));
        kb.on("keydown-E", () => this.screen === "playing" && this.adjustTurns(10));
        kb.on("keydown-Z", () => this.screen === "playing" && this.adjustCurrent(-1));
        kb.on("keydown-C", () => this.screen === "playing" && this.adjustCurrent(1));
        kb.on("keydown-X", () => this.screen === "playing" && this.toggleCore());
      }
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlockAndStartBgm();
        if (this.screen !== "playing") return;
        if (this.hud.isPointInHud(pointer.x, pointer.y)) return;
        const worldPt = this.screenToWorld(pointer.x, pointer.y);
        for (const bot of this.rustBots) {
          if (bot.state === "swatted") continue;
          const dx = worldPt.x - bot.x;
          const dy = worldPt.y - (bot.y - 38);
          if (dx * dx + dy * dy <= 58 * 58) {
            this.swatRustBot(bot);
            return;
          }
        }
        this.targetPointerActive = true;
        this.targetWorldX = import_phaser3.default.Math.Clamp(worldPt.x, MIN_TROLLEY_X, MAX_TROLLEY_X);
        this.targetWorldY = import_phaser3.default.Math.Clamp(worldPt.y, RAIL_Y + MIN_CABLE, RAIL_Y + MAX_CABLE);
      });
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing" || !pointer.isDown) return;
        if (!this.targetPointerActive) return;
        if (this.hud.isPointInHud(pointer.x, pointer.y)) return;
        const worldPt = this.screenToWorld(pointer.x, pointer.y);
        this.targetWorldX = import_phaser3.default.Math.Clamp(worldPt.x, MIN_TROLLEY_X, MAX_TROLLEY_X);
        this.targetWorldY = import_phaser3.default.Math.Clamp(worldPt.y, RAIL_Y + MIN_CABLE, RAIL_Y + MAX_CABLE);
      });
      this.input.on("pointerup", () => {
        this.targetPointerActive = false;
      });
    }
    screenToWorld(sx, sy) {
      return {
        x: (sx - this.worldX) / this.worldScale,
        y: (sy - this.worldY) / this.worldScale
      };
    }
    handleLayout(vw, vh) {
      this.hud.layout(vw, vh);
      const bgTex = this.textures.get("scrapyard_bg").getSourceImage();
      const bgW = bgTex ? bgTex.width : 2048;
      const bgH = bgTex ? bgTex.height : 1024;
      const coverScale = Math.max(vw / bgW, vh / bgH);
      this.bgCover.setPosition(vw * 0.5, vh * 0.5).setScale(coverScale);
      const playTop = this.hud.topBarHeight;
      const playH = Math.max(160, vh - this.hud.topBarHeight - this.hud.bottomDeckHeight);
      this.worldScale = Math.min(vw / WORLD_W, playH / WORLD_H);
      this.worldX = (vw - WORLD_W * this.worldScale) * 0.5;
      this.worldY = playTop + (playH - WORLD_H * this.worldScale) * 0.5;
      this.worldContainer.setPosition(this.worldX, this.worldY).setScale(this.worldScale);
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("ui_click", 0.6);
      this.screen = "playing";
      this.score = 0;
      this.lives = 3;
      this.shift = 1;
      this.sortedCount = 0;
      this.quota = 4;
      this.timeRemaining = 90;
      this.rustBotsSwatted = 0;
      this.gameOverReason = "";
      this.trolleyX = 460;
      this.trolleyVx = 0;
      this.cableLength = 150;
      this.magnetSway = 0;
      this.magnetSwayVel = 0;
      this.targetPointerActive = false;
      this.magnet = createInitialMagnetState();
      this.rustBotSpawnTimer = 8;
      this.clearEntities();
      this.spawnShiftScrap(1);
      this.hud.showBanner("SHIFT 1 \u2014 SORT 4 STEEL PIECES INTO SMELTER!", "#ffbe55", 2.6);
      this.syncWindowState();
    }
    clearEntities() {
      for (const s of this.scraps) {
        s.sprite.destroy();
      }
      this.scraps = [];
      for (const b of this.rustBots) {
        b.sprite.destroy();
        b.payload?.destroy();
      }
      this.rustBots = [];
      this.sparks = [];
    }
    spawnShiftScrap(shiftNum) {
      if (this.scraps.length > 10) {
        for (let i = this.scraps.length - 1; i >= 0; i--) {
          if (!this.scraps[i].spec.isMagnetic) {
            this.scraps[i].sprite.destroy();
            this.scraps.splice(i, 1);
          }
        }
      }
      const steelNeed = Math.max(4, 3 + shiftNum);
      const items = [];
      for (let i = 0; i < steelNeed; i++) {
        if (i === steelNeed - 1 || shiftNum >= 2 && i % 3 === 0) {
          items.push("steel_girder");
        } else if (i % 2 === 0) {
          items.push("steel_bolt");
        } else {
          items.push("steel_plate");
        }
      }
      const alumCount = Math.min(4, 2 + Math.floor(shiftNum / 2));
      for (let i = 0; i < alumCount; i++) {
        items.push(i % 2 === 0 ? "aluminum_scrap" : "aluminum_frame");
      }
      import_phaser3.default.Utils.Array.Shuffle(items);
      const span = 690;
      const step = span / Math.max(1, items.length);
      items.forEach((kind, idx) => {
        const baseX = 140 + idx * step + import_phaser3.default.Math.Between(-22, 22);
        const startY = FLOOR_Y - 120 - import_phaser3.default.Math.Between(0, 140);
        this.spawnScrapPiece(kind, import_phaser3.default.Math.Clamp(baseX, 115, 845), startY);
      });
    }
    spawnScrapPiece(kind, x, y) {
      const spec = SCRAP_SPECS[kind];
      const sprite = this.add.image(x, y, spec.texture).setOrigin(0.5, 0.5).setScale(spec.spriteScale);
      this.worldContainer.add(sprite);
      this.worldContainer.bringToTop(this.fieldGfx);
      this.worldContainer.bringToTop(this.cableGfx);
      this.worldContainer.bringToTop(this.trolleySprite);
      this.worldContainer.bringToTop(this.magnetContainer);
      this.worldContainer.bringToTop(this.sparksGfx);
      this.worldContainer.bringToTop(this.hoverTagBg);
      this.worldContainer.bringToTop(this.hoverTagText);
      const entity = {
        id: this.nextEntityId++,
        spec,
        sprite,
        x,
        y,
        vx: import_phaser3.default.Math.Between(-15, 15),
        vy: 0,
        angle: kind === "steel_girder" ? 0 : import_phaser3.default.Math.Between(-12, 12),
        attached: false,
        attachOffsetX: 0,
        attachOffsetY: 0,
        shudderTimer: 0,
        hintCooldown: 0,
        scored: false
      };
      this.scraps.push(entity);
      return entity;
    }
    spawnRustBot() {
      const startX = -36;
      const targetX = SMELTER_X - 108;
      const initialTex = this.hasScurryAnim ? "rust_bot_scurry__f000" : "rust_bot";
      const sprite = this.add.sprite(startX, FLOOR_Y, initialTex);
      if (this.hasScurryAnim) {
        const animMeta = this.cache.json.get("rust_bot_scurry__anims");
        const origin = animMeta?.origin ?? [0.5, 1];
        sprite.setOrigin(origin[0], origin[1]).setScale(1);
        sprite.play("rust_bot_scurry");
      } else {
        sprite.setOrigin(0.5, 1).setScale(0.33);
      }
      const payloadKind = Math.random() < 0.5 ? "aluminum_scrap" : "aluminum_frame";
      const payloadSpec = SCRAP_SPECS[payloadKind];
      const payload = this.add.image(startX + 26, FLOOR_Y - 52, payloadSpec.texture).setOrigin(0.5, 0.5).setScale(payloadSpec.spriteScale * 0.65);
      this.worldContainer.add([sprite, payload]);
      this.worldContainer.bringToTop(this.magnetContainer);
      this.worldContainer.bringToTop(this.sparksGfx);
      const speed = 78 + Math.min(55, this.shift * 10);
      this.rustBots.push({
        id: this.nextEntityId++,
        sprite,
        payload,
        x: startX,
        y: FLOOR_Y,
        vx: speed,
        state: "scurry",
        targetX,
        timer: 0
      });
      this.hud.showBanner("RUST-BOT SNEAKING ALUMINUM! TAP OR BUMP IT!", "#ff9f43", 2);
    }
    swatRustBot(bot) {
      if (bot.state === "swatted") return;
      bot.state = "swatted";
      bot.timer = 0.65;
      bot.vx = -290;
      if (bot.payload) {
        this.emitSparks(bot.payload.x, bot.payload.y, 8, 10414079);
        bot.payload.destroy();
        bot.payload = null;
      }
      if (this.hasHurtAnim) {
        const animMeta = this.cache.json.get("rust_bot_hurt__anims");
        const origin = animMeta?.origin ?? [0.5, 1];
        bot.sprite.setOrigin(origin[0], origin[1]);
        bot.sprite.play("rust_bot_hurt");
      } else {
        bot.sprite.setTint(16772249).setTintMode(import_phaser3.default.TintModes.FILL);
      }
      this.rustBotsSwatted++;
      this.addScore(75);
      this.audio.playSfx("rustbot_zap", 0.65);
      triggerHaptic(18);
      this.emitSparks(bot.x, bot.y - 42, 18, 6809855);
      this.spawnFloatingText(bot.x, bot.y - 78, "+75 BOT ZAPPED!", "#7ce8ff");
    }
    adjustTurns(delta) {
      this.audio.unlockAndStartBgm();
      const next = import_phaser3.default.Math.Clamp(this.magnet.turns + delta, TURNS_MIN, TURNS_MAX);
      if (next !== this.magnet.turns) {
        this.magnet.turns = next;
        this.magnet.forceNewtons = computeMagneticForce(this.magnet.turns, this.magnet.current, this.magnet.core);
        this.audio.playSfx("ui_click", 0.45, 0.9 + next / TURNS_MAX * 0.35);
        triggerHaptic(8);
      }
    }
    adjustCurrent(delta) {
      this.audio.unlockAndStartBgm();
      const next = import_phaser3.default.Math.Clamp(this.magnet.current + delta, CURRENT_MIN, CURRENT_MAX);
      if (next !== this.magnet.current) {
        this.magnet.current = next;
        this.magnet.forceNewtons = computeMagneticForce(this.magnet.turns, this.magnet.current, this.magnet.core);
        this.audio.playSfx("ui_click", 0.45, 0.85 + next / CURRENT_MAX * 0.4);
        triggerHaptic(8);
      }
    }
    toggleCore() {
      this.audio.unlockAndStartBgm();
      this.magnet.core = this.magnet.core === "iron" ? "air" : "iron";
      this.magnet.forceNewtons = computeMagneticForce(this.magnet.turns, this.magnet.current, this.magnet.core);
      this.audio.playSfx("ui_click", 0.55, this.magnet.core === "iron" ? 0.8 : 1.25);
      triggerHaptic(12);
      const { x, y } = this.getMagnetWorldPos();
      this.emitSparks(x, y, 8, this.magnet.core === "iron" ? 16755021 : 8186111);
    }
    togglePower(forceState) {
      this.audio.unlockAndStartBgm();
      if (this.magnet.overheated) {
        this.audio.playSfx("smelter_bad", 0.35, 1.2);
        return;
      }
      const next = forceState !== void 0 ? forceState : !this.magnet.powerOn;
      if (next === this.magnet.powerOn) return;
      this.magnet.powerOn = next;
      const { x, y } = this.getMagnetWorldPos();
      if (next) {
        this.audio.playSfx("contactor_on", 0.6);
        this.emitSparks(this.trolleyX, RAIL_Y + 26, 12, 16765065);
        this.emitSparks(x, y + 12, 10, 16751426);
        triggerHaptic(15);
      } else {
        this.audio.playSfx("contactor_off", 0.55);
        this.emitSparks(this.trolleyX, RAIL_Y + 26, 6, 9425919);
        this.releaseAllHeldScrap();
        triggerHaptic(10);
      }
    }
    releaseAllHeldScrap() {
      for (const s of this.scraps) {
        if (s.attached) {
          s.attached = false;
          s.vx = this.trolleyVx * 0.35;
          s.vy = 20;
        }
      }
    }
    getMagnetWorldPos() {
      const x = this.trolleyX + Math.sin(this.magnetSway) * this.cableLength * 0.45;
      const y = RAIL_Y + 26 + this.cableLength;
      return { x, y };
    }
    triggerShake(intensity, duration = 0.2) {
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
      this.shakeTime = Math.max(this.shakeTime, duration);
    }
    addScore(delta) {
      this.score = Math.max(0, this.score + delta);
      if (this.score > this.highScore) {
        this.highScore = this.score;
        void saveHighScore(this.highScore);
      }
    }
    spawnFloatingText(x, y, message, color) {
      const txt = this.add.text(x, y, message, {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color,
        stroke: "#10151c",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      this.worldContainer.add(txt);
      this.tweens.add({
        targets: txt,
        y: y - 48,
        alpha: 0,
        duration: 1050,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    emitSparks(x, y, count, color, gravity = 340) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 190;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          life: 0.25 + Math.random() * 0.35,
          maxLife: 0.6,
          color,
          size: 2.5 + Math.random() * 2.5,
          gravity
        });
      }
    }
    update(_time, deltaMs) {
      if (this.paused) return;
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsedTime += dt;
      this.emberTimer -= dt;
      if (this.emberTimer <= 0) {
        this.emberTimer = 0.16;
        this.sparks.push({
          x: SMELTER_X + import_phaser3.default.Math.Between(-56, 56),
          y: SMELTER_MOUTH_Y + 8,
          vx: import_phaser3.default.Math.Between(-18, 18),
          vy: -55 - Math.random() * 55,
          life: 0.7 + Math.random() * 0.5,
          maxLife: 1.2,
          color: Math.random() < 0.5 ? 16756290 : 16736809,
          size: 3 + Math.random() * 2.5,
          gravity: -25
        });
      }
      if (this.screen === "playing") {
        this.updatePlaying(dt);
      } else {
        this.trolleyX = 480 + Math.sin(this.elapsedTime * 0.55) * 140;
        this.cableLength = 155 + Math.sin(this.elapsedTime * 0.9) * 28;
        this.magnetSway = Math.cos(this.elapsedTime * 0.55) * 0.04;
        this.updateScrapPhysics(dt);
        this.audio.updateMagnetHum(false, 0);
      }
      this.updateSparks(dt);
      this.renderDynamicVisuals();
      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
        const sx = (Math.random() - 0.5) * 2 * this.shakeIntensity;
        const sy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
        this.worldContainer.setPosition(this.worldX + sx, this.worldY + sy);
        if (this.shakeTime <= 0) {
          this.shakeIntensity = 0;
          this.worldContainer.setPosition(this.worldX, this.worldY);
        }
      }
      this.syncWindowState();
      this.hud.update(window.game.state, this.magnet, this.audio.isMuted(), dt, this.gameOverReason);
    }
    updatePlaying(dt) {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 0) {
        this.triggerGameOver("SHIFT TIME EXPIRED");
        return;
      }
      let moveX = 0;
      let moveY = 0;
      if (this.keys) {
        if (this.keys.left.isDown || this.keys.a.isDown) moveX -= 1;
        if (this.keys.right.isDown || this.keys.d.isDown) moveX += 1;
        if (this.keys.up.isDown || this.keys.w.isDown) moveY -= 1;
        if (this.keys.down.isDown || this.keys.s.isDown) moveY += 1;
      }
      const pads = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (pad) {
        if (Math.abs(pad.axes[0] || 0) > 0.2) moveX = pad.axes[0];
        if (Math.abs(pad.axes[1] || 0) > 0.2) moveY = pad.axes[1];
        const pwrPressed = Boolean(pad.buttons[0]?.pressed);
        const corePressed = Boolean(pad.buttons[1]?.pressed);
        if (pwrPressed && !this.prevGamepadPower) this.togglePower();
        if (corePressed && !this.prevGamepadCore) this.toggleCore();
        this.prevGamepadPower = pwrPressed;
        this.prevGamepadCore = corePressed;
      }
      const prevX = this.trolleyX;
      const speedX = 430;
      const speedY = 340;
      if (moveX !== 0 || moveY !== 0) {
        this.targetPointerActive = false;
        this.trolleyX = import_phaser3.default.Math.Clamp(this.trolleyX + moveX * speedX * dt, MIN_TROLLEY_X, MAX_TROLLEY_X);
        this.cableLength = import_phaser3.default.Math.Clamp(this.cableLength + moveY * speedY * dt, MIN_CABLE, MAX_CABLE);
      } else if (this.targetPointerActive) {
        const dx = this.targetWorldX - this.trolleyX;
        const desiredCable = import_phaser3.default.Math.Clamp(this.targetWorldY - (RAIL_Y + 26), MIN_CABLE, MAX_CABLE);
        const dy = desiredCable - this.cableLength;
        this.trolleyX += import_phaser3.default.Math.Clamp(dx * 8.5, -speedX, speedX) * dt;
        this.cableLength += import_phaser3.default.Math.Clamp(dy * 8.5, -speedY, speedY) * dt;
        this.trolleyX = import_phaser3.default.Math.Clamp(this.trolleyX, MIN_TROLLEY_X, MAX_TROLLEY_X);
        this.cableLength = import_phaser3.default.Math.Clamp(this.cableLength, MIN_CABLE, MAX_CABLE);
      }
      const newVx = (this.trolleyX - prevX) / Math.max(dt, 1e-3);
      const accelX = (newVx - this.trolleyVx) / Math.max(dt, 1e-3);
      this.trolleyVx = newVx;
      this.magnetSwayVel += (-accelX * 18e-5 - this.magnetSway * 16 - this.magnetSwayVel * 4.5) * dt;
      this.magnetSway = import_phaser3.default.Math.Clamp(this.magnetSway + this.magnetSwayVel * dt, -0.22, 0.22);
      const tripped = stepMagnetThermal(this.magnet, dt);
      if (tripped) {
        this.releaseAllHeldScrap();
        this.audio.playSfx("overheat", 0.7);
        triggerHaptic(40);
        this.triggerShake(7, 0.28);
        const mp = this.getMagnetWorldPos();
        this.emitSparks(mp.x, mp.y, 24, 16734558, 120);
        this.hud.showBanner("BATTERY OVERHEATED! COOLDOWN BREAK...", "#ff6b6b", 2.8);
      }
      this.audio.updateMagnetHum(this.magnet.powerOn && !this.magnet.overheated, this.magnet.forceNewtons);
      this.updateMagnetAttraction(dt);
      this.updateScrapPhysics(dt);
      this.rustBotSpawnTimer -= dt;
      if (this.rustBotSpawnTimer <= 0 && this.rustBots.length < 2) {
        this.spawnRustBot();
        this.rustBotSpawnTimer = Math.max(6.5, 13.5 - this.shift * 1.1);
      }
      this.updateRustBots(dt);
      const remainingSteel = this.scraps.filter((s) => s.spec.isMagnetic && !s.scored).length;
      const needed = this.quota - this.sortedCount;
      if (remainingSteel < needed) {
        const kinds = ["steel_bolt", "steel_plate", "steel_girder"];
        const pick = kinds[import_phaser3.default.Math.Between(0, kinds.length - 1)];
        this.spawnScrapPiece(pick, import_phaser3.default.Math.Between(160, 780), FLOOR_Y - 200);
      }
    }
    updateMagnetAttraction(dt) {
      const mp = this.getMagnetWorldPos();
      const plateY = mp.y + 42;
      let heldLoad = 0;
      let heldCount = 0;
      for (const s of this.scraps) {
        if (s.attached) {
          heldLoad += s.spec.requiredForce;
          heldCount++;
        }
      }
      if (this.magnet.powerOn && heldLoad > this.magnet.forceNewtons) {
        for (const s of this.scraps) {
          if (s.attached) {
            s.attached = false;
            s.vy = 25;
            this.spawnFloatingText(s.x, s.y - 30, "TOO HEAVY!", "#ff9f43");
          }
        }
        heldLoad = 0;
        heldCount = 0;
      }
      let closestHover = null;
      let closestDist = 135;
      for (const s of this.scraps) {
        if (s.hintCooldown > 0) s.hintCooldown -= dt;
        if (s.shudderTimer > 0) s.shudderTimer -= dt;
        const dx = s.x - mp.x;
        const dy = s.y - plateY;
        const dist = Math.hypot(dx, dy);
        if (!s.attached && dist < closestDist) {
          closestDist = dist;
          closestHover = s;
        }
        if (!this.magnet.powerOn || s.attached || s.scored) continue;
        if (!s.spec.isMagnetic) {
          if (dist < 76 && s.hintCooldown <= 0) {
            s.hintCooldown = 2.4;
            this.spawnFloatingText(s.x, s.y - 36, "ALUMINUM (NON-MAGNETIC)", "#9ee7ff");
          }
          continue;
        }
        const pullRange = 98 + Math.min(48, this.magnet.forceNewtons / 65);
        if (dist < pullRange && heldCount < 2) {
          if (this.magnet.forceNewtons >= heldLoad + s.spec.requiredForce) {
            const pullStrength = 14;
            s.x += (mp.x - s.x) * Math.min(1, pullStrength * dt);
            s.y += (plateY + s.spec.hitHeight * 0.42 - s.y) * Math.min(1, pullStrength * dt);
            s.vx = 0;
            s.vy = 0;
            if (dist < 58) {
              s.attached = true;
              s.attachOffsetX = import_phaser3.default.Math.Clamp(s.x - mp.x, -26, 26);
              s.attachOffsetY = 40 + s.spec.hitHeight * 0.36;
              s.angle = 0;
              heldLoad += s.spec.requiredForce;
              heldCount++;
              this.audio.playSfx("metal_clank", s.spec.weightClass === "heavy" ? 0.72 : 0.52, s.spec.weightClass === "heavy" ? 0.8 : 1.05);
              this.emitSparks(mp.x, plateY, s.spec.weightClass === "heavy" ? 16 : 9, 16765065);
              if (s.spec.weightClass === "heavy") {
                this.triggerShake(6.5, 0.22);
                triggerHaptic(26);
              } else {
                this.triggerShake(2.5, 0.12);
                triggerHaptic(12);
              }
            }
          } else if (dist < 94) {
            s.shudderTimer = 0.12;
            if (s.hintCooldown <= 0) {
              s.hintCooldown = 2;
              const tip = this.magnet.core === "air" && s.spec.requiredForce > 950 ? `NEED ${s.spec.requiredForce}N \u2014 USE IRON CORE!` : `NEED ${s.spec.requiredForce}N (BOOST N or I)`;
              this.spawnFloatingText(s.x, s.y - 44, tip, "#ff9f43");
              this.emitSparks(s.x, s.y - 16, 4, 16752451);
            }
          }
        }
      }
      if (closestHover && this.screen === "playing") {
        const label = closestHover.spec.isMagnetic ? `${closestHover.spec.label.toUpperCase()} \u2022 ${closestHover.spec.requiredForce}N` : `${closestHover.spec.label.toUpperCase()} \u2022 NON-MAG`;
        const col = closestHover.spec.isMagnetic ? this.magnet.forceNewtons >= closestHover.spec.requiredForce ? "#7ee787" : "#ffbe55" : "#9ee7ff";
        this.hoverTagText.setText(label).setColor(col).setPosition(closestHover.x, closestHover.y - 52).setVisible(true);
        const tw = this.hoverTagText.width + 14;
        const th = this.hoverTagText.height + 6;
        this.hoverTagBg.clear();
        this.hoverTagBg.fillStyle(1054239, 0.88);
        this.hoverTagBg.fillRoundedRect(closestHover.x - tw / 2, closestHover.y - 52 - th / 2, tw, th, 5);
        this.hoverTagBg.lineStyle(1.5, closestHover.spec.isMagnetic ? 14714427 : 6797288, 0.9);
        this.hoverTagBg.strokeRoundedRect(closestHover.x - tw / 2, closestHover.y - 52 - th / 2, tw, th, 5);
        this.hoverTagBg.setVisible(true);
      } else {
        this.hoverTagBg.setVisible(false);
        this.hoverTagText.setVisible(false);
      }
    }
    updateScrapPhysics(dt) {
      const mp = this.getMagnetWorldPos();
      for (let i = this.scraps.length - 1; i >= 0; i--) {
        const s = this.scraps[i];
        if (s.attached) {
          s.x = mp.x + s.attachOffsetX;
          s.y = mp.y + s.attachOffsetY;
          s.sprite.setPosition(s.x, s.y).setRotation(this.magnetSway * 0.65);
          continue;
        }
        s.vy += 880 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= Math.pow(0.18, dt);
        if (!s.scored && Math.abs(s.x - SMELTER_X) < SMELTER_MOUTH_HALF_W && s.y >= SMELTER_MOUTH_Y - 10 && s.y <= FLOOR_Y - 20 && s.vy > 0) {
          s.scored = true;
          this.handleSmelterDrop(s);
          s.sprite.destroy();
          this.scraps.splice(i, 1);
          continue;
        }
        const smelterLeftWall = SMELTER_X - 116;
        if (s.y > SMELTER_MOUTH_Y + 14 && s.x > smelterLeftWall - s.spec.hitWidth * 0.45 && s.x < SMELTER_X - SMELTER_MOUTH_HALF_W) {
          s.x = smelterLeftWall - s.spec.hitWidth * 0.45;
          s.vx = -Math.abs(s.vx) * 0.4;
        }
        const floorLimit = FLOOR_Y - s.spec.hitHeight * 0.45;
        if (s.y > floorLimit) {
          s.y = floorLimit;
          if (Math.abs(s.vy) > 130) {
            s.vy = -s.vy * 0.22;
          } else {
            s.vy = 0;
          }
        }
        s.x = import_phaser3.default.Math.Clamp(s.x, 76, WORLD_W - 76);
        const jitterX = s.shudderTimer > 0 ? (Math.random() - 0.5) * 6 : 0;
        s.sprite.setPosition(s.x + jitterX, s.y).setAngle(s.angle);
      }
    }
    handleSmelterDrop(s) {
      if (s.spec.isMagnetic) {
        this.addScore(s.spec.points);
        this.sortedCount++;
        this.audio.playSfx("smelter_drop", 0.65);
        this.emitSparks(SMELTER_X, SMELTER_MOUTH_Y + 6, 22, 16756290, 240);
        this.triggerShake(s.spec.weightClass === "heavy" ? 7 : 4, 0.2);
        triggerHaptic(22);
        this.spawnFloatingText(SMELTER_X, SMELTER_MOUTH_Y - 26, `+${s.spec.points} STEEL SORTED!`, "#7ee787");
        if (this.sortedCount >= this.quota) {
          this.advanceShift();
        }
      } else {
        this.addScore(s.spec.points);
        this.lives = Math.max(0, this.lives - 1);
        this.audio.playSfx("smelter_bad", 0.7);
        this.emitSparks(SMELTER_X, SMELTER_MOUTH_Y + 6, 18, 16734558, 220);
        this.triggerShake(8, 0.26);
        triggerHaptic(35);
        this.spawnFloatingText(SMELTER_X, SMELTER_MOUTH_Y - 26, "ALUMINUM CONTAMINATION!", "#ff6b6b");
        if (this.lives <= 0) {
          this.triggerGameOver("SMELTER CONTAMINATED BY ALUMINUM");
        }
      }
    }
    advanceShift() {
      this.shift++;
      this.sortedCount = 0;
      this.quota = 3 + this.shift;
      this.timeRemaining = Math.min(95, this.timeRemaining + 38);
      this.addScore(250);
      this.audio.playSfx("wave_clear", 0.65);
      this.hud.showBanner(`SHIFT ${this.shift} STARTED! +250 BONUS  \u2022  QUOTA: ${this.quota} STEEL`, "#7ee787", 2.8);
      this.spawnShiftScrap(this.shift);
    }
    updateRustBots(dt) {
      const mp = this.getMagnetWorldPos();
      for (let i = this.rustBots.length - 1; i >= 0; i--) {
        const bot = this.rustBots[i];
        if (bot.state === "swatted") {
          bot.timer -= dt;
          bot.x += bot.vx * dt;
          bot.y -= 90 * dt;
          bot.sprite.setPosition(bot.x, bot.y).setAngle(bot.sprite.angle - 380 * dt);
          if (bot.timer <= 0 || bot.x < -120) {
            bot.sprite.destroy();
            bot.payload?.destroy();
            this.rustBots.splice(i, 1);
          }
          continue;
        }
        const distToMag = Math.hypot(mp.x - bot.x, mp.y - (bot.y - 36));
        if (distToMag < 76) {
          this.swatRustBot(bot);
          continue;
        }
        if (bot.state === "scurry") {
          bot.x += bot.vx * dt;
          bot.sprite.setPosition(bot.x, bot.y);
          if (bot.payload) {
            bot.payload.setPosition(bot.x + 28, bot.y - 50 + Math.sin(this.elapsedTime * 14) * 3);
          }
          if (bot.x >= bot.targetX) {
            bot.state = "depositing";
            bot.timer = 0.55;
          }
        } else if (bot.state === "depositing") {
          bot.timer -= dt;
          if (bot.timer <= 0) {
            if (bot.payload) {
              bot.payload.destroy();
              bot.payload = null;
            }
            const badAlum = this.spawnScrapPiece("aluminum_scrap", SMELTER_X, SMELTER_MOUTH_Y - 40);
            badAlum.vy = 180;
            bot.state = "swatted";
            bot.vx = -220;
            bot.timer = 0.9;
          }
        }
      }
    }
    updateSparks(dt) {
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }
    renderDynamicVisuals() {
      const mp = this.getMagnetWorldPos();
      this.trolleySprite.setPosition(this.trolleyX, RAIL_Y + 12);
      this.magnetContainer.setPosition(mp.x, mp.y).setRotation(this.magnetSway);
      this.cableGfx.clear();
      this.cableGfx.lineStyle(5, 1120032, 1);
      this.cableGfx.lineBetween(this.trolleyX, RAIL_Y + 26, mp.x, mp.y - 34);
      this.cableGfx.lineStyle(2.5, 9281461, 1);
      this.cableGfx.lineBetween(this.trolleyX, RAIL_Y + 26, mp.x, mp.y - 34);
      this.coilGlowGfx.clear();
      if (this.magnet.powerOn && !this.magnet.overheated) {
        const intensity = import_phaser3.default.Math.Clamp(this.magnet.forceNewtons / 3200, 0.18, 1);
        const pulse = 0.78 + 0.22 * Math.sin(this.elapsedTime * (10 + intensity * 14));
        const alpha = (0.28 + intensity * 0.55) * pulse;
        this.coilGlowGfx.fillStyle(16747563, alpha);
        this.coilGlowGfx.fillRoundedRect(-36, -6, 72, 28, 10);
        this.coilGlowGfx.lineStyle(2.5, 16769689, alpha * 0.95);
        this.coilGlowGfx.strokeRoundedRect(-38, -8, 76, 32, 10);
      }
      this.coreBadgeGfx.clear();
      if (this.magnet.core === "iron") {
        this.coreBadgeGfx.fillStyle(14248735, 0.95);
        this.coreBadgeGfx.fillRoundedRect(-14, 24, 28, 10, 3);
        this.coreBadgeGfx.lineStyle(1.5, 16765065, 1);
        this.coreBadgeGfx.strokeRoundedRect(-14, 24, 28, 10, 3);
      } else {
        this.coreBadgeGfx.lineStyle(1.5, 8186111, 0.85);
        this.coreBadgeGfx.strokeRoundedRect(-14, 24, 28, 10, 3);
      }
      this.fieldGfx.clear();
      if (this.magnet.powerOn && !this.magnet.overheated) {
        const norm = import_phaser3.default.Math.Clamp(this.magnet.forceNewtons / 3500, 0.15, 1);
        const maxR = 64 + norm * 56;
        const ringCount = 3;
        const fieldColor = this.magnet.core === "iron" ? 16755021 : 6804735;
        for (let r = 0; r < ringCount; r++) {
          const phase = (this.elapsedTime * 1.8 + r / ringCount) % 1;
          const radius = 26 + phase * maxR;
          const alpha = (1 - phase) * (0.35 + norm * 0.4);
          this.fieldGfx.lineStyle(2.5, fieldColor, alpha);
          this.fieldGfx.beginPath();
          this.fieldGfx.arc(mp.x, mp.y + 38, radius, 0.18 * Math.PI, 0.82 * Math.PI, false);
          this.fieldGfx.strokePath();
        }
      }
      this.sparksGfx.clear();
      for (const p of this.sparks) {
        const a = import_phaser3.default.Math.Clamp(p.life / p.maxLife, 0, 1);
        this.sparksGfx.fillStyle(p.color, a);
        this.sparksGfx.fillCircle(p.x, p.y, p.size * (0.4 + 0.6 * a));
      }
    }
    triggerGameOver(reason) {
      this.screen = "gameover";
      this.gameOverReason = reason;
      this.magnet.powerOn = false;
      this.releaseAllHeldScrap();
      this.audio.updateMagnetHum(false, 0);
      this.audio.playSfx("overheat", 0.65);
      if (this.score > this.highScore) {
        this.highScore = this.score;
        void saveHighScore(this.highScore);
      }
      this.syncWindowState();
    }
    buildStateSnapshot() {
      const mp = this.getMagnetWorldPos();
      const holdingCount = this.scraps.filter((s) => s.attached).length;
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        lives: this.lives,
        shift: this.shift,
        sortedCount: this.sortedCount,
        quota: this.quota,
        timeRemaining: Math.round(this.timeRemaining * 10) / 10,
        rustBotsSwatted: this.rustBotsSwatted,
        scrapCount: this.scraps.length,
        activeRustBots: this.rustBots.filter((b) => b.state !== "swatted").length,
        player: {
          trolleyX: Math.round(this.trolleyX),
          cableLength: Math.round(this.cableLength),
          magnetX: Math.round(mp.x),
          magnetY: Math.round(mp.y),
          powerOn: this.magnet.powerOn,
          turns: this.magnet.turns,
          current: this.magnet.current,
          core: this.magnet.core,
          forceNewtons: this.magnet.forceNewtons,
          battery: Math.round(this.magnet.battery),
          heat: Math.round(this.magnet.heat),
          overheated: this.magnet.overheated,
          holdingCount
        }
      };
    }
    syncWindowState() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
    registerWindowHandle() {
      window.game = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => {
          const step = 1 / 60;
          const count = Math.max(1, Math.round(seconds / step));
          for (let i = 0; i < count; i++) {
            this.stepSimulation(step);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startGame: () => {
          this.startGame();
        },
        setMagnetParams: (params) => {
          if (typeof params.turns === "number") {
            this.magnet.turns = import_phaser3.default.Math.Clamp(params.turns, TURNS_MIN, TURNS_MAX);
          }
          if (typeof params.current === "number") {
            this.magnet.current = import_phaser3.default.Math.Clamp(params.current, CURRENT_MIN, CURRENT_MAX);
          }
          if (params.core === "air" || params.core === "iron") {
            this.magnet.core = params.core;
          }
          this.magnet.forceNewtons = computeMagneticForce(this.magnet.turns, this.magnet.current, this.magnet.core);
          if (typeof params.powerOn === "boolean") {
            this.togglePower(params.powerOn);
          }
          this.syncWindowState();
        }
      };
    }
  };

  // src/main.ts
  function bootGame() {
    const parent = document.getElementById("game-root") || document.body;
    const config = {
      type: import_phaser4.default.AUTO,
      parent,
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      backgroundColor: "#12171f",
      scale: {
        mode: import_phaser4.default.Scale.RESIZE,
        autoCenter: import_phaser4.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [ScrapyardScene]
    };
    const game = new import_phaser4.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
      });
    }
  }
  bootGame();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTB6UWRTUy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvU2NyYXB5YXJkU2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9odWQudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9waHlzaWNzLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNjcmFweWFyZFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvU2NyYXB5YXJkU2NlbmUnO1xuXG5mdW5jdGlvbiBib290R2FtZSgpOiB2b2lkIHtcbiAgY29uc3QgcGFyZW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtcm9vdCcpIHx8IGRvY3VtZW50LmJvZHk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudCxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGggfHwgMTI4MCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjAsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzEyMTcxZicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW1NjcmFweWFyZFNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gR3JhY2VmdWwgV2ViR0wgY29udGV4dCBsb3NzIHJlY292ZXJ5XG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXZlbnQpID0+IHtcbiAgICAgIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn1cblxuYm9vdEdhbWUoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb0NvbnRyb2xsZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBTY3JhcHlhcmRIdWQgfSBmcm9tICcuLi9odWQnO1xuaW1wb3J0IHtcbiAgY29tcHV0ZU1hZ25ldGljRm9yY2UsXG4gIGNyZWF0ZUluaXRpYWxNYWduZXRTdGF0ZSxcbiAgQ1VSUkVOVF9NQVgsXG4gIENVUlJFTlRfTUlOLFxuICBTQ1JBUF9TUEVDUyxcbiAgc3RlcE1hZ25ldFRoZXJtYWwsXG4gIFRVUk5TX01BWCxcbiAgVFVSTlNfTUlOLFxufSBmcm9tICcuLi9waHlzaWNzJztcbmltcG9ydCB7IGxvYWRIaWdoU2NvcmUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVIaWdoU2NvcmUsIHRyaWdnZXJIYXB0aWMgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBDb3JlTWF0ZXJpYWwsIEdhbWVTY3JlZW4sIEdhbWVTdGF0ZVNuYXBzaG90LCBNYWduZXRTdGF0ZSwgU2NyYXBLaW5kLCBTY3JhcFNwZWMgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFdPUkxEX1cgPSAxMjgwO1xuY29uc3QgV09STERfSCA9IDYwMDtcbmNvbnN0IFJBSUxfWSA9IDM0O1xuY29uc3QgRkxPT1JfWSA9IDU1NjtcbmNvbnN0IE1JTl9UUk9MTEVZX1ggPSA5NjtcbmNvbnN0IE1BWF9UUk9MTEVZX1ggPSAxMTY0O1xuY29uc3QgTUlOX0NBQkxFID0gNTY7XG5jb25zdCBNQVhfQ0FCTEUgPSA0MjQ7XG5cbmNvbnN0IFNNRUxURVJfWCA9IDEwOTY7XG5jb25zdCBTTUVMVEVSX01PVVRIX1kgPSAzOTg7XG5jb25zdCBTTUVMVEVSX01PVVRIX0hBTEZfVyA9IDg2O1xuXG5pbnRlcmZhY2UgU2NyYXBFbnRpdHkge1xuICBpZDogbnVtYmVyO1xuICBzcGVjOiBTY3JhcFNwZWM7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYW5nbGU6IG51bWJlcjtcbiAgYXR0YWNoZWQ6IGJvb2xlYW47XG4gIGF0dGFjaE9mZnNldFg6IG51bWJlcjtcbiAgYXR0YWNoT2Zmc2V0WTogbnVtYmVyO1xuICBzaHVkZGVyVGltZXI6IG51bWJlcjtcbiAgaGludENvb2xkb3duOiBudW1iZXI7XG4gIHNjb3JlZDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIFJ1c3RCb3RFbnRpdHkge1xuICBpZDogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHBheWxvYWQ6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IG51bGw7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICBzdGF0ZTogJ3NjdXJyeScgfCAnZGVwb3NpdGluZycgfCAnc3dhdHRlZCc7XG4gIHRhcmdldFg6IG51bWJlcjtcbiAgdGltZXI6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNwYXJrUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgZ3Jhdml0eTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgU2NyYXB5YXJkU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9Db250cm9sbGVyO1xuICBwcml2YXRlIGh1ZCE6IFNjcmFweWFyZEh1ZDtcblxuICAvLyBXb3JsZCBoaWVyYXJjaHlcbiAgcHJpdmF0ZSBiZ0NvdmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHdvcmxkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByYWlsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNhYmxlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZpZWxkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNwYXJrc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBob3ZlclRhZ0JnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhvdmVyVGFnVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgdHJvbGxleVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtYWduZXRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG1hZ25ldFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjb2lsR2xvd0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjb3JlQmFkZ2VHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc21lbHRlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzbWVsdGVyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBMYXlvdXQgdHJhbnNmb3JtXG4gIHByaXZhdGUgd29ybGRYID0gMDtcbiAgcHJpdmF0ZSB3b3JsZFkgPSA1NjtcbiAgcHJpdmF0ZSB3b3JsZFNjYWxlID0gMTtcbiAgcHJpdmF0ZSBzaGFrZVRpbWUgPSAwO1xuICBwcml2YXRlIHNoYWtlSW50ZW5zaXR5ID0gMDtcblxuICAvLyBTaW11bGF0aW9uIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgc2hpZnQgPSAxO1xuICBwcml2YXRlIHNvcnRlZENvdW50ID0gMDtcbiAgcHJpdmF0ZSBxdW90YSA9IDQ7XG4gIHByaXZhdGUgdGltZVJlbWFpbmluZyA9IDkwO1xuICBwcml2YXRlIHJ1c3RCb3RzU3dhdHRlZCA9IDA7XG4gIHByaXZhdGUgZ2FtZU92ZXJSZWFzb24gPSAnJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBDcmFuZSBzdGF0ZVxuICBwcml2YXRlIHRyb2xsZXlYID0gNDYwO1xuICBwcml2YXRlIHRyb2xsZXlWeCA9IDA7XG4gIHByaXZhdGUgY2FibGVMZW5ndGggPSAxNTA7XG4gIHByaXZhdGUgbWFnbmV0U3dheSA9IDA7XG4gIHByaXZhdGUgbWFnbmV0U3dheVZlbCA9IDA7XG4gIHByaXZhdGUgdGFyZ2V0UG9pbnRlckFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHRhcmdldFdvcmxkWCA9IDQ2MDtcbiAgcHJpdmF0ZSB0YXJnZXRXb3JsZFkgPSAyMjA7XG4gIHByaXZhdGUgbWFnbmV0OiBNYWduZXRTdGF0ZSA9IGNyZWF0ZUluaXRpYWxNYWduZXRTdGF0ZSgpO1xuXG4gIC8vIEVudGl0aWVzXG4gIHByaXZhdGUgbmV4dEVudGl0eUlkID0gMTtcbiAgcHJpdmF0ZSBzY3JhcHM6IFNjcmFwRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBydXN0Qm90czogUnVzdEJvdEVudGl0eVtdID0gW107XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBydXN0Qm90U3Bhd25UaW1lciA9IDcuNTtcbiAgcHJpdmF0ZSBlbWJlclRpbWVyID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkVGltZSA9IDA7XG4gIHByaXZhdGUgaGFzU2N1cnJ5QW5pbSA9IGZhbHNlO1xuICBwcml2YXRlIGhhc0h1cnRBbmltID0gZmFsc2U7XG5cbiAgLy8gSW5wdXRcbiAgcHJpdmF0ZSBrZXlzIToge1xuICAgIGxlZnQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgcmlnaHQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgdXA6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZG93bjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgdzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNwYWNlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB6OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgeDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZFBvd2VyID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRDb3JlID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSB1bnN1YkF1dG9TYXZlPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnU2NyYXB5YXJkU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzY3JhcHlhcmRfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NjcmFweWFyZF9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NyYW5lX3Ryb2xsZXknLCAnYXNzZXRzL3Nwcml0ZXMvY3JhbmVfdHJvbGxleS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2VsZWN0cm9tYWduZXQnLCAnYXNzZXRzL3Nwcml0ZXMvZWxlY3Ryb21hZ25ldC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NtZWx0ZXJfYmluJywgJ2Fzc2V0cy9zcHJpdGVzL3NtZWx0ZXJfYmluLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RlZWxfYm9sdCcsICdhc3NldHMvc3ByaXRlcy9zdGVlbF9ib2x0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RlZWxfcGxhdGUnLCAnYXNzZXRzL3Nwcml0ZXMvc3RlZWxfcGxhdGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGVlbF9naXJkZXInLCAnYXNzZXRzL3Nwcml0ZXMvc3RlZWxfZ2lyZGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYWx1bWludW1fc2NyYXAnLCAnYXNzZXRzL3Nwcml0ZXMvYWx1bWludW1fc2NyYXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhbHVtaW51bV9mcmFtZScsICdhc3NldHMvc3ByaXRlcy9hbHVtaW51bV9mcmFtZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3J1c3RfYm90JywgJ2Fzc2V0cy9zcHJpdGVzL3J1c3RfYm90LnBuZycpO1xuXG4gICAgLy8gTG9hZCBhbmltYXRlZCBydXN0LWJvdCBwYWNrcyAoaWdub3JlIG1pc3NpbmcgZ3JhY2VmdWxseSBpZiBub3QgZ2VuZXJhdGVkKVxuICAgIHRoaXMubG9hZC5wYWNrKCdydXN0X2JvdF9zY3VycnlfcGFjaycsICdhc3NldHMvcnVzdF9ib3Rfc2N1cnJ5L3BhY2suanNvbicpO1xuICAgIHRoaXMubG9hZC5wYWNrKCdydXN0X2JvdF9odXJ0X3BhY2snLCAnYXNzZXRzL3J1c3RfYm90X2h1cnQvcGFjay5qc29uJyk7XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMubG9hZC5hdWRpbygnYmdtJywgJ2Fzc2V0cy9hdWRpby9zY3JhcHlhcmRfYmdtLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnY29udGFjdG9yX29uJywgJ2Fzc2V0cy9hdWRpby9jb250YWN0b3Jfb24ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdjb250YWN0b3Jfb2ZmJywgJ2Fzc2V0cy9hdWRpby9jb250YWN0b3Jfb2ZmLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnbWFnX2h1bScsICdhc3NldHMvYXVkaW8vbWFnX2h1bS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ21ldGFsX2NsYW5rJywgJ2Fzc2V0cy9hdWRpby9tZXRhbF9jbGFuay53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NtZWx0ZXJfZHJvcCcsICdhc3NldHMvYXVkaW8vc21lbHRlcl9kcm9wLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc21lbHRlcl9iYWQnLCAnYXNzZXRzL2F1ZGlvL3NtZWx0ZXJfYmFkLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnb3ZlcmhlYXQnLCAnYXNzZXRzL2F1ZGlvL292ZXJoZWF0LndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygncnVzdGJvdF96YXAnLCAnYXNzZXRzL2F1ZGlvL3J1c3Rib3RfemFwLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygndWlfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnd2F2ZV9jbGVhcicsICdhc3NldHMvYXVkaW8vd2F2ZV9jbGVhci53YXYnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgc2luZ2xldG9uIHNjZW5lIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLnNjcmFwcyA9IFtdO1xuICAgIHRoaXMucnVzdEJvdHMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMubmV4dEVudGl0eUlkID0gMTtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5zaGlmdCA9IDE7XG4gICAgdGhpcy5zb3J0ZWRDb3VudCA9IDA7XG4gICAgdGhpcy5xdW90YSA9IDQ7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gOTA7XG4gICAgdGhpcy5ydXN0Qm90c1N3YXR0ZWQgPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy50cm9sbGV5WCA9IDQ2MDtcbiAgICB0aGlzLnRyb2xsZXlWeCA9IDA7XG4gICAgdGhpcy5jYWJsZUxlbmd0aCA9IDE1MDtcbiAgICB0aGlzLm1hZ25ldFN3YXkgPSAwO1xuICAgIHRoaXMubWFnbmV0U3dheVZlbCA9IDA7XG4gICAgdGhpcy50YXJnZXRQb2ludGVyQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy50YXJnZXRXb3JsZFggPSA0NjA7XG4gICAgdGhpcy50YXJnZXRXb3JsZFkgPSAyMjA7XG4gICAgdGhpcy5tYWduZXQgPSBjcmVhdGVJbml0aWFsTWFnbmV0U3RhdGUoKTtcblxuICAgIHRoaXMuaGFzU2N1cnJ5QW5pbSA9IHRoaXMuYW5pbXMuZXhpc3RzKCdydXN0X2JvdF9zY3VycnknKTtcbiAgICB0aGlzLmhhc0h1cnRBbmltID0gdGhpcy5hbmltcy5leGlzdHMoJ3J1c3RfYm90X2h1cnQnKTtcblxuICAgIHRoaXMuYXVkaW8gPSBuZXcgQXVkaW9Db250cm9sbGVyKHRoaXMpO1xuXG4gICAgLy8gQmFja2dyb3VuZCBpbWFnZSBzdHJldGNoZWQgdG8gY292ZXIgdmlld3BvcnQgYmVoaW5kIHdvcmxkXG4gICAgdGhpcy5iZ0NvdmVyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NjcmFweWFyZF9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBXb3JsZCBjb250YWluZXIgc2NhbGVkIHVuaWZvcm1seSBpbnRvIHRoZSBwbGF5YWJsZSBiYW5kXG4gICAgdGhpcy53b3JsZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLnJhaWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZmllbGRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuY2FibGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc3BhcmtzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIERyYXcgb3ZlcmhlYWQgc3RlZWwgZ2FudHJ5IHJhaWwgKyBzY3JhcCBmbG9vciB0cmltXG4gICAgdGhpcy5kcmF3U3RhdGljWWFyZFN0cnVjdHVyZSgpO1xuXG4gICAgLy8gU21lbHRlciBiaW4gb24gdGhlIHJpZ2h0XG4gICAgdGhpcy5zbWVsdGVyU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShTTUVMVEVSX1gsIEZMT09SX1kgKyA2LCAnc21lbHRlcl9iaW4nKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEuMClcbiAgICAgIC5zZXRTY2FsZSgwLjQ5KTtcblxuICAgIHRoaXMuc21lbHRlckxhYmVsID0gdGhpcy5hZGQudGV4dChTTUVMVEVSX1gsIEZMT09SX1kgLSAzNCwgJ1NURUVMIFNNRUxURVInLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmY2Y3ZCcsXG4gICAgICBzdHJva2U6ICcjMTIxNzFmJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgLy8gQ3JhbmUgdHJvbGxleVxuICAgIHRoaXMudHJvbGxleVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UodGhpcy50cm9sbGV5WCwgUkFJTF9ZICsgMTIsICdjcmFuZV90cm9sbGV5JylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjQpXG4gICAgICAuc2V0U2NhbGUoMC40MCk7XG5cbiAgICAvLyBIYW5naW5nIGVsZWN0cm9tYWduZXQgYXNzZW1ibHlcbiAgICB0aGlzLm1hZ25ldENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih0aGlzLnRyb2xsZXlYLCBSQUlMX1kgKyB0aGlzLmNhYmxlTGVuZ3RoKTtcbiAgICB0aGlzLm1hZ25ldFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2VsZWN0cm9tYWduZXQnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNDIpXG4gICAgICAuc2V0U2NhbGUoMC40NCk7XG4gICAgdGhpcy5jb2lsR2xvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5jb3JlQmFkZ2VHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubWFnbmV0Q29udGFpbmVyLmFkZChbdGhpcy5tYWduZXRTcHJpdGUsIHRoaXMuY29pbEdsb3dHZngsIHRoaXMuY29yZUJhZGdlR2Z4XSk7XG5cbiAgICAvLyBEaWVnZXRpYyBob3ZlciBpbnNwZWN0aW9uIHRhZyBuZWFyIG1hZ25ldFxuICAgIHRoaXMuaG92ZXJUYWdCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5ob3ZlclRhZ1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZjRkNicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmhvdmVyVGFnQmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5ob3ZlclRhZ1RleHQuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLnJhaWxHZngsXG4gICAgICB0aGlzLnNtZWx0ZXJTcHJpdGUsXG4gICAgICB0aGlzLnNtZWx0ZXJMYWJlbCxcbiAgICAgIHRoaXMuZmllbGRHZngsXG4gICAgICB0aGlzLmNhYmxlR2Z4LFxuICAgICAgdGhpcy50cm9sbGV5U3ByaXRlLFxuICAgICAgdGhpcy5tYWduZXRDb250YWluZXIsXG4gICAgICB0aGlzLnNwYXJrc0dmeCxcbiAgICAgIHRoaXMuaG92ZXJUYWdCZyxcbiAgICAgIHRoaXMuaG92ZXJUYWdUZXh0LFxuICAgIF0pO1xuXG4gICAgLy8gSFVEXG4gICAgdGhpcy5odWQgPSBuZXcgU2NyYXB5YXJkSHVkKHRoaXMsIHtcbiAgICAgIG9uQWRqdXN0VHVybnM6IChkZWx0YSkgPT4gdGhpcy5hZGp1c3RUdXJucyhkZWx0YSksXG4gICAgICBvbkFkanVzdEN1cnJlbnQ6IChkZWx0YSkgPT4gdGhpcy5hZGp1c3RDdXJyZW50KGRlbHRhKSxcbiAgICAgIG9uVG9nZ2xlQ29yZTogKCkgPT4gdGhpcy50b2dnbGVDb3JlKCksXG4gICAgICBvblRvZ2dsZVBvd2VyOiAoKSA9PiB0aGlzLnRvZ2dsZVBvd2VyKCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIH0sXG4gICAgICBvblN0YXJ0R2FtZTogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uUmVzdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgfSk7XG5cbiAgICAvLyBTcGF3biBpbml0aWFsIGxpdmUgc2hvd2Nhc2Ugc2NyYXAgcGlsZSBzbyB0aGUgdGl0bGUgc2NyZWVuIHNpdHMgb3ZlciBhbiBhY3RpdmUgc2NyYXB5YXJkXG4gICAgdGhpcy5zcGF3blNoaWZ0U2NyYXAoMSk7XG5cbiAgICAvLyBJbnB1dCBzZXR1cFxuICAgIHRoaXMuc2V0dXBJbnB1dHMoKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy5oYW5kbGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgLy8gQXN5bmMgaGlnaCBzY29yZSBoeWRyYXRpb24gKG5vbi1ibG9ja2luZylcbiAgICB2b2lkIGxvYWRIaWdoU2NvcmUoKS50aGVuKChocykgPT4ge1xuICAgICAgaWYgKGhzID4gdGhpcy5oaWdoU2NvcmUpIHRoaXMuaGlnaFNjb3JlID0gaHM7XG4gICAgfSk7XG4gICAgdGhpcy51bnN1YkF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLmhpZ2hTY29yZSk7XG5cbiAgICAvLyBSZWdpc3RlciBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcblxuICAgIC8vIENsZWFuIHRlYXJkb3duXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgfVxuICAgICAgdGhpcy51bnN1YkF1dG9TYXZlPy4oKTtcbiAgICAgIHRoaXMuYXVkaW8uZGVzdHJveSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhdGljWWFyZFN0cnVjdHVyZSgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5yYWlsR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIE92ZXJoZWFkIGdhbnRyeSBJLWJlYW1cbiAgICBnLmZpbGxTdHlsZSgweDFmMjgzNSwgMSk7XG4gICAgZy5maWxsUmVjdCgyNCwgUkFJTF9ZIC0gMTQsIFdPUkxEX1cgLSA0OCwgMjIpO1xuICAgIGcuZmlsbFN0eWxlKDB4M2E0YTYxLCAxKTtcbiAgICBnLmZpbGxSZWN0KDI0LCBSQUlMX1kgLSAxNiwgV09STERfVyAtIDQ4LCA1KTtcbiAgICBnLmZpbGxSZWN0KDI0LCBSQUlMX1kgKyA1LCBXT1JMRF9XIC0gNDgsIDUpO1xuICAgIC8vIEhhemFyZCBzdHJpcGVzIG9uIGdhbnRyeSBlbmQtc3RvcHNcbiAgICBnLmZpbGxTdHlsZSgweGU4YTgzOCwgMSk7XG4gICAgZy5maWxsUmVjdCgyNCwgUkFJTF9ZIC0gMTYsIDI2LCAyNik7XG4gICAgZy5maWxsUmVjdChXT1JMRF9XIC0gNTAsIFJBSUxfWSAtIDE2LCAyNiwgMjYpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4MGUxMzFhLCAxKTtcbiAgICBnLnN0cm9rZVJlY3QoMjQsIFJBSUxfWSAtIDE2LCBXT1JMRF9XIC0gNDgsIDI2KTtcblxuICAgIC8vIENvbmNyZXRlIHNjcmFweWFyZCBmbG9vciBkZWNrIGxpbmUgJiBzb3J0aW5nIHpvbmUgbWFya2luZ3NcbiAgICBnLmZpbGxTdHlsZSgweDFjMjMyZCwgMC45Mik7XG4gICAgZy5maWxsUmVjdCgwLCBGTE9PUl9ZLCBXT1JMRF9XLCBXT1JMRF9IIC0gRkxPT1JfWSArIDQwKTtcbiAgICBnLmxpbmVTdHlsZSgzLCAweDUyNjU3ZCwgMSk7XG4gICAgZy5saW5lQmV0d2VlbigwLCBGTE9PUl9ZLCBXT1JMRF9XLCBGTE9PUl9ZKTtcblxuICAgIC8vIFNjcmFwIGRyb3Agem9uZSBoYXphcmQgc3RyaXAgb24gbGVmdC1jZW50ZXJcbiAgICBnLmZpbGxTdHlsZSgweDI1MmYzZCwgMC45KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCg3MCwgRkxPT1JfWSArIDgsIDgyMCwgMjYsIDQpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHg2Mjc3OTEsIDAuNyk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCg3MCwgRkxPT1JfWSArIDgsIDgyMCwgMjYsIDQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0cygpOiB2b2lkIHtcbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ7XG4gICAgaWYgKGtiKSB7XG4gICAgICB0aGlzLmtleXMgPSB7XG4gICAgICAgIGxlZnQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTEVGVCksXG4gICAgICAgIHJpZ2h0OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlJJR0hUKSxcbiAgICAgICAgdXA6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVVApLFxuICAgICAgICBkb3duOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkRPV04pLFxuICAgICAgICBhOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBkOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgICB3OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBzOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgICBzcGFjZToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICAgIHE6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUSksXG4gICAgICAgIGU6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRSksXG4gICAgICAgIHo6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuWiksXG4gICAgICAgIGM6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQyksXG4gICAgICAgIHg6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuWCksXG4gICAgICB9O1xuXG4gICAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMudG9nZ2xlUG93ZXIoKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAga2Iub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBrYi5vbigna2V5ZG93bi1RJywgKCkgPT4gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmFkanVzdFR1cm5zKC0xMCkpO1xuICAgICAga2Iub24oJ2tleWRvd24tRScsICgpID0+IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5hZGp1c3RUdXJucygxMCkpO1xuICAgICAga2Iub24oJ2tleWRvd24tWicsICgpID0+IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5hZGp1c3RDdXJyZW50KC0xKSk7XG4gICAgICBrYi5vbigna2V5ZG93bi1DJywgKCkgPT4gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmFkanVzdEN1cnJlbnQoMSkpO1xuICAgICAga2Iub24oJ2tleWRvd24tWCcsICgpID0+IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy50b2dnbGVDb3JlKCkpO1xuICAgIH1cblxuICAgIC8vIFBvaW50ZXIgZHJhZyAvIHRhcCBvbiB0aGUgc2NyYXB5YXJkIHBsYXlmaWVsZFxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuaHVkLmlzUG9pbnRJbkh1ZChwb2ludGVyLngsIHBvaW50ZXIueSkpIHJldHVybjtcblxuICAgICAgY29uc3Qgd29ybGRQdCA9IHRoaXMuc2NyZWVuVG9Xb3JsZChwb2ludGVyLngsIHBvaW50ZXIueSk7XG5cbiAgICAgIC8vIENoZWNrIGRpcmVjdCB0YXAvY2xpY2sgb24gYW55IFJ1c3QtQm90IHRvIHN3YXQvemFwIGl0IGltbWVkaWF0ZWx5IVxuICAgICAgZm9yIChjb25zdCBib3Qgb2YgdGhpcy5ydXN0Qm90cykge1xuICAgICAgICBpZiAoYm90LnN0YXRlID09PSAnc3dhdHRlZCcpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkeCA9IHdvcmxkUHQueCAtIGJvdC54O1xuICAgICAgICBjb25zdCBkeSA9IHdvcmxkUHQueSAtIChib3QueSAtIDM4KTtcbiAgICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDw9IDU4ICogNTgpIHtcbiAgICAgICAgICB0aGlzLnN3YXRSdXN0Qm90KGJvdCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMudGFyZ2V0UG9pbnRlckFjdGl2ZSA9IHRydWU7XG4gICAgICB0aGlzLnRhcmdldFdvcmxkWCA9IFBoYXNlci5NYXRoLkNsYW1wKHdvcmxkUHQueCwgTUlOX1RST0xMRVlfWCwgTUFYX1RST0xMRVlfWCk7XG4gICAgICB0aGlzLnRhcmdldFdvcmxkWSA9IFBoYXNlci5NYXRoLkNsYW1wKHdvcmxkUHQueSwgUkFJTF9ZICsgTUlOX0NBQkxFLCBSQUlMX1kgKyBNQVhfQ0FCTEUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICFwb2ludGVyLmlzRG93bikgcmV0dXJuO1xuICAgICAgaWYgKCF0aGlzLnRhcmdldFBvaW50ZXJBY3RpdmUpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLmh1ZC5pc1BvaW50SW5IdWQocG9pbnRlci54LCBwb2ludGVyLnkpKSByZXR1cm47XG4gICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5zY3JlZW5Ub1dvcmxkKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMudGFyZ2V0V29ybGRYID0gUGhhc2VyLk1hdGguQ2xhbXAod29ybGRQdC54LCBNSU5fVFJPTExFWV9YLCBNQVhfVFJPTExFWV9YKTtcbiAgICAgIHRoaXMudGFyZ2V0V29ybGRZID0gUGhhc2VyLk1hdGguQ2xhbXAod29ybGRQdC55LCBSQUlMX1kgKyBNSU5fQ0FCTEUsIFJBSUxfWSArIE1BWF9DQUJMRSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLnRhcmdldFBvaW50ZXJBY3RpdmUgPSBmYWxzZTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2NyZWVuVG9Xb3JsZChzeDogbnVtYmVyLCBzeTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogKHN4IC0gdGhpcy53b3JsZFgpIC8gdGhpcy53b3JsZFNjYWxlLFxuICAgICAgeTogKHN5IC0gdGhpcy53b3JsZFkpIC8gdGhpcy53b3JsZFNjYWxlLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUxheW91dCh2dzogbnVtYmVyLCB2aDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5odWQubGF5b3V0KHZ3LCB2aCk7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIHNlYW1sZXNzbHlcbiAgICBjb25zdCBiZ1RleCA9IHRoaXMudGV4dHVyZXMuZ2V0KCdzY3JhcHlhcmRfYmcnKS5nZXRTb3VyY2VJbWFnZSgpO1xuICAgIGNvbnN0IGJnVyA9IGJnVGV4ID8gYmdUZXgud2lkdGggOiAyMDQ4O1xuICAgIGNvbnN0IGJnSCA9IGJnVGV4ID8gYmdUZXguaGVpZ2h0IDogMTAyNDtcbiAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgodncgLyBiZ1csIHZoIC8gYmdIKTtcbiAgICB0aGlzLmJnQ292ZXIuc2V0UG9zaXRpb24odncgKiAwLjUsIHZoICogMC41KS5zZXRTY2FsZShjb3ZlclNjYWxlKTtcblxuICAgIC8vIEZpdCAxMjgweDYwMCB3b3JsZCBjbGVhbmx5IGJldHdlZW4gdG9wIEhVRCBiYXIgYW5kIGJvdHRvbSBjb25zb2xlIGRlY2tcbiAgICBjb25zdCBwbGF5VG9wID0gdGhpcy5odWQudG9wQmFySGVpZ2h0O1xuICAgIGNvbnN0IHBsYXlIID0gTWF0aC5tYXgoMTYwLCB2aCAtIHRoaXMuaHVkLnRvcEJhckhlaWdodCAtIHRoaXMuaHVkLmJvdHRvbURlY2tIZWlnaHQpO1xuICAgIHRoaXMud29ybGRTY2FsZSA9IE1hdGgubWluKHZ3IC8gV09STERfVywgcGxheUggLyBXT1JMRF9IKTtcbiAgICB0aGlzLndvcmxkWCA9ICh2dyAtIFdPUkxEX1cgKiB0aGlzLndvcmxkU2NhbGUpICogMC41O1xuICAgIHRoaXMud29ybGRZID0gcGxheVRvcCArIChwbGF5SCAtIFdPUkxEX0ggKiB0aGlzLndvcmxkU2NhbGUpICogMC41O1xuXG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLndvcmxkWCwgdGhpcy53b3JsZFkpLnNldFNjYWxlKHRoaXMud29ybGRTY2FsZSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJywgMC42KTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuc2hpZnQgPSAxO1xuICAgIHRoaXMuc29ydGVkQ291bnQgPSAwO1xuICAgIHRoaXMucXVvdGEgPSA0O1xuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IDkwO1xuICAgIHRoaXMucnVzdEJvdHNTd2F0dGVkID0gMDtcbiAgICB0aGlzLmdhbWVPdmVyUmVhc29uID0gJyc7XG4gICAgdGhpcy50cm9sbGV5WCA9IDQ2MDtcbiAgICB0aGlzLnRyb2xsZXlWeCA9IDA7XG4gICAgdGhpcy5jYWJsZUxlbmd0aCA9IDE1MDtcbiAgICB0aGlzLm1hZ25ldFN3YXkgPSAwO1xuICAgIHRoaXMubWFnbmV0U3dheVZlbCA9IDA7XG4gICAgdGhpcy50YXJnZXRQb2ludGVyQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5tYWduZXQgPSBjcmVhdGVJbml0aWFsTWFnbmV0U3RhdGUoKTtcbiAgICB0aGlzLnJ1c3RCb3RTcGF3blRpbWVyID0gOC4wO1xuXG4gICAgdGhpcy5jbGVhckVudGl0aWVzKCk7XG4gICAgdGhpcy5zcGF3blNoaWZ0U2NyYXAoMSk7XG4gICAgdGhpcy5odWQuc2hvd0Jhbm5lcignU0hJRlQgMSBcdTIwMTQgU09SVCA0IFNURUVMIFBJRUNFUyBJTlRPIFNNRUxURVIhJywgJyNmZmJlNTUnLCAyLjYpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyRW50aXRpZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2NyYXBzKSB7XG4gICAgICBzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuc2NyYXBzID0gW107XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMucnVzdEJvdHMpIHtcbiAgICAgIGIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGIucGF5bG9hZD8uZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnJ1c3RCb3RzID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TaGlmdFNjcmFwKHNoaWZ0TnVtOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBSZW1vdmUgbGVmdG92ZXIgdW5zY29yZWQgYWx1bWludW0gaWYgcGlsZSBnZXRzIGNyb3dkZWRcbiAgICBpZiAodGhpcy5zY3JhcHMubGVuZ3RoID4gMTApIHtcbiAgICAgIGZvciAobGV0IGkgPSB0aGlzLnNjcmFwcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgICBpZiAoIXRoaXMuc2NyYXBzW2ldLnNwZWMuaXNNYWduZXRpYykge1xuICAgICAgICAgIHRoaXMuc2NyYXBzW2ldLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgICAgdGhpcy5zY3JhcHMuc3BsaWNlKGksIDEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQnVpbGQgYSBiYWxhbmNlZCBzaGlmdCBtaXg6IGJvbHRzLCBwbGF0ZXMsIGhlYXZ5IGdpcmRlcnMsIHBsdXMgYWx1bWludW0gZGVjb3lzXG4gICAgY29uc3Qgc3RlZWxOZWVkID0gTWF0aC5tYXgoNCwgMyArIHNoaWZ0TnVtKTtcbiAgICBjb25zdCBpdGVtczogU2NyYXBLaW5kW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZWVsTmVlZDsgaSsrKSB7XG4gICAgICBpZiAoaSA9PT0gc3RlZWxOZWVkIC0gMSB8fCAoc2hpZnROdW0gPj0gMiAmJiBpICUgMyA9PT0gMCkpIHtcbiAgICAgICAgaXRlbXMucHVzaCgnc3RlZWxfZ2lyZGVyJyk7XG4gICAgICB9IGVsc2UgaWYgKGkgJSAyID09PSAwKSB7XG4gICAgICAgIGl0ZW1zLnB1c2goJ3N0ZWVsX2JvbHQnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGl0ZW1zLnB1c2goJ3N0ZWVsX3BsYXRlJyk7XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IGFsdW1Db3VudCA9IE1hdGgubWluKDQsIDIgKyBNYXRoLmZsb29yKHNoaWZ0TnVtIC8gMikpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYWx1bUNvdW50OyBpKyspIHtcbiAgICAgIGl0ZW1zLnB1c2goaSAlIDIgPT09IDAgPyAnYWx1bWludW1fc2NyYXAnIDogJ2FsdW1pbnVtX2ZyYW1lJyk7XG4gICAgfVxuXG4gICAgLy8gU3ByZWFkIGNsZWFubHkgYWNyb3NzIHRoZSBzY3JhcHlhcmQgcGlsZSB6b25lICh4ID0gMTM1Li44MzUpXG4gICAgUGhhc2VyLlV0aWxzLkFycmF5LlNodWZmbGUoaXRlbXMpO1xuICAgIGNvbnN0IHNwYW4gPSA2OTA7XG4gICAgY29uc3Qgc3RlcCA9IHNwYW4gLyBNYXRoLm1heCgxLCBpdGVtcy5sZW5ndGgpO1xuXG4gICAgaXRlbXMuZm9yRWFjaCgoa2luZCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBiYXNlWCA9IDE0MCArIGlkeCAqIHN0ZXAgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0yMiwgMjIpO1xuICAgICAgY29uc3Qgc3RhcnRZID0gRkxPT1JfWSAtIDEyMCAtIFBoYXNlci5NYXRoLkJldHdlZW4oMCwgMTQwKTtcbiAgICAgIHRoaXMuc3Bhd25TY3JhcFBpZWNlKGtpbmQsIFBoYXNlci5NYXRoLkNsYW1wKGJhc2VYLCAxMTUsIDg0NSksIHN0YXJ0WSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU2NyYXBQaWVjZShraW5kOiBTY3JhcEtpbmQsIHg6IG51bWJlciwgeTogbnVtYmVyKTogU2NyYXBFbnRpdHkge1xuICAgIGNvbnN0IHNwZWMgPSBTQ1JBUF9TUEVDU1traW5kXTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHgsIHksIHNwZWMudGV4dHVyZSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0U2NhbGUoc3BlYy5zcHJpdGVTY2FsZSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoc3ByaXRlKTtcbiAgICAvLyBLZWVwIG1hZ25ldCwgc3BhcmtzLCBhbmQgaG92ZXIgdGFnIHJlbmRlcmVkIGFib3ZlIHNjcmFwXG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5icmluZ1RvVG9wKHRoaXMuZmllbGRHZngpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYnJpbmdUb1RvcCh0aGlzLmNhYmxlR2Z4KTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmJyaW5nVG9Ub3AodGhpcy50cm9sbGV5U3ByaXRlKTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmJyaW5nVG9Ub3AodGhpcy5tYWduZXRDb250YWluZXIpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYnJpbmdUb1RvcCh0aGlzLnNwYXJrc0dmeCk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5icmluZ1RvVG9wKHRoaXMuaG92ZXJUYWdCZyk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5icmluZ1RvVG9wKHRoaXMuaG92ZXJUYWdUZXh0KTtcblxuICAgIGNvbnN0IGVudGl0eTogU2NyYXBFbnRpdHkgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0RW50aXR5SWQrKyxcbiAgICAgIHNwZWMsXG4gICAgICBzcHJpdGUsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHZ4OiBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xNSwgMTUpLFxuICAgICAgdnk6IDAsXG4gICAgICBhbmdsZToga2luZCA9PT0gJ3N0ZWVsX2dpcmRlcicgPyAwIDogUGhhc2VyLk1hdGguQmV0d2VlbigtMTIsIDEyKSxcbiAgICAgIGF0dGFjaGVkOiBmYWxzZSxcbiAgICAgIGF0dGFjaE9mZnNldFg6IDAsXG4gICAgICBhdHRhY2hPZmZzZXRZOiAwLFxuICAgICAgc2h1ZGRlclRpbWVyOiAwLFxuICAgICAgaGludENvb2xkb3duOiAwLFxuICAgICAgc2NvcmVkOiBmYWxzZSxcbiAgICB9O1xuICAgIHRoaXMuc2NyYXBzLnB1c2goZW50aXR5KTtcbiAgICByZXR1cm4gZW50aXR5O1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blJ1c3RCb3QoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRYID0gLTM2O1xuICAgIGNvbnN0IHRhcmdldFggPSBTTUVMVEVSX1ggLSAxMDg7XG5cbiAgICBjb25zdCBpbml0aWFsVGV4ID0gdGhpcy5oYXNTY3VycnlBbmltID8gJ3J1c3RfYm90X3NjdXJyeV9fZjAwMCcgOiAncnVzdF9ib3QnO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZShzdGFydFgsIEZMT09SX1ksIGluaXRpYWxUZXgpO1xuXG4gICAgaWYgKHRoaXMuaGFzU2N1cnJ5QW5pbSkge1xuICAgICAgY29uc3QgYW5pbU1ldGEgPSB0aGlzLmNhY2hlLmpzb24uZ2V0KCdydXN0X2JvdF9zY3VycnlfX2FuaW1zJykgYXMgeyBvcmlnaW4/OiBbbnVtYmVyLCBudW1iZXJdIH0gfCB1bmRlZmluZWQ7XG4gICAgICBjb25zdCBvcmlnaW4gPSBhbmltTWV0YT8ub3JpZ2luID8/IFswLjUsIDEuMF07XG4gICAgICBzcHJpdGUuc2V0T3JpZ2luKG9yaWdpblswXSwgb3JpZ2luWzFdKS5zZXRTY2FsZSgxLjApO1xuICAgICAgc3ByaXRlLnBsYXkoJ3J1c3RfYm90X3NjdXJyeScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzcHJpdGUuc2V0T3JpZ2luKDAuNSwgMS4wKS5zZXRTY2FsZSgwLjMzKTtcbiAgICB9XG5cbiAgICBjb25zdCBwYXlsb2FkS2luZDogU2NyYXBLaW5kID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/ICdhbHVtaW51bV9zY3JhcCcgOiAnYWx1bWludW1fZnJhbWUnO1xuICAgIGNvbnN0IHBheWxvYWRTcGVjID0gU0NSQVBfU1BFQ1NbcGF5bG9hZEtpbmRdO1xuICAgIGNvbnN0IHBheWxvYWQgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHN0YXJ0WCArIDI2LCBGTE9PUl9ZIC0gNTIsIHBheWxvYWRTcGVjLnRleHR1cmUpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldFNjYWxlKHBheWxvYWRTcGVjLnNwcml0ZVNjYWxlICogMC42NSk7XG5cbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChbc3ByaXRlLCBwYXlsb2FkXSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5icmluZ1RvVG9wKHRoaXMubWFnbmV0Q29udGFpbmVyKTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmJyaW5nVG9Ub3AodGhpcy5zcGFya3NHZngpO1xuXG4gICAgY29uc3Qgc3BlZWQgPSA3OCArIE1hdGgubWluKDU1LCB0aGlzLnNoaWZ0ICogMTApO1xuICAgIHRoaXMucnVzdEJvdHMucHVzaCh7XG4gICAgICBpZDogdGhpcy5uZXh0RW50aXR5SWQrKyxcbiAgICAgIHNwcml0ZSxcbiAgICAgIHBheWxvYWQsXG4gICAgICB4OiBzdGFydFgsXG4gICAgICB5OiBGTE9PUl9ZLFxuICAgICAgdng6IHNwZWVkLFxuICAgICAgc3RhdGU6ICdzY3VycnknLFxuICAgICAgdGFyZ2V0WCxcbiAgICAgIHRpbWVyOiAwLFxuICAgIH0pO1xuXG4gICAgdGhpcy5odWQuc2hvd0Jhbm5lcignUlVTVC1CT1QgU05FQUtJTkcgQUxVTUlOVU0hIFRBUCBPUiBCVU1QIElUIScsICcjZmY5ZjQzJywgMi4wKTtcbiAgfVxuXG4gIHByaXZhdGUgc3dhdFJ1c3RCb3QoYm90OiBSdXN0Qm90RW50aXR5KTogdm9pZCB7XG4gICAgaWYgKGJvdC5zdGF0ZSA9PT0gJ3N3YXR0ZWQnKSByZXR1cm47XG4gICAgYm90LnN0YXRlID0gJ3N3YXR0ZWQnO1xuICAgIGJvdC50aW1lciA9IDAuNjU7XG4gICAgYm90LnZ4ID0gLTI5MDtcblxuICAgIGlmIChib3QucGF5bG9hZCkge1xuICAgICAgdGhpcy5lbWl0U3BhcmtzKGJvdC5wYXlsb2FkLngsIGJvdC5wYXlsb2FkLnksIDgsIDB4OWVlN2ZmKTtcbiAgICAgIGJvdC5wYXlsb2FkLmRlc3Ryb3koKTtcbiAgICAgIGJvdC5wYXlsb2FkID0gbnVsbDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5oYXNIdXJ0QW5pbSkge1xuICAgICAgY29uc3QgYW5pbU1ldGEgPSB0aGlzLmNhY2hlLmpzb24uZ2V0KCdydXN0X2JvdF9odXJ0X19hbmltcycpIGFzIHsgb3JpZ2luPzogW251bWJlciwgbnVtYmVyXSB9IHwgdW5kZWZpbmVkO1xuICAgICAgY29uc3Qgb3JpZ2luID0gYW5pbU1ldGE/Lm9yaWdpbiA/PyBbMC41LCAxLjBdO1xuICAgICAgYm90LnNwcml0ZS5zZXRPcmlnaW4ob3JpZ2luWzBdLCBvcmlnaW5bMV0pO1xuICAgICAgYm90LnNwcml0ZS5wbGF5KCdydXN0X2JvdF9odXJ0Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGJvdC5zcHJpdGUuc2V0VGludCgweGZmZWM5OSkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICB9XG5cbiAgICB0aGlzLnJ1c3RCb3RzU3dhdHRlZCsrO1xuICAgIHRoaXMuYWRkU2NvcmUoNzUpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncnVzdGJvdF96YXAnLCAwLjY1KTtcbiAgICB0cmlnZ2VySGFwdGljKDE4KTtcbiAgICB0aGlzLmVtaXRTcGFya3MoYm90LngsIGJvdC55IC0gNDIsIDE4LCAweDY3ZThmZik7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChib3QueCwgYm90LnkgLSA3OCwgJys3NSBCT1QgWkFQUEVEIScsICcjN2NlOGZmJyk7XG4gIH1cblxuICBwdWJsaWMgYWRqdXN0VHVybnMoZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBuZXh0ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5tYWduZXQudHVybnMgKyBkZWx0YSwgVFVSTlNfTUlOLCBUVVJOU19NQVgpO1xuICAgIGlmIChuZXh0ICE9PSB0aGlzLm1hZ25ldC50dXJucykge1xuICAgICAgdGhpcy5tYWduZXQudHVybnMgPSBuZXh0O1xuICAgICAgdGhpcy5tYWduZXQuZm9yY2VOZXd0b25zID0gY29tcHV0ZU1hZ25ldGljRm9yY2UodGhpcy5tYWduZXQudHVybnMsIHRoaXMubWFnbmV0LmN1cnJlbnQsIHRoaXMubWFnbmV0LmNvcmUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNDUsIDAuOSArIChuZXh0IC8gVFVSTlNfTUFYKSAqIDAuMzUpO1xuICAgICAgdHJpZ2dlckhhcHRpYyg4KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgYWRqdXN0Q3VycmVudChkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IG5leHQgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLm1hZ25ldC5jdXJyZW50ICsgZGVsdGEsIENVUlJFTlRfTUlOLCBDVVJSRU5UX01BWCk7XG4gICAgaWYgKG5leHQgIT09IHRoaXMubWFnbmV0LmN1cnJlbnQpIHtcbiAgICAgIHRoaXMubWFnbmV0LmN1cnJlbnQgPSBuZXh0O1xuICAgICAgdGhpcy5tYWduZXQuZm9yY2VOZXd0b25zID0gY29tcHV0ZU1hZ25ldGljRm9yY2UodGhpcy5tYWduZXQudHVybnMsIHRoaXMubWFnbmV0LmN1cnJlbnQsIHRoaXMubWFnbmV0LmNvcmUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNDUsIDAuODUgKyAobmV4dCAvIENVUlJFTlRfTUFYKSAqIDAuNCk7XG4gICAgICB0cmlnZ2VySGFwdGljKDgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVDb3JlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLm1hZ25ldC5jb3JlID0gdGhpcy5tYWduZXQuY29yZSA9PT0gJ2lyb24nID8gJ2FpcicgOiAnaXJvbic7XG4gICAgdGhpcy5tYWduZXQuZm9yY2VOZXd0b25zID0gY29tcHV0ZU1hZ25ldGljRm9yY2UodGhpcy5tYWduZXQudHVybnMsIHRoaXMubWFnbmV0LmN1cnJlbnQsIHRoaXMubWFnbmV0LmNvcmUpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snLCAwLjU1LCB0aGlzLm1hZ25ldC5jb3JlID09PSAnaXJvbicgPyAwLjggOiAxLjI1KTtcbiAgICB0cmlnZ2VySGFwdGljKDEyKTtcbiAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMuZ2V0TWFnbmV0V29ybGRQb3MoKTtcbiAgICB0aGlzLmVtaXRTcGFya3MoeCwgeSwgOCwgdGhpcy5tYWduZXQuY29yZSA9PT0gJ2lyb24nID8gMHhmZmE5NGQgOiAweDdjZThmZik7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlUG93ZXIoZm9yY2VTdGF0ZT86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMubWFnbmV0Lm92ZXJoZWF0ZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc21lbHRlcl9iYWQnLCAwLjM1LCAxLjIpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBuZXh0ID0gZm9yY2VTdGF0ZSAhPT0gdW5kZWZpbmVkID8gZm9yY2VTdGF0ZSA6ICF0aGlzLm1hZ25ldC5wb3dlck9uO1xuICAgIGlmIChuZXh0ID09PSB0aGlzLm1hZ25ldC5wb3dlck9uKSByZXR1cm47XG5cbiAgICB0aGlzLm1hZ25ldC5wb3dlck9uID0gbmV4dDtcbiAgICBjb25zdCB7IHgsIHkgfSA9IHRoaXMuZ2V0TWFnbmV0V29ybGRQb3MoKTtcblxuICAgIGlmIChuZXh0KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NvbnRhY3Rvcl9vbicsIDAuNik7XG4gICAgICB0aGlzLmVtaXRTcGFya3ModGhpcy50cm9sbGV5WCwgUkFJTF9ZICsgMjYsIDEyLCAweGZmZDA4OSk7XG4gICAgICB0aGlzLmVtaXRTcGFya3MoeCwgeSArIDEyLCAxMCwgMHhmZjliNDIpO1xuICAgICAgdHJpZ2dlckhhcHRpYygxNSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY29udGFjdG9yX29mZicsIDAuNTUpO1xuICAgICAgdGhpcy5lbWl0U3BhcmtzKHRoaXMudHJvbGxleVgsIFJBSUxfWSArIDI2LCA2LCAweDhmZDNmZik7XG4gICAgICB0aGlzLnJlbGVhc2VBbGxIZWxkU2NyYXAoKTtcbiAgICAgIHRyaWdnZXJIYXB0aWMoMTApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVsZWFzZUFsbEhlbGRTY3JhcCgpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zY3JhcHMpIHtcbiAgICAgIGlmIChzLmF0dGFjaGVkKSB7XG4gICAgICAgIHMuYXR0YWNoZWQgPSBmYWxzZTtcbiAgICAgICAgcy52eCA9IHRoaXMudHJvbGxleVZ4ICogMC4zNTtcbiAgICAgICAgcy52eSA9IDIwO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0TWFnbmV0V29ybGRQb3MoKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCB4ID0gdGhpcy50cm9sbGV5WCArIE1hdGguc2luKHRoaXMubWFnbmV0U3dheSkgKiB0aGlzLmNhYmxlTGVuZ3RoICogMC40NTtcbiAgICBjb25zdCB5ID0gUkFJTF9ZICsgMjYgKyB0aGlzLmNhYmxlTGVuZ3RoO1xuICAgIHJldHVybiB7IHgsIHkgfTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclNoYWtlKGludGVuc2l0eTogbnVtYmVyLCBkdXJhdGlvbiA9IDAuMik6IHZvaWQge1xuICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSBNYXRoLm1heCh0aGlzLnNoYWtlSW50ZW5zaXR5LCBpbnRlbnNpdHkpO1xuICAgIHRoaXMuc2hha2VUaW1lID0gTWF0aC5tYXgodGhpcy5zaGFrZVRpbWUsIGR1cmF0aW9uKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkU2NvcmUoZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2NvcmUgPSBNYXRoLm1heCgwLCB0aGlzLnNjb3JlICsgZGVsdGEpO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHZvaWQgc2F2ZUhpZ2hTY29yZSh0aGlzLmhpZ2hTY29yZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbWVzc2FnZTogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGQudGV4dCh4LCB5LCBtZXNzYWdlLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yLFxuICAgICAgc3Ryb2tlOiAnIzEwMTUxYycsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZCh0eHQpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSA0OCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDEwNTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3BhcmtzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBncmF2aXR5ID0gMzQwKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA2MCArIE1hdGgucmFuZG9tKCkgKiAxOTA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gNjAsXG4gICAgICAgIGxpZmU6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgbWF4TGlmZTogMC42LFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgICAgZ3Jhdml0eSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YU1zIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgKz0gZHQ7XG5cbiAgICAvLyBBbWJpZW50IHNtZWx0ZXIgZW1iZXJzXG4gICAgdGhpcy5lbWJlclRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLmVtYmVyVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5lbWJlclRpbWVyID0gMC4xNjtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4OiBTTUVMVEVSX1ggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC01NiwgNTYpLFxuICAgICAgICB5OiBTTUVMVEVSX01PVVRIX1kgKyA4LFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguQmV0d2VlbigtMTgsIDE4KSxcbiAgICAgICAgdnk6IC01NSAtIE1hdGgucmFuZG9tKCkgKiA1NSxcbiAgICAgICAgbGlmZTogMC43ICsgTWF0aC5yYW5kb20oKSAqIDAuNSxcbiAgICAgICAgbWF4TGlmZTogMS4yLFxuICAgICAgICBjb2xvcjogTWF0aC5yYW5kb20oKSA8IDAuNSA/IDB4ZmZhZTQyIDogMHhmZjYyMjksXG4gICAgICAgIHNpemU6IDMgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICBncmF2aXR5OiAtMjUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy51cGRhdGVQbGF5aW5nKGR0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gR2VudGxlIGlkbGUgY3JhbmUgc2hvd2Nhc2UgYW5pbWF0aW9uIG9uIHRpdGxlL2dhbWVvdmVyXG4gICAgICB0aGlzLnRyb2xsZXlYID0gNDgwICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDAuNTUpICogMTQwO1xuICAgICAgdGhpcy5jYWJsZUxlbmd0aCA9IDE1NSArIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAwLjkpICogMjg7XG4gICAgICB0aGlzLm1hZ25ldFN3YXkgPSBNYXRoLmNvcyh0aGlzLmVsYXBzZWRUaW1lICogMC41NSkgKiAwLjA0O1xuICAgICAgdGhpcy51cGRhdGVTY3JhcFBoeXNpY3MoZHQpO1xuICAgICAgdGhpcy5hdWRpby51cGRhdGVNYWduZXRIdW0oZmFsc2UsIDApO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlU3BhcmtzKGR0KTtcbiAgICB0aGlzLnJlbmRlckR5bmFtaWNWaXN1YWxzKCk7XG5cbiAgICAvLyBVcGRhdGUgc2NyZWVuIHNoYWtlIG9mZnNldCBvbiB3b3JsZENvbnRhaW5lclxuICAgIGlmICh0aGlzLnNoYWtlVGltZSA+IDApIHtcbiAgICAgIHRoaXMuc2hha2VUaW1lID0gTWF0aC5tYXgoMCwgdGhpcy5zaGFrZVRpbWUgLSBkdCk7XG4gICAgICBjb25zdCBzeCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIgKiB0aGlzLnNoYWtlSW50ZW5zaXR5O1xuICAgICAgY29uc3Qgc3kgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyICogdGhpcy5zaGFrZUludGVuc2l0eTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy53b3JsZFggKyBzeCwgdGhpcy53b3JsZFkgKyBzeSk7XG4gICAgICBpZiAodGhpcy5zaGFrZVRpbWUgPD0gMCkge1xuICAgICAgICB0aGlzLnNoYWtlSW50ZW5zaXR5ID0gMDtcbiAgICAgICAgdGhpcy53b3JsZENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLndvcmxkWCwgdGhpcy53b3JsZFkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgdGhpcy5odWQudXBkYXRlKHdpbmRvdy5nYW1lIS5zdGF0ZSwgdGhpcy5tYWduZXQsIHRoaXMuYXVkaW8uaXNNdXRlZCgpLCBkdCwgdGhpcy5nYW1lT3ZlclJlYXNvbik7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBsYXlpbmcoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFNoaWZ0IGNvdW50ZG93blxuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZyAtIGR0KTtcbiAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCdTSElGVCBUSU1FIEVYUElSRUQnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDcmFuZSBtb3ZlbWVudCAoa2V5Ym9hcmQgKyBnYW1lcGFkICsgcG9pbnRlciBkcmFnKVxuICAgIGxldCBtb3ZlWCA9IDA7XG4gICAgbGV0IG1vdmVZID0gMDtcblxuICAgIGlmICh0aGlzLmtleXMpIHtcbiAgICAgIGlmICh0aGlzLmtleXMubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzLmEuaXNEb3duKSBtb3ZlWCAtPSAxO1xuICAgICAgaWYgKHRoaXMua2V5cy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzLmQuaXNEb3duKSBtb3ZlWCArPSAxO1xuICAgICAgaWYgKHRoaXMua2V5cy51cC5pc0Rvd24gfHwgdGhpcy5rZXlzLncuaXNEb3duKSBtb3ZlWSAtPSAxO1xuICAgICAgaWYgKHRoaXMua2V5cy5kb3duLmlzRG93biB8fCB0aGlzLmtleXMucy5pc0Rvd24pIG1vdmVZICs9IDE7XG4gICAgfVxuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IHR5cGVvZiBuYXZpZ2F0b3IgIT09ICd1bmRlZmluZWQnICYmIG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkcyAmJiBwYWRzWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1swXSB8fCAwKSA+IDAuMikgbW92ZVggPSBwYWQuYXhlc1swXTtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1sxXSB8fCAwKSA+IDAuMikgbW92ZVkgPSBwYWQuYXhlc1sxXTtcbiAgICAgIGNvbnN0IHB3clByZXNzZWQgPSBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKTtcbiAgICAgIGNvbnN0IGNvcmVQcmVzc2VkID0gQm9vbGVhbihwYWQuYnV0dG9uc1sxXT8ucHJlc3NlZCk7XG4gICAgICBpZiAocHdyUHJlc3NlZCAmJiAhdGhpcy5wcmV2R2FtZXBhZFBvd2VyKSB0aGlzLnRvZ2dsZVBvd2VyKCk7XG4gICAgICBpZiAoY29yZVByZXNzZWQgJiYgIXRoaXMucHJldkdhbWVwYWRDb3JlKSB0aGlzLnRvZ2dsZUNvcmUoKTtcbiAgICAgIHRoaXMucHJldkdhbWVwYWRQb3dlciA9IHB3clByZXNzZWQ7XG4gICAgICB0aGlzLnByZXZHYW1lcGFkQ29yZSA9IGNvcmVQcmVzc2VkO1xuICAgIH1cblxuICAgIGNvbnN0IHByZXZYID0gdGhpcy50cm9sbGV5WDtcbiAgICBjb25zdCBzcGVlZFggPSA0MzA7XG4gICAgY29uc3Qgc3BlZWRZID0gMzQwO1xuXG4gICAgaWYgKG1vdmVYICE9PSAwIHx8IG1vdmVZICE9PSAwKSB7XG4gICAgICB0aGlzLnRhcmdldFBvaW50ZXJBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMudHJvbGxleVggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnRyb2xsZXlYICsgbW92ZVggKiBzcGVlZFggKiBkdCwgTUlOX1RST0xMRVlfWCwgTUFYX1RST0xMRVlfWCk7XG4gICAgICB0aGlzLmNhYmxlTGVuZ3RoID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jYWJsZUxlbmd0aCArIG1vdmVZICogc3BlZWRZICogZHQsIE1JTl9DQUJMRSwgTUFYX0NBQkxFKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMudGFyZ2V0UG9pbnRlckFjdGl2ZSkge1xuICAgICAgY29uc3QgZHggPSB0aGlzLnRhcmdldFdvcmxkWCAtIHRoaXMudHJvbGxleVg7XG4gICAgICBjb25zdCBkZXNpcmVkQ2FibGUgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnRhcmdldFdvcmxkWSAtIChSQUlMX1kgKyAyNiksIE1JTl9DQUJMRSwgTUFYX0NBQkxFKTtcbiAgICAgIGNvbnN0IGR5ID0gZGVzaXJlZENhYmxlIC0gdGhpcy5jYWJsZUxlbmd0aDtcbiAgICAgIHRoaXMudHJvbGxleVggKz0gUGhhc2VyLk1hdGguQ2xhbXAoZHggKiA4LjUsIC1zcGVlZFgsIHNwZWVkWCkgKiBkdDtcbiAgICAgIHRoaXMuY2FibGVMZW5ndGggKz0gUGhhc2VyLk1hdGguQ2xhbXAoZHkgKiA4LjUsIC1zcGVlZFksIHNwZWVkWSkgKiBkdDtcbiAgICAgIHRoaXMudHJvbGxleVggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnRyb2xsZXlYLCBNSU5fVFJPTExFWV9YLCBNQVhfVFJPTExFWV9YKTtcbiAgICAgIHRoaXMuY2FibGVMZW5ndGggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmNhYmxlTGVuZ3RoLCBNSU5fQ0FCTEUsIE1BWF9DQUJMRSk7XG4gICAgfVxuXG4gICAgY29uc3QgbmV3VnggPSAodGhpcy50cm9sbGV5WCAtIHByZXZYKSAvIE1hdGgubWF4KGR0LCAwLjAwMSk7XG4gICAgY29uc3QgYWNjZWxYID0gKG5ld1Z4IC0gdGhpcy50cm9sbGV5VngpIC8gTWF0aC5tYXgoZHQsIDAuMDAxKTtcbiAgICB0aGlzLnRyb2xsZXlWeCA9IG5ld1Z4O1xuXG4gICAgLy8gUGVuZHVsdW0gc3dheSBwaHlzaWNzXG4gICAgdGhpcy5tYWduZXRTd2F5VmVsICs9ICgtYWNjZWxYICogMC4wMDAxOCAtIHRoaXMubWFnbmV0U3dheSAqIDE2IC0gdGhpcy5tYWduZXRTd2F5VmVsICogNC41KSAqIGR0O1xuICAgIHRoaXMubWFnbmV0U3dheSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMubWFnbmV0U3dheSArIHRoaXMubWFnbmV0U3dheVZlbCAqIGR0LCAtMC4yMiwgMC4yMik7XG5cbiAgICAvLyBUaGVybWFsICYgYmF0dGVyeSBzdGVwXG4gICAgY29uc3QgdHJpcHBlZCA9IHN0ZXBNYWduZXRUaGVybWFsKHRoaXMubWFnbmV0LCBkdCk7XG4gICAgaWYgKHRyaXBwZWQpIHtcbiAgICAgIHRoaXMucmVsZWFzZUFsbEhlbGRTY3JhcCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdvdmVyaGVhdCcsIDAuNyk7XG4gICAgICB0cmlnZ2VySGFwdGljKDQwKTtcbiAgICAgIHRoaXMudHJpZ2dlclNoYWtlKDcsIDAuMjgpO1xuICAgICAgY29uc3QgbXAgPSB0aGlzLmdldE1hZ25ldFdvcmxkUG9zKCk7XG4gICAgICB0aGlzLmVtaXRTcGFya3MobXAueCwgbXAueSwgMjQsIDB4ZmY1OTVlLCAxMjApO1xuICAgICAgdGhpcy5odWQuc2hvd0Jhbm5lcignQkFUVEVSWSBPVkVSSEVBVEVEISBDT09MRE9XTiBCUkVBSy4uLicsICcjZmY2YjZiJywgMi44KTtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnVwZGF0ZU1hZ25ldEh1bSh0aGlzLm1hZ25ldC5wb3dlck9uICYmICF0aGlzLm1hZ25ldC5vdmVyaGVhdGVkLCB0aGlzLm1hZ25ldC5mb3JjZU5ld3RvbnMpO1xuXG4gICAgLy8gVXBkYXRlIHNjcmFwIGF0dHJhY3Rpb24gJiBwaHlzaWNzXG4gICAgdGhpcy51cGRhdGVNYWduZXRBdHRyYWN0aW9uKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVNjcmFwUGh5c2ljcyhkdCk7XG5cbiAgICAvLyBVcGRhdGUgUml2YWwgUnVzdC1Cb3RzXG4gICAgdGhpcy5ydXN0Qm90U3Bhd25UaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5ydXN0Qm90U3Bhd25UaW1lciA8PSAwICYmIHRoaXMucnVzdEJvdHMubGVuZ3RoIDwgMikge1xuICAgICAgdGhpcy5zcGF3blJ1c3RCb3QoKTtcbiAgICAgIHRoaXMucnVzdEJvdFNwYXduVGltZXIgPSBNYXRoLm1heCg2LjUsIDEzLjUgLSB0aGlzLnNoaWZ0ICogMS4xKTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVSdXN0Qm90cyhkdCk7XG5cbiAgICAvLyBFbnN1cmUgZW5vdWdoIG1hZ25ldGljIHN0ZWVsIGV4aXN0cyB0byBjb21wbGV0ZSB0aGUgc2hpZnQgcXVvdGFcbiAgICBjb25zdCByZW1haW5pbmdTdGVlbCA9IHRoaXMuc2NyYXBzLmZpbHRlcigocykgPT4gcy5zcGVjLmlzTWFnbmV0aWMgJiYgIXMuc2NvcmVkKS5sZW5ndGg7XG4gICAgY29uc3QgbmVlZGVkID0gdGhpcy5xdW90YSAtIHRoaXMuc29ydGVkQ291bnQ7XG4gICAgaWYgKHJlbWFpbmluZ1N0ZWVsIDwgbmVlZGVkKSB7XG4gICAgICBjb25zdCBraW5kczogU2NyYXBLaW5kW10gPSBbJ3N0ZWVsX2JvbHQnLCAnc3RlZWxfcGxhdGUnLCAnc3RlZWxfZ2lyZGVyJ107XG4gICAgICBjb25zdCBwaWNrID0ga2luZHNbUGhhc2VyLk1hdGguQmV0d2VlbigwLCBraW5kcy5sZW5ndGggLSAxKV07XG4gICAgICB0aGlzLnNwYXduU2NyYXBQaWVjZShwaWNrLCBQaGFzZXIuTWF0aC5CZXR3ZWVuKDE2MCwgNzgwKSwgRkxPT1JfWSAtIDIwMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNYWduZXRBdHRyYWN0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtcCA9IHRoaXMuZ2V0TWFnbmV0V29ybGRQb3MoKTtcbiAgICBjb25zdCBwbGF0ZVkgPSBtcC55ICsgNDI7XG5cbiAgICAvLyBTdW0gY3VycmVudGx5IGhlbGQgbG9hZFxuICAgIGxldCBoZWxkTG9hZCA9IDA7XG4gICAgbGV0IGhlbGRDb3VudCA9IDA7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2NyYXBzKSB7XG4gICAgICBpZiAocy5hdHRhY2hlZCkge1xuICAgICAgICBoZWxkTG9hZCArPSBzLnNwZWMucmVxdWlyZWRGb3JjZTtcbiAgICAgICAgaGVsZENvdW50Kys7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSWYgcGxheWVyIGxvd2VycyB0dXJucy9jdXJyZW50IG9yIHN3aXRjaGVzIHRvIEFpciBDb3JlIHdoaWxlIGhvbGRpbmcgYSBoZWF2eSBiZWFtLCBkcm9wIGl0IVxuICAgIGlmICh0aGlzLm1hZ25ldC5wb3dlck9uICYmIGhlbGRMb2FkID4gdGhpcy5tYWduZXQuZm9yY2VOZXd0b25zKSB7XG4gICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zY3JhcHMpIHtcbiAgICAgICAgaWYgKHMuYXR0YWNoZWQpIHtcbiAgICAgICAgICBzLmF0dGFjaGVkID0gZmFsc2U7XG4gICAgICAgICAgcy52eSA9IDI1O1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocy54LCBzLnkgLSAzMCwgJ1RPTyBIRUFWWSEnLCAnI2ZmOWY0MycpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBoZWxkTG9hZCA9IDA7XG4gICAgICBoZWxkQ291bnQgPSAwO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGhvdmVyIGluc3BlY3QgdGFyZ2V0IChjbG9zZXN0IHNjcmFwIHVuZGVyIG1hZ25ldClcbiAgICBsZXQgY2xvc2VzdEhvdmVyOiBTY3JhcEVudGl0eSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBjbG9zZXN0RGlzdCA9IDEzNTtcblxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNjcmFwcykge1xuICAgICAgaWYgKHMuaGludENvb2xkb3duID4gMCkgcy5oaW50Q29vbGRvd24gLT0gZHQ7XG4gICAgICBpZiAocy5zaHVkZGVyVGltZXIgPiAwKSBzLnNodWRkZXJUaW1lciAtPSBkdDtcblxuICAgICAgY29uc3QgZHggPSBzLnggLSBtcC54O1xuICAgICAgY29uc3QgZHkgPSBzLnkgLSBwbGF0ZVk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuXG4gICAgICBpZiAoIXMuYXR0YWNoZWQgJiYgZGlzdCA8IGNsb3Nlc3REaXN0KSB7XG4gICAgICAgIGNsb3Nlc3REaXN0ID0gZGlzdDtcbiAgICAgICAgY2xvc2VzdEhvdmVyID0gcztcbiAgICAgIH1cblxuICAgICAgaWYgKCF0aGlzLm1hZ25ldC5wb3dlck9uIHx8IHMuYXR0YWNoZWQgfHwgcy5zY29yZWQpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAoIXMuc3BlYy5pc01hZ25ldGljKSB7XG4gICAgICAgIC8vIE5vbi1tYWduZXRpYyBhbHVtaW51bTogc2hvdyBzdWJ0bGUgZWR1Y2F0aW9uYWwgY3VlIGlmIG1hZ25ldCBpcyByaWdodCBvdmVyIGl0XG4gICAgICAgIGlmIChkaXN0IDwgNzYgJiYgcy5oaW50Q29vbGRvd24gPD0gMCkge1xuICAgICAgICAgIHMuaGludENvb2xkb3duID0gMi40O1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocy54LCBzLnkgLSAzNiwgJ0FMVU1JTlVNIChOT04tTUFHTkVUSUMpJywgJyM5ZWU3ZmYnKTtcbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFnbmV0aWMgc3RlZWwgcGllY2Ugd2l0aGluIHB1bGwgcmFuZ2VcbiAgICAgIGNvbnN0IHB1bGxSYW5nZSA9IDk4ICsgTWF0aC5taW4oNDgsIHRoaXMubWFnbmV0LmZvcmNlTmV3dG9ucyAvIDY1KTtcbiAgICAgIGlmIChkaXN0IDwgcHVsbFJhbmdlICYmIGhlbGRDb3VudCA8IDIpIHtcbiAgICAgICAgaWYgKHRoaXMubWFnbmV0LmZvcmNlTmV3dG9ucyA+PSBoZWxkTG9hZCArIHMuc3BlYy5yZXF1aXJlZEZvcmNlKSB7XG4gICAgICAgICAgLy8gU3Ryb25nIGVub3VnaCB0byBsaWZ0IVxuICAgICAgICAgIGNvbnN0IHB1bGxTdHJlbmd0aCA9IDE0O1xuICAgICAgICAgIHMueCArPSAobXAueCAtIHMueCkgKiBNYXRoLm1pbigxLCBwdWxsU3RyZW5ndGggKiBkdCk7XG4gICAgICAgICAgcy55ICs9IChwbGF0ZVkgKyBzLnNwZWMuaGl0SGVpZ2h0ICogMC40MiAtIHMueSkgKiBNYXRoLm1pbigxLCBwdWxsU3RyZW5ndGggKiBkdCk7XG4gICAgICAgICAgcy52eCA9IDA7XG4gICAgICAgICAgcy52eSA9IDA7XG5cbiAgICAgICAgICBpZiAoZGlzdCA8IDU4KSB7XG4gICAgICAgICAgICBzLmF0dGFjaGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHMuYXR0YWNoT2Zmc2V0WCA9IFBoYXNlci5NYXRoLkNsYW1wKHMueCAtIG1wLngsIC0yNiwgMjYpO1xuICAgICAgICAgICAgcy5hdHRhY2hPZmZzZXRZID0gNDAgKyBzLnNwZWMuaGl0SGVpZ2h0ICogMC4zNjtcbiAgICAgICAgICAgIHMuYW5nbGUgPSAwO1xuICAgICAgICAgICAgaGVsZExvYWQgKz0gcy5zcGVjLnJlcXVpcmVkRm9yY2U7XG4gICAgICAgICAgICBoZWxkQ291bnQrKztcblxuICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdtZXRhbF9jbGFuaycsIHMuc3BlYy53ZWlnaHRDbGFzcyA9PT0gJ2hlYXZ5JyA/IDAuNzIgOiAwLjUyLCBzLnNwZWMud2VpZ2h0Q2xhc3MgPT09ICdoZWF2eScgPyAwLjggOiAxLjA1KTtcbiAgICAgICAgICAgIHRoaXMuZW1pdFNwYXJrcyhtcC54LCBwbGF0ZVksIHMuc3BlYy53ZWlnaHRDbGFzcyA9PT0gJ2hlYXZ5JyA/IDE2IDogOSwgMHhmZmQwODkpO1xuICAgICAgICAgICAgaWYgKHMuc3BlYy53ZWlnaHRDbGFzcyA9PT0gJ2hlYXZ5Jykge1xuICAgICAgICAgICAgICB0aGlzLnRyaWdnZXJTaGFrZSg2LjUsIDAuMjIpO1xuICAgICAgICAgICAgICB0cmlnZ2VySGFwdGljKDI2KTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHRoaXMudHJpZ2dlclNoYWtlKDIuNSwgMC4xMik7XG4gICAgICAgICAgICAgIHRyaWdnZXJIYXB0aWMoMTIpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChkaXN0IDwgOTQpIHtcbiAgICAgICAgICAvLyBVbmRlci1wb3dlcmVkISBTaHVkZGVyIHBpZWNlIGFuZCB0ZWFjaCBwbGF5ZXIgd2h5XG4gICAgICAgICAgcy5zaHVkZGVyVGltZXIgPSAwLjEyO1xuICAgICAgICAgIGlmIChzLmhpbnRDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgICBzLmhpbnRDb29sZG93biA9IDIuMDtcbiAgICAgICAgICAgIGNvbnN0IHRpcCA9XG4gICAgICAgICAgICAgIHRoaXMubWFnbmV0LmNvcmUgPT09ICdhaXInICYmIHMuc3BlYy5yZXF1aXJlZEZvcmNlID4gOTUwXG4gICAgICAgICAgICAgICAgPyBgTkVFRCAke3Muc3BlYy5yZXF1aXJlZEZvcmNlfU4gXHUyMDE0IFVTRSBJUk9OIENPUkUhYFxuICAgICAgICAgICAgICAgIDogYE5FRUQgJHtzLnNwZWMucmVxdWlyZWRGb3JjZX1OIChCT09TVCBOIG9yIEkpYDtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocy54LCBzLnkgLSA0NCwgdGlwLCAnI2ZmOWY0MycpO1xuICAgICAgICAgICAgdGhpcy5lbWl0U3BhcmtzKHMueCwgcy55IC0gMTYsIDQsIDB4ZmY5ZjQzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZGllZ2V0aWMgaG92ZXIgdGFnXG4gICAgaWYgKGNsb3Nlc3RIb3ZlciAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBsYWJlbCA9IGNsb3Nlc3RIb3Zlci5zcGVjLmlzTWFnbmV0aWNcbiAgICAgICAgPyBgJHtjbG9zZXN0SG92ZXIuc3BlYy5sYWJlbC50b1VwcGVyQ2FzZSgpfSBcdTIwMjIgJHtjbG9zZXN0SG92ZXIuc3BlYy5yZXF1aXJlZEZvcmNlfU5gXG4gICAgICAgIDogYCR7Y2xvc2VzdEhvdmVyLnNwZWMubGFiZWwudG9VcHBlckNhc2UoKX0gXHUyMDIyIE5PTi1NQUdgO1xuICAgICAgY29uc3QgY29sID0gY2xvc2VzdEhvdmVyLnNwZWMuaXNNYWduZXRpY1xuICAgICAgICA/IHRoaXMubWFnbmV0LmZvcmNlTmV3dG9ucyA+PSBjbG9zZXN0SG92ZXIuc3BlYy5yZXF1aXJlZEZvcmNlXG4gICAgICAgICAgPyAnIzdlZTc4NydcbiAgICAgICAgICA6ICcjZmZiZTU1J1xuICAgICAgICA6ICcjOWVlN2ZmJztcblxuICAgICAgdGhpcy5ob3ZlclRhZ1RleHQuc2V0VGV4dChsYWJlbCkuc2V0Q29sb3IoY29sKS5zZXRQb3NpdGlvbihjbG9zZXN0SG92ZXIueCwgY2xvc2VzdEhvdmVyLnkgLSA1Mikuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIGNvbnN0IHR3ID0gdGhpcy5ob3ZlclRhZ1RleHQud2lkdGggKyAxNDtcbiAgICAgIGNvbnN0IHRoID0gdGhpcy5ob3ZlclRhZ1RleHQuaGVpZ2h0ICsgNjtcbiAgICAgIHRoaXMuaG92ZXJUYWdCZy5jbGVhcigpO1xuICAgICAgdGhpcy5ob3ZlclRhZ0JnLmZpbGxTdHlsZSgweDEwMTYxZiwgMC44OCk7XG4gICAgICB0aGlzLmhvdmVyVGFnQmcuZmlsbFJvdW5kZWRSZWN0KGNsb3Nlc3RIb3Zlci54IC0gdHcgLyAyLCBjbG9zZXN0SG92ZXIueSAtIDUyIC0gdGggLyAyLCB0dywgdGgsIDUpO1xuICAgICAgdGhpcy5ob3ZlclRhZ0JnLmxpbmVTdHlsZSgxLjUsIGNsb3Nlc3RIb3Zlci5zcGVjLmlzTWFnbmV0aWMgPyAweGUwODYzYiA6IDB4NjdiN2U4LCAwLjkpO1xuICAgICAgdGhpcy5ob3ZlclRhZ0JnLnN0cm9rZVJvdW5kZWRSZWN0KGNsb3Nlc3RIb3Zlci54IC0gdHcgLyAyLCBjbG9zZXN0SG92ZXIueSAtIDUyIC0gdGggLyAyLCB0dywgdGgsIDUpO1xuICAgICAgdGhpcy5ob3ZlclRhZ0JnLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaG92ZXJUYWdCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuaG92ZXJUYWdUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU2NyYXBQaHlzaWNzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtcCA9IHRoaXMuZ2V0TWFnbmV0V29ybGRQb3MoKTtcblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnNjcmFwcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc2NyYXBzW2ldO1xuICAgICAgaWYgKHMuYXR0YWNoZWQpIHtcbiAgICAgICAgcy54ID0gbXAueCArIHMuYXR0YWNoT2Zmc2V0WDtcbiAgICAgICAgcy55ID0gbXAueSArIHMuYXR0YWNoT2Zmc2V0WTtcbiAgICAgICAgcy5zcHJpdGUuc2V0UG9zaXRpb24ocy54LCBzLnkpLnNldFJvdGF0aW9uKHRoaXMubWFnbmV0U3dheSAqIDAuNjUpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gR3Jhdml0eSAmIGhvcml6b250YWwgZHJhZ1xuICAgICAgcy52eSArPSA4ODAgKiBkdDtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy52eCAqPSBNYXRoLnBvdygwLjE4LCBkdCk7XG5cbiAgICAgIC8vIENoZWNrIHNtZWx0ZXIgZnVubmVsIGRyb3AhXG4gICAgICBpZiAoXG4gICAgICAgICFzLnNjb3JlZCAmJlxuICAgICAgICBNYXRoLmFicyhzLnggLSBTTUVMVEVSX1gpIDwgU01FTFRFUl9NT1VUSF9IQUxGX1cgJiZcbiAgICAgICAgcy55ID49IFNNRUxURVJfTU9VVEhfWSAtIDEwICYmXG4gICAgICAgIHMueSA8PSBGTE9PUl9ZIC0gMjAgJiZcbiAgICAgICAgcy52eSA+IDBcbiAgICAgICkge1xuICAgICAgICBzLnNjb3JlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuaGFuZGxlU21lbHRlckRyb3Aocyk7XG4gICAgICAgIHMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5zY3JhcHMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCBvdXRzaWRlIHNtZWx0ZXIgd2FsbHMgaWYgZHJvcHBlZCB0byB0aGUgc2lkZVxuICAgICAgY29uc3Qgc21lbHRlckxlZnRXYWxsID0gU01FTFRFUl9YIC0gMTE2O1xuICAgICAgaWYgKHMueSA+IFNNRUxURVJfTU9VVEhfWSArIDE0ICYmIHMueCA+IHNtZWx0ZXJMZWZ0V2FsbCAtIHMuc3BlYy5oaXRXaWR0aCAqIDAuNDUgJiYgcy54IDwgU01FTFRFUl9YIC0gU01FTFRFUl9NT1VUSF9IQUxGX1cpIHtcbiAgICAgICAgcy54ID0gc21lbHRlckxlZnRXYWxsIC0gcy5zcGVjLmhpdFdpZHRoICogMC40NTtcbiAgICAgICAgcy52eCA9IC1NYXRoLmFicyhzLnZ4KSAqIDAuNDtcbiAgICAgIH1cblxuICAgICAgLy8gRmxvb3IgY29sbGlzaW9uXG4gICAgICBjb25zdCBmbG9vckxpbWl0ID0gRkxPT1JfWSAtIHMuc3BlYy5oaXRIZWlnaHQgKiAwLjQ1O1xuICAgICAgaWYgKHMueSA+IGZsb29yTGltaXQpIHtcbiAgICAgICAgcy55ID0gZmxvb3JMaW1pdDtcbiAgICAgICAgaWYgKE1hdGguYWJzKHMudnkpID4gMTMwKSB7XG4gICAgICAgICAgcy52eSA9IC1zLnZ5ICogMC4yMjtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzLnZ5ID0gMDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBBcmVuYSB3YWxsc1xuICAgICAgcy54ID0gUGhhc2VyLk1hdGguQ2xhbXAocy54LCA3NiwgV09STERfVyAtIDc2KTtcblxuICAgICAgY29uc3Qgaml0dGVyWCA9IHMuc2h1ZGRlclRpbWVyID4gMCA/IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDYgOiAwO1xuICAgICAgcy5zcHJpdGUuc2V0UG9zaXRpb24ocy54ICsgaml0dGVyWCwgcy55KS5zZXRBbmdsZShzLmFuZ2xlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNtZWx0ZXJEcm9wKHM6IFNjcmFwRW50aXR5KTogdm9pZCB7XG4gICAgaWYgKHMuc3BlYy5pc01hZ25ldGljKSB7XG4gICAgICB0aGlzLmFkZFNjb3JlKHMuc3BlYy5wb2ludHMpO1xuICAgICAgdGhpcy5zb3J0ZWRDb3VudCsrO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzbWVsdGVyX2Ryb3AnLCAwLjY1KTtcbiAgICAgIHRoaXMuZW1pdFNwYXJrcyhTTUVMVEVSX1gsIFNNRUxURVJfTU9VVEhfWSArIDYsIDIyLCAweGZmYWU0MiwgMjQwKTtcbiAgICAgIHRoaXMudHJpZ2dlclNoYWtlKHMuc3BlYy53ZWlnaHRDbGFzcyA9PT0gJ2hlYXZ5JyA/IDcgOiA0LCAwLjIpO1xuICAgICAgdHJpZ2dlckhhcHRpYygyMik7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFNNRUxURVJfWCwgU01FTFRFUl9NT1VUSF9ZIC0gMjYsIGArJHtzLnNwZWMucG9pbnRzfSBTVEVFTCBTT1JURUQhYCwgJyM3ZWU3ODcnKTtcblxuICAgICAgaWYgKHRoaXMuc29ydGVkQ291bnQgPj0gdGhpcy5xdW90YSkge1xuICAgICAgICB0aGlzLmFkdmFuY2VTaGlmdCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBBbHVtaW51bSBjb250YW1pbmF0ZWQgdGhlIHN0ZWVsIHNtZWx0ZXIhXG4gICAgICB0aGlzLmFkZFNjb3JlKHMuc3BlYy5wb2ludHMpO1xuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc21lbHRlcl9iYWQnLCAwLjcpO1xuICAgICAgdGhpcy5lbWl0U3BhcmtzKFNNRUxURVJfWCwgU01FTFRFUl9NT1VUSF9ZICsgNiwgMTgsIDB4ZmY1OTVlLCAyMjApO1xuICAgICAgdGhpcy50cmlnZ2VyU2hha2UoOCwgMC4yNik7XG4gICAgICB0cmlnZ2VySGFwdGljKDM1KTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoU01FTFRFUl9YLCBTTUVMVEVSX01PVVRIX1kgLSAyNiwgJ0FMVU1JTlVNIENPTlRBTUlOQVRJT04hJywgJyNmZjZiNmInKTtcbiAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoJ1NNRUxURVIgQ09OVEFNSU5BVEVEIEJZIEFMVU1JTlVNJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlU2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5zaGlmdCsrO1xuICAgIHRoaXMuc29ydGVkQ291bnQgPSAwO1xuICAgIHRoaXMucXVvdGEgPSAzICsgdGhpcy5zaGlmdDtcbiAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1pbig5NSwgdGhpcy50aW1lUmVtYWluaW5nICsgMzgpO1xuICAgIHRoaXMuYWRkU2NvcmUoMjUwKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3dhdmVfY2xlYXInLCAwLjY1KTtcbiAgICB0aGlzLmh1ZC5zaG93QmFubmVyKGBTSElGVCAke3RoaXMuc2hpZnR9IFNUQVJURUQhICsyNTAgQk9OVVMgIFx1MjAyMiAgUVVPVEE6ICR7dGhpcy5xdW90YX0gU1RFRUxgLCAnIzdlZTc4NycsIDIuOCk7XG4gICAgdGhpcy5zcGF3blNoaWZ0U2NyYXAodGhpcy5zaGlmdCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVJ1c3RCb3RzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtcCA9IHRoaXMuZ2V0TWFnbmV0V29ybGRQb3MoKTtcblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnJ1c3RCb3RzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBib3QgPSB0aGlzLnJ1c3RCb3RzW2ldO1xuXG4gICAgICBpZiAoYm90LnN0YXRlID09PSAnc3dhdHRlZCcpIHtcbiAgICAgICAgYm90LnRpbWVyIC09IGR0O1xuICAgICAgICBib3QueCArPSBib3QudnggKiBkdDtcbiAgICAgICAgYm90LnkgLT0gOTAgKiBkdDtcbiAgICAgICAgYm90LnNwcml0ZS5zZXRQb3NpdGlvbihib3QueCwgYm90LnkpLnNldEFuZ2xlKGJvdC5zcHJpdGUuYW5nbGUgLSAzODAgKiBkdCk7XG4gICAgICAgIGlmIChib3QudGltZXIgPD0gMCB8fCBib3QueCA8IC0xMjApIHtcbiAgICAgICAgICBib3Quc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgICBib3QucGF5bG9hZD8uZGVzdHJveSgpO1xuICAgICAgICAgIHRoaXMucnVzdEJvdHMuc3BsaWNlKGksIDEpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBjb2xsaXNpb24gd2l0aCBlbGVjdHJvbWFnbmV0IGhlYWQgKGJ1bXBpbmcgYSBSdXN0LUJvdCBzd2F0cyBpdCEpXG4gICAgICBjb25zdCBkaXN0VG9NYWcgPSBNYXRoLmh5cG90KG1wLnggLSBib3QueCwgbXAueSAtIChib3QueSAtIDM2KSk7XG4gICAgICBpZiAoZGlzdFRvTWFnIDwgNzYpIHtcbiAgICAgICAgdGhpcy5zd2F0UnVzdEJvdChib3QpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKGJvdC5zdGF0ZSA9PT0gJ3NjdXJyeScpIHtcbiAgICAgICAgYm90LnggKz0gYm90LnZ4ICogZHQ7XG4gICAgICAgIGJvdC5zcHJpdGUuc2V0UG9zaXRpb24oYm90LngsIGJvdC55KTtcbiAgICAgICAgaWYgKGJvdC5wYXlsb2FkKSB7XG4gICAgICAgICAgYm90LnBheWxvYWQuc2V0UG9zaXRpb24oYm90LnggKyAyOCwgYm90LnkgLSA1MCArIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAxNCkgKiAzKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChib3QueCA+PSBib3QudGFyZ2V0WCkge1xuICAgICAgICAgIGJvdC5zdGF0ZSA9ICdkZXBvc2l0aW5nJztcbiAgICAgICAgICBib3QudGltZXIgPSAwLjU1O1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGJvdC5zdGF0ZSA9PT0gJ2RlcG9zaXRpbmcnKSB7XG4gICAgICAgIGJvdC50aW1lciAtPSBkdDtcbiAgICAgICAgaWYgKGJvdC50aW1lciA8PSAwKSB7XG4gICAgICAgICAgLy8gVG9zcyBhbHVtaW51bSBpbnRvIHRoZSBzbWVsdGVyIVxuICAgICAgICAgIGlmIChib3QucGF5bG9hZCkge1xuICAgICAgICAgICAgYm90LnBheWxvYWQuZGVzdHJveSgpO1xuICAgICAgICAgICAgYm90LnBheWxvYWQgPSBudWxsO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb25zdCBiYWRBbHVtID0gdGhpcy5zcGF3blNjcmFwUGllY2UoJ2FsdW1pbnVtX3NjcmFwJywgU01FTFRFUl9YLCBTTUVMVEVSX01PVVRIX1kgLSA0MCk7XG4gICAgICAgICAgYmFkQWx1bS52eSA9IDE4MDtcbiAgICAgICAgICAvLyBCb3Qgc2N1cnJpZXMgYXdheSBvZmYgdGhlIGxlZnQgYWZ0ZXIgc2Fib3RhZ2luZ1xuICAgICAgICAgIGJvdC5zdGF0ZSA9ICdzd2F0dGVkJztcbiAgICAgICAgICBib3QudnggPSAtMjIwO1xuICAgICAgICAgIGJvdC50aW1lciA9IDAuOTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3BhcmtzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC52eSArPSBwLmdyYXZpdHkgKiBkdDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRHluYW1pY1Zpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3QgbXAgPSB0aGlzLmdldE1hZ25ldFdvcmxkUG9zKCk7XG5cbiAgICAvLyBUcm9sbGV5ICYgbWFnbmV0IHRyYW5zZm9ybVxuICAgIHRoaXMudHJvbGxleVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnRyb2xsZXlYLCBSQUlMX1kgKyAxMik7XG4gICAgdGhpcy5tYWduZXRDb250YWluZXIuc2V0UG9zaXRpb24obXAueCwgbXAueSkuc2V0Um90YXRpb24odGhpcy5tYWduZXRTd2F5KTtcblxuICAgIC8vIFN0ZWVsIGhvaXN0IGNhYmxlXG4gICAgdGhpcy5jYWJsZUdmeC5jbGVhcigpO1xuICAgIHRoaXMuY2FibGVHZngubGluZVN0eWxlKDUsIDB4MTExNzIwLCAxKTtcbiAgICB0aGlzLmNhYmxlR2Z4LmxpbmVCZXR3ZWVuKHRoaXMudHJvbGxleVgsIFJBSUxfWSArIDI2LCBtcC54LCBtcC55IC0gMzQpO1xuICAgIHRoaXMuY2FibGVHZngubGluZVN0eWxlKDIuNSwgMHg4ZDlmYjUsIDEpO1xuICAgIHRoaXMuY2FibGVHZngubGluZUJldHdlZW4odGhpcy50cm9sbGV5WCwgUkFJTF9ZICsgMjYsIG1wLngsIG1wLnkgLSAzNCk7XG5cbiAgICAvLyBDb3BwZXIgY29pbCBnbG93IG9uIHRoZSBlbGVjdHJvbWFnbmV0IHByb3BvcnRpb25hbCB0byBOICogSVxuICAgIHRoaXMuY29pbEdsb3dHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5tYWduZXQucG93ZXJPbiAmJiAhdGhpcy5tYWduZXQub3ZlcmhlYXRlZCkge1xuICAgICAgY29uc3QgaW50ZW5zaXR5ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5tYWduZXQuZm9yY2VOZXd0b25zIC8gMzIwMCwgMC4xOCwgMSk7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNzggKyAwLjIyICogTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqICgxMCArIGludGVuc2l0eSAqIDE0KSk7XG4gICAgICBjb25zdCBhbHBoYSA9ICgwLjI4ICsgaW50ZW5zaXR5ICogMC41NSkgKiBwdWxzZTtcbiAgICAgIHRoaXMuY29pbEdsb3dHZnguZmlsbFN0eWxlKDB4ZmY4YzJiLCBhbHBoYSk7XG4gICAgICB0aGlzLmNvaWxHbG93R2Z4LmZpbGxSb3VuZGVkUmVjdCgtMzYsIC02LCA3MiwgMjgsIDEwKTtcbiAgICAgIHRoaXMuY29pbEdsb3dHZngubGluZVN0eWxlKDIuNSwgMHhmZmUyOTksIGFscGhhICogMC45NSk7XG4gICAgICB0aGlzLmNvaWxHbG93R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC0zOCwgLTgsIDc2LCAzMiwgMTApO1xuICAgIH1cblxuICAgIC8vIFZpc3VhbCBjb3JlIGluZGljYXRvciBvbiB0aGUgbWFnbmV0IGJhcnJlbCAoc29saWQgZ2xvd2luZyBpcm9uIHZzIGhvbGxvdyBhaXIpXG4gICAgdGhpcy5jb3JlQmFkZ2VHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5tYWduZXQuY29yZSA9PT0gJ2lyb24nKSB7XG4gICAgICB0aGlzLmNvcmVCYWRnZUdmeC5maWxsU3R5bGUoMHhkOTZiMWYsIDAuOTUpO1xuICAgICAgdGhpcy5jb3JlQmFkZ2VHZnguZmlsbFJvdW5kZWRSZWN0KC0xNCwgMjQsIDI4LCAxMCwgMyk7XG4gICAgICB0aGlzLmNvcmVCYWRnZUdmeC5saW5lU3R5bGUoMS41LCAweGZmZDA4OSwgMSk7XG4gICAgICB0aGlzLmNvcmVCYWRnZUdmeC5zdHJva2VSb3VuZGVkUmVjdCgtMTQsIDI0LCAyOCwgMTAsIDMpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvcmVCYWRnZUdmeC5saW5lU3R5bGUoMS41LCAweDdjZThmZiwgMC44NSk7XG4gICAgICB0aGlzLmNvcmVCYWRnZUdmeC5zdHJva2VSb3VuZGVkUmVjdCgtMTQsIDI0LCAyOCwgMTAsIDMpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGVkIG1hZ25ldGljIGZpZWxkIGFyY3MgYmVuZWF0aCB0aGUgbWFnbmV0IHdoZW4gZW5lcmdpemVkXG4gICAgdGhpcy5maWVsZEdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLm1hZ25ldC5wb3dlck9uICYmICF0aGlzLm1hZ25ldC5vdmVyaGVhdGVkKSB7XG4gICAgICBjb25zdCBub3JtID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5tYWduZXQuZm9yY2VOZXd0b25zIC8gMzUwMCwgMC4xNSwgMSk7XG4gICAgICBjb25zdCBtYXhSID0gNjQgKyBub3JtICogNTY7XG4gICAgICBjb25zdCByaW5nQ291bnQgPSAzO1xuICAgICAgY29uc3QgZmllbGRDb2xvciA9IHRoaXMubWFnbmV0LmNvcmUgPT09ICdpcm9uJyA/IDB4ZmZhOTRkIDogMHg2N2Q0ZmY7XG5cbiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgcmluZ0NvdW50OyByKyspIHtcbiAgICAgICAgY29uc3QgcGhhc2UgPSAodGhpcy5lbGFwc2VkVGltZSAqIDEuOCArIHIgLyByaW5nQ291bnQpICUgMTtcbiAgICAgICAgY29uc3QgcmFkaXVzID0gMjYgKyBwaGFzZSAqIG1heFI7XG4gICAgICAgIGNvbnN0IGFscGhhID0gKDEgLSBwaGFzZSkgKiAoMC4zNSArIG5vcm0gKiAwLjQpO1xuICAgICAgICB0aGlzLmZpZWxkR2Z4LmxpbmVTdHlsZSgyLjUsIGZpZWxkQ29sb3IsIGFscGhhKTtcbiAgICAgICAgdGhpcy5maWVsZEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5maWVsZEdmeC5hcmMobXAueCwgbXAueSArIDM4LCByYWRpdXMsIDAuMTggKiBNYXRoLlBJLCAwLjgyICogTWF0aC5QSSwgZmFsc2UpO1xuICAgICAgICB0aGlzLmZpZWxkR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgc3BhcmtzICYgZW1iZXJzXG4gICAgdGhpcy5zcGFya3NHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGEgPSBQaGFzZXIuTWF0aC5DbGFtcChwLmxpZmUgLyBwLm1heExpZmUsIDAsIDEpO1xuICAgICAgdGhpcy5zcGFya3NHZnguZmlsbFN0eWxlKHAuY29sb3IsIGEpO1xuICAgICAgdGhpcy5zcGFya3NHZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplICogKDAuNCArIDAuNiAqIGEpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcihyZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmdhbWVPdmVyUmVhc29uID0gcmVhc29uO1xuICAgIHRoaXMubWFnbmV0LnBvd2VyT24gPSBmYWxzZTtcbiAgICB0aGlzLnJlbGVhc2VBbGxIZWxkU2NyYXAoKTtcbiAgICB0aGlzLmF1ZGlvLnVwZGF0ZU1hZ25ldEh1bShmYWxzZSwgMCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdvdmVyaGVhdCcsIDAuNjUpO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHZvaWQgc2F2ZUhpZ2hTY29yZSh0aGlzLmhpZ2hTY29yZSk7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgbXAgPSB0aGlzLmdldE1hZ25ldFdvcmxkUG9zKCk7XG4gICAgY29uc3QgaG9sZGluZ0NvdW50ID0gdGhpcy5zY3JhcHMuZmlsdGVyKChzKSA9PiBzLmF0dGFjaGVkKS5sZW5ndGg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHNoaWZ0OiB0aGlzLnNoaWZ0LFxuICAgICAgc29ydGVkQ291bnQ6IHRoaXMuc29ydGVkQ291bnQsXG4gICAgICBxdW90YTogdGhpcy5xdW90YSxcbiAgICAgIHRpbWVSZW1haW5pbmc6IE1hdGgucm91bmQodGhpcy50aW1lUmVtYWluaW5nICogMTApIC8gMTAsXG4gICAgICBydXN0Qm90c1N3YXR0ZWQ6IHRoaXMucnVzdEJvdHNTd2F0dGVkLFxuICAgICAgc2NyYXBDb3VudDogdGhpcy5zY3JhcHMubGVuZ3RoLFxuICAgICAgYWN0aXZlUnVzdEJvdHM6IHRoaXMucnVzdEJvdHMuZmlsdGVyKChiKSA9PiBiLnN0YXRlICE9PSAnc3dhdHRlZCcpLmxlbmd0aCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB0cm9sbGV5WDogTWF0aC5yb3VuZCh0aGlzLnRyb2xsZXlYKSxcbiAgICAgICAgY2FibGVMZW5ndGg6IE1hdGgucm91bmQodGhpcy5jYWJsZUxlbmd0aCksXG4gICAgICAgIG1hZ25ldFg6IE1hdGgucm91bmQobXAueCksXG4gICAgICAgIG1hZ25ldFk6IE1hdGgucm91bmQobXAueSksXG4gICAgICAgIHBvd2VyT246IHRoaXMubWFnbmV0LnBvd2VyT24sXG4gICAgICAgIHR1cm5zOiB0aGlzLm1hZ25ldC50dXJucyxcbiAgICAgICAgY3VycmVudDogdGhpcy5tYWduZXQuY3VycmVudCxcbiAgICAgICAgY29yZTogdGhpcy5tYWduZXQuY29yZSxcbiAgICAgICAgZm9yY2VOZXd0b25zOiB0aGlzLm1hZ25ldC5mb3JjZU5ld3RvbnMsXG4gICAgICAgIGJhdHRlcnk6IE1hdGgucm91bmQodGhpcy5tYWduZXQuYmF0dGVyeSksXG4gICAgICAgIGhlYXQ6IE1hdGgucm91bmQodGhpcy5tYWduZXQuaGVhdCksXG4gICAgICAgIG92ZXJoZWF0ZWQ6IHRoaXMubWFnbmV0Lm92ZXJoZWF0ZWQsXG4gICAgICAgIGhvbGRpbmdDb3VudCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSB0aGlzLmJ1aWxkU3RhdGVTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5idWlsZFN0YXRlU25hcHNob3QoKSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgICAgICBjb25zdCBjb3VudCA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvIHN0ZXApKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihzdGVwKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICBzZXRNYWduZXRQYXJhbXM6IChwYXJhbXMpID0+IHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYXJhbXMudHVybnMgPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgdGhpcy5tYWduZXQudHVybnMgPSBQaGFzZXIuTWF0aC5DbGFtcChwYXJhbXMudHVybnMsIFRVUk5TX01JTiwgVFVSTlNfTUFYKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodHlwZW9mIHBhcmFtcy5jdXJyZW50ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHRoaXMubWFnbmV0LmN1cnJlbnQgPSBQaGFzZXIuTWF0aC5DbGFtcChwYXJhbXMuY3VycmVudCwgQ1VSUkVOVF9NSU4sIENVUlJFTlRfTUFYKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAocGFyYW1zLmNvcmUgPT09ICdhaXInIHx8IHBhcmFtcy5jb3JlID09PSAnaXJvbicpIHtcbiAgICAgICAgICB0aGlzLm1hZ25ldC5jb3JlID0gcGFyYW1zLmNvcmU7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5tYWduZXQuZm9yY2VOZXd0b25zID0gY29tcHV0ZU1hZ25ldGljRm9yY2UodGhpcy5tYWduZXQudHVybnMsIHRoaXMubWFnbmV0LmN1cnJlbnQsIHRoaXMubWFnbmV0LmNvcmUpO1xuICAgICAgICBpZiAodHlwZW9mIHBhcmFtcy5wb3dlck9uID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICB0aGlzLnRvZ2dsZVBvd2VyKHBhcmFtcy5wb3dlck9uKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9Db250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzY2VuZTogUGhhc2VyLlNjZW5lO1xuICBwcml2YXRlIGJnbT86IFBoYXNlci5Tb3VuZC5CYXNlU291bmQ7XG4gIHByaXZhdGUgaHVtPzogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5pc1BsYXlpbmcgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBjdHggPSAodGhpcy5zY2VuZS5zb3VuZCBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZE1hbmFnZXIpLmNvbnRleHQ7XG4gICAgICBpZiAoY3R4ICYmIGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdm9pZCBjdHgucmVzdW1lKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgaWYgSFRNTDUgYXVkaW8gZmFsbGJhY2tcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2JnbScpICYmICF0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20gPSB0aGlzLnNjZW5lLnNvdW5kLmFkZCgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjggfSk7XG4gICAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cygnbWFnX2h1bScpICYmICF0aGlzLmh1bSkge1xuICAgICAgdGhpcy5odW0gPSB0aGlzLnNjZW5lLnNvdW5kLmFkZCgnbWFnX2h1bScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIHRoaXMuc2NlbmUuc291bmQubXV0ZSA9IG11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVNYWduZXRIdW0oYWN0aXZlOiBib29sZWFuLCBmb3JjZU5ld3RvbnM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5odW0pIHJldHVybjtcbiAgICBpZiAoYWN0aXZlICYmICF0aGlzLm11dGVkKSB7XG4gICAgICBjb25zdCBub3JtID0gUGhhc2VyLk1hdGguQ2xhbXAoZm9yY2VOZXd0b25zIC8gMzUwMCwgMC4wOCwgMSk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSAwLjA4ICsgbm9ybSAqIDAuMjQ7XG4gICAgICBjb25zdCB0YXJnZXRSYXRlID0gMC43OCArIG5vcm0gKiAwLjY1O1xuICAgICAgaWYgKCF0aGlzLmh1bS5pc1BsYXlpbmcpIHtcbiAgICAgICAgdGhpcy5odW0ucGxheSh7IGxvb3A6IHRydWUsIHZvbHVtZTogdGFyZ2V0Vm9sLCByYXRlOiB0YXJnZXRSYXRlIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgd2ViU291bmQgPSB0aGlzLmh1bSBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZDtcbiAgICAgICAgd2ViU291bmQuc2V0Vm9sdW1lKHRhcmdldFZvbCk7XG4gICAgICAgIHdlYlNvdW5kLnNldFJhdGUodGFyZ2V0UmF0ZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmh1bS5pc1BsYXlpbmcpIHtcbiAgICAgIHRoaXMuaHVtLnN0b3AoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IHN0cmluZywgdm9sdW1lID0gMC41NSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSByZXR1cm47XG4gICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUsIHJhdGUgfSk7XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnN0b3AoKTtcbiAgICAgIHRoaXMuYmdtLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYmdtID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgICBpZiAodGhpcy5odW0pIHtcbiAgICAgIHRoaXMuaHVtLnN0b3AoKTtcbiAgICAgIHRoaXMuaHVtLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuaHVtID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IENvcmVNYXRlcmlhbCwgR2FtZVNjcmVlbiwgR2FtZVN0YXRlU25hcHNob3QsIE1hZ25ldFN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBpc1RvdWNoRGV2aWNlIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25BZGp1c3RUdXJuczogKGRlbHRhOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQWRqdXN0Q3VycmVudDogKGRlbHRhOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlQ29yZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVQb3dlcjogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFRhY3RpbGVCdXR0b24ge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3VibGFiZWw/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBmaWxsQ29sb3I6IG51bWJlcjtcbiAgYm9yZGVyQ29sb3I6IG51bWJlcjtcbiAgcHJlc3NlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIFNjcmFweWFyZEh1ZCB7XG4gIHByaXZhdGUgc2NlbmU6IFBoYXNlci5TY2VuZTtcbiAgcHJpdmF0ZSBjYjogSHVkQ2FsbGJhY2tzO1xuXG4gIHB1YmxpYyB0b3BCYXJIZWlnaHQgPSA1NjtcbiAgcHVibGljIGJvdHRvbURlY2tIZWlnaHQgPSAxMDI7XG5cbiAgcHJpdmF0ZSByb290OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRvcEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZGVja0JnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gVG9wIGJhciByZWFkb3V0c1xuICBwcml2YXRlIHNoaWZ0VGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcXVvdGFUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpbWVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmb3JjZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGludGVncml0eUdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVCdG46IFRhY3RpbGVCdXR0b247XG5cbiAgLy8gQm90dG9tIGNvbnNvbGUgY29udHJvbHNcbiAgcHJpdmF0ZSB0dXJuc1RpdGxlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0dXJuc1ZhbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHVybnNNaW51c0J0bjogVGFjdGlsZUJ1dHRvbjtcbiAgcHJpdmF0ZSB0dXJuc1BsdXNCdG46IFRhY3RpbGVCdXR0b247XG5cbiAgcHJpdmF0ZSBjdXJyZW50VGl0bGU6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGN1cnJlbnRWYWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGN1cnJlbnRNaW51c0J0bjogVGFjdGlsZUJ1dHRvbjtcbiAgcHJpdmF0ZSBjdXJyZW50UGx1c0J0bjogVGFjdGlsZUJ1dHRvbjtcblxuICBwcml2YXRlIGNvcmVUaXRsZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29yZUJ0bjogVGFjdGlsZUJ1dHRvbjtcblxuICBwcml2YXRlIGdhdWdlVGl0bGU6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdhdWdlR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2F1Z2VTdGF0dXNUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHBvd2VyQnRuOiBUYWN0aWxlQnV0dG9uO1xuXG4gIC8vIE92ZXJsYXlzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRpdGxlRGltOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHRpdGxlUGFuZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aXRsZUhlYWRpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpdGxlU3ViOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aXRsZVRpcHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpdGxlSGlnaFNjb3JlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFydEJ0bjogVGFjdGlsZUJ1dHRvbjtcblxuICBwcml2YXRlIGdhbWVPdmVyT3ZlcmxheTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBvdmVyRGltOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIG92ZXJQYW5lbDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJIZWFkaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBvdmVyUmVhc29uOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBvdmVyU3RhdHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlc3RhcnRCdG46IFRhY3RpbGVCdXR0b247XG5cbiAgLy8gQmFubmVyIHRvYXN0XG4gIHByaXZhdGUgYmFubmVyQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiYW5uZXJUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiYW5uZXJUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgaW50ZWdyaXR5T3JpZ2luID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgZ2F1Z2VSZWN0ID0geyB4OiAwLCB5OiAwLCB3OiAxNjAsIGg6IDQ4IH07XG4gIHByaXZhdGUgbGFzdFNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSwgY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMucm9vdCA9IHNjZW5lLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjAwKTtcbiAgICB0aGlzLnRvcEJnID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kZWNrQmcgPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmludGVncml0eUdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZ2F1Z2VHZnggPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJhbm5lckJnID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLnJvb3QuYWRkKFt0aGlzLnRvcEJnLCB0aGlzLmRlY2tCZywgdGhpcy5pbnRlZ3JpdHlHZngsIHRoaXMuZ2F1Z2VHZngsIHRoaXMuYmFubmVyQmddKTtcblxuICAgIGNvbnN0IGZvbnRCb2xkID0gJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZic7XG4gICAgY29uc3QgZm9udE1vbm8gPSAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJztcblxuICAgIC8vIFRvcCBiYXIgbGFiZWxzXG4gICAgdGhpcy5zaGlmdFRleHQgPSBzY2VuZS5hZGQudGV4dCgwLCAwLCAnU0hJRlQgMScsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRCb2xkLFxuICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmZiZTU1JyxcbiAgICB9KS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMucXVvdGFUZXh0ID0gc2NlbmUuYWRkLnRleHQoMCwgMCwgJ1NURUVMIDAvNCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNb25vLFxuICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZThmMWY4JyxcbiAgICB9KS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuc2NvcmVUZXh0ID0gc2NlbmUuYWRkLnRleHQoMCwgMCwgJ1NDT1JFIDAnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMudGltZVRleHQgPSBzY2VuZS5hZGQudGV4dCgwLCAwLCAnOTBzJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyM3ZWU3ODcnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmZvcmNlVGV4dCA9IHNjZW5lLmFkZC50ZXh0KDAsIDAsICdGT1JDRSA3MjAgTicsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNb25vLFxuICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmY5YjQyJyxcbiAgICB9KS5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuY3JlYXRlQnV0dG9uKDQ4LCAzNiwgJ1NGWCcsICcnLCAweDI2MzI0MiwgMHg1YzczOGYsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25Ub2dnbGVNdXRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvb3QuYWRkKFtcbiAgICAgIHRoaXMuc2hpZnRUZXh0LFxuICAgICAgdGhpcy5xdW90YVRleHQsXG4gICAgICB0aGlzLnNjb3JlVGV4dCxcbiAgICAgIHRoaXMudGltZVRleHQsXG4gICAgICB0aGlzLmZvcmNlVGV4dCxcbiAgICAgIHRoaXMubXV0ZUJ0bi5jb250YWluZXIsXG4gICAgXSk7XG5cbiAgICAvLyBCb3R0b20gY29uc29sZSBjb250cm9sc1xuICAgIHRoaXMudHVybnNUaXRsZSA9IHNjZW5lLmFkZC50ZXh0KDAsIDAsICdDT0lMIFRVUk5TIChOKScsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRCb2xkLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZjJiODgwJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwKTtcblxuICAgIHRoaXMudHVybnNWYWwgPSBzY2VuZS5hZGQudGV4dCgwLCAwLCAnNDAgVCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRNb25vLFxuICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50dXJuc01pbnVzQnRuID0gdGhpcy5jcmVhdGVCdXR0b24oNDQsIDQ0LCAnXHUyMjEyJywgJycsIDB4MmEzNDQyLCAweGM3N2I0MywgKCkgPT4gdGhpcy5jYi5vbkFkanVzdFR1cm5zKC0xMCkpO1xuICAgIHRoaXMudHVybnNQbHVzQnRuID0gdGhpcy5jcmVhdGVCdXR0b24oNDQsIDQ0LCAnKycsICcnLCAweDJhMzQ0MiwgMHhjNzdiNDMsICgpID0+IHRoaXMuY2Iub25BZGp1c3RUdXJucygxMCkpO1xuXG4gICAgdGhpcy5jdXJyZW50VGl0bGUgPSBzY2VuZS5hZGQudGV4dCgwLCAwLCAnQ1VSUkVOVCAoSSknLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250Qm9sZCxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzhmZDNmZicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMCk7XG5cbiAgICB0aGlzLmN1cnJlbnRWYWwgPSBzY2VuZS5hZGQudGV4dCgwLCAwLCAnNCBBJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmN1cnJlbnRNaW51c0J0biA9IHRoaXMuY3JlYXRlQnV0dG9uKDQ0LCA0NCwgJ1x1MjIxMicsICcnLCAweDJhMzQ0MiwgMHg0ZWEzZDksICgpID0+IHRoaXMuY2Iub25BZGp1c3RDdXJyZW50KC0xKSk7XG4gICAgdGhpcy5jdXJyZW50UGx1c0J0biA9IHRoaXMuY3JlYXRlQnV0dG9uKDQ0LCA0NCwgJysnLCAnJywgMHgyYTM0NDIsIDB4NGVhM2Q5LCAoKSA9PiB0aGlzLmNiLm9uQWRqdXN0Q3VycmVudCgxKSk7XG5cbiAgICB0aGlzLmNvcmVUaXRsZSA9IHNjZW5lLmFkZC50ZXh0KDAsIDAsICdDT1JFIE1BVEVSSUFMJywge1xuICAgICAgZm9udEZhbWlseTogZm9udEJvbGQsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmZmQwODknLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDApO1xuXG4gICAgdGhpcy5jb3JlQnRuID0gdGhpcy5jcmVhdGVCdXR0b24oMTM0LCA0OCwgJ1NPRlQgSVJPTicsICc0LjV4IEJPT1NUJywgMHg1YzM0MWQsIDB4ZmY5YjQyLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlQ29yZSgpKTtcblxuICAgIHRoaXMuZ2F1Z2VUaXRsZSA9IHNjZW5lLmFkZC50ZXh0KDAsIDAsICdCQVRURVJZIC8gSEVBVCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRCb2xkLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjYzhkNmU1JyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwKTtcblxuICAgIHRoaXMuZ2F1Z2VTdGF0dXNUZXh0ID0gc2NlbmUuYWRkLnRleHQoMCwgMCwgJ1JFQURZJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyM3ZWU3ODcnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnBvd2VyQnRuID0gdGhpcy5jcmVhdGVCdXR0b24oMTY0LCA2MiwgJ01BR05FVCBPRkYnLCAnU1BBQ0UgLyBUQVAnLCAweDJhMzQ0MiwgMHg3ZDkyYWIsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVQb3dlcigpKTtcblxuICAgIHRoaXMucm9vdC5hZGQoW1xuICAgICAgdGhpcy50dXJuc1RpdGxlLFxuICAgICAgdGhpcy50dXJuc1ZhbCxcbiAgICAgIHRoaXMudHVybnNNaW51c0J0bi5jb250YWluZXIsXG4gICAgICB0aGlzLnR1cm5zUGx1c0J0bi5jb250YWluZXIsXG4gICAgICB0aGlzLmN1cnJlbnRUaXRsZSxcbiAgICAgIHRoaXMuY3VycmVudFZhbCxcbiAgICAgIHRoaXMuY3VycmVudE1pbnVzQnRuLmNvbnRhaW5lcixcbiAgICAgIHRoaXMuY3VycmVudFBsdXNCdG4uY29udGFpbmVyLFxuICAgICAgdGhpcy5jb3JlVGl0bGUsXG4gICAgICB0aGlzLmNvcmVCdG4uY29udGFpbmVyLFxuICAgICAgdGhpcy5nYXVnZVRpdGxlLFxuICAgICAgdGhpcy5nYXVnZVN0YXR1c1RleHQsXG4gICAgICB0aGlzLnBvd2VyQnRuLmNvbnRhaW5lcixcbiAgICBdKTtcblxuICAgIC8vIEJhbm5lciB0b2FzdFxuICAgIHRoaXMuYmFubmVyVGV4dCA9IHNjZW5lLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250Qm9sZCxcbiAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZjRkNicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnJvb3QuYWRkKHRoaXMuYmFubmVyVGV4dCk7XG4gICAgdGhpcy5iYW5uZXJCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmJhbm5lclRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBUaXRsZSBPdmVybGF5XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDMwMCk7XG4gICAgdGhpcy50aXRsZURpbSA9IHNjZW5lLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTI4MCwgNzIwLCAweDBiMTAxNywgMC41OCkuc2V0T3JpZ2luKDAsIDApO1xuICAgIHRoaXMudGl0bGVQYW5lbCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudGl0bGVIZWFkaW5nID0gc2NlbmUuYWRkLnRleHQoMCwgMCwgJ01BR05FVElDIFNDUkFQIExJRlQnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250Qm9sZCxcbiAgICAgIGZvbnRTaXplOiAnNDJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmYmU1NScsXG4gICAgICBzdHJva2U6ICcjMTIxNzFmJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50aXRsZVN1YiA9IHNjZW5lLmFkZC50ZXh0KDAsIDAsICdTT1JUIEhFQVZZIFNURUVMICBcdTIwMjIgIFJFSkVDVCBBTFVNSU5VTSAgXHUyMDIyICBTV0FUIFJVU1QtQk9UUycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRCb2xkLFxuICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZDZlNGYwJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgY29udHJvbEhpbnQgPSBpc1RvdWNoRGV2aWNlKClcbiAgICAgID8gJ0RyYWcgeWFyZCB0byBhaW0gY3JhbmUgIFx1MjAyMiAgVGFwIE1BR05FVCB0byBsaWZ0L2Ryb3AgIFx1MjAyMiAgVGFwIFJ1c3QtQm90cyB0byB6YXAhJ1xuICAgICAgOiAnQ2xpY2svRHJhZyBvciBXQVNEIHRvIG1vdmUgY3JhbmUgIFx1MjAyMiAgU1BBQ0UgdG8gdG9nZ2xlIG1hZ25ldCAgXHUyMDIyICBDbGljayBSdXN0LUJvdHMgdG8gemFwISc7XG5cbiAgICB0aGlzLnRpdGxlVGlwcyA9IHNjZW5lLmFkZC50ZXh0KFxuICAgICAgMCxcbiAgICAgIDAsXG4gICAgICBgJHtjb250cm9sSGludH1cXG5MaWZ0IEZvcmNlID0gQ29pbCBUdXJucyAoTikgXHUwMEQ3IEN1cnJlbnQgKEkpIFx1MDBENyBDb3JlIFBlcm1lYWJpbGl0eSAoSXJvbiA9IDQuNVx1MDBENylgLFxuICAgICAge1xuICAgICAgICBmb250RmFtaWx5OiBmb250Qm9sZCxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjYThiZmQ0JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogNixcbiAgICAgIH1cbiAgICApLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnRpdGxlSGlnaFNjb3JlID0gc2NlbmUuYWRkLnRleHQoMCwgMCwgJ0JFU1QgU0NPUkU6IDAnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250TW9ubyxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzdlZTc4NycsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuc3RhcnRCdG4gPSB0aGlzLmNyZWF0ZUJ1dHRvbigyMzAsIDU2LCAnU1RBUlQgU0hJRlQnLCAnJywgMHhkOTZiMWYsIDB4ZmZkMDg5LCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uU3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGQoW1xuICAgICAgdGhpcy50aXRsZURpbSxcbiAgICAgIHRoaXMudGl0bGVQYW5lbCxcbiAgICAgIHRoaXMudGl0bGVIZWFkaW5nLFxuICAgICAgdGhpcy50aXRsZVN1YixcbiAgICAgIHRoaXMudGl0bGVUaXBzLFxuICAgICAgdGhpcy50aXRsZUhpZ2hTY29yZSxcbiAgICAgIHRoaXMuc3RhcnRCdG4uY29udGFpbmVyLFxuICAgIF0pO1xuXG4gICAgLy8gR2FtZSBPdmVyIE92ZXJsYXlcbiAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheSA9IHNjZW5lLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzEwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLm92ZXJEaW0gPSBzY2VuZS5hZGQucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHgwOTBkMTQsIDAuNzIpLnNldE9yaWdpbigwLCAwKTtcbiAgICB0aGlzLm92ZXJQYW5lbCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMub3ZlckhlYWRpbmcgPSBzY2VuZS5hZGQudGV4dCgwLCAwLCAnU0hJRlQgQ09NUExFVEUnLCB7XG4gICAgICBmb250RmFtaWx5OiBmb250Qm9sZCxcbiAgICAgIGZvbnRTaXplOiAnNDBweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmN2I1NCcsXG4gICAgICBzdHJva2U6ICcjMTIxNzFmJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5vdmVyUmVhc29uID0gc2NlbmUuYWRkLnRleHQoMCwgMCwgJ1RJTUUgRVhQSVJFRCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGZvbnRCb2xkLFxuICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmZkMDg5JyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5vdmVyU3RhdHMgPSBzY2VuZS5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogZm9udE1vbm8sXG4gICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNlOGYxZjgnLFxuICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgbGluZVNwYWNpbmc6IDgsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMucmVzdGFydEJ0biA9IHRoaXMuY3JlYXRlQnV0dG9uKDIzMCwgNTYsICdQTEFZIEFHQUlOJywgJycsIDB4ZDk2YjFmLCAweGZmZDA4OSwgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblJlc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheS5hZGQoW1xuICAgICAgdGhpcy5vdmVyRGltLFxuICAgICAgdGhpcy5vdmVyUGFuZWwsXG4gICAgICB0aGlzLm92ZXJIZWFkaW5nLFxuICAgICAgdGhpcy5vdmVyUmVhc29uLFxuICAgICAgdGhpcy5vdmVyU3RhdHMsXG4gICAgICB0aGlzLnJlc3RhcnRCdG4uY29udGFpbmVyLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVCdXR0b24oXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgc3VidGV4dDogc3RyaW5nLFxuICAgIGZpbGxDb2xvcjogbnVtYmVyLFxuICAgIGJvcmRlckNvbG9yOiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBUYWN0aWxlQnV0dG9uIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLnNjZW5lLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgYmcgPSB0aGlzLnNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5zY2VuZS5hZGQudGV4dCgwLCBzdWJ0ZXh0ID8gLTcgOiAwLCB0ZXh0LCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiB3ID49IDE1MCA/ICcxOHB4JyA6ICcxNnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgbGV0IHN1YmxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IHVuZGVmaW5lZDtcbiAgICBpZiAoc3VidGV4dCkge1xuICAgICAgc3VibGFiZWwgPSB0aGlzLnNjZW5lLmFkZC50ZXh0KDAsIDEyLCBzdWJ0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlMGI1JyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgfVxuXG4gICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuc2NlbmUuYWRkLnpvbmUoMCwgMCwgTWF0aC5tYXgoNDQsIHcpLCBNYXRoLm1heCg0NCwgaCkpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGNvbnRhaW5lci5hZGQoc3VibGFiZWwgPyBbYmcsIGxhYmVsLCBzdWJsYWJlbCwgaGl0Wm9uZV0gOiBbYmcsIGxhYmVsLCBoaXRab25lXSk7XG5cbiAgICBjb25zdCBidG46IFRhY3RpbGVCdXR0b24gPSB7XG4gICAgICBjb250YWluZXIsXG4gICAgICBiZyxcbiAgICAgIGxhYmVsLFxuICAgICAgc3VibGFiZWwsXG4gICAgICBoaXRab25lLFxuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICBmaWxsQ29sb3IsXG4gICAgICBib3JkZXJDb2xvcixcbiAgICAgIHByZXNzZWQ6IGZhbHNlLFxuICAgIH07XG5cbiAgICBjb25zdCBkcmF3ID0gKCkgPT4gdGhpcy5yZWRyYXdCdXR0b24oYnRuKTtcbiAgICBkcmF3KCk7XG5cbiAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgIGJ0bi5wcmVzc2VkID0gdHJ1ZTtcbiAgICAgIGRyYXcoKTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcbiAgICBoaXRab25lLm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICBidG4ucHJlc3NlZCA9IGZhbHNlO1xuICAgICAgZHJhdygpO1xuICAgIH0pO1xuICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICBpZiAoYnRuLnByZXNzZWQpIHtcbiAgICAgICAgYnRuLnByZXNzZWQgPSBmYWxzZTtcbiAgICAgICAgZHJhdygpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgcmV0dXJuIGJ0bjtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3QnV0dG9uKGJ0bjogVGFjdGlsZUJ1dHRvbik6IHZvaWQge1xuICAgIGNvbnN0IHsgYmcsIHcsIGgsIGZpbGxDb2xvciwgYm9yZGVyQ29sb3IsIHByZXNzZWQgfSA9IGJ0bjtcbiAgICBiZy5jbGVhcigpO1xuICAgIGNvbnN0IHlPZmYgPSBwcmVzc2VkID8gMiA6IDA7XG4gICAgLy8gRHJvcCBiZXZlbFxuICAgIGJnLmZpbGxTdHlsZSgweDBjMTAxNywgMC44NSk7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyICsgMywgdywgaCwgOCk7XG4gICAgLy8gTWFpbiBwbGF0ZVxuICAgIGJnLmZpbGxTdHlsZShmaWxsQ29sb3IsIDEpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiArIHlPZmYsIHcsIGgsIDgpO1xuICAgIC8vIFRvcCBoaWdobGlnaHRcbiAgICBiZy5maWxsU3R5bGUoMHhmZmZmZmYsIHByZXNzZWQgPyAwLjA0IDogMC4xNCk7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDMsIC1oIC8gMiArIDIgKyB5T2ZmLCB3IC0gNiwgaCAqIDAuMzYsIDUpO1xuICAgIC8vIEJvcmRlclxuICAgIGJnLmxpbmVTdHlsZSgyLCBib3JkZXJDb2xvciwgMSk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyB5T2ZmLCB3LCBoLCA4KTtcblxuICAgIGJ0bi5sYWJlbC55ID0gKGJ0bi5zdWJsYWJlbCA/IC04IDogMCkgKyB5T2ZmO1xuICAgIGlmIChidG4uc3VibGFiZWwpIHtcbiAgICAgIGJ0bi5zdWJsYWJlbC55ID0gMTIgKyB5T2ZmO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzaXplQnV0dG9uKGJ0bjogVGFjdGlsZUJ1dHRvbiwgdzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBidG4udyA9IHc7XG4gICAgYnRuLmggPSBoO1xuICAgIGJ0bi5oaXRab25lLnNldFNpemUoTWF0aC5tYXgoNDQsIHcpLCBNYXRoLm1heCg0NCwgaCkpO1xuICAgIHRoaXMucmVkcmF3QnV0dG9uKGJ0bik7XG4gIH1cblxuICBwdWJsaWMgbGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IHdpZHRoO1xuICAgIHRoaXMudmlld0ggPSBoZWlnaHQ7XG5cbiAgICBjb25zdCBjb21wYWN0ID0gd2lkdGggPCA5MDAgfHwgaGVpZ2h0IDwgNDYwO1xuICAgIHRoaXMudG9wQmFySGVpZ2h0ID0gY29tcGFjdCA/IDQ2IDogNTY7XG4gICAgdGhpcy5ib3R0b21EZWNrSGVpZ2h0ID0gY29tcGFjdCA/IDg2IDogMTAyO1xuXG4gICAgLy8gVG9wIGJhciBwbGF0ZVxuICAgIHRoaXMudG9wQmcuY2xlYXIoKTtcbiAgICB0aGlzLnRvcEJnLmZpbGxTdHlsZSgweDEzMTkyMiwgMC45Mik7XG4gICAgdGhpcy50b3BCZy5maWxsUmVjdCgwLCAwLCB3aWR0aCwgdGhpcy50b3BCYXJIZWlnaHQpO1xuICAgIHRoaXMudG9wQmcubGluZVN0eWxlKDIsIDB4M2I0YzYzLCAxKTtcbiAgICB0aGlzLnRvcEJnLmxpbmVCZXR3ZWVuKDAsIHRoaXMudG9wQmFySGVpZ2h0LCB3aWR0aCwgdGhpcy50b3BCYXJIZWlnaHQpO1xuICAgIC8vIFN1YnRsZSBjb3BwZXIgYWNjZW50IGxpbmVcbiAgICB0aGlzLnRvcEJnLmxpbmVTdHlsZSgxLCAweGQ5N2QzYSwgMC42KTtcbiAgICB0aGlzLnRvcEJnLmxpbmVCZXR3ZWVuKDAsIHRoaXMudG9wQmFySGVpZ2h0IC0gMiwgd2lkdGgsIHRoaXMudG9wQmFySGVpZ2h0IC0gMik7XG5cbiAgICBjb25zdCB0b3BZID0gdGhpcy50b3BCYXJIZWlnaHQgKiAwLjU7XG4gICAgY29uc3QgbGVmdFNhZmUgPSBjb21wYWN0ID8gNTQgOiAxODtcbiAgICBjb25zdCBmb250U2NhbGUgPSBjb21wYWN0ID8gMC44NiA6IDEuMDtcblxuICAgIHRoaXMuc2hpZnRUZXh0LnNldEZvbnRTaXplKE1hdGgucm91bmQoMTggKiBmb250U2NhbGUpKS5zZXRQb3NpdGlvbihsZWZ0U2FmZSwgdG9wWSk7XG4gICAgdGhpcy5xdW90YVRleHQuc2V0Rm9udFNpemUoTWF0aC5yb3VuZCgxNiAqIGZvbnRTY2FsZSkpLnNldFBvc2l0aW9uKGxlZnRTYWZlICsgKGNvbXBhY3QgPyA4NCA6IDEwNiksIHRvcFkpO1xuICAgIHRoaXMuaW50ZWdyaXR5T3JpZ2luID0geyB4OiBsZWZ0U2FmZSArIChjb21wYWN0ID8gMTk2IDogMjQ0KSwgeTogdG9wWSB9O1xuXG4gICAgdGhpcy5zY29yZVRleHQuc2V0Rm9udFNpemUoTWF0aC5yb3VuZCgxOCAqIGZvbnRTY2FsZSkpLnNldFBvc2l0aW9uKHdpZHRoICogMC41MiwgdG9wWSk7XG4gICAgdGhpcy50aW1lVGV4dC5zZXRGb250U2l6ZShNYXRoLnJvdW5kKDE4ICogZm9udFNjYWxlKSkuc2V0UG9zaXRpb24od2lkdGggKiAwLjY3LCB0b3BZKTtcblxuICAgIGNvbnN0IG11dGVXID0gY29tcGFjdCA/IDQ2IDogNTQ7XG4gICAgY29uc3QgbXV0ZUggPSBjb21wYWN0ID8gMzQgOiAzODtcbiAgICB0aGlzLnJlc2l6ZUJ1dHRvbih0aGlzLm11dGVCdG4sIG11dGVXLCBtdXRlSCk7XG4gICAgdGhpcy5tdXRlQnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbih3aWR0aCAtIDE0IC0gbXV0ZVcgLyAyLCB0b3BZKTtcblxuICAgIHRoaXMuZm9yY2VUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoTWF0aC5yb3VuZCgxNiAqIGZvbnRTY2FsZSkpXG4gICAgICAuc2V0UG9zaXRpb24od2lkdGggLSAyNiAtIG11dGVXLCB0b3BZKTtcblxuICAgIC8vIEJvdHRvbSBjb25zb2xlIGRlY2tcbiAgICBjb25zdCBkZWNrWSA9IGhlaWdodCAtIHRoaXMuYm90dG9tRGVja0hlaWdodDtcbiAgICB0aGlzLmRlY2tCZy5jbGVhcigpO1xuICAgIHRoaXMuZGVja0JnLmZpbGxTdHlsZSgweDE0MWIyNCwgMC45Nik7XG4gICAgdGhpcy5kZWNrQmcuZmlsbFJlY3QoMCwgZGVja1ksIHdpZHRoLCB0aGlzLmJvdHRvbURlY2tIZWlnaHQpO1xuICAgIHRoaXMuZGVja0JnLmxpbmVTdHlsZSgzLCAweDRiNWQ3NSwgMSk7XG4gICAgdGhpcy5kZWNrQmcubGluZUJldHdlZW4oMCwgZGVja1ksIHdpZHRoLCBkZWNrWSk7XG4gICAgdGhpcy5kZWNrQmcubGluZVN0eWxlKDEsIDB4ZTA4NjNiLCAwLjc1KTtcbiAgICB0aGlzLmRlY2tCZy5saW5lQmV0d2VlbigwLCBkZWNrWSArIDMsIHdpZHRoLCBkZWNrWSArIDMpO1xuXG4gICAgLy8gNSBwcm9wb3J0aW9uYWwgY29sdW1ucyBhY3Jvc3MgdGhlIGNvbnNvbGUgZGVja1xuICAgIGNvbnN0IHBhZFggPSBNYXRoLm1heCgxMiwgTWF0aC5yb3VuZCh3aWR0aCAqIDAuMDE4KSk7XG4gICAgY29uc3QgdXNhYmxlVyA9IHdpZHRoIC0gcGFkWCAqIDI7XG4gICAgY29uc3QgY29sMVggPSBwYWRYICsgdXNhYmxlVyAqIDAuMTE7XG4gICAgY29uc3QgY29sMlggPSBwYWRYICsgdXNhYmxlVyAqIDAuMzE7XG4gICAgY29uc3QgY29sM1ggPSBwYWRYICsgdXNhYmxlVyAqIDAuNTA7XG4gICAgY29uc3QgY29sNFggPSBwYWRYICsgdXNhYmxlVyAqIDAuNzA7XG4gICAgY29uc3QgY29sNVggPSBwYWRYICsgdXNhYmxlVyAqIDAuODk1O1xuXG4gICAgLy8gU3VidGxlIGNvbHVtbiBkaXZpZGVyc1xuICAgIHRoaXMuZGVja0JnLmxpbmVTdHlsZSgxLCAweDJjMzg0OSwgMC45KTtcbiAgICBmb3IgKGNvbnN0IGZyYWMgb2YgWzAuMjEsIDAuNDA1LCAwLjU5NSwgMC43OTVdKSB7XG4gICAgICBjb25zdCBkeCA9IHBhZFggKyB1c2FibGVXICogZnJhYztcbiAgICAgIHRoaXMuZGVja0JnLmxpbmVCZXR3ZWVuKGR4LCBkZWNrWSArIDEwLCBkeCwgaGVpZ2h0IC0gMTApO1xuICAgIH1cblxuICAgIGNvbnN0IHRpdGxlWSA9IGRlY2tZICsgKGNvbXBhY3QgPyA3IDogMTApO1xuICAgIGNvbnN0IGN0cmxZID0gZGVja1kgKyAoY29tcGFjdCA/IDUwIDogNTgpO1xuICAgIGNvbnN0IHN0ZXBTaXplID0gY29tcGFjdCA/IDQwIDogNDQ7XG4gICAgY29uc3Qgc3RlcE9mZnNldCA9IGNvbXBhY3QgPyBNYXRoLm1pbig1NCwgdXNhYmxlVyAqIDAuMDY4KSA6IE1hdGgubWluKDY0LCB1c2FibGVXICogMC4wNjQpO1xuXG4gICAgY29uc3QgdGl0bGVGb250UHggPSBjb21wYWN0ID8gMTEgOiAxMztcbiAgICBjb25zdCB2YWxGb250UHggPSBjb21wYWN0ID8gMTUgOiAxODtcblxuICAgIC8vIENvbCAxOiBUdXJucyAoTilcbiAgICB0aGlzLnR1cm5zVGl0bGUuc2V0Rm9udFNpemUodGl0bGVGb250UHgpLnNldFBvc2l0aW9uKGNvbDFYLCB0aXRsZVkpO1xuICAgIHRoaXMudHVybnNWYWwuc2V0Rm9udFNpemUodmFsRm9udFB4KS5zZXRQb3NpdGlvbihjb2wxWCwgY3RybFkpO1xuICAgIHRoaXMucmVzaXplQnV0dG9uKHRoaXMudHVybnNNaW51c0J0biwgc3RlcFNpemUsIHN0ZXBTaXplKTtcbiAgICB0aGlzLnJlc2l6ZUJ1dHRvbih0aGlzLnR1cm5zUGx1c0J0biwgc3RlcFNpemUsIHN0ZXBTaXplKTtcbiAgICB0aGlzLnR1cm5zTWludXNCdG4uY29udGFpbmVyLnNldFBvc2l0aW9uKGNvbDFYIC0gc3RlcE9mZnNldCwgY3RybFkpO1xuICAgIHRoaXMudHVybnNQbHVzQnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihjb2wxWCArIHN0ZXBPZmZzZXQsIGN0cmxZKTtcblxuICAgIC8vIENvbCAyOiBDdXJyZW50IChJKVxuICAgIHRoaXMuY3VycmVudFRpdGxlLnNldEZvbnRTaXplKHRpdGxlRm9udFB4KS5zZXRQb3NpdGlvbihjb2wyWCwgdGl0bGVZKTtcbiAgICB0aGlzLmN1cnJlbnRWYWwuc2V0Rm9udFNpemUodmFsRm9udFB4KS5zZXRQb3NpdGlvbihjb2wyWCwgY3RybFkpO1xuICAgIHRoaXMucmVzaXplQnV0dG9uKHRoaXMuY3VycmVudE1pbnVzQnRuLCBzdGVwU2l6ZSwgc3RlcFNpemUpO1xuICAgIHRoaXMucmVzaXplQnV0dG9uKHRoaXMuY3VycmVudFBsdXNCdG4sIHN0ZXBTaXplLCBzdGVwU2l6ZSk7XG4gICAgdGhpcy5jdXJyZW50TWludXNCdG4uY29udGFpbmVyLnNldFBvc2l0aW9uKGNvbDJYIC0gc3RlcE9mZnNldCwgY3RybFkpO1xuICAgIHRoaXMuY3VycmVudFBsdXNCdG4uY29udGFpbmVyLnNldFBvc2l0aW9uKGNvbDJYICsgc3RlcE9mZnNldCwgY3RybFkpO1xuXG4gICAgLy8gQ29sIDM6IENvcmUgbWF0ZXJpYWxcbiAgICB0aGlzLmNvcmVUaXRsZS5zZXRGb250U2l6ZSh0aXRsZUZvbnRQeCkuc2V0UG9zaXRpb24oY29sM1gsIHRpdGxlWSk7XG4gICAgY29uc3QgY29yZVcgPSBNYXRoLm1pbigxNTYsIE1hdGgubWF4KDEwOCwgdXNhYmxlVyAqIDAuMTY1KSk7XG4gICAgY29uc3QgY29yZUggPSBjb21wYWN0ID8gNDQgOiA1MDtcbiAgICB0aGlzLnJlc2l6ZUJ1dHRvbih0aGlzLmNvcmVCdG4sIGNvcmVXLCBjb3JlSCk7XG4gICAgdGhpcy5jb3JlQnRuLmxhYmVsLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxNCA6IDE2KTtcbiAgICB0aGlzLmNvcmVCdG4uY29udGFpbmVyLnNldFBvc2l0aW9uKGNvbDNYLCBjdHJsWSk7XG5cbiAgICAvLyBDb2wgNDogQmF0dGVyeSAmIEhlYXQgZ2F1Z2VzXG4gICAgdGhpcy5nYXVnZVRpdGxlLnNldEZvbnRTaXplKHRpdGxlRm9udFB4KS5zZXRQb3NpdGlvbihjb2w0WCwgdGl0bGVZKTtcbiAgICBjb25zdCBnVyA9IE1hdGgubWluKDE4MCwgTWF0aC5tYXgoMTEwLCB1c2FibGVXICogMC4xNykpO1xuICAgIHRoaXMuZ2F1Z2VSZWN0ID0ge1xuICAgICAgeDogY29sNFggLSBnVyAvIDIsXG4gICAgICB5OiBkZWNrWSArIChjb21wYWN0ID8gMjUgOiAzMSksXG4gICAgICB3OiBnVyxcbiAgICAgIGg6IGNvbXBhY3QgPyAzOCA6IDQ0LFxuICAgIH07XG4gICAgdGhpcy5nYXVnZVN0YXR1c1RleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/IDExIDogMTIpLnNldFBvc2l0aW9uKGNvbDRYLCBkZWNrWSArIHRoaXMuYm90dG9tRGVja0hlaWdodCAtIChjb21wYWN0ID8gMTEgOiAxNCkpO1xuXG4gICAgLy8gQ29sIDU6IFBvd2VyIENvbnRhY3RvclxuICAgIGNvbnN0IHB3clcgPSBNYXRoLm1pbigxNzYsIE1hdGgubWF4KDExOCwgdXNhYmxlVyAqIDAuMTgpKTtcbiAgICBjb25zdCBwd3JIID0gY29tcGFjdCA/IDU4IDogNjg7XG4gICAgdGhpcy5yZXNpemVCdXR0b24odGhpcy5wb3dlckJ0biwgcHdyVywgcHdySCk7XG4gICAgdGhpcy5wb3dlckJ0bi5sYWJlbC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTUgOiAxOCk7XG4gICAgdGhpcy5wb3dlckJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24oY29sNVgsIGRlY2tZICsgdGhpcy5ib3R0b21EZWNrSGVpZ2h0ICogMC41Mik7XG5cbiAgICAvLyBCYW5uZXIgdG9hc3QgKHBvc2l0aW9uZWQgY2xlYXIgb2YgdGhlIG92ZXJoZWFkIGdhbnRyeSByYWlsKVxuICAgIHRoaXMuYmFubmVyVGV4dC5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgdGhpcy50b3BCYXJIZWlnaHQgKyA2Nik7XG5cbiAgICAvLyBUaXRsZSBPdmVybGF5IGxheW91dFxuICAgIHRoaXMudGl0bGVEaW0uc2V0U2l6ZSh3aWR0aCwgaGVpZ2h0KTtcbiAgICBjb25zdCBwYW5lbFcgPSBNYXRoLm1pbig2NDAsIHdpZHRoIC0gMzIpO1xuICAgIGNvbnN0IHBhbmVsSCA9IE1hdGgubWluKDM0MCwgaGVpZ2h0IC0gMzYpO1xuICAgIGNvbnN0IGN4ID0gd2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoZWlnaHQgKiAwLjU7XG5cbiAgICB0aGlzLnRpdGxlUGFuZWwuY2xlYXIoKTtcbiAgICB0aGlzLnRpdGxlUGFuZWwuZmlsbFN0eWxlKDB4MTMxYTI0LCAwLjk0KTtcbiAgICB0aGlzLnRpdGxlUGFuZWwuZmlsbFJvdW5kZWRSZWN0KGN4IC0gcGFuZWxXIC8gMiwgY3kgLSBwYW5lbEggLyAyLCBwYW5lbFcsIHBhbmVsSCwgMTQpO1xuICAgIHRoaXMudGl0bGVQYW5lbC5saW5lU3R5bGUoMywgMHhlMDg2M2IsIDEpO1xuICAgIHRoaXMudGl0bGVQYW5lbC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIHBhbmVsVyAvIDIsIGN5IC0gcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDE0KTtcblxuICAgIHRoaXMudGl0bGVIZWFkaW5nLnNldEZvbnRTaXplKGNvbXBhY3QgPyAyOCA6IDQyKS5zZXRQb3NpdGlvbihjeCwgY3kgLSBwYW5lbEggKiAwLjMwKTtcbiAgICB0aGlzLnRpdGxlU3ViLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMiA6IDE2KS5zZXRQb3NpdGlvbihjeCwgY3kgLSBwYW5lbEggKiAwLjEyKTtcbiAgICB0aGlzLnRpdGxlVGlwc1xuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMiA6IDE0KVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgocGFuZWxXIC0gNDApXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGN5ICsgcGFuZWxIICogMC4wNik7XG4gICAgdGhpcy50aXRsZUhpZ2hTY29yZS5zZXRGb250U2l6ZShjb21wYWN0ID8gMTMgOiAxNSkuc2V0UG9zaXRpb24oY3gsIGN5ICsgcGFuZWxIICogMC4yMik7XG4gICAgdGhpcy5yZXNpemVCdXR0b24odGhpcy5zdGFydEJ0biwgY29tcGFjdCA/IDE5NiA6IDIzMCwgY29tcGFjdCA/IDQ4IDogNTQpO1xuICAgIHRoaXMuc3RhcnRCdG4uY29udGFpbmVyLnNldFBvc2l0aW9uKGN4LCBjeSArIHBhbmVsSCAqIDAuMzYpO1xuXG4gICAgLy8gR2FtZSBPdmVyIE92ZXJsYXkgbGF5b3V0XG4gICAgdGhpcy5vdmVyRGltLnNldFNpemUod2lkdGgsIGhlaWdodCk7XG4gICAgY29uc3Qgb3ZlclcgPSBNYXRoLm1pbig1MjAsIHdpZHRoIC0gMzIpO1xuICAgIGNvbnN0IG92ZXJIID0gTWF0aC5taW4oMzIwLCBoZWlnaHQgLSAzNik7XG4gICAgdGhpcy5vdmVyUGFuZWwuY2xlYXIoKTtcbiAgICB0aGlzLm92ZXJQYW5lbC5maWxsU3R5bGUoMHgxMzFhMjQsIDAuOTUpO1xuICAgIHRoaXMub3ZlclBhbmVsLmZpbGxSb3VuZGVkUmVjdChjeCAtIG92ZXJXIC8gMiwgY3kgLSBvdmVySCAvIDIsIG92ZXJXLCBvdmVySCwgMTQpO1xuICAgIHRoaXMub3ZlclBhbmVsLmxpbmVTdHlsZSgzLCAweGZmN2I1NCwgMSk7XG4gICAgdGhpcy5vdmVyUGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBvdmVyVyAvIDIsIGN5IC0gb3ZlckggLyAyLCBvdmVyVywgb3ZlckgsIDE0KTtcblxuICAgIHRoaXMub3ZlckhlYWRpbmcuc2V0Rm9udFNpemUoY29tcGFjdCA/IDI4IDogMzgpLnNldFBvc2l0aW9uKGN4LCBjeSAtIG92ZXJIICogMC4zMSk7XG4gICAgdGhpcy5vdmVyUmVhc29uLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxNCA6IDE3KS5zZXRQb3NpdGlvbihjeCwgY3kgLSBvdmVySCAqIDAuMTQpO1xuICAgIHRoaXMub3ZlclN0YXRzLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxNCA6IDE2KS5zZXRQb3NpdGlvbihjeCwgY3kgKyBvdmVySCAqIDAuMDgpO1xuICAgIHRoaXMucmVzaXplQnV0dG9uKHRoaXMucmVzdGFydEJ0biwgY29tcGFjdCA/IDE5NiA6IDIzMCwgY29tcGFjdCA/IDQ4IDogNTQpO1xuICAgIHRoaXMucmVzdGFydEJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24oY3gsIGN5ICsgb3ZlckggKiAwLjM0KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93QmFubmVyKG1lc3NhZ2U6IHN0cmluZywgY29sb3IgPSAnI2ZmZjRkNicsIGR1cmF0aW9uID0gMi4wKTogdm9pZCB7XG4gICAgdGhpcy5iYW5uZXJUZXh0LnNldFRleHQobWVzc2FnZSkuc2V0Q29sb3IoY29sb3IpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5iYW5uZXJUaW1lciA9IGR1cmF0aW9uO1xuICAgIHRoaXMucmVkcmF3QmFubmVyKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0Jhbm5lcigpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRYID0gMjA7XG4gICAgY29uc3QgcGFkWSA9IDg7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDE4MCwgdGhpcy5iYW5uZXJUZXh0LndpZHRoICsgcGFkWCAqIDIpO1xuICAgIGNvbnN0IGggPSB0aGlzLmJhbm5lclRleHQuaGVpZ2h0ICsgcGFkWSAqIDI7XG4gICAgY29uc3QgeCA9IHRoaXMudmlld1cgKiAwLjUgLSB3IC8gMjtcbiAgICBjb25zdCB5ID0gdGhpcy50b3BCYXJIZWlnaHQgKyA2NiAtIGggLyAyO1xuXG4gICAgdGhpcy5iYW5uZXJCZy5jbGVhcigpO1xuICAgIHRoaXMuYmFubmVyQmcuZmlsbFN0eWxlKDB4MTIxODIxLCAwLjkyKTtcbiAgICB0aGlzLmJhbm5lckJnLmZpbGxSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCA4KTtcbiAgICB0aGlzLmJhbm5lckJnLmxpbmVTdHlsZSgyLCAweGZmYTk0ZCwgMC45NSk7XG4gICAgdGhpcy5iYW5uZXJCZy5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCA4KTtcbiAgICB0aGlzLmJhbm5lckJnLnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKFxuICAgIHNuYXBzaG90OiBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgICBtYWduZXQ6IE1hZ25ldFN0YXRlLFxuICAgIG11dGVkOiBib29sZWFuLFxuICAgIGR0OiBudW1iZXIsXG4gICAgZ2FtZU92ZXJSZWFzb24gPSAnJ1xuICApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iYW5uZXJUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmJhbm5lclRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuYmFubmVyVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmJhbm5lckJnLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB0aGlzLmJhbm5lclRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2NyZWVuIHZpc2liaWxpdHlcbiAgICBpZiAoc25hcHNob3Quc2NyZWVuICE9PSB0aGlzLmxhc3RTY3JlZW4pIHtcbiAgICAgIHRoaXMubGFzdFNjcmVlbiA9IHNuYXBzaG90LnNjcmVlbjtcbiAgICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUoc25hcHNob3Quc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5LnNldFZpc2libGUoc25hcHNob3Quc2NyZWVuID09PSAnZ2FtZW92ZXInKTtcbiAgICAgIGlmIChzbmFwc2hvdC5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5vdmVyUmVhc29uLnNldFRleHQoZ2FtZU92ZXJSZWFzb24gfHwgJ1NISUZUIEVOREVEJyk7XG4gICAgICAgIHRoaXMub3ZlclN0YXRzLnNldFRleHQoXG4gICAgICAgICAgYEZJTkFMIFNDT1JFOiAke3NuYXBzaG90LnNjb3JlfVxcbkJFU1QgU0NPUkU6ICAke3NuYXBzaG90LmhpZ2hTY29yZX1cXG5TSElGVCBSRUFDSEVEOiAke3NuYXBzaG90LnNoaWZ0fSAgIFx1MjAyMiAgIEJPVFMgWkFQUEVEOiAke3NuYXBzaG90LnJ1c3RCb3RzU3dhdHRlZH1gXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy50aXRsZUhpZ2hTY29yZS5zZXRUZXh0KGBCRVNUIFNDT1JFOiAke3NuYXBzaG90LmhpZ2hTY29yZX1gKTtcblxuICAgIC8vIFRvcCBiYXIgc3RhdHNcbiAgICB0aGlzLnNoaWZ0VGV4dC5zZXRUZXh0KGBTSElGVCAke3NuYXBzaG90LnNoaWZ0fWApO1xuICAgIHRoaXMucXVvdGFUZXh0LnNldFRleHQoYFNURUVMICR7c25hcHNob3Quc29ydGVkQ291bnR9LyR7c25hcHNob3QucXVvdGF9YCk7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgU0NPUkUgJHtzbmFwc2hvdC5zY29yZX1gKTtcbiAgICBjb25zdCBzZWMgPSBNYXRoLmNlaWwoc25hcHNob3QudGltZVJlbWFpbmluZyk7XG4gICAgdGhpcy50aW1lVGV4dC5zZXRUZXh0KGAke3NlY31zYCk7XG4gICAgdGhpcy50aW1lVGV4dC5zZXRDb2xvcihzZWMgPD0gMTUgPyAnI2ZmNmI2YicgOiBzZWMgPD0gMzAgPyAnI2ZmYmU1NScgOiAnIzdlZTc4NycpO1xuICAgIHRoaXMuZm9yY2VUZXh0LnNldFRleHQoYEZPUkNFICR7bWFnbmV0LmZvcmNlTmV3dG9uc30gTmApO1xuXG4gICAgLy8gTXV0ZSBidXR0b24gc3RhdGVcbiAgICB0aGlzLm11dGVCdG4ubGFiZWwuc2V0VGV4dChtdXRlZCA/ICdNVVRFJyA6ICdTRlgnKTtcbiAgICB0aGlzLm11dGVCdG4uZmlsbENvbG9yID0gbXV0ZWQgPyAweDRhMjQyOSA6IDB4MjYzMjQyO1xuICAgIHRoaXMubXV0ZUJ0bi5ib3JkZXJDb2xvciA9IG11dGVkID8gMHhmZjZiNmIgOiAweDVjNzM4ZjtcbiAgICB0aGlzLnJlZHJhd0J1dHRvbih0aGlzLm11dGVCdG4pO1xuXG4gICAgLy8gU21lbHRlciBpbnRlZ3JpdHkgc2hpZWxkcyAoMyBwaXBzKVxuICAgIHRoaXMuaW50ZWdyaXR5R2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgeyB4OiBpeCwgeTogaXkgfSA9IHRoaXMuaW50ZWdyaXR5T3JpZ2luO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBhbGl2ZSA9IGkgPCBzbmFwc2hvdC5saXZlcztcbiAgICAgIHRoaXMuaW50ZWdyaXR5R2Z4LmZpbGxTdHlsZShhbGl2ZSA/IDB4ZmY5ZjQzIDogMHgyYTM0NDIsIDEpO1xuICAgICAgdGhpcy5pbnRlZ3JpdHlHZnguZmlsbFJvdW5kZWRSZWN0KGl4ICsgaSAqIDIwLCBpeSAtIDgsIDE0LCAxNiwgMyk7XG4gICAgICB0aGlzLmludGVncml0eUdmeC5saW5lU3R5bGUoMS41LCBhbGl2ZSA/IDB4ZmZlMGEzIDogMHg0YjVkNzUsIDEpO1xuICAgICAgdGhpcy5pbnRlZ3JpdHlHZnguc3Ryb2tlUm91bmRlZFJlY3QoaXggKyBpICogMjAsIGl5IC0gOCwgMTQsIDE2LCAzKTtcbiAgICB9XG5cbiAgICAvLyBCb3R0b20gY29uc29sZSByZWFkb3V0c1xuICAgIHRoaXMudHVybnNWYWwuc2V0VGV4dChgJHttYWduZXQudHVybnN9IFRgKTtcbiAgICB0aGlzLmN1cnJlbnRWYWwuc2V0VGV4dChgJHttYWduZXQuY3VycmVudH0gQWApO1xuXG4gICAgLy8gQ29yZSBidXR0b25cbiAgICBjb25zdCBpc0lyb246IGJvb2xlYW4gPSBtYWduZXQuY29yZSA9PT0gJ2lyb24nO1xuICAgIHRoaXMuY29yZUJ0bi5sYWJlbC5zZXRUZXh0KGlzSXJvbiA/ICdTT0ZUIElST04nIDogJ0FJUiBDT1JFJyk7XG4gICAgdGhpcy5jb3JlQnRuLnN1YmxhYmVsPy5zZXRUZXh0KGlzSXJvbiA/ICc0LjV4IEJPT1NUJyA6ICcxLjB4IEJBU0UnKTtcbiAgICB0aGlzLmNvcmVCdG4uZmlsbENvbG9yID0gaXNJcm9uID8gMHg2YjM4MTggOiAweDI0Mzg0ZDtcbiAgICB0aGlzLmNvcmVCdG4uYm9yZGVyQ29sb3IgPSBpc0lyb24gPyAweGZmYTk0ZCA6IDB4NjdiN2U4O1xuICAgIHRoaXMucmVkcmF3QnV0dG9uKHRoaXMuY29yZUJ0bik7XG5cbiAgICAvLyBQb3dlciBjb250YWN0b3IgYnV0dG9uXG4gICAgaWYgKG1hZ25ldC5vdmVyaGVhdGVkKSB7XG4gICAgICB0aGlzLnBvd2VyQnRuLmxhYmVsLnNldFRleHQoJ09WRVJIRUFUJyk7XG4gICAgICB0aGlzLnBvd2VyQnRuLnN1YmxhYmVsPy5zZXRUZXh0KGBDT09MICR7bWFnbmV0LmNvb2xkb3duUmVtYWluaW5nLnRvRml4ZWQoMSl9c2ApO1xuICAgICAgdGhpcy5wb3dlckJ0bi5maWxsQ29sb3IgPSAweDZlMWYxZjtcbiAgICAgIHRoaXMucG93ZXJCdG4uYm9yZGVyQ29sb3IgPSAweGZmNmI2YjtcbiAgICB9IGVsc2UgaWYgKG1hZ25ldC5wb3dlck9uKSB7XG4gICAgICB0aGlzLnBvd2VyQnRuLmxhYmVsLnNldFRleHQoJ01BR05FVCBPTicpO1xuICAgICAgdGhpcy5wb3dlckJ0bi5zdWJsYWJlbD8uc2V0VGV4dCgnQ1VUIFRPIERST1AnKTtcbiAgICAgIHRoaXMucG93ZXJCdG4uZmlsbENvbG9yID0gMHhjOTVhMTQ7XG4gICAgICB0aGlzLnBvd2VyQnRuLmJvcmRlckNvbG9yID0gMHhmZmUwODI7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucG93ZXJCdG4ubGFiZWwuc2V0VGV4dCgnTUFHTkVUIE9GRicpO1xuICAgICAgdGhpcy5wb3dlckJ0bi5zdWJsYWJlbD8uc2V0VGV4dChpc1RvdWNoRGV2aWNlKCkgPyAnVEFQIFRPIEVOR0FHRScgOiAnU1BBQ0UgLyBDTElDSycpO1xuICAgICAgdGhpcy5wb3dlckJ0bi5maWxsQ29sb3IgPSAweDI2MzI0MjtcbiAgICAgIHRoaXMucG93ZXJCdG4uYm9yZGVyQ29sb3IgPSAweDZlODVhMTtcbiAgICB9XG4gICAgdGhpcy5yZWRyYXdCdXR0b24odGhpcy5wb3dlckJ0bik7XG5cbiAgICAvLyBCYXR0ZXJ5ICYgSGVhdCBkdWFsIGhvcml6b250YWwgYmFyc1xuICAgIGNvbnN0IHsgeDogZ3gsIHk6IGd5LCB3OiBndyB9ID0gdGhpcy5nYXVnZVJlY3Q7XG4gICAgY29uc3QgYmFySCA9IDEyO1xuICAgIHRoaXMuZ2F1Z2VHZnguY2xlYXIoKTtcblxuICAgIC8vIEJhdHRlcnkgYmFyICh0b3ApXG4gICAgdGhpcy5nYXVnZUdmeC5maWxsU3R5bGUoMHgwZDEzMWEsIDEpO1xuICAgIHRoaXMuZ2F1Z2VHZnguZmlsbFJvdW5kZWRSZWN0KGd4LCBneSwgZ3csIGJhckgsIDQpO1xuICAgIGNvbnN0IGJhdHRGcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAobWFnbmV0LmJhdHRlcnkgLyAxMDAsIDAsIDEpO1xuICAgIGNvbnN0IGJhdHRDb2wgPSBiYXR0RnJhYyA+IDAuNCA/IDB4NGNkOTdiIDogYmF0dEZyYWMgPiAwLjIgPyAweGZmYmU1NSA6IDB4ZmY1OTVlO1xuICAgIGlmIChiYXR0RnJhYyA+IDAuMDEpIHtcbiAgICAgIHRoaXMuZ2F1Z2VHZnguZmlsbFN0eWxlKGJhdHRDb2wsIDEpO1xuICAgICAgdGhpcy5nYXVnZUdmeC5maWxsUm91bmRlZFJlY3QoZ3ggKyAyLCBneSArIDIsIChndyAtIDQpICogYmF0dEZyYWMsIGJhckggLSA0LCAzKTtcbiAgICB9XG4gICAgdGhpcy5nYXVnZUdmeC5saW5lU3R5bGUoMSwgMHg0YjVkNzUsIDEpO1xuICAgIHRoaXMuZ2F1Z2VHZnguc3Ryb2tlUm91bmRlZFJlY3QoZ3gsIGd5LCBndywgYmFySCwgNCk7XG5cbiAgICAvLyBIZWF0IGJhciAoYm90dG9tKVxuICAgIGNvbnN0IGhlYXRZID0gZ3kgKyBiYXJIICsgNjtcbiAgICB0aGlzLmdhdWdlR2Z4LmZpbGxTdHlsZSgweDBkMTMxYSwgMSk7XG4gICAgdGhpcy5nYXVnZUdmeC5maWxsUm91bmRlZFJlY3QoZ3gsIGhlYXRZLCBndywgYmFySCwgNCk7XG4gICAgY29uc3QgaGVhdEZyYWMgPSBQaGFzZXIuTWF0aC5DbGFtcChtYWduZXQuaGVhdCAvIDEwMCwgMCwgMSk7XG4gICAgY29uc3QgaGVhdENvbCA9IGhlYXRGcmFjIDwgMC41NSA/IDB4NGVhM2Q5IDogaGVhdEZyYWMgPCAwLjggPyAweGZmOWY0MyA6IDB4ZmY0ZDRmO1xuICAgIGlmIChoZWF0RnJhYyA+IDAuMDEpIHtcbiAgICAgIHRoaXMuZ2F1Z2VHZnguZmlsbFN0eWxlKGhlYXRDb2wsIDEpO1xuICAgICAgdGhpcy5nYXVnZUdmeC5maWxsUm91bmRlZFJlY3QoZ3ggKyAyLCBoZWF0WSArIDIsIChndyAtIDQpICogaGVhdEZyYWMsIGJhckggLSA0LCAzKTtcbiAgICB9XG4gICAgdGhpcy5nYXVnZUdmeC5saW5lU3R5bGUoMSwgMHg0YjVkNzUsIDEpO1xuICAgIHRoaXMuZ2F1Z2VHZnguc3Ryb2tlUm91bmRlZFJlY3QoZ3gsIGhlYXRZLCBndywgYmFySCwgNCk7XG5cbiAgICBpZiAobWFnbmV0Lm92ZXJoZWF0ZWQpIHtcbiAgICAgIHRoaXMuZ2F1Z2VTdGF0dXNUZXh0LnNldFRleHQoJ1JFQ0hBUkdJTkcuLi4nKS5zZXRDb2xvcignI2ZmNmI2YicpO1xuICAgIH0gZWxzZSBpZiAobWFnbmV0LmhlYXQgPiA3NSkge1xuICAgICAgdGhpcy5nYXVnZVN0YXR1c1RleHQuc2V0VGV4dCgnSElHSCBIRUFUIScpLnNldENvbG9yKCcjZmY5ZjQzJyk7XG4gICAgfSBlbHNlIGlmIChtYWduZXQucG93ZXJPbikge1xuICAgICAgdGhpcy5nYXVnZVN0YXR1c1RleHQuc2V0VGV4dChgQkFUVCAke01hdGgucm91bmQobWFnbmV0LmJhdHRlcnkpfSUgIFRFTVAgJHtNYXRoLnJvdW5kKG1hZ25ldC5oZWF0KX0lYCkuc2V0Q29sb3IoJyNmZmQwODknKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5nYXVnZVN0YXR1c1RleHQuc2V0VGV4dChgQkFUVCAke01hdGgucm91bmQobWFnbmV0LmJhdHRlcnkpfSUgIENPT0xgKS5zZXRDb2xvcignIzdlZTc4NycpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc1BvaW50SW5IdWQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICByZXR1cm4geSA8PSB0aGlzLnRvcEJhckhlaWdodCB8fCB5ID49IHRoaXMudmlld0ggLSB0aGlzLmJvdHRvbURlY2tIZWlnaHQ7XG4gIH1cblxuICBwdWJsaWMgc2V0Q29yZUhpbnQoX2NvcmU6IENvcmVNYXRlcmlhbCk6IHZvaWQge1xuICAgIC8vIFJlc2VydmVkIGZvciBmdXR1cmUgdHV0b3JpYWwgaGlnaGxpZ2h0c1xuICB9XG59XG4iLCAiY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcblxuZnVuY3Rpb24gcmVhZExvY2FsRmFsbGJhY2s8VD4oa2V5OiBzdHJpbmcsIGZhbGxiYWNrOiBUKTogVCB7XG4gIGlmIChtZW1vcnlTdG9yZS5oYXMoa2V5KSkge1xuICAgIHJldHVybiBtZW1vcnlTdG9yZS5nZXQoa2V5KSBhcyBUO1xuICB9XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGBtc2xfJHtrZXl9YCk7XG4gICAgaWYgKHJhdyAhPT0gbnVsbCkge1xuICAgICAgY29uc3QgcGFyc2VkID0gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gICAgICBtZW1vcnlTdG9yZS5zZXQoa2V5LCBwYXJzZWQpO1xuICAgICAgcmV0dXJuIHBhcnNlZDtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWVzIHRocm93IFNlY3VyaXR5RXJyb3Igb24gbG9jYWxTdG9yYWdlXG4gIH1cbiAgcmV0dXJuIGZhbGxiYWNrO1xufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsRmFsbGJhY2soa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIG1lbW9yeVN0b3JlLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oYG1zbF8ke2tleX1gLCBKU09OLnN0cmluZ2lmeSh2YWx1ZSkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgU2VjdXJpdHlFcnJvciBpbiBzYW5kYm94ZWQgcHJldmlld1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkSGlnaFNjb3JlKCk6IFByb21pc2U8bnVtYmVyPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQoJ2hpZ2hfc2NvcmUnLCAwKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVtYmVyPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKDApLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgY29uc3QgbiA9IE51bWJlcih2YWwpO1xuICAgICAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZShuKSAmJiBuID49IDAgPyBNYXRoLmZsb29yKG4pIDogMDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiAwO1xuICAgIH1cbiAgfVxuICBjb25zdCBmYWxsYmFjayA9IE51bWJlcihyZWFkTG9jYWxGYWxsYmFjaygnaGlnaF9zY29yZScsIDApKTtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZShmYWxsYmFjaykgJiYgZmFsbGJhY2sgPj0gMCA/IE1hdGguZmxvb3IoZmFsbGJhY2spIDogMDtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVIaWdoU2NvcmUoc2NvcmU6IG51bWJlcik6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjbGVhbiA9IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioc2NvcmUpKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBzdG9yYWdlLnNldCgnaGlnaF9zY29yZScsIGNsZWFuKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSB0cmFuc2llbnQgc3RvcmFnZSBlcnJvcnNcbiAgICB9XG4gICAgcmV0dXJuO1xuICB9XG4gIHdyaXRlTG9jYWxGYWxsYmFjaygnaGlnaF9zY29yZScsIGNsZWFuKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0SGlnaFNjb3JlOiAoKSA9PiBudW1iZXIpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoe1xuICAgICAgICBoaWdoX3Njb3JlOiBNYXRoLm1heCgwLCBNYXRoLmZsb29yKGdldEhpZ2hTY29yZSgpKSksXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNUb3VjaERldmljZSgpOiBib29sZWFuIHtcbiAgdHJ5IHtcbiAgICByZXR1cm4gd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyB8fCAnb250b3VjaHN0YXJ0JyBpbiB3aW5kb3c7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJpZ2dlckhhcHRpYyhtcyA9IDE0KTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgIT09ICd1bmRlZmluZWQnICYmIHR5cGVvZiBuYXZpZ2F0b3IudmlicmF0ZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGUobXMpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gVW5zdXBwb3J0ZWQgb24gaU9TL2Rlc2t0b3BcbiAgfVxufVxuIiwgImltcG9ydCB7IENvcmVNYXRlcmlhbCwgTWFnbmV0U3RhdGUsIFNjcmFwS2luZCwgU2NyYXBTcGVjIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBDT1JFX1BFUk1FQUJJTElUWTogUmVjb3JkPENvcmVNYXRlcmlhbCwgbnVtYmVyPiA9IHtcbiAgYWlyOiAxLjAsXG4gIGlyb246IDQuNSxcbn07XG5cbmV4cG9ydCBjb25zdCBUVVJOU19NSU4gPSAxMDtcbmV4cG9ydCBjb25zdCBUVVJOU19NQVggPSAxMDA7XG5leHBvcnQgY29uc3QgVFVSTlNfU1RFUCA9IDEwO1xuXG5leHBvcnQgY29uc3QgQ1VSUkVOVF9NSU4gPSAxO1xuZXhwb3J0IGNvbnN0IENVUlJFTlRfTUFYID0gMTA7XG5leHBvcnQgY29uc3QgQ1VSUkVOVF9TVEVQID0gMTtcblxuZXhwb3J0IGNvbnN0IE9WRVJIRUFUX0NPT0xET1dOX1NFQyA9IDMuMjtcblxuZXhwb3J0IGNvbnN0IFNDUkFQX1NQRUNTOiBSZWNvcmQ8U2NyYXBLaW5kLCBTY3JhcFNwZWM+ID0ge1xuICBzdGVlbF9ib2x0OiB7XG4gICAga2luZDogJ3N0ZWVsX2JvbHQnLFxuICAgIGxhYmVsOiAnU3RlZWwgQ29nJyxcbiAgICBtYXRlcmlhbExhYmVsOiAnU1RFRUwnLFxuICAgIHRleHR1cmU6ICdzdGVlbF9ib2x0JyxcbiAgICBpc01hZ25ldGljOiB0cnVlLFxuICAgIHJlcXVpcmVkRm9yY2U6IDE1MCxcbiAgICBwb2ludHM6IDEwMCxcbiAgICBzcHJpdGVTY2FsZTogMC4yOCxcbiAgICBoaXRXaWR0aDogNjQsXG4gICAgaGl0SGVpZ2h0OiA2MixcbiAgICB3ZWlnaHRDbGFzczogJ2xpZ2h0JyxcbiAgfSxcbiAgc3RlZWxfcGxhdGU6IHtcbiAgICBraW5kOiAnc3RlZWxfcGxhdGUnLFxuICAgIGxhYmVsOiAnU3RlZWwgUGxhdGUnLFxuICAgIG1hdGVyaWFsTGFiZWw6ICdTVEVFTCcsXG4gICAgdGV4dHVyZTogJ3N0ZWVsX3BsYXRlJyxcbiAgICBpc01hZ25ldGljOiB0cnVlLFxuICAgIHJlcXVpcmVkRm9yY2U6IDYyMCxcbiAgICBwb2ludHM6IDIwMCxcbiAgICBzcHJpdGVTY2FsZTogMC4zMSxcbiAgICBoaXRXaWR0aDogNzQsXG4gICAgaGl0SGVpZ2h0OiA3MixcbiAgICB3ZWlnaHRDbGFzczogJ21lZGl1bScsXG4gIH0sXG4gIHN0ZWVsX2dpcmRlcjoge1xuICAgIGtpbmQ6ICdzdGVlbF9naXJkZXInLFxuICAgIGxhYmVsOiAnU3RlZWwgR2lyZGVyJyxcbiAgICBtYXRlcmlhbExhYmVsOiAnSEVBVlkgU1RFRUwnLFxuICAgIHRleHR1cmU6ICdzdGVlbF9naXJkZXInLFxuICAgIGlzTWFnbmV0aWM6IHRydWUsXG4gICAgcmVxdWlyZWRGb3JjZTogMTgwMCxcbiAgICBwb2ludHM6IDQwMCxcbiAgICBzcHJpdGVTY2FsZTogMC40MyxcbiAgICBoaXRXaWR0aDogMTYyLFxuICAgIGhpdEhlaWdodDogNjYsXG4gICAgd2VpZ2h0Q2xhc3M6ICdoZWF2eScsXG4gIH0sXG4gIGFsdW1pbnVtX3NjcmFwOiB7XG4gICAga2luZDogJ2FsdW1pbnVtX3NjcmFwJyxcbiAgICBsYWJlbDogJ0FsdW1pbnVtIENhbnMnLFxuICAgIG1hdGVyaWFsTGFiZWw6ICdBTFVNSU5VTScsXG4gICAgdGV4dHVyZTogJ2FsdW1pbnVtX3NjcmFwJyxcbiAgICBpc01hZ25ldGljOiBmYWxzZSxcbiAgICByZXF1aXJlZEZvcmNlOiAwLFxuICAgIHBvaW50czogLTE1MCxcbiAgICBzcHJpdGVTY2FsZTogMC4zMCxcbiAgICBoaXRXaWR0aDogNzAsXG4gICAgaGl0SGVpZ2h0OiA2OCxcbiAgICB3ZWlnaHRDbGFzczogJ2xpZ2h0JyxcbiAgfSxcbiAgYWx1bWludW1fZnJhbWU6IHtcbiAgICBraW5kOiAnYWx1bWludW1fZnJhbWUnLFxuICAgIGxhYmVsOiAnQWxsb3kgVHViaW5nJyxcbiAgICBtYXRlcmlhbExhYmVsOiAnQUxVTUlOVU0nLFxuICAgIHRleHR1cmU6ICdhbHVtaW51bV9mcmFtZScsXG4gICAgaXNNYWduZXRpYzogZmFsc2UsXG4gICAgcmVxdWlyZWRGb3JjZTogMCxcbiAgICBwb2ludHM6IC0xNTAsXG4gICAgc3ByaXRlU2NhbGU6IDAuMzAsXG4gICAgaGl0V2lkdGg6IDkyLFxuICAgIGhpdEhlaWdodDogNzIsXG4gICAgd2VpZ2h0Q2xhc3M6ICdtZWRpdW0nLFxuICB9LFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVNYWduZXRpY0ZvcmNlKHR1cm5zOiBudW1iZXIsIGN1cnJlbnQ6IG51bWJlciwgY29yZTogQ29yZU1hdGVyaWFsKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgucm91bmQodHVybnMgKiBjdXJyZW50ICogQ09SRV9QRVJNRUFCSUxJVFlbY29yZV0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbE1hZ25ldFN0YXRlKCk6IE1hZ25ldFN0YXRlIHtcbiAgY29uc3QgdHVybnMgPSA0MDtcbiAgY29uc3QgY3VycmVudCA9IDQ7XG4gIGNvbnN0IGNvcmU6IENvcmVNYXRlcmlhbCA9ICdpcm9uJztcbiAgcmV0dXJuIHtcbiAgICB0dXJucyxcbiAgICBjdXJyZW50LFxuICAgIGNvcmUsXG4gICAgcG93ZXJPbjogZmFsc2UsXG4gICAgZm9yY2VOZXd0b25zOiBjb21wdXRlTWFnbmV0aWNGb3JjZSh0dXJucywgY3VycmVudCwgY29yZSksXG4gICAgYmF0dGVyeTogMTAwLFxuICAgIGhlYXQ6IDAsXG4gICAgb3ZlcmhlYXRlZDogZmFsc2UsXG4gICAgY29vbGRvd25SZW1haW5pbmc6IDAsXG4gIH07XG59XG5cbi8qKlxuICogU3RlcHMgYmF0dGVyeSBkcmFpbiwgSm91bGUgaGVhdGluZyAoc2NhbGVzIHdpdGggSV4yICogUihOKSksIGFuZCByZWNoYXJnZS9jb29sZG93bi5cbiAqIFJldHVybnMgdHJ1ZSBvbiB0aGUgZXhhY3QgdGljayB0aGF0IGFuIG92ZXJoZWF0IHRyaXAgb2NjdXJzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc3RlcE1hZ25ldFRoZXJtYWwobWFnbmV0OiBNYWduZXRTdGF0ZSwgZHQ6IG51bWJlcik6IGJvb2xlYW4ge1xuICBtYWduZXQuZm9yY2VOZXd0b25zID0gY29tcHV0ZU1hZ25ldGljRm9yY2UobWFnbmV0LnR1cm5zLCBtYWduZXQuY3VycmVudCwgbWFnbmV0LmNvcmUpO1xuXG4gIGlmIChtYWduZXQub3ZlcmhlYXRlZCkge1xuICAgIG1hZ25ldC5wb3dlck9uID0gZmFsc2U7XG4gICAgbWFnbmV0LmNvb2xkb3duUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgbWFnbmV0LmNvb2xkb3duUmVtYWluaW5nIC0gZHQpO1xuICAgIG1hZ25ldC5oZWF0ID0gTWF0aC5tYXgoMCwgbWFnbmV0LmhlYXQgLSAzMiAqIGR0KTtcbiAgICBtYWduZXQuYmF0dGVyeSA9IE1hdGgubWluKDEwMCwgbWFnbmV0LmJhdHRlcnkgKyAzMCAqIGR0KTtcbiAgICBpZiAobWFnbmV0LmNvb2xkb3duUmVtYWluaW5nIDw9IDApIHtcbiAgICAgIG1hZ25ldC5vdmVyaGVhdGVkID0gZmFsc2U7XG4gICAgICBtYWduZXQuaGVhdCA9IE1hdGgubWluKG1hZ25ldC5oZWF0LCAxOCk7XG4gICAgICBtYWduZXQuYmF0dGVyeSA9IE1hdGgubWF4KG1hZ25ldC5iYXR0ZXJ5LCA2NSk7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIGlmIChtYWduZXQucG93ZXJPbikge1xuICAgIC8vIFJlc2lzdGl2ZSBoZWF0aW5nIHNjYWxlcyBzdHJvbmdseSB3aXRoIEleMiBhbmQgbW9kZXJhdGVseSB3aXRoIGNvaWwgbGVuZ3RoIE5cbiAgICAvLyBIaWdoIGN1cnJlbnQgaGVhdHMgZmFzdDsgc29mdCBpcm9uIGNvcmUgYm9vc3RzIGxpZnQgd2l0aG91dCBleHRyYSBKb3VsZSBoZWF0IVxuICAgIGNvbnN0IGN1cnJlbnRGYWN0b3IgPSAobWFnbmV0LmN1cnJlbnQgLyAxMCkgKiAobWFnbmV0LmN1cnJlbnQgLyAxMCk7IC8vIDAuMDEgLi4gMS4wXG4gICAgY29uc3QgdHVybnNGYWN0b3IgPSAwLjQ1ICsgMC41NSAqIChtYWduZXQudHVybnMgLyAxMDApO1xuICAgIGNvbnN0IGhlYXRSYXRlID0gKDQuMCArIDI4LjAgKiBjdXJyZW50RmFjdG9yKSAqIHR1cm5zRmFjdG9yO1xuICAgIGNvbnN0IGRyYWluUmF0ZSA9ICgyLjggKyAxNS41ICogKG1hZ25ldC5jdXJyZW50IC8gMTApKSAqIHR1cm5zRmFjdG9yO1xuXG4gICAgbWFnbmV0LmhlYXQgPSBNYXRoLm1pbigxMDAsIG1hZ25ldC5oZWF0ICsgaGVhdFJhdGUgKiBkdCk7XG4gICAgbWFnbmV0LmJhdHRlcnkgPSBNYXRoLm1heCgwLCBtYWduZXQuYmF0dGVyeSAtIGRyYWluUmF0ZSAqIGR0KTtcblxuICAgIGlmIChtYWduZXQuaGVhdCA+PSAxMDAgfHwgbWFnbmV0LmJhdHRlcnkgPD0gMCkge1xuICAgICAgbWFnbmV0Lm92ZXJoZWF0ZWQgPSB0cnVlO1xuICAgICAgbWFnbmV0LnBvd2VyT24gPSBmYWxzZTtcbiAgICAgIG1hZ25ldC5jb29sZG93blJlbWFpbmluZyA9IE9WRVJIRUFUX0NPT0xET1dOX1NFQztcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICAvLyBSYXBpZCBjb29saW5nICYgcmVjaGFyZ2Ugd2hpbGUgY29udGFjdG9yIGlzIG9wZW5cbiAgICBtYWduZXQuaGVhdCA9IE1hdGgubWF4KDAsIG1hZ25ldC5oZWF0IC0gMjQgKiBkdCk7XG4gICAgbWFnbmV0LmJhdHRlcnkgPSBNYXRoLm1pbigxMDAsIG1hZ25ldC5iYXR0ZXJ5ICsgMjIgKiBkdCk7XG4gIH1cblxuICByZXR1cm4gZmFsc2U7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixNQUFBQyxpQkFBbUI7OztBQ0FuQixzQkFBbUI7QUFFWixNQUFNLGtCQUFOLE1BQXNCO0FBQUEsSUFDbkI7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsUUFBUTtBQUFBLElBQ1IsV0FBVztBQUFBLElBRW5CLFlBQVksT0FBcUI7QUFDL0IsV0FBSyxRQUFRO0FBQUEsSUFDZjtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFVBQUksS0FBSyxVQUFVO0FBQ2pCLFlBQUksS0FBSyxPQUFPLENBQUMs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QU0sS0FBSyxLQUFLLE1BQU07QUFDdEIsVUFBSSxJQUFJO0FBQ04sYUFBSyxPQUFPO0FBQUEsVUFDVixNQUFNLEdBQUcsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLElBQUk7QUFBQSxVQUNuRCxPQUFPLEdBQUcsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLEtBQUs7QUFBQSxVQUNyRCxJQUFJLEdBQUcsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLEVBQUU7QUFBQSxVQUMvQyxNQUFNLEdBQUcsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLElBQUk7QUFBQSxVQUNuRCxHQUFHLEdBQUcsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM3QyxHQUFHLEdBQUcsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM3QyxHQUFHLEdBQUcsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM3QyxHQUFHLEdBQUcsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM3QyxPQUFPLEdBQUcsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLEtBQUs7QUFBQSxVQUNyRCxHQUFHLEdBQUcsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM3QyxHQUFHLEdBQUcsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM3QyxHQUFHLEdBQUcsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM3QyxHQUFHLEdBQUcsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM3QyxHQUFHLEdBQUcsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxRQUMvQztBQUVBLFdBQUcsR0FBRyxpQkFBaUIsTUFBTTtBQUMzQixlQUFLLE1BQU0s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QU0sT0FBTyxPQUFPLFdBQVcsU0FBUztBQUFBLFVBQzFFO0FBQ0EsY0FBSSxPQUFPLE9BQU8sWUFBWSxVQUFVO0FBQ3RDLGlCQUFLLE9BQU8sVUFBVSxlQUFBQSxRQUFPLEtBQUssTUFBTSxPQUFPLFNBQVMsYUFBYSxXQUFXO0FBQUEsVUFDbEY7QUFDQSxjQUFJLE9BQU8sU0FBUyxTQUFTLE9BQU8sU0FBUyxRQUFRO0FBQ25ELGlCQUFLLE9BQU8sT0FBTyxPQUFPO0FBQUEsVUFDNUI7QUFDQSxlQUFLLE9BQU8sZUFBZSxxQkFBcUIsS0FBSyxPQUFPLE9BQU8sS0FBSyxPQUFPLFNBQVMsS0FBSyxPQUFPLElBQUk7QUFDeEcsY0FBSSxPQUFPLE9BQU8sWUFBWSxXQUFXO0FBQ3ZDLGlCQUFLLFlBQVksT0FBTyxPQUFPO0FBQUEsVUFDakM7QUFDQSxlQUFLLGdCQUFnQjtBQUFBLFFBQ3ZCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUR4MkNBLFdBQVMsV0FBaUI7QUFDeEIsVUFBTSxTQUFTLFNBQVMsZUFBZSxXQUFXLEtBQUssU0FBUztBQUVoRSxVQUFNLFNBQXVDO0FBQUEsTUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsTUFDYjtBQUFBLE1BQ0EsT0FBTyxPQUFPLGNBQWM7QUFBQSxNQUM1QixRQUFRLE9BQU8sZUFBZTtBQUFBLE1BQzlCLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsY0FBYztBQUFBLElBQ3hCO0FBRUEsVUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHbkMsVUFBTSxTQUFTLEtBQUs7QUFDcEIsUUFBSSxRQUFRO0FBQ1YsYUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsVUFBVTtBQUNyRCxjQUFNLGVBQWU7QUFBQSxNQUN2QixDQUFDO0FBQUEsSUFDSDtBQUFBLEVBQ0Y7QUFFQSxXQUFTOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
