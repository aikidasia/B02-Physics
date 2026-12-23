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

  // ../tmp/pf-build-phaser-shim-iFzgkZ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-iFzgkZ/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var STORAGE_KEY = "zero_g_slapshot_save_v1";
  var DEFAULT_SAVE = {
    highScore: 0,
    bestSector: 1,
    muted: false
  };
  var cachedSave = { ...DEFAULT_SAVE };
  function safeLocalGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  function safeLocalSet(key, val) {
    memoryStore.set(key, val);
    try {
      window.localStorage.setItem(key, val);
    } catch {
    }
  }
  function getSaveData() {
    return { ...cachedSave };
  }
  async function hydrateSaveData() {
    try {
      let raw = null;
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.getItem) {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 400));
        raw = await Promise.race([Promise.resolve(pfStorage.getItem(STORAGE_KEY)), timeout]);
      } else {
        raw = safeLocalGet(STORAGE_KEY);
      }
      if (raw) {
        const parsed = JSON.parse(raw);
        cachedSave = {
          highScore: typeof parsed.highScore === "number" ? parsed.highScore : 0,
          bestSector: typeof parsed.bestSector === "number" ? parsed.bestSector : 1,
          muted: typeof parsed.muted === "boolean" ? parsed.muted : false
        };
      }
    } catch {
    }
    return { ...cachedSave };
  }
  function persistSaveData(patch) {
    cachedSave = { ...cachedSave, ...patch };
    const serialized = JSON.stringify(cachedSave);
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.setItem) {
        void Promise.resolve(pfStorage.setItem(STORAGE_KEY, serialized)).catch(() => {
        });
      } else {
        safeLocalSet(STORAGE_KEY, serialized);
      }
    } catch {
      safeLocalSet(STORAGE_KEY, serialized);
    }
  }
  function isTouchDevice() {
    if (typeof window === "undefined") return false;
    return window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window || navigator.maxTouchPoints > 0;
  }
  function vibrate(ms) {
    try {
      navigator.vibrate?.(ms);
    } catch {
    }
  }

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SoundManager = class {
    bgm = null;
    muted = false;
    unlocked = false;
    activeManager = null;
    init(scene) {
      this.activeManager = scene.sound;
      this.muted = getSaveData().muted;
      scene.sound.mute = this.muted;
    }
    unlockAndStartBgm(scene) {
      this.activeManager = scene.sound;
      this.unlocked = true;
      const webSound = scene.sound;
      if (webSound.context && webSound.context.state === "suspended") {
        void webSound.context.resume().catch(() => {
        });
      }
      if (!this.bgm && scene.cache.audio.exists("bgm_zero_g")) {
        this.bgm = scene.sound.add("bgm_zero_g", {
          loop: true,
          volume: 0.3
        });
      }
      if (this.bgm && !this.bgm.isPlaying) {
        try {
          this.bgm.play();
        } catch {
        }
      }
      scene.sound.mute = this.muted;
    }
    playSfx(scene, key, volume = 0.65, detuneRange = 0) {
      if (this.muted || !this.unlocked) return;
      if (!scene.cache.audio.exists(key)) return;
      const detune = detuneRange > 0 ? Math.round((Math.random() * 2 - 1) * detuneRange) : 0;
      try {
        scene.sound.play(key, { volume, detune });
      } catch {
      }
    }
    toggleMute(scene) {
      this.muted = !this.muted;
      scene.sound.mute = this.muted;
      persistSaveData({ muted: this.muted });
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
    syncMute() {
      if (this.activeManager) {
        this.activeManager.mute = this.muted;
      }
    }
  };
  var soundManager = new SoundManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const loadingText = this.add.text(width * 0.5, height * 0.5, "INITIALIZING ZERO-G RINK...", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "20px",
        fontStyle: "bold",
        color: "#8ce8ff"
      }).setOrigin(0.5);
      this.load.on("complete", () => {
        loadingText.destroy();
      });
      this.load.image("ice_rink_tile", "assets/backgrounds/ice_rink_tile.png");
      this.load.image("bumper_bot", "assets/sprites/bumper_bot.png");
      this.load.image("cargo_puck", "assets/sprites/cargo_puck.png");
      this.load.image("cargo_puck_locked", "assets/sprites/cargo_puck_locked.png");
      this.load.image("loading_bay", "assets/sprites/loading_bay.png");
      this.load.image("bumper_pillar", "assets/sprites/bumper_pillar.png");
      this.load.image("ice_wall_block", "assets/sprites/ice_wall_block.png");
      this.load.audio("bgm_zero_g", "assets/audio/bgm_zero_g.mp3");
      this.load.audio("sfx_thruster", "assets/audio/sfx_thruster.wav");
      this.load.audio("sfx_brake", "assets/audio/sfx_brake.wav");
      this.load.audio("sfx_bumper", "assets/audio/sfx_bumper.wav");
      this.load.audio("sfx_wall", "assets/audio/sfx_wall.wav");
      this.load.audio("sfx_puck_hit", "assets/audio/sfx_puck_hit.wav");
      this.load.audio("sfx_deliver", "assets/audio/sfx_deliver.wav");
      this.load.audio("sfx_warning", "assets/audio/sfx_warning.wav");
      this.load.audio("sfx_too_fast", "assets/audio/sfx_too_fast.wav");
      this.load.audio("sfx_ui_click", "assets/audio/sfx_ui_click.wav");
      this.load.audio("sfx_level_clear", "assets/audio/sfx_level_clear.wav");
      this.load.audio("sfx_fail", "assets/audio/sfx_fail.wav");
    }
    create() {
      if (!this.textures.exists("fx_spark")) {
        const tex = this.textures.createCanvas("fx_spark", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
          grad.addColorStop(0, "rgba(255, 255, 255, 1)");
          grad.addColorStop(0.4, "rgba(130, 240, 255, 0.85)");
          grad.addColorStop(1, "rgba(0, 180, 255, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 32, 32);
          tex.refresh();
        }
      }
      soundManager.init(this);
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var ARENA_WIDTH = 1120;
  var ARENA_HEIGHT = 640;
  var WALL_THICKNESS = 40;
  var LEVELS = [
    {
      id: 1,
      name: "SECTOR 01 \xB7 FIRST LAW",
      tip: "Zero friction! Tap thrusters to glide, then fire opposite pulses (or SPACE) to brake.",
      timeLimit: 55,
      parPulses: 12,
      playerStart: { x: 180, y: 320 },
      walls: [
        // Gentle divider creating an S-path
        { x: 520, y: 40, w: 40, h: 240 },
        { x: 520, y: 420, w: 40, h: 180 }
      ],
      bumpers: [
        { x: 540, y: 350, radius: 28 }
      ],
      bays: [
        { x: 920, y: 320, radius: 44 }
      ],
      pucks: [
        { x: 340, y: 320 }
      ]
    },
    {
      id: 2,
      name: "SECTOR 02 \xB7 RICOCHET ALLEY",
      tip: "Coral bumpers rebound wildly! Keep approach speed low near elastic walls.",
      timeLimit: 65,
      parPulses: 20,
      playerStart: { x: 140, y: 320 },
      walls: [
        { x: 360, y: 40, w: 40, h: 200 },
        { x: 360, y: 400, w: 40, h: 200 },
        { x: 700, y: 180, w: 40, h: 280 },
        // Elastic bumper wall segments
        { x: 500, y: 120, w: 120, h: 32, isBumper: true },
        { x: 500, y: 488, w: 120, h: 32, isBumper: true }
      ],
      bumpers: [
        { x: 560, y: 320, radius: 30 }
      ],
      bays: [
        { x: 940, y: 170, radius: 44 },
        { x: 940, y: 470, radius: 44 }
      ],
      pucks: [
        { x: 250, y: 210 },
        { x: 250, y: 430 }
      ]
    },
    {
      id: 3,
      name: "SECTOR 03 \xB7 REFERENCE FRAME",
      tip: "Pucks glide forever until acted on \u2014 bank gently off cryo-ice walls or brake at the dock!",
      timeLimit: 72,
      parPulses: 24,
      playerStart: { x: 140, y: 500 },
      walls: [
        { x: 320, y: 200, w: 40, h: 400 },
        { x: 580, y: 40, w: 40, h: 380 },
        { x: 820, y: 220, w: 40, h: 380 }
      ],
      bumpers: [
        { x: 200, y: 160, radius: 28 },
        { x: 460, y: 460, radius: 30 },
        { x: 720, y: 150, radius: 28 }
      ],
      bays: [
        { x: 980, y: 140, radius: 44 },
        { x: 980, y: 500, radius: 44 }
      ],
      pucks: [
        { x: 210, y: 340 },
        { x: 460, y: 220 }
      ]
    },
    {
      id: 4,
      name: "SECTOR 04 \xB7 CRYO SLALOM",
      tip: "Three cargo pucks! Use short braking bursts so pucks settle below safe dock speed.",
      timeLimit: 85,
      parPulses: 32,
      playerStart: { x: 140, y: 320 },
      walls: [
        { x: 300, y: 160, w: 40, h: 320 },
        { x: 540, y: 40, w: 40, h: 200 },
        { x: 540, y: 400, w: 40, h: 200 },
        { x: 780, y: 160, w: 40, h: 320 },
        { x: 340, y: 304, w: 120, h: 32, isBumper: true }
      ],
      bumpers: [
        { x: 670, y: 210, radius: 26 },
        { x: 670, y: 430, radius: 26 }
      ],
      bays: [
        { x: 960, y: 150, radius: 44 },
        { x: 960, y: 320, radius: 44 },
        { x: 960, y: 490, radius: 44 }
      ],
      pucks: [
        { x: 210, y: 130 },
        { x: 210, y: 510 },
        { x: 440, y: 160 }
      ]
    },
    {
      id: 5,
      name: "SECTOR 05 \xB7 ZERO-G CROSSFIRE",
      tip: "Central elastic core! Loop around the perimeter and match velocity before pushing.",
      timeLimit: 90,
      parPulses: 36,
      playerStart: { x: 150, y: 320 },
      walls: [
        { x: 460, y: 220, w: 200, h: 32, isBumper: true },
        { x: 460, y: 388, w: 200, h: 32, isBumper: true },
        { x: 280, y: 40, w: 40, h: 160 },
        { x: 280, y: 440, w: 40, h: 160 },
        { x: 800, y: 40, w: 40, h: 160 },
        { x: 800, y: 440, w: 40, h: 160 }
      ],
      bumpers: [
        { x: 560, y: 320, radius: 34 },
        { x: 410, y: 140, radius: 24 },
        { x: 710, y: 500, radius: 24 }
      ],
      bays: [
        { x: 960, y: 150, radius: 44 },
        { x: 960, y: 320, radius: 44 },
        { x: 960, y: 490, radius: 44 }
      ],
      pucks: [
        { x: 170, y: 140 },
        { x: 170, y: 500 },
        { x: 380, y: 320 }
      ]
    },
    {
      id: 6,
      name: "SECTOR 06 \xB7 ORBITAL GAUNTLET",
      tip: "Final cryo-shift! Master equal-and-opposite bursts to clear all 4 cargo bays.",
      timeLimit: 105,
      parPulses: 46,
      playerStart: { x: 130, y: 320 },
      walls: [
        { x: 280, y: 120, w: 40, h: 180 },
        { x: 280, y: 360, w: 40, h: 160 },
        { x: 520, y: 40, w: 40, h: 190 },
        { x: 520, y: 410, w: 40, h: 190 },
        { x: 760, y: 140, w: 40, h: 360 },
        { x: 360, y: 304, w: 120, h: 32, isBumper: true },
        { x: 600, y: 200, w: 120, h: 32, isBumper: true },
        { x: 600, y: 408, w: 120, h: 32, isBumper: true }
      ],
      bumpers: [
        { x: 420, y: 130, radius: 26 },
        { x: 420, y: 510, radius: 26 },
        { x: 660, y: 320, radius: 28 }
      ],
      bays: [
        { x: 950, y: 130, radius: 44 },
        { x: 950, y: 260, radius: 44 },
        { x: 950, y: 385, radius: 44 },
        { x: 950, y: 510, radius: 44 }
      ],
      pucks: [
        { x: 170, y: 140 },
        { x: 170, y: 500 },
        { x: 410, y: 230 },
        { x: 410, y: 410 }
      ]
    }
  ];

  // src/physics.ts
  var BOT_RADIUS = 22;
  var PUCK_RADIUS = 20;
  var MAX_SPEED = 560;
  var BASE_SAFE_DOCK_SPEED = 118;
  function getSafeDockSpeed(upgrades) {
    return BASE_SAFE_DOCK_SPEED * (1 + upgrades.stabilizers * 0.35);
  }
  function getPulseDeltaV(upgrades) {
    return 118 * (1 + upgrades.nozzles * 0.2);
  }
  function getBrakeDeltaV(upgrades) {
    return 135 * (1 + upgrades.nozzles * 0.16);
  }
  function getPulseCooldown(upgrades) {
    return Math.max(0.08, 0.17 * Math.pow(0.82, upgrades.gyros));
  }
  function getGyroTurnSpeed(upgrades) {
    return 9.5 + upgrades.gyros * 7.5;
  }
  function applyDirectionalPulse(body, dirX, dirY, deltaV) {
    const len = Math.hypot(dirX, dirY);
    if (len < 1e-4) return;
    const nx = dirX / len;
    const ny = dirY / len;
    body.vx += nx * deltaV;
    body.vy += ny * deltaV;
    clampSpeed(body, MAX_SPEED);
    body.targetAngle = Math.atan2(ny, nx) + Math.PI / 2;
  }
  function applyRetroBrake(body, brakeDeltaV) {
    const speed = Math.hypot(body.vx, body.vy);
    if (speed < 4) {
      body.vx = 0;
      body.vy = 0;
      return { dirX: 0, dirY: 0, applied: false };
    }
    const oppX = -body.vx / speed;
    const oppY = -body.vy / speed;
    if (speed <= brakeDeltaV) {
      body.vx = 0;
      body.vy = 0;
    } else {
      body.vx += oppX * brakeDeltaV;
      body.vy += oppY * brakeDeltaV;
    }
    return { dirX: oppX, dirY: oppY, applied: true };
  }
  function clampSpeed(body, maxSpeed) {
    const spd = Math.hypot(body.vx, body.vy);
    if (spd > maxSpeed) {
      const scale = maxSpeed / spd;
      body.vx *= scale;
      body.vy *= scale;
    }
  }
  function stepZeroGPhysics(dt, player, pucks, walls, bumpers, bays, upgrades) {
    const events = [];
    const substeps = 3;
    const subDt = dt / substeps;
    const safeDockSpeed = getSafeDockSpeed(upgrades);
    const botBumperRestitution = Math.max(1.08, 1.48 - upgrades.nozzles * 0.14);
    const puckBumperRestitution = 1.44;
    const wallRestitution = 0.8;
    const turnSpeed = getGyroTurnSpeed(upgrades);
    const angleDiff = normalizeAngle(player.targetAngle - player.angle);
    player.angle += angleDiff * Math.min(1, turnSpeed * dt);
    const allBodies = [player, ...pucks];
    for (let s = 0; s < substeps; s++) {
      for (const b of allBodies) {
        if (b.locked) continue;
        b.x += b.vx * subDt;
        b.y += b.vy * subDt;
      }
      const minX = WALL_THICKNESS;
      const maxX = ARENA_WIDTH - WALL_THICKNESS;
      const minY = WALL_THICKNESS;
      const maxY = ARENA_HEIGHT - WALL_THICKNESS;
      for (const b of allBodies) {
        if (b.locked) continue;
        let hitWall = false;
        let hitX = b.x;
        let hitY = b.y;
        let impact = 0;
        if (b.x - b.radius < minX) {
          b.x = minX + b.radius;
          impact = Math.abs(b.vx);
          b.vx = Math.abs(b.vx) * wallRestitution;
          hitWall = true;
          hitX = minX;
        } else if (b.x + b.radius > maxX) {
          b.x = maxX - b.radius;
          impact = Math.abs(b.vx);
          b.vx = -Math.abs(b.vx) * wallRestitution;
          hitWall = true;
          hitX = maxX;
        }
        if (b.y - b.radius < minY) {
          b.y = minY + b.radius;
          impact = Math.max(impact, Math.abs(b.vy));
          b.vy = Math.abs(b.vy) * wallRestitution;
          hitWall = true;
          hitY = minY;
        } else if (b.y + b.radius > maxY) {
          b.y = maxY - b.radius;
          impact = Math.max(impact, Math.abs(b.vy));
          b.vy = -Math.abs(b.vy) * wallRestitution;
          hitWall = true;
          hitY = maxY;
        }
        if (hitWall && impact > 28) {
          events.push({
            type: "wall",
            x: hitX,
            y: hitY,
            intensity: Math.min(1, impact / 320),
            entityId: b.id
          });
        }
      }
      for (const b of allBodies) {
        if (b.locked) continue;
        for (const w of walls) {
          const closestX = Math.max(w.x, Math.min(b.x, w.x + w.w));
          const closestY = Math.max(w.y, Math.min(b.y, w.y + w.h));
          const dx = b.x - closestX;
          const dy = b.y - closestY;
          const distSq = dx * dx + dy * dy;
          if (distSq < b.radius * b.radius) {
            let nx = 0;
            let ny = 0;
            let dist = Math.sqrt(distSq);
            if (dist < 1e-4) {
              const dLeft = Math.abs(b.x - w.x);
              const dRight = Math.abs(w.x + w.w - b.x);
              const dTop = Math.abs(b.y - w.y);
              const dBottom = Math.abs(w.y + w.h - b.y);
              const m = Math.min(dLeft, dRight, dTop, dBottom);
              if (m === dLeft) nx = -1;
              else if (m === dRight) nx = 1;
              else if (m === dTop) ny = -1;
              else ny = 1;
              dist = 0;
            } else {
              nx = dx / dist;
              ny = dy / dist;
            }
            const overlap = b.radius - dist;
            b.x += nx * overlap;
            b.y += ny * overlap;
            const vn = b.vx * nx + b.vy * ny;
            if (vn < 0) {
              const isPlayer = b.id === "player";
              const e = w.isBumper ? isPlayer ? botBumperRestitution : puckBumperRestitution : wallRestitution;
              b.vx -= (1 + e) * vn * nx;
              b.vy -= (1 + e) * vn * ny;
              if (w.isBumper) {
                const kick = isPlayer ? Math.max(65, 115 - upgrades.nozzles * 18) : 95;
                b.vx += nx * kick;
                b.vy += ny * kick;
                clampSpeed(b, MAX_SPEED);
                events.push({
                  type: "bumper",
                  x: closestX,
                  y: closestY,
                  intensity: Math.min(1, (Math.abs(vn) + kick) / 360),
                  entityId: b.id
                });
              } else if (Math.abs(vn) > 25) {
                events.push({
                  type: "wall",
                  x: closestX,
                  y: closestY,
                  intensity: Math.min(1, Math.abs(vn) / 320),
                  entityId: b.id
                });
              }
            }
          }
        }
      }
      for (const b of allBodies) {
        if (b.locked) continue;
        for (const bp of bumpers) {
          const dx = b.x - bp.x;
          const dy = b.y - bp.y;
          const minDist = b.radius + bp.radius;
          const distSq = dx * dx + dy * dy;
          if (distSq < minDist * minDist) {
            const dist = Math.max(1e-3, Math.sqrt(distSq));
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = minDist - dist;
            b.x += nx * overlap;
            b.y += ny * overlap;
            const vn = b.vx * nx + b.vy * ny;
            if (vn < 0) {
              const isPlayer = b.id === "player";
              const e = isPlayer ? botBumperRestitution : puckBumperRestitution;
              b.vx -= (1 + e) * vn * nx;
              b.vy -= (1 + e) * vn * ny;
              const kick = isPlayer ? Math.max(70, 125 - upgrades.nozzles * 18) : 105;
              b.vx += nx * kick;
              b.vy += ny * kick;
              clampSpeed(b, MAX_SPEED);
              events.push({
                type: "bumper",
                x: bp.x + nx * bp.radius,
                y: bp.y + ny * bp.radius,
                intensity: Math.min(1, (Math.abs(vn) + kick) / 350),
                entityId: b.id
              });
            }
          }
        }
      }
      for (let i = 0; i < allBodies.length; i++) {
        const a = allBodies[i];
        if (a.locked) continue;
        for (let j = i + 1; j < allBodies.length; j++) {
          const b = allBodies[j];
          if (b.locked) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = a.radius + b.radius;
          const distSq = dx * dx + dy * dy;
          if (distSq < minDist * minDist) {
            const dist = Math.max(1e-3, Math.sqrt(distSq));
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = minDist - dist;
            const invMassA = 1 / a.mass;
            const invMassB = 1 / b.mass;
            const invSum = invMassA + invMassB;
            a.x -= nx * overlap * (invMassA / invSum);
            a.y -= ny * overlap * (invMassA / invSum);
            b.x += nx * overlap * (invMassB / invSum);
            b.y += ny * overlap * (invMassB / invSum);
            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;
            if (velAlongNormal < 0) {
              const restitution = 0.94;
              const jImpulse = -(1 + restitution) * velAlongNormal / invSum;
              const ix = jImpulse * nx;
              const iy = jImpulse * ny;
              a.vx -= ix * invMassA;
              a.vy -= iy * invMassA;
              b.vx += ix * invMassB;
              b.vy += iy * invMassB;
              clampSpeed(a, MAX_SPEED);
              clampSpeed(b, MAX_SPEED);
              if (Math.abs(velAlongNormal) > 20) {
                events.push({
                  type: "puck_hit",
                  x: (a.x + b.x) * 0.5,
                  y: (a.y + b.y) * 0.5,
                  intensity: Math.min(1, Math.abs(velAlongNormal) / 300)
                });
              }
            }
          }
        }
      }
    }
    for (const puck of pucks) {
      if (puck.tooFastCooldown > 0) {
        puck.tooFastCooldown = Math.max(0, puck.tooFastCooldown - dt);
      }
      if (puck.locked) continue;
      for (let bi = 0; bi < bays.length; bi++) {
        const occupied = pucks.some((p) => p.locked && p.lockedBayIndex === bi);
        if (occupied) continue;
        const bay = bays[bi];
        const dx = puck.x - bay.x;
        const dy = puck.y - bay.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= bay.radius * 0.95) {
          const speed = Math.hypot(puck.vx, puck.vy);
          if (upgrades.stabilizers > 0 && speed < safeDockSpeed * 1.45) {
            const damp = Math.max(0, 1 - (1.8 + upgrades.stabilizers * 1.1) * dt);
            puck.vx *= damp;
            puck.vy *= damp;
            puck.vx -= dx * (1.8 * upgrades.stabilizers) * dt;
            puck.vy -= dy * (1.8 * upgrades.stabilizers) * dt;
          }
          const finalSpeed = Math.hypot(puck.vx, puck.vy);
          if (dist <= bay.radius * 0.78 && finalSpeed <= safeDockSpeed) {
            puck.locked = true;
            puck.lockedBayIndex = bi;
            puck.x = bay.x;
            puck.y = bay.y;
            puck.vx = 0;
            puck.vy = 0;
            events.push({
              type: "deliver",
              x: bay.x,
              y: bay.y,
              intensity: 1,
              entityId: puck.id,
              bayIndex: bi
            });
            break;
          } else if (finalSpeed > safeDockSpeed && puck.tooFastCooldown <= 0) {
            puck.tooFastCooldown = 0.85;
            events.push({
              type: "too_fast",
              x: bay.x,
              y: bay.y - 36,
              intensity: 0.8,
              entityId: puck.id,
              bayIndex: bi
            });
          }
        }
      }
    }
    for (const b of allBodies) {
      const speed = Math.hypot(b.vx, b.vy);
      for (let i = b.trail.length - 1; i >= 0; i--) {
        b.trail[i].age += dt;
        if (b.trail[i].age > 0.55) {
          b.trail.splice(i, 1);
        }
      }
      if (!b.locked && speed > 18) {
        const last = b.trail[b.trail.length - 1];
        if (!last || Math.hypot(b.x - last.x, b.y - last.y) > 7) {
          b.trail.push({ x: b.x, y: b.y, age: 0 });
          if (b.trail.length > 26) {
            b.trail.shift();
          }
        }
      }
    }
    return events;
  }
  function normalizeAngle(a) {
    let out = a;
    while (out > Math.PI) out -= Math.PI * 2;
    while (out < -Math.PI) out += Math.PI * 2;
    return out;
  }

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser2.default.Scene {
    // Progression state
    levelIndex = 0;
    levelDef;
    score = 0;
    upgrades = { gyros: 0, stabilizers: 0, nozzles: 0 };
    screenState = "playing";
    timeLeft = 60;
    pulsesUsed = 0;
    pulseCooldownTimer = 0;
    scrambleBeepTimer = 0;
    scrambleActive = false;
    paused = false;
    // Entities
    player;
    pucks = [];
    // World display objects (inside worldContainer so arena scales & centers cleanly)
    worldContainer;
    iceFloor;
    rinkMarkings;
    trailGfx;
    vectorGfx;
    fxGfx;
    playerSprite;
    puckSprites = /* @__PURE__ */ new Map();
    baySprites = [];
    bumperSprites = [];
    thrusterEmitter;
    shockwaves = [];
    callouts = [];
    worldScale = 1;
    worldOffsetX = 0;
    worldOffsetY = 0;
    // HUD & Overlays (screen space)
    hudContainer;
    hudBg;
    sectorText;
    pucksText;
    timerText;
    velText;
    scoreText;
    scrambleBanner;
    tipBanner;
    restartBtn;
    muteBtn;
    muteLabel;
    controlBarBg;
    controlBarText;
    // Mobile touch controls
    touchContainer;
    touchDirActive = { x: 0, y: 0 };
    touchBrakePressed = false;
    // Modal overlay (Upgrade / GameOver / Victory)
    modalContainer;
    // Input
    cursors;
    keys;
    gamepadBrakeLatch = false;
    resizeHandler;
    constructor() {
      super({ key: "GameScene" });
    }
    init(data) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, data?.levelIndex ?? 0));
      this.score = data?.score ?? 0;
      this.upgrades = data?.upgrades ? { ...data.upgrades } : { gyros: 0, stabilizers: 0, nozzles: 0 };
      this.levelDef = LEVELS[this.levelIndex];
      this.screenState = "playing";
      this.timeLeft = this.levelDef.timeLimit;
      this.pulsesUsed = 0;
      this.pulseCooldownTimer = 0;
      this.scrambleBeepTimer = 0;
      this.scrambleActive = false;
      this.paused = false;
      this.puckSprites = /* @__PURE__ */ new Map();
      this.baySprites = [];
      this.bumperSprites = [];
      this.shockwaves = [];
      this.callouts = [];
      this.touchDirActive = { x: 0, y: 0 };
      this.touchBrakePressed = false;
      this.gamepadBrakeLatch = false;
    }
    create() {
      this.cameras.main.setBackgroundColor("#071422");
      this.buildWorld();
      this.buildHud();
      this.buildTouchControls();
      this.modalContainer = this.add.container(0, 0).setDepth(50).setVisible(false);
      this.setupInputs();
      this.layout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.syncWindowHandle();
    }
    buildWorld() {
      this.worldContainer = this.add.container(0, 0).setDepth(1);
      this.iceFloor = this.add.tileSprite(0, 0, ARENA_WIDTH, ARENA_HEIGHT, "ice_rink_tile").setOrigin(0, 0).setTint(8958926).setTileScale(0.45, 0.45);
      this.worldContainer.add(this.iceFloor);
      this.rinkMarkings = this.add.graphics();
      this.drawRinkMarkings();
      this.worldContainer.add(this.rinkMarkings);
      for (let i = 0; i < this.levelDef.bays.length; i++) {
        const bay = this.levelDef.bays[i];
        const sp = this.add.image(bay.x, bay.y, "loading_bay").setDisplaySize(bay.radius * 2.15, bay.radius * 2.15);
        this.worldContainer.add(sp);
        this.baySprites.push(sp);
      }
      const tile = WALL_THICKNESS;
      for (let x = 0; x < ARENA_WIDTH; x += tile) {
        this.worldContainer.add(
          this.add.image(x + tile / 2, tile / 2, "ice_wall_block").setDisplaySize(tile, tile)
        );
        this.worldContainer.add(
          this.add.image(x + tile / 2, ARENA_HEIGHT - tile / 2, "ice_wall_block").setDisplaySize(tile, tile)
        );
      }
      for (let y = tile; y < ARENA_HEIGHT - tile; y += tile) {
        this.worldContainer.add(
          this.add.image(tile / 2, y + tile / 2, "ice_wall_block").setDisplaySize(tile, tile)
        );
        this.worldContainer.add(
          this.add.image(ARENA_WIDTH - tile / 2, y + tile / 2, "ice_wall_block").setDisplaySize(tile, tile)
        );
      }
      for (const w of this.levelDef.walls) {
        if (w.isBumper) {
          const g = this.add.graphics();
          g.fillStyle(2102570, 0.95);
          g.fillRoundedRect(w.x, w.y, w.w, w.h, 8);
          g.lineStyle(4, 16735802, 1);
          g.strokeRoundedRect(w.x + 2, w.y + 2, w.w - 4, w.h - 4, 7);
          g.lineStyle(2, 16762506, 0.85);
          g.strokeRoundedRect(w.x + 6, w.y + 6, w.w - 12, w.h - 12, 4);
          this.worldContainer.add(g);
        } else {
          const cols = Math.max(1, Math.round(w.w / tile));
          const rows = Math.max(1, Math.round(w.h / tile));
          const cw = w.w / cols;
          const ch = w.h / rows;
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const bx = w.x + (c + 0.5) * cw;
              const by = w.y + (r + 0.5) * ch;
              this.worldContainer.add(
                this.add.image(bx, by, "ice_wall_block").setDisplaySize(cw, ch)
              );
            }
          }
        }
      }
      for (const bp of this.levelDef.bumpers) {
        const sp = this.add.image(bp.x, bp.y, "bumper_pillar").setDisplaySize(bp.radius * 2.1, bp.radius * 2.1);
        this.worldContainer.add(sp);
        this.bumperSprites.push(sp);
      }
      this.trailGfx = this.add.graphics();
      this.worldContainer.add(this.trailGfx);
      this.thrusterEmitter = this.add.particles(0, 0, "fx_spark", {
        lifespan: { min: 180, max: 360 },
        scale: { start: 0.9, end: 0 },
        alpha: { start: 0.95, end: 0 },
        blendMode: "ADD",
        emitting: false
      });
      this.worldContainer.add(this.thrusterEmitter);
      this.vectorGfx = this.add.graphics();
      this.worldContainer.add(this.vectorGfx);
      this.pucks = this.levelDef.pucks.map((p, idx) => ({
        id: `puck_${idx}`,
        x: p.x,
        y: p.y,
        vx: 0,
        vy: 0,
        radius: PUCK_RADIUS,
        mass: 1,
        angle: 0,
        targetAngle: 0,
        locked: false,
        lockedBayIndex: -1,
        tooFastCooldown: 0,
        trail: []
      }));
      for (const puck of this.pucks) {
        const sp = this.add.image(puck.x, puck.y, "cargo_puck").setDisplaySize(PUCK_RADIUS * 2.15, PUCK_RADIUS * 2.15);
        this.worldContainer.add(sp);
        this.puckSprites.set(puck.id, sp);
      }
      this.player = {
        id: "player",
        x: this.levelDef.playerStart.x,
        y: this.levelDef.playerStart.y,
        vx: 0,
        vy: 0,
        radius: BOT_RADIUS,
        mass: 1.45,
        angle: Math.PI / 2,
        targetAngle: Math.PI / 2,
        locked: false,
        lockedBayIndex: -1,
        tooFastCooldown: 0,
        trail: []
      };
      this.playerSprite = this.add.image(this.player.x, this.player.y, "bumper_bot").setDisplaySize(BOT_RADIUS * 2.25, BOT_RADIUS * 2.25);
      this.worldContainer.add(this.playerSprite);
      this.fxGfx = this.add.graphics();
      this.worldContainer.add(this.fxGfx);
    }
    drawRinkMarkings() {
      const g = this.rinkMarkings;
      g.clear();
      g.lineStyle(4, 16739159, 0.22);
      g.lineBetween(ARENA_WIDTH * 0.5, WALL_THICKNESS, ARENA_WIDTH * 0.5, ARENA_HEIGHT - WALL_THICKNESS);
      g.lineStyle(4, 3725813, 0.25);
      g.lineBetween(ARENA_WIDTH * 0.3, WALL_THICKNESS, ARENA_WIDTH * 0.3, ARENA_HEIGHT - WALL_THICKNESS);
      g.lineBetween(ARENA_WIDTH * 0.7, WALL_THICKNESS, ARENA_WIDTH * 0.7, ARENA_HEIGHT - WALL_THICKNESS);
      g.lineStyle(3, 6220031, 0.3);
      g.strokeCircle(ARENA_WIDTH * 0.5, ARENA_HEIGHT * 0.5, 84);
      g.fillStyle(6220031, 0.22);
      g.fillCircle(ARENA_WIDTH * 0.5, ARENA_HEIGHT * 0.5, 8);
    }
    buildHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(30);
      this.hudBg = this.add.graphics();
      this.hudContainer.add(this.hudBg);
      const hudStyle = {
        fontFamily: '"Space Mono", monospace',
        fontSize: "15px",
        fontStyle: "bold",
        color: "#d8f6ff"
      };
      this.sectorText = this.add.text(0, 0, this.levelDef.name, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "16px",
        fontStyle: "bold",
        color: "#6ce8ff"
      });
      this.pucksText = this.add.text(0, 0, `PUCKS 0/${this.pucks.length}`, hudStyle);
      this.timerText = this.add.text(0, 0, `TIME ${this.timeLeft.toFixed(1)}s`, hudStyle);
      this.velText = this.add.text(0, 0, "VEL 0 px/s", { ...hudStyle, color: "#7ef7d4" });
      this.scoreText = this.add.text(0, 0, `SCORE ${this.score}`, { ...hudStyle, color: "#ffd166" });
      this.scrambleBanner = this.add.text(0, 0, "CARGO SCRAMBLE! HURRY!", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ff6454",
        backgroundColor: "#2a0b14",
        padding: { x: 10, y: 3 }
      }).setOrigin(0.5, 0).setVisible(false);
      this.tipBanner = this.add.text(0, 0, this.levelDef.tip, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        color: "#e8fbff",
        backgroundColor: "#091f35cc",
        padding: { x: 12, y: 4 }
      }).setOrigin(0.5, 0);
      this.restartBtn = this.createSmallHudButton("RETRY", () => {
        soundManager.playSfx(this, "sfx_ui_click", 0.65);
        this.restartLevel();
      });
      const muteText = soundManager.isMuted() ? "SFX OFF" : "SFX ON";
      this.muteBtn = this.createSmallHudButton(muteText, () => {
        const muted = soundManager.toggleMute(this);
        this.muteLabel.setText(muted ? "SFX OFF" : "SFX ON");
        if (!muted) {
          soundManager.unlockAndStartBgm(this);
          soundManager.playSfx(this, "sfx_ui_click", 0.65);
        }
      });
      this.muteLabel = this.muteBtn.getAt(1);
      this.controlBarBg = this.add.graphics();
      const controlText = isTouchDevice() ? "TAP RINK OR USE PAD FOR THRUSTER PULSE  \xB7  HOLD/TAP BRAKE TO STOP" : "WASD / ARROWS: Pulse Thrust  \xB7  SPACE: Equal & Opposite Brake  \xB7  CLICK: Vector Pulse  \xB7  R: Restart";
      this.controlBarText = this.add.text(0, 0, controlText, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        color: "#9adbf0"
      }).setOrigin(0.5, 0.5);
      this.hudContainer.add([
        this.sectorText,
        this.pucksText,
        this.timerText,
        this.velText,
        this.scoreText,
        this.scrambleBanner,
        this.tipBanner,
        this.restartBtn,
        this.muteBtn,
        this.controlBarBg,
        this.controlBarText
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
      this.time.delayedCall(7e3, () => {
        if (this.tipBanner && this.tipBanner.active) {
          this.tweens.add({
            targets: this.tipBanner,
            alpha: 0,
            duration: 600
          });
        }
      });
    }
    createSmallHudButton(label, onClick) {
      const c = this.add.container(0, 0);
      const bg = this.add.graphics();
      const w = 74;
      const h = 30;
      const draw = (hot) => {
        bg.clear();
        bg.fillStyle(hot ? 1789040 : 796480, 0.95);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 7);
        bg.lineStyle(1.5, hot ? 8319743 : 3717336, 0.9);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 7);
      };
      draw(false);
      const txt = this.add.text(0, 0, label, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#d8f6ff"
      }).setOrigin(0.5);
      c.add([bg, txt]);
      c.setSize(w, h);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerover", () => draw(true));
      c.on("pointerout", () => draw(false));
      c.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        onClick();
      });
      return c;
    }
    buildTouchControls() {
      this.touchContainer = this.add.container(0, 0).setDepth(35);
      const showTouch = isTouchDevice();
      this.touchContainer.setVisible(showTouch);
      const makePadBtn = (label, dx, dy, size, accent, isBrake = false) => {
        const btn = this.add.container(0, 0);
        const g = this.add.graphics();
        const draw = (active) => {
          g.clear();
          g.fillStyle(active ? accent : 598584, active ? 0.88 : 0.72);
          g.fillRoundedRect(-size / 2, -size / 2, size, size, 14);
          g.lineStyle(2.5, accent, 0.95);
          g.strokeRoundedRect(-size / 2, -size / 2, size, size, 14);
        };
        draw(false);
        const t = this.add.text(0, 0, label, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: isBrake ? "15px" : "22px",
          fontStyle: "bold",
          color: "#e8fbff"
        }).setOrigin(0.5);
        btn.add([g, t]);
        btn.setSize(size, size);
        btn.setInteractive();
        btn.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation();
          soundManager.unlockAndStartBgm(this);
          draw(true);
          if (isBrake) {
            this.touchBrakePressed = true;
            this.tryFireBrake();
          } else {
            this.touchDirActive = { x: dx, y: dy };
            this.tryFirePulse(dx, dy);
          }
        });
        const release = () => {
          draw(false);
          if (isBrake) {
            this.touchBrakePressed = false;
          } else if (this.touchDirActive.x === dx && this.touchDirActive.y === dy) {
            this.touchDirActive = { x: 0, y: 0 };
          }
        };
        btn.on("pointerup", release);
        btn.on("pointerout", release);
        return btn;
      };
      const up = makePadBtn("\u25B2", 0, -1, 52, 3726583);
      const down = makePadBtn("\u25BC", 0, 1, 52, 3726583);
      const left = makePadBtn("\u25C0", -1, 0, 52, 3726583);
      const right = makePadBtn("\u25B6", 1, 0, 52, 3726583);
      const brake = makePadBtn("BRAKE", 0, 0, 74, 16739924, true);
      up.setName("pad_up");
      down.setName("pad_down");
      left.setName("pad_left");
      right.setName("pad_right");
      brake.setName("pad_brake");
      this.touchContainer.add([up, down, left, right, brake]);
      this.touchContainer.setScrollFactor(0, 0, true);
    }
    setupInputs() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          W: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.D),
          SPACE: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SPACE),
          SHIFT: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SHIFT),
          R: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.R),
          ONE: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.ONE),
          TWO: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.TWO),
          THREE: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.THREE)
        };
        this.input.keyboard.on("keydown", (ev) => {
          soundManager.unlockAndStartBgm(this);
          if (this.screenState === "upgrade") {
            if (ev.key === "1") this.selectUpgrade("gyros");
            else if (ev.key === "2") this.selectUpgrade("stabilizers");
            else if (ev.key === "3") this.selectUpgrade("nozzles");
            return;
          }
          if (this.screenState === "gameover" || this.screenState === "victory") {
            if (ev.code === "Space" || ev.code === "Enter") {
              if (this.screenState === "gameover") this.restartLevel();
              else this.startNewRun();
            }
            return;
          }
          if (ev.code === "KeyR") {
            this.restartLevel();
            return;
          }
          if (ev.code === "Space" || ev.code === "ShiftLeft" || ev.code === "ShiftRight") {
            this.tryFireBrake();
            return;
          }
          const dir = this.readKeyboardDir();
          if (dir.x !== 0 || dir.y !== 0) {
            this.tryFirePulse(dir.x, dir.y);
          }
        });
      }
      this.input.on("pointerdown", (pointer, currentlyOver) => {
        soundManager.unlockAndStartBgm(this);
        if (this.screenState !== "playing" || this.paused) return;
        if (currentlyOver.length > 0) return;
        const wx = (pointer.x - this.worldOffsetX) / this.worldScale;
        const wy = (pointer.y - this.worldOffsetY) / this.worldScale;
        if (wx >= 0 && wx <= ARENA_WIDTH && wy >= 0 && wy <= ARENA_HEIGHT) {
          const dx = wx - this.player.x;
          const dy = wy - this.player.y;
          if (Math.hypot(dx, dy) > 12) {
            this.tryFirePulse(dx, dy);
          } else {
            this.tryFireBrake();
          }
        }
      });
    }
    layout(width, height) {
      const compact = height < 460 || width < 780;
      const topBarH = compact ? 44 : 52;
      const bottomBarH = isTouchDevice() ? 22 : 30;
      const sidePad = 14;
      const availW = Math.max(240, width - sidePad * 2);
      const availH = Math.max(180, height - topBarH - bottomBarH - 16);
      this.worldScale = Math.min(availW / ARENA_WIDTH, availH / ARENA_HEIGHT);
      this.worldOffsetX = (width - ARENA_WIDTH * this.worldScale) * 0.5;
      this.worldOffsetY = topBarH + (availH - ARENA_HEIGHT * this.worldScale) * 0.5 + 4;
      this.worldContainer.setScale(this.worldScale);
      this.worldContainer.setPosition(this.worldOffsetX, this.worldOffsetY);
      this.hudBg.clear();
      this.hudBg.fillStyle(398630, 0.9);
      this.hudBg.fillRect(0, 0, width, topBarH);
      this.hudBg.lineStyle(2, 2525624, 0.7);
      this.hudBg.lineBetween(0, topBarH, width, topBarH);
      const midY = topBarH * 0.5;
      const leftSafe = isTouchDevice() ? 58 : 16;
      const fontSize = compact ? "13px" : "15px";
      this.sectorText.setFontSize(compact ? "13px" : "16px").setOrigin(0, 0.5).setPosition(leftSafe, midY);
      this.pucksText.setFontSize(fontSize).setOrigin(0.5, 0.5).setPosition(width * 0.36, midY);
      this.timerText.setFontSize(fontSize).setOrigin(0.5, 0.5).setPosition(width * 0.52, midY);
      this.velText.setFontSize(fontSize).setOrigin(0.5, 0.5).setPosition(width * 0.67, midY).setVisible(width >= 680);
      this.scoreText.setFontSize(fontSize).setOrigin(1, 0.5).setPosition(width - 178, midY);
      this.restartBtn.setPosition(width - 126, midY);
      this.muteBtn.setPosition(width - 46, midY);
      const bannerY = Math.max(topBarH + 8, this.worldOffsetY + WALL_THICKNESS * this.worldScale + 6);
      this.scrambleBanner.setPosition(width * 0.5, bannerY);
      this.tipBanner.setFontSize(compact ? "12px" : "14px").setPosition(width * 0.5, bannerY);
      this.controlBarBg.clear();
      this.controlBarBg.fillStyle(398630, 0.85);
      this.controlBarBg.fillRect(0, height - bottomBarH, width, bottomBarH);
      this.controlBarText.setFontSize(compact ? "11px" : "12px").setPosition(width * 0.5, height - bottomBarH * 0.5);
      const padCx = 94;
      const padCy = height - 96;
      const step = 56;
      this.touchContainer.getByName("pad_up")?.setPosition(padCx, padCy - step);
      this.touchContainer.getByName("pad_down")?.setPosition(padCx, padCy + step * 0.72);
      this.touchContainer.getByName("pad_left")?.setPosition(padCx - step, padCy - 6);
      this.touchContainer.getByName("pad_right")?.setPosition(padCx + step, padCy - 6);
      this.touchContainer.getByName("pad_brake")?.setPosition(width - 70, height - 86);
      if (this.modalContainer.visible) {
        this.modalContainer.setPosition(width * 0.5, height * 0.5);
      }
    }
    readKeyboardDir() {
      if (!this.cursors || !this.keys) return { x: 0, y: 0 };
      let dx = 0;
      let dy = 0;
      if (this.cursors.left.isDown || this.keys.A.isDown) dx -= 1;
      if (this.cursors.right.isDown || this.keys.D.isDown) dx += 1;
      if (this.cursors.up.isDown || this.keys.W.isDown) dy -= 1;
      if (this.cursors.down.isDown || this.keys.S.isDown) dy += 1;
      return { x: dx, y: dy };
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return { dx: 0, dy: 0, brake: false };
      for (const gp of pads) {
        if (!gp) continue;
        let dx = gp.axes[0] ?? 0;
        let dy = gp.axes[1] ?? 0;
        if (Math.hypot(dx, dy) < 0.35) {
          dx = 0;
          dy = 0;
        }
        if (gp.buttons[14]?.pressed) dx = -1;
        if (gp.buttons[15]?.pressed) dx = 1;
        if (gp.buttons[12]?.pressed) dy = -1;
        if (gp.buttons[13]?.pressed) dy = 1;
        const brake = Boolean(
          gp.buttons[0]?.pressed || gp.buttons[1]?.pressed || gp.buttons[4]?.pressed || gp.buttons[5]?.pressed
        );
        return { dx, dy, brake };
      }
      return { dx: 0, dy: 0, brake: false };
    }
    tryFirePulse(dx, dy) {
      if (this.screenState !== "playing" || this.paused) return;
      if (this.pulseCooldownTimer > 0) return;
      const len = Math.hypot(dx, dy);
      if (len < 1e-4) return;
      const nx = dx / len;
      const ny = dy / len;
      const deltaV = getPulseDeltaV(this.upgrades);
      applyDirectionalPulse(this.player, nx, ny, deltaV);
      this.pulsesUsed += 1;
      this.pulseCooldownTimer = getPulseCooldown(this.upgrades);
      this.emitThrusterPlume(-nx, -ny, 5173503, 14);
      soundManager.playSfx(this, "sfx_thruster", 0.62, 120);
      vibrate(12);
    }
    tryFireBrake() {
      if (this.screenState !== "playing" || this.paused) return;
      if (this.pulseCooldownTimer > 0) return;
      const brakeDeltaV = getBrakeDeltaV(this.upgrades);
      const res = applyRetroBrake(this.player, brakeDeltaV);
      if (!res.applied) return;
      this.pulsesUsed += 1;
      this.pulseCooldownTimer = getPulseCooldown(this.upgrades) * 0.92;
      this.emitThrusterPlume(-res.dirX, -res.dirY, 16747109, 16);
      this.shockwaves.push({
        x: this.player.x,
        y: this.player.y,
        radius: BOT_RADIUS * 0.9,
        maxRadius: BOT_RADIUS * 2.2,
        color: 7137535,
        alpha: 0.75
      });
      soundManager.playSfx(this, "sfx_brake", 0.65, 90);
      vibrate(14);
    }
    emitThrusterPlume(plumeDirX, plumeDirY, tint, count) {
      const baseAngle = import_phaser2.default.Math.RadToDeg(Math.atan2(plumeDirY, plumeDirX));
      const emitX = this.player.x + plumeDirX * (BOT_RADIUS * 0.95);
      const emitY = this.player.y + plumeDirY * (BOT_RADIUS * 0.95);
      this.thrusterEmitter.setParticleTint(tint);
      this.thrusterEmitter.setParticleSpeed(110, 260);
      this.thrusterEmitter.setConfig({
        angle: { min: baseAngle - 24, max: baseAngle + 24 },
        speed: { min: 110, max: 260 },
        lifespan: { min: 160, max: 320 },
        scale: { start: 0.85, end: 0 },
        alpha: { start: 0.95, end: 0 },
        tint,
        blendMode: "ADD"
      });
      this.thrusterEmitter.explode(count, emitX, emitY);
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt, true);
    }
    stepSimulation(dt, readLiveInputs) {
      if (this.paused) return;
      if (this.screenState === "playing") {
        if (this.pulseCooldownTimer > 0) {
          this.pulseCooldownTimer = Math.max(0, this.pulseCooldownTimer - dt);
        }
        if (readLiveInputs) {
          const kb = this.readKeyboardDir();
          const gp = this.pollGamepad();
          const heldBrake = this.keys?.SPACE.isDown || this.keys?.SHIFT.isDown || this.touchBrakePressed || gp.brake;
          if (heldBrake && !this.gamepadBrakeLatch) {
            this.tryFireBrake();
            if (gp.brake) this.gamepadBrakeLatch = true;
          } else if (!gp.brake) {
            this.gamepadBrakeLatch = false;
          }
          const dirX = kb.x !== 0 || kb.y !== 0 ? kb.x : this.touchDirActive.x !== 0 || this.touchDirActive.y !== 0 ? this.touchDirActive.x : gp.dx;
          const dirY = kb.x !== 0 || kb.y !== 0 ? kb.y : this.touchDirActive.x !== 0 || this.touchDirActive.y !== 0 ? this.touchDirActive.y : gp.dy;
          if ((dirX !== 0 || dirY !== 0) && this.pulseCooldownTimer <= 0) {
            this.tryFirePulse(dirX, dirY);
          }
        }
        this.timeLeft = Math.max(0, this.timeLeft - dt);
        if (this.timeLeft <= 15 && this.timeLeft > 0) {
          this.scrambleActive = true;
          this.scrambleBeepTimer -= dt;
          const beepInterval = this.timeLeft <= 5 ? 0.55 : 1;
          if (this.scrambleBeepTimer <= 0) {
            this.scrambleBeepTimer = beepInterval;
            soundManager.playSfx(this, "sfx_warning", 0.55);
          }
        } else {
          this.scrambleActive = false;
        }
        if (this.timeLeft <= 0) {
          this.triggerMissionFailed();
          return;
        }
        const events = stepZeroGPhysics(
          dt,
          this.player,
          this.pucks,
          this.levelDef.walls,
          this.levelDef.bumpers,
          this.levelDef.bays,
          this.upgrades
        );
        this.handlePhysicsEvents(events);
        const delivered = this.pucks.filter((p) => p.locked).length;
        if (delivered === this.pucks.length) {
          this.triggerSectorClear();
        }
      }
      this.updateVisuals(dt);
      this.syncWindowHandle();
    }
    handlePhysicsEvents(events) {
      for (const ev of events) {
        if (ev.type === "bumper") {
          soundManager.playSfx(this, "sfx_bumper", 0.72, 100);
          vibrate(24);
          this.cameras.main.shake(120, 55e-4 * ev.intensity);
          this.shockwaves.push({
            x: ev.x,
            y: ev.y,
            radius: 12,
            maxRadius: 64,
            color: 16735802,
            alpha: 0.95
          });
          this.spawnCallout(ev.x, ev.y - 24, "BOUNCE!", "#ff8a65");
        } else if (ev.type === "wall") {
          soundManager.playSfx(this, "sfx_wall", 0.35 + ev.intensity * 0.3, 140);
          this.shockwaves.push({
            x: ev.x,
            y: ev.y,
            radius: 6,
            maxRadius: 28,
            color: 9234687,
            alpha: 0.6
          });
        } else if (ev.type === "puck_hit") {
          soundManager.playSfx(this, "sfx_puck_hit", 0.45 + ev.intensity * 0.35, 110);
          vibrate(10);
          this.shockwaves.push({
            x: ev.x,
            y: ev.y,
            radius: 8,
            maxRadius: 36,
            color: 16765286,
            alpha: 0.8
          });
        } else if (ev.type === "deliver") {
          soundManager.playSfx(this, "sfx_deliver", 0.8);
          vibrate(28);
          this.score += 250;
          if (ev.entityId) {
            const sp = this.puckSprites.get(ev.entityId);
            if (sp) {
              sp.setTexture("cargo_puck_locked");
              this.tweens.add({
                targets: sp,
                scaleX: sp.scaleX * 1.18,
                scaleY: sp.scaleY * 1.18,
                duration: 140,
                yoyo: true
              });
            }
          }
          if (typeof ev.bayIndex === "number" && this.baySprites[ev.bayIndex]) {
            this.baySprites[ev.bayIndex].setTint(6750139);
          }
          this.shockwaves.push({
            x: ev.x,
            y: ev.y,
            radius: 18,
            maxRadius: 88,
            color: 3735466,
            alpha: 1
          });
          this.spawnCallout(ev.x, ev.y - 34, "DOCKED +250", "#4dffb8");
        } else if (ev.type === "too_fast") {
          soundManager.playSfx(this, "sfx_too_fast", 0.6);
          this.spawnCallout(ev.x, ev.y, "TOO FAST! BRAKE!", "#ff7b6b");
        }
      }
    }
    spawnCallout(wx, wy, message, color) {
      const txt = this.add.text(wx, wy, message, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        fontStyle: "bold",
        color,
        stroke: "#04121f",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.worldContainer.add(txt);
      this.callouts.push({ text: txt, vy: -34, life: 0, maxLife: 0.85 });
    }
    updateVisuals(dt) {
      this.playerSprite.setPosition(this.player.x, this.player.y);
      this.playerSprite.setRotation(this.player.angle);
      for (const puck of this.pucks) {
        const sp = this.puckSprites.get(puck.id);
        if (sp) {
          sp.setPosition(puck.x, puck.y);
          if (!puck.locked) {
            sp.rotation += Math.hypot(puck.vx, puck.vy) * dt * 4e-3;
          }
        }
      }
      const pulse = 0.94 + Math.sin(this.time.now * 5e-3) * 0.06;
      for (let i = 0; i < this.baySprites.length; i++) {
        const occupied = this.pucks.some((p) => p.locked && p.lockedBayIndex === i);
        this.baySprites[i].setAlpha(occupied ? 1 : pulse);
      }
      this.trailGfx.clear();
      this.drawTrail(this.player.trail, 3729663, 9);
      for (const puck of this.pucks) {
        this.drawTrail(puck.trail, puck.locked ? 3735466 : 16758840, 7);
      }
      this.vectorGfx.clear();
      const speed = Math.hypot(this.player.vx, this.player.vy);
      if (speed > 14 && this.screenState === "playing") {
        const nx = this.player.vx / speed;
        const ny = this.player.vy / speed;
        const len = Math.min(82, 26 + speed * 0.16);
        const sx = this.player.x + nx * (BOT_RADIUS + 4);
        const sy = this.player.y + ny * (BOT_RADIUS + 4);
        const ex = sx + nx * len;
        const ey = sy + ny * len;
        this.vectorGfx.lineStyle(3, 5173503, 0.9);
        this.vectorGfx.lineBetween(sx, sy, ex, ey);
        const head = 9;
        const a = Math.atan2(ny, nx);
        this.vectorGfx.fillStyle(5173503, 0.95);
        this.vectorGfx.fillTriangle(
          ex,
          ey,
          ex - Math.cos(a - 0.5) * head,
          ey - Math.sin(a - 0.5) * head,
          ex - Math.cos(a + 0.5) * head,
          ey - Math.sin(a + 0.5) * head
        );
        const bLen = Math.min(44, 16 + speed * 0.08);
        const bx0 = this.player.x - nx * (BOT_RADIUS + 5);
        const by0 = this.player.y - ny * (BOT_RADIUS + 5);
        const bx1 = bx0 - nx * bLen;
        const by1 = by0 - ny * bLen;
        this.vectorGfx.lineStyle(2, 16743267, 0.55);
        this.vectorGfx.lineBetween(bx0, by0, bx1, by1);
      }
      const safeSpeed = getSafeDockSpeed(this.upgrades);
      for (const puck of this.pucks) {
        if (puck.locked) continue;
        const ps = Math.hypot(puck.vx, puck.vy);
        if (ps > 15) {
          const ringColor = ps <= safeSpeed ? 5111736 : 16743267;
          this.vectorGfx.lineStyle(2, ringColor, 0.55);
          this.vectorGfx.strokeCircle(puck.x, puck.y, PUCK_RADIUS + 5);
        }
      }
      this.fxGfx.clear();
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, dt * 11);
        sw.alpha -= dt * 2.4;
        if (sw.alpha <= 0.02) {
          this.shockwaves.splice(i, 1);
        } else {
          this.fxGfx.lineStyle(3.5, sw.color, sw.alpha);
          this.fxGfx.strokeCircle(sw.x, sw.y, sw.radius);
        }
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.life += dt;
        c.text.y += c.vy * dt;
        c.text.setAlpha(Math.max(0, 1 - c.life / c.maxLife));
        if (c.life >= c.maxLife) {
          c.text.destroy();
          this.callouts.splice(i, 1);
        }
      }
      const delivered = this.pucks.filter((p) => p.locked).length;
      this.pucksText.setText(`PUCKS ${delivered}/${this.pucks.length}`);
      this.timerText.setText(`TIME ${this.timeLeft.toFixed(1)}s`);
      this.timerText.setColor(this.scrambleActive ? "#ff6454" : "#d8f6ff");
      this.velText.setText(
        this.scale.width < 940 ? `VEL ${Math.round(speed)}` : `VEL ${Math.round(speed)} px/s`
      );
      this.scoreText.setText(`SCORE ${this.score}`);
      if (this.scrambleActive && this.screenState === "playing") {
        this.scrambleBanner.setVisible(true);
        this.scrambleBanner.setAlpha(0.55 + Math.abs(Math.sin(this.time.now * 0.012)) * 0.45);
        this.tipBanner.setVisible(false);
      } else {
        this.scrambleBanner.setVisible(false);
      }
    }
    drawTrail(trail, color, maxWidth) {
      if (trail.length < 2) return;
      for (let i = 1; i < trail.length; i++) {
        const p0 = trail[i - 1];
        const p1 = trail[i];
        const t = i / trail.length;
        const fade = Math.max(0, 1 - p1.age / 0.55) * t;
        this.trailGfx.lineStyle(maxWidth * 2.1 * t, color, fade * 0.25);
        this.trailGfx.lineBetween(p0.x, p0.y, p1.x, p1.y);
        this.trailGfx.lineStyle(maxWidth * 0.85 * t, 15268863, fade * 0.72);
        this.trailGfx.lineBetween(p0.x, p0.y, p1.x, p1.y);
      }
    }
    triggerSectorClear() {
      soundManager.playSfx(this, "sfx_level_clear", 0.8);
      const timeBonus = Math.round(this.timeLeft * 12);
      const efficiencyBonus = this.pulsesUsed <= this.levelDef.parPulses ? 200 : 0;
      this.score += timeBonus + efficiencyBonus;
      const save = getSaveData();
      const nextBestSector = Math.max(save.bestSector, Math.min(LEVELS.length, this.levelIndex + 2));
      persistSaveData({
        highScore: Math.max(save.highScore, this.score),
        bestSector: nextBestSector
      });
      if (this.levelIndex >= LEVELS.length - 1) {
        this.screenState = "victory";
        this.showEndModal(true, timeBonus, efficiencyBonus);
      } else {
        this.screenState = "upgrade";
        this.showUpgradeModal(timeBonus, efficiencyBonus);
      }
      this.syncWindowHandle();
    }
    triggerMissionFailed() {
      this.screenState = "gameover";
      soundManager.playSfx(this, "sfx_fail", 0.78);
      const save = getSaveData();
      if (this.score > save.highScore) {
        persistSaveData({ highScore: this.score });
      }
      this.showEndModal(false, 0, 0);
      this.syncWindowHandle();
    }
    showUpgradeModal(timeBonus, efficiencyBonus) {
      this.modalContainer.removeAll(true);
      const { width, height } = this.scale;
      this.modalContainer.setPosition(width * 0.5, height * 0.5).setVisible(true);
      const compact = height < 460 || width < 760;
      const panelW = Math.min(width - 32, compact ? 640 : 760);
      const panelH = Math.min(height - 32, compact ? 320 : 390);
      const bg = this.add.graphics();
      bg.fillStyle(266269, 0.72);
      bg.fillRect(-width, -height, width * 2, height * 2);
      bg.fillStyle(465454, 0.96);
      bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
      bg.lineStyle(2.5, 3726583, 0.9);
      bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
      this.modalContainer.add(bg);
      const header = this.add.text(0, -panelH * 0.38, `SECTOR ${this.levelDef.id} CLEARED!`, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "26px" : "34px",
        fontStyle: "bold",
        color: "#4dffb8"
      }).setOrigin(0.5);
      const bonusStr = `TIME BONUS +${timeBonus}${efficiencyBonus > 0 ? `  \xB7  PAR PULSES +${efficiencyBonus}` : ""}  \xB7  TOTAL ${this.score}`;
      const sub = this.add.text(0, -panelH * 0.24, bonusStr, {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? "12px" : "14px",
        color: "#ffd166"
      }).setOrigin(0.5);
      const prompt = this.add.text(0, -panelH * 0.13, "SELECT AN UPGRADE FOR NEXT SECTOR (CLICK OR PRESS 1 / 2 / 3)", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#9ee8ff"
      }).setOrigin(0.5);
      this.modalContainer.add([header, sub, prompt]);
      const options = [
        {
          id: "gyros",
          key: "1",
          title: "PRECISION GYROS",
          lv: this.upgrades.gyros + 1,
          desc: "Tighter rotation slew & -18% pulse cooldown for crisp reversals.",
          color: 3726583
        },
        {
          id: "stabilizers",
          key: "2",
          title: "MAG-STABILIZERS",
          lv: this.upgrades.stabilizers + 1,
          desc: "+35% safe dock speed & gentle cryo capture field inside bays.",
          color: 5111736
        },
        {
          id: "nozzles",
          key: "3",
          title: "VECTOR NOZZLES",
          lv: this.upgrades.nozzles + 1,
          desc: "+20% thruster impulse & dampens wild elastic bumper rebounds.",
          color: 16758840
        }
      ];
      const cardGap = compact ? 12 : 18;
      const cardW = (panelW - 48 - cardGap * 2) / 3;
      const cardH = compact ? 155 : 190;
      const cardY = panelH * 0.18;
      options.forEach((opt, idx) => {
        const cx = (idx - 1) * (cardW + cardGap);
        const card = this.add.container(cx, cardY);
        const cg = this.add.graphics();
        const drawCard = (hot) => {
          cg.clear();
          cg.fillStyle(hot ? 1259609 : 795707, 0.98);
          cg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
          cg.lineStyle(hot ? 3 : 2, opt.color, hot ? 1 : 0.78);
          cg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
        };
        drawCard(false);
        const badge = this.add.text(0, -cardH * 0.34, `[${opt.key}]  LV.${opt.lv}`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "12px",
          fontStyle: "bold",
          color: `#${opt.color.toString(16).padStart(6, "0")}`
        }).setOrigin(0.5);
        const title = this.add.text(0, -cardH * 0.14, opt.title, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: compact ? "15px" : "18px",
          fontStyle: "bold",
          color: "#eefaff",
          align: "center",
          wordWrap: { width: cardW - 18 }
        }).setOrigin(0.5);
        const desc = this.add.text(0, cardH * 0.18, opt.desc, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: compact ? "12px" : "14px",
          color: "#c2e6f7",
          align: "center",
          wordWrap: { width: cardW - 22 },
          lineSpacing: 4
        }).setOrigin(0.5);
        card.add([cg, badge, title, desc]);
        card.setSize(cardW, cardH);
        card.setInteractive({ useHandCursor: true });
        card.on("pointerover", () => {
          drawCard(true);
          card.setScale(1.03);
        });
        card.on("pointerout", () => {
          drawCard(false);
          card.setScale(1);
        });
        card.on("pointerdown", () => this.selectUpgrade(opt.id));
        this.modalContainer.add(card);
      });
    }
    selectUpgrade(id) {
      if (this.screenState !== "upgrade") return;
      soundManager.playSfx(this, "sfx_ui_click", 0.75);
      const nextUpgrades = {
        ...this.upgrades,
        [id]: this.upgrades[id] + 1
      };
      this.scene.restart({
        levelIndex: this.levelIndex + 1,
        score: this.score,
        upgrades: nextUpgrades
      });
    }
    showEndModal(victory, timeBonus, efficiencyBonus) {
      this.modalContainer.removeAll(true);
      const { width, height } = this.scale;
      this.modalContainer.setPosition(width * 0.5, height * 0.5).setVisible(true);
      const compact = height < 460 || width < 760;
      const panelW = Math.min(width - 40, 520);
      const panelH = Math.min(height - 40, compact ? 270 : 320);
      const accent = victory ? 5111736 : 16737364;
      const bg = this.add.graphics();
      bg.fillStyle(266269, 0.76);
      bg.fillRect(-width, -height, width * 2, height * 2);
      bg.fillStyle(465454, 0.96);
      bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
      bg.lineStyle(2.5, accent, 0.95);
      bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
      this.modalContainer.add(bg);
      const title = this.add.text(0, -panelH * 0.3, victory ? "ALL SECTORS DELIVERED!" : "CARGO TIMER EXPIRED", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "26px" : "32px",
        fontStyle: "bold",
        color: victory ? "#4dffb8" : "#ff6b5b"
      }).setOrigin(0.5);
      const save = getSaveData();
      const detail = victory ? `Zero-G mastery complete!
Final Score: ${this.score}  (High Score: ${save.highScore})${timeBonus > 0 ? `
Last Sector Bonus: +${timeBonus + efficiencyBonus}` : ""}` : `Sector ${this.levelDef.id} cargo scramble ran out of time.
Remember: tap opposite thrusters to brake smoothly!`;
      const body = this.add.text(0, -panelH * 0.03, detail, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? "14px" : "16px",
        color: "#d8f4ff",
        align: "center",
        wordWrap: { width: panelW - 48 },
        lineSpacing: 6
      }).setOrigin(0.5);
      const btn = this.add.container(0, panelH * 0.28);
      const btnBg = this.add.graphics();
      const bw = 220;
      const bh = 52;
      const drawBtn = (hot) => {
        btnBg.clear();
        btnBg.fillStyle(hot ? 8319743 : accent, 1);
        btnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      };
      drawBtn(false);
      const btnTxt = this.add.text(0, 0, victory ? "PLAY AGAIN" : "RETRY SECTOR", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "20px",
        fontStyle: "bold",
        color: "#06192a"
      }).setOrigin(0.5);
      btn.add([btnBg, btnTxt]);
      btn.setSize(bw, bh);
      btn.setInteractive({ useHandCursor: true });
      btn.on("pointerover", () => drawBtn(true));
      btn.on("pointerout", () => drawBtn(false));
      btn.on("pointerdown", () => {
        soundManager.playSfx(this, "sfx_ui_click", 0.75);
        if (victory) this.startNewRun();
        else this.restartLevel();
      });
      this.modalContainer.add([title, body, btn]);
    }
    restartLevel() {
      this.scene.restart({
        levelIndex: this.levelIndex,
        score: this.score,
        upgrades: { ...this.upgrades }
      });
    }
    startNewRun() {
      this.scene.restart({
        levelIndex: 0,
        score: 0,
        upgrades: { gyros: 0, stabilizers: 0, nozzles: 0 }
      });
    }
    syncWindowHandle() {
      const save = getSaveData();
      const speed = Math.hypot(this.player.vx, this.player.vy);
      const delivered = this.pucks.filter((p) => p.locked).length;
      const snapshot = {
        screen: this.screenState,
        level: this.levelDef.id,
        totalLevels: LEVELS.length,
        score: this.score,
        highScore: Math.max(save.highScore, this.score),
        lives: this.screenState === "gameover" ? 0 : 1,
        timeLeft: Number(this.timeLeft.toFixed(2)),
        scrambleActive: this.scrambleActive,
        pucksDelivered: delivered,
        pucksTotal: this.pucks.length,
        pulsesUsed: this.pulsesUsed,
        player: {
          x: Math.round(this.player.x),
          y: Math.round(this.player.y),
          vx: Math.round(this.player.vx),
          vy: Math.round(this.player.vy),
          speed: Math.round(speed),
          angle: Number(this.player.angle.toFixed(2))
        },
        upgrades: { ...this.upgrades }
      };
      window.game = {
        state: snapshot,
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt, false);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        restartLevel: () => this.restartLevel()
      };
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser3.default.Scene {
    bgTile;
    rinkGfx;
    trailGfx;
    uiContainer;
    demoActors = [];
    demoBumpers = [];
    starting = false;
    titleText;
    subtitleText;
    briefPlate;
    briefText;
    controlHintText;
    bestScoreText;
    launchBtn;
    launchBg;
    launchLabel;
    resizeHandler;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
      this.demoActors = [];
      this.demoBumpers = [];
    }
    create() {
      const { width, height } = this.scale;
      this.bgTile = this.add.tileSprite(0, 0, width, height, "ice_rink_tile").setOrigin(0, 0).setTint(8103104).setTileScale(0.5, 0.5);
      this.rinkGfx = this.add.graphics();
      this.trailGfx = this.add.graphics();
      const cx = width * 0.5;
      const cy = height * 0.5;
      const bumperCoords = [
        { x: cx - Math.min(340, width * 0.3), y: cy - Math.min(160, height * 0.24) },
        { x: cx + Math.min(340, width * 0.3), y: cy + Math.min(160, height * 0.24) },
        { x: cx + Math.min(320, width * 0.28), y: cy - Math.min(150, height * 0.22) },
        { x: cx - Math.min(320, width * 0.28), y: cy + Math.min(150, height * 0.22) }
      ];
      for (const b of bumperCoords) {
        const sp = this.add.image(b.x, b.y, "bumper_pillar").setDisplaySize(54, 54).setAlpha(0.85);
        this.demoBumpers.push({ sprite: sp, x: b.x, y: b.y, r: 27 });
      }
      const botSp = this.add.image(cx - 180, cy - 40, "bumper_bot").setDisplaySize(50, 50);
      const puck1 = this.add.image(cx + 160, cy + 50, "cargo_puck").setDisplaySize(44, 44);
      const puck2 = this.add.image(cx - 80, cy + 120, "cargo_puck_locked").setDisplaySize(44, 44);
      this.demoActors = [
        { sprite: botSp, vx: 135, vy: 82, radius: 25, trail: [], color: 3729663 },
        { sprite: puck1, vx: -115, vy: 95, radius: 22, trail: [], color: 16758840 },
        { sprite: puck2, vx: 98, vy: -118, radius: 22, trail: [], color: 3735466 }
      ];
      this.uiContainer = this.add.container(0, 0).setDepth(20);
      this.briefPlate = this.add.graphics();
      this.uiContainer.add(this.briefPlate);
      this.titleText = this.add.text(0, 0, "ZERO G SLAPSHOT", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "54px",
        fontStyle: "bold",
        color: "#e8fbff",
        stroke: "#062036",
        strokeThickness: 8,
        shadow: { offsetX: 0, offsetY: 4, color: "#00c8ff", blur: 18, fill: true }
      }).setOrigin(0.5);
      this.subtitleText = this.add.text(0, 0, "NEWTON'S FIRST LAW  \xB7  INERTIA & REFERENCE FRAMES", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#6ce8ff",
        letterSpacing: 2
      }).setOrigin(0.5);
      this.briefText = this.add.text(
        0,
        0,
        "Zero friction. Objects in motion glide forever.\nTap directional thrusters to nudge cargo pucks, then fire equal & opposite pulses to brake inside each loading bay.",
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "16px",
          color: "#d4f1ff",
          align: "center",
          wordWrap: { width: 520 },
          lineSpacing: 6
        }
      ).setOrigin(0.5);
      const hintCopy = isTouchDevice() ? "TAP ARENA OR THRUSTER PAD TO PULSE  \xB7  TAP BRAKE TO STOP" : "WASD / ARROWS: PULSE THRUST  \xB7  SPACE: RETRO-BRAKE  \xB7  CLICK: VECTOR PULSE";
      this.controlHintText = this.add.text(0, 0, hintCopy, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        color: "#88d4ee",
        align: "center"
      }).setOrigin(0.5);
      const save = getSaveData();
      const bestLabel = save.highScore > 0 ? `HIGH SCORE: ${save.highScore}   \xB7   BEST SECTOR: ${save.bestSector}/6` : "6 ZERO-G CRYO SECTORS   \xB7   BETWEEN-ROUND UPGRADES";
      this.bestScoreText = this.add.text(0, 0, bestLabel, {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        color: "#ffd166"
      }).setOrigin(0.5);
      this.launchBtn = this.add.container(0, 0);
      this.launchBg = this.add.graphics();
      this.launchLabel = this.add.text(0, 0, "LAUNCH RINK", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "24px",
        fontStyle: "bold",
        color: "#06192a",
        letterSpacing: 2
      }).setOrigin(0.5);
      this.launchBtn.add([this.launchBg, this.launchLabel]);
      this.launchBtn.setSize(240, 58);
      this.launchBtn.setInteractive({ useHandCursor: true });
      this.drawLaunchButton(false);
      this.launchBtn.on("pointerover", () => {
        this.drawLaunchButton(true);
        this.launchBtn.setScale(1.04);
      });
      this.launchBtn.on("pointerout", () => {
        this.drawLaunchButton(false);
        this.launchBtn.setScale(1);
      });
      this.launchBtn.on("pointerdown", () => {
        this.launchGame();
      });
      this.uiContainer.add([
        this.titleText,
        this.subtitleText,
        this.briefText,
        this.launchBtn,
        this.controlHintText,
        this.bestScoreText
      ]);
      this.input.keyboard?.on("keydown-SPACE", () => this.launchGame());
      this.input.keyboard?.on("keydown-ENTER", () => this.launchGame());
      this.layout(width, height);
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.publishHandle();
    }
    drawLaunchButton(hovered) {
      this.launchBg.clear();
      const w = 240;
      const h = 58;
      const fill = hovered ? 8319743 : 3726583;
      const border = hovered ? 16777215 : 12121855;
      this.launchBg.fillStyle(fill, 1);
      this.launchBg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      this.launchBg.lineStyle(3, border, 1);
      this.launchBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    }
    layout(width, height) {
      this.bgTile.setSize(width, height);
      this.rinkGfx.clear();
      this.rinkGfx.lineStyle(4, 1990801, 0.35);
      this.rinkGfx.lineBetween(width * 0.5, 0, width * 0.5, height);
      this.rinkGfx.lineStyle(3, 3725813, 0.28);
      this.rinkGfx.strokeCircle(width * 0.5, height * 0.5, Math.min(width, height) * 0.22);
      const cx = width * 0.5;
      const cy = height * 0.5;
      const compact = height < 460 || width < 760;
      const plateW = Math.min(width - 40, compact ? 580 : 680);
      const plateH = Math.min(height - 32, compact ? 316 : 396);
      this.briefPlate.clear();
      this.briefPlate.fillStyle(398630, 0.86);
      this.briefPlate.fillRoundedRect(cx - plateW / 2, cy - plateH / 2, plateW, plateH, 18);
      this.briefPlate.lineStyle(2, 3725813, 0.78);
      this.briefPlate.strokeRoundedRect(cx - plateW / 2, cy - plateH / 2, plateW, plateH, 18);
      const titleSize = compact ? 36 : 52;
      this.titleText.setFontSize(`${titleSize}px`).setPosition(cx, cy - plateH * 0.31);
      this.subtitleText.setFontSize(compact ? "12px" : "14px").setPosition(cx, cy - plateH * 0.17);
      this.briefText.setFontSize(compact ? "14px" : "16px").setWordWrapWidth(plateW - 64).setPosition(cx, cy - plateH * 0.01);
      this.launchBtn.setPosition(cx, cy + plateH * 0.2);
      this.controlHintText.setFontSize(compact ? "11px" : "12px").setWordWrapWidth(plateW - 44).setPosition(cx, cy + plateH * 0.36);
      this.bestScoreText.setFontSize(compact ? "11px" : "13px").setPosition(cx, cy + plateH * 0.44);
    }
    launchGame() {
      if (this.starting) return;
      this.starting = true;
      soundManager.unlockAndStartBgm(this);
      soundManager.playSfx(this, "sfx_ui_click", 0.7);
      this.scene.start("GameScene", { levelIndex: 0 });
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      const { width, height } = this.scale;
      this.trailGfx.clear();
      for (const actor of this.demoActors) {
        actor.sprite.x += actor.vx * dt;
        actor.sprite.y += actor.vy * dt;
        if (actor.sprite.x < actor.radius + 10) {
          actor.sprite.x = actor.radius + 10;
          actor.vx = Math.abs(actor.vx);
        } else if (actor.sprite.x > width - actor.radius - 10) {
          actor.sprite.x = width - actor.radius - 10;
          actor.vx = -Math.abs(actor.vx);
        }
        if (actor.sprite.y < actor.radius + 10) {
          actor.sprite.y = actor.radius + 10;
          actor.vy = Math.abs(actor.vy);
        } else if (actor.sprite.y > height - actor.radius - 10) {
          actor.sprite.y = height - actor.radius - 10;
          actor.vy = -Math.abs(actor.vy);
        }
        for (const b of this.demoBumpers) {
          const dx = actor.sprite.x - b.x;
          const dy = actor.sprite.y - b.y;
          const minDist = actor.radius + b.r;
          const dist = Math.hypot(dx, dy);
          if (dist < minDist && dist > 1e-3) {
            const nx = dx / dist;
            const ny = dy / dist;
            actor.sprite.x = b.x + nx * minDist;
            actor.sprite.y = b.y + ny * minDist;
            const vn = actor.vx * nx + actor.vy * ny;
            if (vn < 0) {
              actor.vx -= 2 * vn * nx;
              actor.vy -= 2 * vn * ny;
            }
          }
        }
        actor.sprite.rotation = Math.atan2(actor.vy, actor.vx) + Math.PI / 2;
        for (let i = actor.trail.length - 1; i >= 0; i--) {
          actor.trail[i].age += dt;
          if (actor.trail[i].age > 0.7) actor.trail.splice(i, 1);
        }
        actor.trail.push({ x: actor.sprite.x, y: actor.sprite.y, age: 0 });
        if (actor.trail.length > 24) actor.trail.shift();
        for (let i = 1; i < actor.trail.length; i++) {
          const prev = actor.trail[i - 1];
          const curr = actor.trail[i];
          const alpha = Math.max(0, 1 - curr.age / 0.7) * 0.5;
          this.trailGfx.lineStyle(5 * (i / actor.trail.length), actor.color, alpha);
          this.trailGfx.lineBetween(prev.x, prev.y, curr.x, curr.y);
        }
      }
    }
    publishHandle() {
      const save = getSaveData();
      const snapshot = {
        screen: "title",
        level: 1,
        totalLevels: 6,
        score: 0,
        highScore: save.highScore,
        lives: 1,
        timeLeft: 55,
        scrambleActive: false,
        pucksDelivered: 0,
        pucksTotal: 1,
        pulsesUsed: 0,
        player: { x: 0, y: 0, vx: 0, vy: 0, speed: 0, angle: 0 },
        upgrades: { gyros: 0, stabilizers: 0, nozzles: 0 }
      };
      window.game = {
        state: snapshot,
        sim: () => {
        },
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
        startGame: () => this.launchGame()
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser4.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser4.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
    void hydrateSaveData();
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const config = {
      type: import_phaser4.default.AUTO,
      parent: "game-container",
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      backgroundColor: "#071422",
      antialias: true,
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser4.default.Scale.RESIZE,
        width: "100%",
        height: "100%"
      },
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          game.canvas?.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      },
      scene: [BootScene, TitleScene, GameScene]
    };
    new import_phaser4.default.Game(config);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWlGemdrWi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2NlbmVzL0Jvb3RTY2VuZS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvcGh5c2ljcy50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgaHlkcmF0ZVNhdmVEYXRhIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgYW55KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gSHlkcmF0ZSBwZXJzaXN0ZW50IHNhdmUgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gIHZvaWQgaHlkcmF0ZVNhdmVEYXRhKCk7XG5cbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMvV2ViR0wgdGV4dCByZW5kZXJzIGNsZWFubHlcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGggfHwgMTI4MCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjAsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MTQyMicsXG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIHJlbmRlcjoge1xuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogJzEwMCUnLFxuICAgICAgaGVpZ2h0OiAnMTAwJScsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZ2FtZTogUGhhc2VyLkdhbWUpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgR2FtZVNjZW5lXSxcbiAgfTtcblxuICBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuY29uc3QgU1RPUkFHRV9LRVkgPSAnemVyb19nX3NsYXBzaG90X3NhdmVfdjEnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNhdmVEYXRhIHtcbiAgaGlnaFNjb3JlOiBudW1iZXI7XG4gIGJlc3RTZWN0b3I6IG51bWJlcjtcbiAgbXV0ZWQ6IGJvb2xlYW47XG59XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdFNlY3RvcjogMSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxubGV0IGNhY2hlZFNhdmU6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcblxuZnVuY3Rpb24gc2FmZUxvY2FsR2V0KGtleTogc3RyaW5nKTogc3RyaW5nIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbWVtb3J5U3RvcmUuZ2V0KGtleSkgPz8gbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiBzYWZlTG9jYWxTZXQoa2V5OiBzdHJpbmcsIHZhbDogc3RyaW5nKTogdm9pZCB7XG4gIG1lbW9yeVN0b3JlLnNldChrZXksIHZhbCk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgdmFsKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSBmYWxsYmFjayB1c2VzIG1lbW9yeVN0b3JlXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFNhdmVEYXRhKCk6IFNhdmVEYXRhIHtcbiAgcmV0dXJuIHsgLi4uY2FjaGVkU2F2ZSB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gaHlkcmF0ZVNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgdHJ5IHtcbiAgICBsZXQgcmF3OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGZTdG9yYWdlPy5nZXRJdGVtKSB7XG4gICAgICBjb25zdCB0aW1lb3V0ID0gbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNDAwKSk7XG4gICAgICByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1Byb21pc2UucmVzb2x2ZShwZlN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSkpLCB0aW1lb3V0XSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJhdyA9IHNhZmVMb2NhbEdldChTVE9SQUdFX0tFWSk7XG4gICAgfVxuICAgIGlmIChyYXcpIHtcbiAgICAgIGNvbnN0IHBhcnNlZCA9IEpTT04ucGFyc2UocmF3KSBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgICAgIGNhY2hlZFNhdmUgPSB7XG4gICAgICAgIGhpZ2hTY29yZTogdHlwZW9mIHBhcnNlZC5oaWdoU2NvcmUgPT09ICdudW1iZXInID8gcGFyc2VkLmhpZ2hTY29yZSA6IDAsXG4gICAgICAgIGJlc3RTZWN0b3I6IHR5cGVvZiBwYXJzZWQuYmVzdFNlY3RvciA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdFNlY3RvciA6IDEsXG4gICAgICAgIG11dGVkOiB0eXBlb2YgcGFyc2VkLm11dGVkID09PSAnYm9vbGVhbicgPyBwYXJzZWQubXV0ZWQgOiBmYWxzZSxcbiAgICAgIH07XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBLZWVwIGRlZmF1bHRzXG4gIH1cbiAgcmV0dXJuIHsgLi4uY2FjaGVkU2F2ZSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKHBhdGNoOiBQYXJ0aWFsPFNhdmVEYXRhPik6IHZvaWQge1xuICBjYWNoZWRTYXZlID0geyAuLi5jYWNoZWRTYXZlLCAuLi5wYXRjaCB9O1xuICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkoY2FjaGVkU2F2ZSk7XG4gIHRyeSB7XG4gICAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHBmU3RvcmFnZT8uc2V0SXRlbSkge1xuICAgICAgdm9pZCBQcm9taXNlLnJlc29sdmUocGZTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNhZmVMb2NhbFNldChTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICBzYWZlTG9jYWxTZXQoU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1RvdWNoRGV2aWNlKCk6IGJvb2xlYW4ge1xuICBpZiAodHlwZW9mIHdpbmRvdyA9PT0gJ3VuZGVmaW5lZCcpIHJldHVybiBmYWxzZTtcbiAgcmV0dXJuIChcbiAgICB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgfHxcbiAgICAnb250b3VjaHN0YXJ0JyBpbiB3aW5kb3cgfHxcbiAgICBuYXZpZ2F0b3IubWF4VG91Y2hQb2ludHMgPiAwXG4gICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB2aWJyYXRlKG1zOiBudW1iZXIpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKG1zKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIG9uIHVuc3VwcG9ydGVkIGJyb3dzZXJzXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgbG9hZGluZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQod2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSwgJ0lOSVRJQUxJWklORyBaRVJPLUcgUklOSy4uLicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOGNlOGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgbG9hZGluZ1RleHQuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZCAmIHNwcml0ZXNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ljZV9yaW5rX3RpbGUnLCAnYXNzZXRzL2JhY2tncm91bmRzL2ljZV9yaW5rX3RpbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdidW1wZXJfYm90JywgJ2Fzc2V0cy9zcHJpdGVzL2J1bXBlcl9ib3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJnb19wdWNrJywgJ2Fzc2V0cy9zcHJpdGVzL2NhcmdvX3B1Y2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJnb19wdWNrX2xvY2tlZCcsICdhc3NldHMvc3ByaXRlcy9jYXJnb19wdWNrX2xvY2tlZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xvYWRpbmdfYmF5JywgJ2Fzc2V0cy9zcHJpdGVzL2xvYWRpbmdfYmF5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnVtcGVyX3BpbGxhcicsICdhc3NldHMvc3ByaXRlcy9idW1wZXJfcGlsbGFyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaWNlX3dhbGxfYmxvY2snLCAnYXNzZXRzL3Nwcml0ZXMvaWNlX3dhbGxfYmxvY2sucG5nJyk7XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMubG9hZC5hdWRpbygnYmdtX3plcm9fZycsICdhc3NldHMvYXVkaW8vYmdtX3plcm9fZy5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF90aHJ1c3RlcicsICdhc3NldHMvYXVkaW8vc2Z4X3RocnVzdGVyLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2JyYWtlJywgJ2Fzc2V0cy9hdWRpby9zZnhfYnJha2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfYnVtcGVyJywgJ2Fzc2V0cy9hdWRpby9zZnhfYnVtcGVyLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3dhbGwnLCAnYXNzZXRzL2F1ZGlvL3NmeF93YWxsLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3B1Y2tfaGl0JywgJ2Fzc2V0cy9hdWRpby9zZnhfcHVja19oaXQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZGVsaXZlcicsICdhc3NldHMvYXVkaW8vc2Z4X2RlbGl2ZXIud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfd2FybmluZycsICdhc3NldHMvYXVkaW8vc2Z4X3dhcm5pbmcud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdG9vX2Zhc3QnLCAnYXNzZXRzL2F1ZGlvL3NmeF90b29fZmFzdC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF91aV9jbGljaycsICdhc3NldHMvYXVkaW8vc2Z4X3VpX2NsaWNrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2xldmVsX2NsZWFyJywgJ2Fzc2V0cy9hdWRpby9zZnhfbGV2ZWxfY2xlYXIud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZmFpbCcsICdhc3NldHMvYXVkaW8vc2Z4X2ZhaWwud2F2Jyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIENyZWF0ZSBhIHRpbnkgcHJvY2VkdXJhbCBzb2Z0LWdsb3cgc3BhcmsgdGV4dHVyZSBmb3IgdGhydXN0ZXIgcGx1bWVzICYgaGl0IGJ1cnN0c1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2Z4X3NwYXJrJykpIHtcbiAgICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdmeF9zcGFyaycsIDMyLCAzMik7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMTYsIDE2LCAxLCAxNiwgMTYsIDE1KTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40LCAncmdiYSgxMzAsIDI0MCwgMjU1LCAwLjg1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLCAxODAsIDI1NSwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCAzMiwgMzIpO1xuICAgICAgICB0ZXgucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHNvdW5kTWFuYWdlci5pbml0KHRoaXMpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdldFNhdmVEYXRhLCBwZXJzaXN0U2F2ZURhdGEgfSBmcm9tICcuL3BsYXRmb3JtJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnc2Z4X3RocnVzdGVyJ1xuICB8ICdzZnhfYnJha2UnXG4gIHwgJ3NmeF9idW1wZXInXG4gIHwgJ3NmeF93YWxsJ1xuICB8ICdzZnhfcHVja19oaXQnXG4gIHwgJ3NmeF9kZWxpdmVyJ1xuICB8ICdzZnhfd2FybmluZydcbiAgfCAnc2Z4X3Rvb19mYXN0J1xuICB8ICdzZnhfdWlfY2xpY2snXG4gIHwgJ3NmeF9sZXZlbF9jbGVhcidcbiAgfCAnc2Z4X2ZhaWwnO1xuXG5jbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGJnbTogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhY3RpdmVNYW5hZ2VyOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kTWFuYWdlciB8IG51bGwgPSBudWxsO1xuXG4gIHB1YmxpYyBpbml0KHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1hbmFnZXIgPSBzY2VuZS5zb3VuZDtcbiAgICB0aGlzLm11dGVkID0gZ2V0U2F2ZURhdGEoKS5tdXRlZDtcbiAgICBzY2VuZS5zb3VuZC5tdXRlID0gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbShzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVNYW5hZ2VyID0gc2NlbmUuc291bmQ7XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgY29uc3Qgd2ViU291bmQgPSBzY2VuZS5zb3VuZCBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZE1hbmFnZXI7XG4gICAgaWYgKHdlYlNvdW5kLmNvbnRleHQgJiYgd2ViU291bmQuY29udGV4dC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHZvaWQgd2ViU291bmQuY29udGV4dC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ20gJiYgc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdiZ21femVyb19nJykpIHtcbiAgICAgIHRoaXMuYmdtID0gc2NlbmUuc291bmQuYWRkKCdiZ21femVyb19nJywge1xuICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICB2b2x1bWU6IDAuMyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIEF1dG9wbGF5IHBvbGljeSB3aWxsIHJldHJ5IG9uIG5leHQgZ2VzdHVyZVxuICAgICAgfVxuICAgIH1cbiAgICBzY2VuZS5zb3VuZC5tdXRlID0gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KFxuICAgIHNjZW5lOiBQaGFzZXIuU2NlbmUsXG4gICAga2V5OiBTZnhLZXksXG4gICAgdm9sdW1lID0gMC42NSxcbiAgICBkZXR1bmVSYW5nZSA9IDAsXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgaWYgKCFzY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICAgIGNvbnN0IGRldHVuZSA9XG4gICAgICBkZXR1bmVSYW5nZSA+IDAgPyBNYXRoLnJvdW5kKChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogZGV0dW5lUmFuZ2UpIDogMDtcbiAgICB0cnkge1xuICAgICAgc2NlbmUuc291bmQucGxheShrZXksIHsgdm9sdW1lLCBkZXR1bmUgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgaWYgYXVkaW8gY29udGV4dCBub3QgeWV0IHVubG9ja2VkXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoc2NlbmU6IFBoYXNlci5TY2VuZSk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICBzY2VuZS5zb3VuZC5tdXRlID0gdGhpcy5tdXRlZDtcbiAgICBwZXJzaXN0U2F2ZURhdGEoeyBtdXRlZDogdGhpcy5tdXRlZCB9KTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHN5bmNNdXRlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZU1hbmFnZXIpIHtcbiAgICAgIHRoaXMuYWN0aXZlTWFuYWdlci5tdXRlID0gdGhpcy5tdXRlZDtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHNvdW5kTWFuYWdlciA9IG5ldyBTb3VuZE1hbmFnZXIoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBBUkVOQV9IRUlHSFQsIEFSRU5BX1dJRFRILCBMRVZFTFMsIFdBTExfVEhJQ0tORVNTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7XG4gIGFwcGx5RGlyZWN0aW9uYWxQdWxzZSxcbiAgYXBwbHlSZXRyb0JyYWtlLFxuICBCT1RfUkFESVVTLFxuICBnZXRCcmFrZURlbHRhVixcbiAgZ2V0UHVsc2VDb29sZG93bixcbiAgZ2V0UHVsc2VEZWx0YVYsXG4gIGdldFNhZmVEb2NrU3BlZWQsXG4gIFBVQ0tfUkFESVVTLFxuICBzdGVwWmVyb0dQaHlzaWNzLFxufSBmcm9tICcuLi9waHlzaWNzJztcbmltcG9ydCB7IGdldFNhdmVEYXRhLCBpc1RvdWNoRGV2aWNlLCBwZXJzaXN0U2F2ZURhdGEsIHZpYnJhdGUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBCb2R5RW50aXR5LFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTGV2ZWxEZWYsXG4gIFBoeXNpY3NFdmVudCxcbiAgVXBncmFkZUlkLFxuICBVcGdyYWRlTGV2ZWxzLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTaG9ja3dhdmUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdDYWxsb3V0IHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgR2FtZVNjZW5lSW5pdERhdGEge1xuICBsZXZlbEluZGV4PzogbnVtYmVyO1xuICBzY29yZT86IG51bWJlcjtcbiAgdXBncmFkZXM/OiBVcGdyYWRlTGV2ZWxzO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgLy8gUHJvZ3Jlc3Npb24gc3RhdGVcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBsZXZlbERlZiE6IExldmVsRGVmO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSB1cGdyYWRlczogVXBncmFkZUxldmVscyA9IHsgZ3lyb3M6IDAsIHN0YWJpbGl6ZXJzOiAwLCBub3p6bGVzOiAwIH07XG4gIHByaXZhdGUgc2NyZWVuU3RhdGU6IEdhbWVTY3JlZW4gPSAncGxheWluZyc7XG4gIHByaXZhdGUgdGltZUxlZnQgPSA2MDtcbiAgcHJpdmF0ZSBwdWxzZXNVc2VkID0gMDtcbiAgcHJpdmF0ZSBwdWxzZUNvb2xkb3duVGltZXIgPSAwO1xuICBwcml2YXRlIHNjcmFtYmxlQmVlcFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzY3JhbWJsZUFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIEVudGl0aWVzXG4gIHByaXZhdGUgcGxheWVyITogQm9keUVudGl0eTtcbiAgcHJpdmF0ZSBwdWNrczogQm9keUVudGl0eVtdID0gW107XG5cbiAgLy8gV29ybGQgZGlzcGxheSBvYmplY3RzIChpbnNpZGUgd29ybGRDb250YWluZXIgc28gYXJlbmEgc2NhbGVzICYgY2VudGVycyBjbGVhbmx5KVxuICBwcml2YXRlIHdvcmxkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBpY2VGbG9vciE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHJpbmtNYXJraW5ncyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmFpbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB2ZWN0b3JHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGxheWVyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHB1Y2tTcHJpdGVzOiBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIGJheVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgYnVtcGVyU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSB0aHJ1c3RlckVtaXR0ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcjtcbiAgcHJpdmF0ZSBzaG9ja3dhdmVzOiBTaG9ja3dhdmVbXSA9IFtdO1xuICBwcml2YXRlIGNhbGxvdXRzOiBGbG9hdGluZ0NhbGxvdXRbXSA9IFtdO1xuICBwcml2YXRlIHdvcmxkU2NhbGUgPSAxO1xuICBwcml2YXRlIHdvcmxkT2Zmc2V0WCA9IDA7XG4gIHByaXZhdGUgd29ybGRPZmZzZXRZID0gMDtcblxuICAvLyBIVUQgJiBPdmVybGF5cyAoc2NyZWVuIHNwYWNlKVxuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2VjdG9yVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHB1Y2tzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpbWVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHZlbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY3JhbWJsZUJhbm5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpcEJhbm5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlc3RhcnRCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvbnRyb2xCYXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjb250cm9sQmFyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIE1vYmlsZSB0b3VjaCBjb250cm9sc1xuICBwcml2YXRlIHRvdWNoQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0b3VjaERpckFjdGl2ZTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9ID0geyB4OiAwLCB5OiAwIH07XG4gIHByaXZhdGUgdG91Y2hCcmFrZVByZXNzZWQgPSBmYWxzZTtcblxuICAvLyBNb2RhbCBvdmVybGF5IChVcGdyYWRlIC8gR2FtZU92ZXIgLyBWaWN0b3J5KVxuICBwcml2YXRlIG1vZGFsQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBJbnB1dFxuICBwcml2YXRlIGN1cnNvcnMhOiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlzIToge1xuICAgIFc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgQTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgU1BBQ0U6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgU0hJRlQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgUjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBPTkU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgVFdPOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFRIUkVFOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuICBwcml2YXRlIGdhbWVwYWRCcmFrZUxhdGNoID0gZmFsc2U7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0dhbWVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogR2FtZVNjZW5lSW5pdERhdGEpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgZGF0YT8ubGV2ZWxJbmRleCA/PyAwKSk7XG4gICAgdGhpcy5zY29yZSA9IGRhdGE/LnNjb3JlID8/IDA7XG4gICAgdGhpcy51cGdyYWRlcyA9IGRhdGE/LnVwZ3JhZGVzXG4gICAgICA/IHsgLi4uZGF0YS51cGdyYWRlcyB9XG4gICAgICA6IHsgZ3lyb3M6IDAsIHN0YWJpbGl6ZXJzOiAwLCBub3p6bGVzOiAwIH07XG4gICAgdGhpcy5sZXZlbERlZiA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgdGhpcy50aW1lTGVmdCA9IHRoaXMubGV2ZWxEZWYudGltZUxpbWl0O1xuICAgIHRoaXMucHVsc2VzVXNlZCA9IDA7XG4gICAgdGhpcy5wdWxzZUNvb2xkb3duVGltZXIgPSAwO1xuICAgIHRoaXMuc2NyYW1ibGVCZWVwVGltZXIgPSAwO1xuICAgIHRoaXMuc2NyYW1ibGVBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMucHVja1Nwcml0ZXMgPSBuZXcgTWFwKCk7XG4gICAgdGhpcy5iYXlTcHJpdGVzID0gW107XG4gICAgdGhpcy5idW1wZXJTcHJpdGVzID0gW107XG4gICAgdGhpcy5zaG9ja3dhdmVzID0gW107XG4gICAgdGhpcy5jYWxsb3V0cyA9IFtdO1xuICAgIHRoaXMudG91Y2hEaXJBY3RpdmUgPSB7IHg6IDAsIHk6IDAgfTtcbiAgICB0aGlzLnRvdWNoQnJha2VQcmVzc2VkID0gZmFsc2U7XG4gICAgdGhpcy5nYW1lcGFkQnJha2VMYXRjaCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMwNzE0MjInKTtcblxuICAgIHRoaXMuYnVpbGRXb3JsZCgpO1xuICAgIHRoaXMuYnVpbGRIdWQoKTtcbiAgICB0aGlzLmJ1aWxkVG91Y2hDb250cm9scygpO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5zZXR1cElucHV0cygpO1xuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkV29ybGQoKTogdm9pZCB7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxKTtcblxuICAgIC8vIFNlYW1sZXNzIGdsZWFtaW5nIGljZSByaW5rIGZsb29yXG4gICAgdGhpcy5pY2VGbG9vciA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCBBUkVOQV9XSURUSCwgQVJFTkFfSEVJR0hULCAnaWNlX3JpbmtfdGlsZScpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0VGludCgweDg4YjNjZSlcbiAgICAgIC5zZXRUaWxlU2NhbGUoMC40NSwgMC40NSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQodGhpcy5pY2VGbG9vcik7XG5cbiAgICAvLyBTdWJ0bGUgaWNlIGhvY2tleSByaW5rIG1hcmtpbmdzIChjZW50ZXIgaWNlLCBibHVlIGxpbmVzLCBjcmVhc2UgYXJjcylcbiAgICB0aGlzLnJpbmtNYXJraW5ncyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kcmF3Umlua01hcmtpbmdzKCk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQodGhpcy5yaW5rTWFya2luZ3MpO1xuXG4gICAgLy8gTG9hZGluZyBCYXlzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmxldmVsRGVmLmJheXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGJheSA9IHRoaXMubGV2ZWxEZWYuYmF5c1tpXTtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGJheS54LCBiYXkueSwgJ2xvYWRpbmdfYmF5JylcbiAgICAgICAgLnNldERpc3BsYXlTaXplKGJheS5yYWRpdXMgKiAyLjE1LCBiYXkucmFkaXVzICogMi4xNSk7XG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChzcCk7XG4gICAgICB0aGlzLmJheVNwcml0ZXMucHVzaChzcCk7XG4gICAgfVxuXG4gICAgLy8gT3V0ZXIgYm91bmRhcnkgd2FsbHMgdGlsZWQgY2xlYW5seSB3aXRoIGljZV93YWxsX2Jsb2NrXG4gICAgY29uc3QgdGlsZSA9IFdBTExfVEhJQ0tORVNTO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDwgQVJFTkFfV0lEVEg7IHggKz0gdGlsZSkge1xuICAgICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoXG4gICAgICAgIHRoaXMuYWRkLmltYWdlKHggKyB0aWxlIC8gMiwgdGlsZSAvIDIsICdpY2Vfd2FsbF9ibG9jaycpLnNldERpc3BsYXlTaXplKHRpbGUsIHRpbGUpLFxuICAgICAgKTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKFxuICAgICAgICB0aGlzLmFkZFxuICAgICAgICAgIC5pbWFnZSh4ICsgdGlsZSAvIDIsIEFSRU5BX0hFSUdIVCAtIHRpbGUgLyAyLCAnaWNlX3dhbGxfYmxvY2snKVxuICAgICAgICAgIC5zZXREaXNwbGF5U2l6ZSh0aWxlLCB0aWxlKSxcbiAgICAgICk7XG4gICAgfVxuICAgIGZvciAobGV0IHkgPSB0aWxlOyB5IDwgQVJFTkFfSEVJR0hUIC0gdGlsZTsgeSArPSB0aWxlKSB7XG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChcbiAgICAgICAgdGhpcy5hZGQuaW1hZ2UodGlsZSAvIDIsIHkgKyB0aWxlIC8gMiwgJ2ljZV93YWxsX2Jsb2NrJykuc2V0RGlzcGxheVNpemUodGlsZSwgdGlsZSksXG4gICAgICApO1xuICAgICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoXG4gICAgICAgIHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKEFSRU5BX1dJRFRIIC0gdGlsZSAvIDIsIHkgKyB0aWxlIC8gMiwgJ2ljZV93YWxsX2Jsb2NrJylcbiAgICAgICAgICAuc2V0RGlzcGxheVNpemUodGlsZSwgdGlsZSksXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIEludGVyaW9yIHdhbGxzICYgZWxhc3RpYyBidW1wZXIgd2FsbHNcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy5sZXZlbERlZi53YWxscykge1xuICAgICAgaWYgKHcuaXNCdW1wZXIpIHtcbiAgICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MjAxNTJhLCAwLjk1KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3Qody54LCB3LnksIHcudywgdy5oLCA4KTtcbiAgICAgICAgZy5saW5lU3R5bGUoNCwgMHhmZjVlM2EsIDEpO1xuICAgICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHcueCArIDIsIHcueSArIDIsIHcudyAtIDQsIHcuaCAtIDQsIDcpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweGZmYzY4YSwgMC44NSk7XG4gICAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3Qody54ICsgNiwgdy55ICsgNiwgdy53IC0gMTIsIHcuaCAtIDEyLCA0KTtcbiAgICAgICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoZyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBjb2xzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZCh3LncgLyB0aWxlKSk7XG4gICAgICAgIGNvbnN0IHJvd3MgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHcuaCAvIHRpbGUpKTtcbiAgICAgICAgY29uc3QgY3cgPSB3LncgLyBjb2xzO1xuICAgICAgICBjb25zdCBjaCA9IHcuaCAvIHJvd3M7XG4gICAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgcm93czsgcisrKSB7XG4gICAgICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBjb2xzOyBjKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGJ4ID0gdy54ICsgKGMgKyAwLjUpICogY3c7XG4gICAgICAgICAgICBjb25zdCBieSA9IHcueSArIChyICsgMC41KSAqIGNoO1xuICAgICAgICAgICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoXG4gICAgICAgICAgICAgIHRoaXMuYWRkLmltYWdlKGJ4LCBieSwgJ2ljZV93YWxsX2Jsb2NrJykuc2V0RGlzcGxheVNpemUoY3csIGNoKSxcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRWxhc3RpYyBoYXphcmQgYnVtcGVyIHBpbGxhcnNcbiAgICBmb3IgKGNvbnN0IGJwIG9mIHRoaXMubGV2ZWxEZWYuYnVtcGVycykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoYnAueCwgYnAueSwgJ2J1bXBlcl9waWxsYXInKVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoYnAucmFkaXVzICogMi4xLCBicC5yYWRpdXMgKiAyLjEpO1xuICAgICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoc3ApO1xuICAgICAgdGhpcy5idW1wZXJTcHJpdGVzLnB1c2goc3ApO1xuICAgIH1cblxuICAgIC8vIEdsaWRlIHRyYWlscyAmIHRocnVzdGVyIHBhcnRpY2xlcyBsYXllclxuICAgIHRoaXMudHJhaWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHRoaXMudHJhaWxHZngpO1xuXG4gICAgdGhpcy50aHJ1c3RlckVtaXR0ZXIgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoMCwgMCwgJ2Z4X3NwYXJrJywge1xuICAgICAgbGlmZXNwYW46IHsgbWluOiAxODAsIG1heDogMzYwIH0sXG4gICAgICBzY2FsZTogeyBzdGFydDogMC45LCBlbmQ6IDAgfSxcbiAgICAgIGFscGhhOiB7IHN0YXJ0OiAwLjk1LCBlbmQ6IDAgfSxcbiAgICAgIGJsZW5kTW9kZTogJ0FERCcsXG4gICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgfSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQodGhpcy50aHJ1c3RlckVtaXR0ZXIpO1xuXG4gICAgLy8gVmVjdG9yIGFycm93IG92ZXJsYXkgKFZlbG9jaXR5ICsgT3Bwb3NpbmcgQnJha2UgVmVjdG9yKVxuICAgIHRoaXMudmVjdG9yR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZCh0aGlzLnZlY3RvckdmeCk7XG5cbiAgICAvLyBDYXJnbyBQdWNrc1xuICAgIHRoaXMucHVja3MgPSB0aGlzLmxldmVsRGVmLnB1Y2tzLm1hcCgocCwgaWR4KSA9PiAoe1xuICAgICAgaWQ6IGBwdWNrXyR7aWR4fWAsXG4gICAgICB4OiBwLngsXG4gICAgICB5OiBwLnksXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgcmFkaXVzOiBQVUNLX1JBRElVUyxcbiAgICAgIG1hc3M6IDEuMCxcbiAgICAgIGFuZ2xlOiAwLFxuICAgICAgdGFyZ2V0QW5nbGU6IDAsXG4gICAgICBsb2NrZWQ6IGZhbHNlLFxuICAgICAgbG9ja2VkQmF5SW5kZXg6IC0xLFxuICAgICAgdG9vRmFzdENvb2xkb3duOiAwLFxuICAgICAgdHJhaWw6IFtdLFxuICAgIH0pKTtcblxuICAgIGZvciAoY29uc3QgcHVjayBvZiB0aGlzLnB1Y2tzKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShwdWNrLngsIHB1Y2sueSwgJ2NhcmdvX3B1Y2snKVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoUFVDS19SQURJVVMgKiAyLjE1LCBQVUNLX1JBRElVUyAqIDIuMTUpO1xuICAgICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQoc3ApO1xuICAgICAgdGhpcy5wdWNrU3ByaXRlcy5zZXQocHVjay5pZCwgc3ApO1xuICAgIH1cblxuICAgIC8vIFBsYXllciBIb3ZlcmluZyBCdW1wZXItQm90XG4gICAgdGhpcy5wbGF5ZXIgPSB7XG4gICAgICBpZDogJ3BsYXllcicsXG4gICAgICB4OiB0aGlzLmxldmVsRGVmLnBsYXllclN0YXJ0LngsXG4gICAgICB5OiB0aGlzLmxldmVsRGVmLnBsYXllclN0YXJ0LnksXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgcmFkaXVzOiBCT1RfUkFESVVTLFxuICAgICAgbWFzczogMS40NSxcbiAgICAgIGFuZ2xlOiBNYXRoLlBJIC8gMixcbiAgICAgIHRhcmdldEFuZ2xlOiBNYXRoLlBJIC8gMixcbiAgICAgIGxvY2tlZDogZmFsc2UsXG4gICAgICBsb2NrZWRCYXlJbmRleDogLTEsXG4gICAgICB0b29GYXN0Q29vbGRvd246IDAsXG4gICAgICB0cmFpbDogW10sXG4gICAgfTtcbiAgICB0aGlzLnBsYXllclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UodGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSwgJ2J1bXBlcl9ib3QnKVxuICAgICAgLnNldERpc3BsYXlTaXplKEJPVF9SQURJVVMgKiAyLjI1LCBCT1RfUkFESVVTICogMi4yNSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQodGhpcy5wbGF5ZXJTcHJpdGUpO1xuXG4gICAgLy8gU2hvY2t3YXZlcyAmIHRvcC1sYXllciBhcmVuYSBWRlhcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZCh0aGlzLmZ4R2Z4KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JpbmtNYXJraW5ncygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5yaW5rTWFya2luZ3M7XG4gICAgZy5jbGVhcigpO1xuICAgIC8vIENlbnRlciByZWQtY29yYWwgbGluZSAoc3VidGxlKVxuICAgIGcubGluZVN0eWxlKDQsIDB4ZmY2YjU3LCAwLjIyKTtcbiAgICBnLmxpbmVCZXR3ZWVuKEFSRU5BX1dJRFRIICogMC41LCBXQUxMX1RISUNLTkVTUywgQVJFTkFfV0lEVEggKiAwLjUsIEFSRU5BX0hFSUdIVCAtIFdBTExfVEhJQ0tORVNTKTtcbiAgICAvLyBCbHVlIHpvbmUgbGluZXNcbiAgICBnLmxpbmVTdHlsZSg0LCAweDM4ZDlmNSwgMC4yNSk7XG4gICAgZy5saW5lQmV0d2VlbihBUkVOQV9XSURUSCAqIDAuMywgV0FMTF9USElDS05FU1MsIEFSRU5BX1dJRFRIICogMC4zLCBBUkVOQV9IRUlHSFQgLSBXQUxMX1RISUNLTkVTUyk7XG4gICAgZy5saW5lQmV0d2VlbihBUkVOQV9XSURUSCAqIDAuNywgV0FMTF9USElDS05FU1MsIEFSRU5BX1dJRFRIICogMC43LCBBUkVOQV9IRUlHSFQgLSBXQUxMX1RISUNLTkVTUyk7XG4gICAgLy8gQ2VudGVyIGljZSBjaXJjbGVcbiAgICBnLmxpbmVTdHlsZSgzLCAweDVlZThmZiwgMC4zKTtcbiAgICBnLnN0cm9rZUNpcmNsZShBUkVOQV9XSURUSCAqIDAuNSwgQVJFTkFfSEVJR0hUICogMC41LCA4NCk7XG4gICAgZy5maWxsU3R5bGUoMHg1ZWU4ZmYsIDAuMjIpO1xuICAgIGcuZmlsbENpcmNsZShBUkVOQV9XSURUSCAqIDAuNSwgQVJFTkFfSEVJR0hUICogMC41LCA4KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzApO1xuICAgIHRoaXMuaHVkQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZCh0aGlzLmh1ZEJnKTtcblxuICAgIGNvbnN0IGh1ZFN0eWxlOiBQaGFzZXIuVHlwZXMuR2FtZU9iamVjdHMuVGV4dC5UZXh0U3R5bGUgPSB7XG4gICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNkOGY2ZmYnLFxuICAgIH07XG5cbiAgICB0aGlzLnNlY3RvclRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIHRoaXMubGV2ZWxEZWYubmFtZSwge1xuICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjNmNlOGZmJyxcbiAgICB9KTtcbiAgICB0aGlzLnB1Y2tzVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgYFBVQ0tTIDAvJHt0aGlzLnB1Y2tzLmxlbmd0aH1gLCBodWRTdHlsZSk7XG4gICAgdGhpcy50aW1lclRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIGBUSU1FICR7dGhpcy50aW1lTGVmdC50b0ZpeGVkKDEpfXNgLCBodWRTdHlsZSk7XG4gICAgdGhpcy52ZWxUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnVkVMIDAgcHgvcycsIHsgLi4uaHVkU3R5bGUsIGNvbG9yOiAnIzdlZjdkNCcgfSk7XG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIGBTQ09SRSAke3RoaXMuc2NvcmV9YCwgeyAuLi5odWRTdHlsZSwgY29sb3I6ICcjZmZkMTY2JyB9KTtcblxuICAgIHRoaXMuc2NyYW1ibGVCYW5uZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NBUkdPIFNDUkFNQkxFISBIVVJSWSEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmNjQ1NCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMyYTBiMTQnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiAzIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLnRpcEJhbm5lciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCB0aGlzLmxldmVsRGVmLnRpcCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZmJmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwOTFmMzVjYycsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTIsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMCk7XG5cbiAgICAvLyBDb21wYWN0IFJlc3RhcnQgJiBNdXRlIGJ1dHRvbnMgaW4gdG9wLXJpZ2h0XG4gICAgdGhpcy5yZXN0YXJ0QnRuID0gdGhpcy5jcmVhdGVTbWFsbEh1ZEJ1dHRvbignUkVUUlknLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3VpX2NsaWNrJywgMC42NSk7XG4gICAgICB0aGlzLnJlc3RhcnRMZXZlbCgpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgbXV0ZVRleHQgPSBzb3VuZE1hbmFnZXIuaXNNdXRlZCgpID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5jcmVhdGVTbWFsbEh1ZEJ1dHRvbihtdXRlVGV4dCwgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSBzb3VuZE1hbmFnZXIudG9nZ2xlTXV0ZSh0aGlzKTtcbiAgICAgIHRoaXMubXV0ZUxhYmVsLnNldFRleHQobXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJyk7XG4gICAgICBpZiAoIW11dGVkKSB7XG4gICAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF91aV9jbGljaycsIDAuNjUpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMubXV0ZUxhYmVsID0gdGhpcy5tdXRlQnRuLmdldEF0KDEpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gICAgLy8gQm90dG9tIGNvbnRyb2wgaGludCBiYXJcbiAgICB0aGlzLmNvbnRyb2xCYXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgY29udHJvbFRleHQgPSBpc1RvdWNoRGV2aWNlKClcbiAgICAgID8gJ1RBUCBSSU5LIE9SIFVTRSBQQUQgRk9SIFRIUlVTVEVSIFBVTFNFICBcdTAwQjcgIEhPTEQvVEFQIEJSQUtFIFRPIFNUT1AnXG4gICAgICA6ICdXQVNEIC8gQVJST1dTOiBQdWxzZSBUaHJ1c3QgIFx1MDBCNyAgU1BBQ0U6IEVxdWFsICYgT3Bwb3NpdGUgQnJha2UgIFx1MDBCNyAgQ0xJQ0s6IFZlY3RvciBQdWxzZSAgXHUwMEI3ICBSOiBSZXN0YXJ0JztcbiAgICB0aGlzLmNvbnRyb2xCYXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGNvbnRyb2xUZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjOWFkYmYwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLnNlY3RvclRleHQsXG4gICAgICB0aGlzLnB1Y2tzVGV4dCxcbiAgICAgIHRoaXMudGltZXJUZXh0LFxuICAgICAgdGhpcy52ZWxUZXh0LFxuICAgICAgdGhpcy5zY29yZVRleHQsXG4gICAgICB0aGlzLnNjcmFtYmxlQmFubmVyLFxuICAgICAgdGhpcy50aXBCYW5uZXIsXG4gICAgICB0aGlzLnJlc3RhcnRCdG4sXG4gICAgICB0aGlzLm11dGVCdG4sXG4gICAgICB0aGlzLmNvbnRyb2xCYXJCZyxcbiAgICAgIHRoaXMuY29udHJvbEJhclRleHQsXG4gICAgXSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuXG4gICAgLy8gRmFkZSBvdXQgbGV2ZWwgdGlwIGFmdGVyIDcgc2Vjb25kcyBzbyByaW5rIHN0YXlzIGNsZWFuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDcwMDAsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnRpcEJhbm5lciAmJiB0aGlzLnRpcEJhbm5lci5hY3RpdmUpIHtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0aGlzLnRpcEJhbm5lcixcbiAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICBkdXJhdGlvbjogNjAwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU21hbGxIdWRCdXR0b24obGFiZWw6IHN0cmluZywgb25DbGljazogKCkgPT4gdm9pZCk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHcgPSA3NDtcbiAgICBjb25zdCBoID0gMzA7XG4gICAgY29uc3QgZHJhdyA9IChob3Q6IGJvb2xlYW4pID0+IHtcbiAgICAgIGJnLmNsZWFyKCk7XG4gICAgICBiZy5maWxsU3R5bGUoaG90ID8gMHgxYjRjNzAgOiAweDBjMjc0MCwgMC45NSk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDcpO1xuICAgICAgYmcubGluZVN0eWxlKDEuNSwgaG90ID8gMHg3ZWYyZmYgOiAweDM4YjhkOCwgMC45KTtcbiAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA3KTtcbiAgICB9O1xuICAgIGRyYXcoZmFsc2UpO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNkOGY2ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjLmFkZChbYmcsIHR4dF0pO1xuICAgIGMuc2V0U2l6ZSh3LCBoKTtcbiAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXcodHJ1ZSkpO1xuICAgIGMub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3KGZhbHNlKSk7XG4gICAgYy5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRvdWNoQ29udHJvbHMoKTogdm9pZCB7XG4gICAgdGhpcy50b3VjaENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzNSk7XG4gICAgY29uc3Qgc2hvd1RvdWNoID0gaXNUb3VjaERldmljZSgpO1xuICAgIHRoaXMudG91Y2hDb250YWluZXIuc2V0VmlzaWJsZShzaG93VG91Y2gpO1xuXG4gICAgY29uc3QgbWFrZVBhZEJ0biA9IChcbiAgICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgICBkeDogbnVtYmVyLFxuICAgICAgZHk6IG51bWJlcixcbiAgICAgIHNpemU6IG51bWJlcixcbiAgICAgIGFjY2VudDogbnVtYmVyLFxuICAgICAgaXNCcmFrZSA9IGZhbHNlLFxuICAgICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgPT4ge1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBkcmF3ID0gKGFjdGl2ZTogYm9vbGVhbikgPT4ge1xuICAgICAgICBnLmNsZWFyKCk7XG4gICAgICAgIGcuZmlsbFN0eWxlKGFjdGl2ZSA/IGFjY2VudCA6IDB4MDkyMjM4LCBhY3RpdmUgPyAwLjg4IDogMC43Mik7XG4gICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1zaXplIC8gMiwgLXNpemUgLyAyLCBzaXplLCBzaXplLCAxNCk7XG4gICAgICAgIGcubGluZVN0eWxlKDIuNSwgYWNjZW50LCAwLjk1KTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtc2l6ZSAvIDIsIC1zaXplIC8gMiwgc2l6ZSwgc2l6ZSwgMTQpO1xuICAgICAgfTtcbiAgICAgIGRyYXcoZmFsc2UpO1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBpc0JyYWtlID8gJzE1cHgnIDogJzIycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2U4ZmJmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGJ0bi5hZGQoW2csIHRdKTtcbiAgICAgIGJ0bi5zZXRTaXplKHNpemUsIHNpemUpO1xuICAgICAgYnRuLnNldEludGVyYWN0aXZlKCk7XG4gICAgICBidG4ub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgICAgIGRyYXcodHJ1ZSk7XG4gICAgICAgIGlmIChpc0JyYWtlKSB7XG4gICAgICAgICAgdGhpcy50b3VjaEJyYWtlUHJlc3NlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy50cnlGaXJlQnJha2UoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnRvdWNoRGlyQWN0aXZlID0geyB4OiBkeCwgeTogZHkgfTtcbiAgICAgICAgICB0aGlzLnRyeUZpcmVQdWxzZShkeCwgZHkpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIGNvbnN0IHJlbGVhc2UgPSAoKSA9PiB7XG4gICAgICAgIGRyYXcoZmFsc2UpO1xuICAgICAgICBpZiAoaXNCcmFrZSkge1xuICAgICAgICAgIHRoaXMudG91Y2hCcmFrZVByZXNzZWQgPSBmYWxzZTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnRvdWNoRGlyQWN0aXZlLnggPT09IGR4ICYmIHRoaXMudG91Y2hEaXJBY3RpdmUueSA9PT0gZHkpIHtcbiAgICAgICAgICB0aGlzLnRvdWNoRGlyQWN0aXZlID0geyB4OiAwLCB5OiAwIH07XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBidG4ub24oJ3BvaW50ZXJ1cCcsIHJlbGVhc2UpO1xuICAgICAgYnRuLm9uKCdwb2ludGVyb3V0JywgcmVsZWFzZSk7XG4gICAgICByZXR1cm4gYnRuO1xuICAgIH07XG5cbiAgICBjb25zdCB1cCA9IG1ha2VQYWRCdG4oJ1x1MjVCMicsIDAsIC0xLCA1MiwgMHgzOGRjZjcpO1xuICAgIGNvbnN0IGRvd24gPSBtYWtlUGFkQnRuKCdcdTI1QkMnLCAwLCAxLCA1MiwgMHgzOGRjZjcpO1xuICAgIGNvbnN0IGxlZnQgPSBtYWtlUGFkQnRuKCdcdTI1QzAnLCAtMSwgMCwgNTIsIDB4MzhkY2Y3KTtcbiAgICBjb25zdCByaWdodCA9IG1ha2VQYWRCdG4oJ1x1MjVCNicsIDEsIDAsIDUyLCAweDM4ZGNmNyk7XG4gICAgY29uc3QgYnJha2UgPSBtYWtlUGFkQnRuKCdCUkFLRScsIDAsIDAsIDc0LCAweGZmNmU1NCwgdHJ1ZSk7XG5cbiAgICB1cC5zZXROYW1lKCdwYWRfdXAnKTtcbiAgICBkb3duLnNldE5hbWUoJ3BhZF9kb3duJyk7XG4gICAgbGVmdC5zZXROYW1lKCdwYWRfbGVmdCcpO1xuICAgIHJpZ2h0LnNldE5hbWUoJ3BhZF9yaWdodCcpO1xuICAgIGJyYWtlLnNldE5hbWUoJ3BhZF9icmFrZScpO1xuXG4gICAgdGhpcy50b3VjaENvbnRhaW5lci5hZGQoW3VwLCBkb3duLCBsZWZ0LCByaWdodCwgYnJha2VdKTtcbiAgICB0aGlzLnRvdWNoQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICBXOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIEE6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgICAgUzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgICBEOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICAgIFNQQUNFOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpLFxuICAgICAgICBTSElGVDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNISUZUKSxcbiAgICAgICAgUjogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlIpLFxuICAgICAgICBPTkU6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5PTkUpLFxuICAgICAgICBUV086IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5UV08pLFxuICAgICAgICBUSFJFRTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlRIUkVFKSxcbiAgICAgIH07XG5cbiAgICAgIC8vIEluc3RhbnQgcHVsc2Ugb24ga2V5ZG93biBmb3IgdWx0cmEtY3Jpc3AgdGFwIGZlZWxcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQub24oJ2tleWRvd24nLCAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3VwZ3JhZGUnKSB7XG4gICAgICAgICAgaWYgKGV2LmtleSA9PT0gJzEnKSB0aGlzLnNlbGVjdFVwZ3JhZGUoJ2d5cm9zJyk7XG4gICAgICAgICAgZWxzZSBpZiAoZXYua2V5ID09PSAnMicpIHRoaXMuc2VsZWN0VXBncmFkZSgnc3RhYmlsaXplcnMnKTtcbiAgICAgICAgICBlbHNlIGlmIChldi5rZXkgPT09ICczJykgdGhpcy5zZWxlY3RVcGdyYWRlKCdub3p6bGVzJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAnZ2FtZW92ZXInIHx8IHRoaXMuc2NyZWVuU3RhdGUgPT09ICd2aWN0b3J5Jykge1xuICAgICAgICAgIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAnZ2FtZW92ZXInKSB0aGlzLnJlc3RhcnRMZXZlbCgpO1xuICAgICAgICAgICAgZWxzZSB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAoZXYuY29kZSA9PT0gJ0tleVInKSB7XG4gICAgICAgICAgdGhpcy5yZXN0YXJ0TGV2ZWwoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScgfHwgZXYuY29kZSA9PT0gJ1NoaWZ0TGVmdCcgfHwgZXYuY29kZSA9PT0gJ1NoaWZ0UmlnaHQnKSB7XG4gICAgICAgICAgdGhpcy50cnlGaXJlQnJha2UoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgZGlyID0gdGhpcy5yZWFkS2V5Ym9hcmREaXIoKTtcbiAgICAgICAgaWYgKGRpci54ICE9PSAwIHx8IGRpci55ICE9PSAwKSB7XG4gICAgICAgICAgdGhpcy50cnlGaXJlUHVsc2UoZGlyLngsIGRpci55KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ2xpY2sgLyB0YXAgZGlyZWN0bHkgb24gdGhlIHJpbmsgdG8gZmlyZSBhIHZlY3RvciB0aHJ1c3RlciBwdWxzZSB0b3dhcmQgdGhlIHBvaW50ZXJcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgY3VycmVudGx5T3ZlcjogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgaWYgKGN1cnJlbnRseU92ZXIubGVuZ3RoID4gMCkgcmV0dXJuOyAvLyBJZ25vcmUgY2xpY2tzIG9uIEhVRC90b3VjaCBidXR0b25zXG4gICAgICBjb25zdCB3eCA9IChwb2ludGVyLnggLSB0aGlzLndvcmxkT2Zmc2V0WCkgLyB0aGlzLndvcmxkU2NhbGU7XG4gICAgICBjb25zdCB3eSA9IChwb2ludGVyLnkgLSB0aGlzLndvcmxkT2Zmc2V0WSkgLyB0aGlzLndvcmxkU2NhbGU7XG4gICAgICBpZiAod3ggPj0gMCAmJiB3eCA8PSBBUkVOQV9XSURUSCAmJiB3eSA+PSAwICYmIHd5IDw9IEFSRU5BX0hFSUdIVCkge1xuICAgICAgICBjb25zdCBkeCA9IHd4IC0gdGhpcy5wbGF5ZXIueDtcbiAgICAgICAgY29uc3QgZHkgPSB3eSAtIHRoaXMucGxheWVyLnk7XG4gICAgICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPiAxMikge1xuICAgICAgICAgIHRoaXMudHJ5RmlyZVB1bHNlKGR4LCBkeSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy50cnlGaXJlQnJha2UoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gaGVpZ2h0IDwgNDYwIHx8IHdpZHRoIDwgNzgwO1xuICAgIGNvbnN0IHRvcEJhckggPSBjb21wYWN0ID8gNDQgOiA1MjtcbiAgICBjb25zdCBib3R0b21CYXJIID0gaXNUb3VjaERldmljZSgpID8gMjIgOiAzMDtcbiAgICBjb25zdCBzaWRlUGFkID0gMTQ7XG5cbiAgICAvLyBGaXQgdGhlIDExMjB4NjQwIGFyZW5hIGNsZWFubHkgaW4gdGhlIHNhZmUgdmlld3BvcnQgYXJlYVxuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI0MCwgd2lkdGggLSBzaWRlUGFkICogMik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCBoZWlnaHQgLSB0b3BCYXJIIC0gYm90dG9tQmFySCAtIDE2KTtcbiAgICB0aGlzLndvcmxkU2NhbGUgPSBNYXRoLm1pbihhdmFpbFcgLyBBUkVOQV9XSURUSCwgYXZhaWxIIC8gQVJFTkFfSEVJR0hUKTtcbiAgICB0aGlzLndvcmxkT2Zmc2V0WCA9ICh3aWR0aCAtIEFSRU5BX1dJRFRIICogdGhpcy53b3JsZFNjYWxlKSAqIDAuNTtcbiAgICB0aGlzLndvcmxkT2Zmc2V0WSA9IHRvcEJhckggKyAoYXZhaWxIIC0gQVJFTkFfSEVJR0hUICogdGhpcy53b3JsZFNjYWxlKSAqIDAuNSArIDQ7XG5cbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLnNldFNjYWxlKHRoaXMud29ybGRTY2FsZSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLndvcmxkT2Zmc2V0WCwgdGhpcy53b3JsZE9mZnNldFkpO1xuXG4gICAgLy8gVG9wIEhVRCBiYXIgKGxlYXZlIHRvcC1sZWZ0IHNhZmUgYnJlYXRoaW5nIHJvb20gZm9yIGhvc3QgUGxheSBtZW51IG9uIHBob25lcylcbiAgICB0aGlzLmh1ZEJnLmNsZWFyKCk7XG4gICAgdGhpcy5odWRCZy5maWxsU3R5bGUoMHgwNjE1MjYsIDAuOSk7XG4gICAgdGhpcy5odWRCZy5maWxsUmVjdCgwLCAwLCB3aWR0aCwgdG9wQmFySCk7XG4gICAgdGhpcy5odWRCZy5saW5lU3R5bGUoMiwgMHgyNjg5YjgsIDAuNyk7XG4gICAgdGhpcy5odWRCZy5saW5lQmV0d2VlbigwLCB0b3BCYXJILCB3aWR0aCwgdG9wQmFySCk7XG5cbiAgICBjb25zdCBtaWRZID0gdG9wQmFySCAqIDAuNTtcbiAgICBjb25zdCBsZWZ0U2FmZSA9IGlzVG91Y2hEZXZpY2UoKSA/IDU4IDogMTY7XG4gICAgY29uc3QgZm9udFNpemUgPSBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnO1xuXG4gICAgdGhpcy5zZWN0b3JUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRTYWZlLCBtaWRZKTtcblxuICAgIHRoaXMucHVja3NUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoZm9udFNpemUpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldFBvc2l0aW9uKHdpZHRoICogMC4zNiwgbWlkWSk7XG5cbiAgICB0aGlzLnRpbWVyVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGZvbnRTaXplKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNTIsIG1pZFkpO1xuXG4gICAgdGhpcy52ZWxUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoZm9udFNpemUpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldFBvc2l0aW9uKHdpZHRoICogMC42NywgbWlkWSlcbiAgICAgIC5zZXRWaXNpYmxlKHdpZHRoID49IDY4MCk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGZvbnRTaXplKVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAuc2V0UG9zaXRpb24od2lkdGggLSAxNzgsIG1pZFkpO1xuXG4gICAgdGhpcy5yZXN0YXJ0QnRuLnNldFBvc2l0aW9uKHdpZHRoIC0gMTI2LCBtaWRZKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24od2lkdGggLSA0NiwgbWlkWSk7XG5cbiAgICBjb25zdCBiYW5uZXJZID0gTWF0aC5tYXgodG9wQmFySCArIDgsIHRoaXMud29ybGRPZmZzZXRZICsgV0FMTF9USElDS05FU1MgKiB0aGlzLndvcmxkU2NhbGUgKyA2KTtcbiAgICB0aGlzLnNjcmFtYmxlQmFubmVyLnNldFBvc2l0aW9uKHdpZHRoICogMC41LCBiYW5uZXJZKTtcbiAgICB0aGlzLnRpcEJhbm5lclxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpXG4gICAgICAuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGJhbm5lclkpO1xuXG4gICAgLy8gQm90dG9tIGNvbnRyb2wgYmFyXG4gICAgdGhpcy5jb250cm9sQmFyQmcuY2xlYXIoKTtcbiAgICB0aGlzLmNvbnRyb2xCYXJCZy5maWxsU3R5bGUoMHgwNjE1MjYsIDAuODUpO1xuICAgIHRoaXMuY29udHJvbEJhckJnLmZpbGxSZWN0KDAsIGhlaWdodCAtIGJvdHRvbUJhckgsIHdpZHRoLCBib3R0b21CYXJIKTtcbiAgICB0aGlzLmNvbnRyb2xCYXJUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JylcbiAgICAgIC5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0IC0gYm90dG9tQmFySCAqIDAuNSk7XG5cbiAgICAvLyBQb3NpdGlvbiBtb2JpbGUgdG91Y2ggY29udHJvbHMgY2xlYW5seSBpbiBib3R0b20tbGVmdCBhbmQgYm90dG9tLXJpZ2h0IHNhZmUgem9uZXNcbiAgICBjb25zdCBwYWRDeCA9IDk0O1xuICAgIGNvbnN0IHBhZEN5ID0gaGVpZ2h0IC0gOTY7XG4gICAgY29uc3Qgc3RlcCA9IDU2O1xuICAgICh0aGlzLnRvdWNoQ29udGFpbmVyLmdldEJ5TmFtZSgncGFkX3VwJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcik/LnNldFBvc2l0aW9uKHBhZEN4LCBwYWRDeSAtIHN0ZXApO1xuICAgICh0aGlzLnRvdWNoQ29udGFpbmVyLmdldEJ5TmFtZSgncGFkX2Rvd24nKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyKT8uc2V0UG9zaXRpb24ocGFkQ3gsIHBhZEN5ICsgc3RlcCAqIDAuNzIpO1xuICAgICh0aGlzLnRvdWNoQ29udGFpbmVyLmdldEJ5TmFtZSgncGFkX2xlZnQnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyKT8uc2V0UG9zaXRpb24ocGFkQ3ggLSBzdGVwLCBwYWRDeSAtIDYpO1xuICAgICh0aGlzLnRvdWNoQ29udGFpbmVyLmdldEJ5TmFtZSgncGFkX3JpZ2h0JykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcik/LnNldFBvc2l0aW9uKHBhZEN4ICsgc3RlcCwgcGFkQ3kgLSA2KTtcbiAgICAodGhpcy50b3VjaENvbnRhaW5lci5nZXRCeU5hbWUoJ3BhZF9icmFrZScpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIpPy5zZXRQb3NpdGlvbih3aWR0aCAtIDcwLCBoZWlnaHQgLSA4Nik7XG5cbiAgICAvLyBSZS1jZW50ZXIgbW9kYWwgaWYgY3VycmVudGx5IHZpc2libGVcbiAgICBpZiAodGhpcy5tb2RhbENvbnRhaW5lci52aXNpYmxlKSB7XG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFBvc2l0aW9uKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVhZEtleWJvYXJkRGlyKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgaWYgKCF0aGlzLmN1cnNvcnMgfHwgIXRoaXMua2V5cykgcmV0dXJuIHsgeDogMCwgeTogMCB9O1xuICAgIGxldCBkeCA9IDA7XG4gICAgbGV0IGR5ID0gMDtcbiAgICBpZiAodGhpcy5jdXJzb3JzLmxlZnQuaXNEb3duIHx8IHRoaXMua2V5cy5BLmlzRG93bikgZHggLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzLnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleXMuRC5pc0Rvd24pIGR4ICs9IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycy51cC5pc0Rvd24gfHwgdGhpcy5rZXlzLlcuaXNEb3duKSBkeSAtPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnMuZG93bi5pc0Rvd24gfHwgdGhpcy5rZXlzLlMuaXNEb3duKSBkeSArPSAxO1xuICAgIHJldHVybiB7IHg6IGR4LCB5OiBkeSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB7IGR4OiBudW1iZXI7IGR5OiBudW1iZXI7IGJyYWtlOiBib29sZWFuIH0ge1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuIHsgZHg6IDAsIGR5OiAwLCBicmFrZTogZmFsc2UgfTtcbiAgICBmb3IgKGNvbnN0IGdwIG9mIHBhZHMpIHtcbiAgICAgIGlmICghZ3ApIGNvbnRpbnVlO1xuICAgICAgbGV0IGR4ID0gZ3AuYXhlc1swXSA/PyAwO1xuICAgICAgbGV0IGR5ID0gZ3AuYXhlc1sxXSA/PyAwO1xuICAgICAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA8IDAuMzUpIHtcbiAgICAgICAgZHggPSAwO1xuICAgICAgICBkeSA9IDA7XG4gICAgICB9XG4gICAgICBpZiAoZ3AuYnV0dG9uc1sxNF0/LnByZXNzZWQpIGR4ID0gLTE7XG4gICAgICBpZiAoZ3AuYnV0dG9uc1sxNV0/LnByZXNzZWQpIGR4ID0gMTtcbiAgICAgIGlmIChncC5idXR0b25zWzEyXT8ucHJlc3NlZCkgZHkgPSAtMTtcbiAgICAgIGlmIChncC5idXR0b25zWzEzXT8ucHJlc3NlZCkgZHkgPSAxO1xuICAgICAgY29uc3QgYnJha2UgPSBCb29sZWFuKFxuICAgICAgICBncC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IGdwLmJ1dHRvbnNbMV0/LnByZXNzZWQgfHwgZ3AuYnV0dG9uc1s0XT8ucHJlc3NlZCB8fCBncC5idXR0b25zWzVdPy5wcmVzc2VkLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7IGR4LCBkeSwgYnJha2UgfTtcbiAgICB9XG4gICAgcmV0dXJuIHsgZHg6IDAsIGR5OiAwLCBicmFrZTogZmFsc2UgfTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5RmlyZVB1bHNlKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgaWYgKHRoaXMucHVsc2VDb29sZG93blRpbWVyID4gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBpZiAobGVuIDwgMWUtNCkgcmV0dXJuO1xuICAgIGNvbnN0IG54ID0gZHggLyBsZW47XG4gICAgY29uc3QgbnkgPSBkeSAvIGxlbjtcblxuICAgIGNvbnN0IGRlbHRhViA9IGdldFB1bHNlRGVsdGFWKHRoaXMudXBncmFkZXMpO1xuICAgIGFwcGx5RGlyZWN0aW9uYWxQdWxzZSh0aGlzLnBsYXllciwgbngsIG55LCBkZWx0YVYpO1xuICAgIHRoaXMucHVsc2VzVXNlZCArPSAxO1xuICAgIHRoaXMucHVsc2VDb29sZG93blRpbWVyID0gZ2V0UHVsc2VDb29sZG93bih0aGlzLnVwZ3JhZGVzKTtcblxuICAgIC8vIEVtaXQgY3Jpc3AgdGhydXN0ZXIgcGFydGljbGUgcGx1bWUgb3Bwb3NpdGUgdGhlIHRocnVzdCBkaXJlY3Rpb25cbiAgICB0aGlzLmVtaXRUaHJ1c3RlclBsdW1lKC1ueCwgLW55LCAweDRlZjBmZiwgMTQpO1xuICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfdGhydXN0ZXInLCAwLjYyLCAxMjApO1xuICAgIHZpYnJhdGUoMTIpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlGaXJlQnJha2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnB1bHNlQ29vbGRvd25UaW1lciA+IDApIHJldHVybjtcblxuICAgIGNvbnN0IGJyYWtlRGVsdGFWID0gZ2V0QnJha2VEZWx0YVYodGhpcy51cGdyYWRlcyk7XG4gICAgY29uc3QgcmVzID0gYXBwbHlSZXRyb0JyYWtlKHRoaXMucGxheWVyLCBicmFrZURlbHRhVik7XG4gICAgaWYgKCFyZXMuYXBwbGllZCkgcmV0dXJuO1xuXG4gICAgdGhpcy5wdWxzZXNVc2VkICs9IDE7XG4gICAgdGhpcy5wdWxzZUNvb2xkb3duVGltZXIgPSBnZXRQdWxzZUNvb2xkb3duKHRoaXMudXBncmFkZXMpICogMC45MjtcblxuICAgIC8vIEVtaXQgcmV0cm8tYnJha2luZyBwbHVtZSBmb3J3YXJkIChvcHBvc2l0ZSB0aGUgYnJha2luZyBmb3JjZSwgaS5lLiwgYWxvbmcgZm9ybWVyIHZlbG9jaXR5ISlcbiAgICB0aGlzLmVtaXRUaHJ1c3RlclBsdW1lKC1yZXMuZGlyWCwgLXJlcy5kaXJZLCAweGZmOGE2NSwgMTYpO1xuICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgIHg6IHRoaXMucGxheWVyLngsXG4gICAgICB5OiB0aGlzLnBsYXllci55LFxuICAgICAgcmFkaXVzOiBCT1RfUkFESVVTICogMC45LFxuICAgICAgbWF4UmFkaXVzOiBCT1RfUkFESVVTICogMi4yLFxuICAgICAgY29sb3I6IDB4NmNlOGZmLFxuICAgICAgYWxwaGE6IDAuNzUsXG4gICAgfSk7XG4gICAgc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9icmFrZScsIDAuNjUsIDkwKTtcbiAgICB2aWJyYXRlKDE0KTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFRocnVzdGVyUGx1bWUocGx1bWVEaXJYOiBudW1iZXIsIHBsdW1lRGlyWTogbnVtYmVyLCB0aW50OiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlQW5nbGUgPSBQaGFzZXIuTWF0aC5SYWRUb0RlZyhNYXRoLmF0YW4yKHBsdW1lRGlyWSwgcGx1bWVEaXJYKSk7XG4gICAgY29uc3QgZW1pdFggPSB0aGlzLnBsYXllci54ICsgcGx1bWVEaXJYICogKEJPVF9SQURJVVMgKiAwLjk1KTtcbiAgICBjb25zdCBlbWl0WSA9IHRoaXMucGxheWVyLnkgKyBwbHVtZURpclkgKiAoQk9UX1JBRElVUyAqIDAuOTUpO1xuICAgIHRoaXMudGhydXN0ZXJFbWl0dGVyLnNldFBhcnRpY2xlVGludCh0aW50KTtcbiAgICB0aGlzLnRocnVzdGVyRW1pdHRlci5zZXRQYXJ0aWNsZVNwZWVkKDExMCwgMjYwKTtcbiAgICB0aGlzLnRocnVzdGVyRW1pdHRlci5zZXRDb25maWcoe1xuICAgICAgYW5nbGU6IHsgbWluOiBiYXNlQW5nbGUgLSAyNCwgbWF4OiBiYXNlQW5nbGUgKyAyNCB9LFxuICAgICAgc3BlZWQ6IHsgbWluOiAxMTAsIG1heDogMjYwIH0sXG4gICAgICBsaWZlc3BhbjogeyBtaW46IDE2MCwgbWF4OiAzMjAgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjg1LCBlbmQ6IDAgfSxcbiAgICAgIGFscGhhOiB7IHN0YXJ0OiAwLjk1LCBlbmQ6IDAgfSxcbiAgICAgIHRpbnQsXG4gICAgICBibGVuZE1vZGU6ICdBREQnLFxuICAgIH0pO1xuICAgIHRoaXMudGhydXN0ZXJFbWl0dGVyLmV4cGxvZGUoY291bnQsIGVtaXRYLCBlbWl0WSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCwgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlciwgcmVhZExpdmVJbnB1dHM6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgIGlmICh0aGlzLnB1bHNlQ29vbGRvd25UaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5wdWxzZUNvb2xkb3duVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnB1bHNlQ29vbGRvd25UaW1lciAtIGR0KTtcbiAgICAgIH1cblxuICAgICAgaWYgKHJlYWRMaXZlSW5wdXRzKSB7XG4gICAgICAgIC8vIENvbnRpbnVvdXMgaGVsZCBkaXJlY3Rpb25hbCBrZXkgZmlyZXMgZGlzY3JldGUgcmh5dGhtaWMgcHVsc2VzXG4gICAgICAgIGNvbnN0IGtiID0gdGhpcy5yZWFkS2V5Ym9hcmREaXIoKTtcbiAgICAgICAgY29uc3QgZ3AgPSB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gICAgICAgIGNvbnN0IGhlbGRCcmFrZSA9XG4gICAgICAgICAgdGhpcy5rZXlzPy5TUEFDRS5pc0Rvd24gfHxcbiAgICAgICAgICB0aGlzLmtleXM/LlNISUZULmlzRG93biB8fFxuICAgICAgICAgIHRoaXMudG91Y2hCcmFrZVByZXNzZWQgfHxcbiAgICAgICAgICBncC5icmFrZTtcblxuICAgICAgICBpZiAoaGVsZEJyYWtlICYmICF0aGlzLmdhbWVwYWRCcmFrZUxhdGNoKSB7XG4gICAgICAgICAgdGhpcy50cnlGaXJlQnJha2UoKTtcbiAgICAgICAgICBpZiAoZ3AuYnJha2UpIHRoaXMuZ2FtZXBhZEJyYWtlTGF0Y2ggPSB0cnVlO1xuICAgICAgICB9IGVsc2UgaWYgKCFncC5icmFrZSkge1xuICAgICAgICAgIHRoaXMuZ2FtZXBhZEJyYWtlTGF0Y2ggPSBmYWxzZTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IGRpclggPSBrYi54ICE9PSAwIHx8IGtiLnkgIT09IDAgPyBrYi54IDogdGhpcy50b3VjaERpckFjdGl2ZS54ICE9PSAwIHx8IHRoaXMudG91Y2hEaXJBY3RpdmUueSAhPT0gMCA/IHRoaXMudG91Y2hEaXJBY3RpdmUueCA6IGdwLmR4O1xuICAgICAgICBjb25zdCBkaXJZID0ga2IueCAhPT0gMCB8fCBrYi55ICE9PSAwID8ga2IueSA6IHRoaXMudG91Y2hEaXJBY3RpdmUueCAhPT0gMCB8fCB0aGlzLnRvdWNoRGlyQWN0aXZlLnkgIT09IDAgPyB0aGlzLnRvdWNoRGlyQWN0aXZlLnkgOiBncC5keTtcblxuICAgICAgICBpZiAoKGRpclggIT09IDAgfHwgZGlyWSAhPT0gMCkgJiYgdGhpcy5wdWxzZUNvb2xkb3duVGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMudHJ5RmlyZVB1bHNlKGRpclgsIGRpclkpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50ZG93biB0aW1lciAmIENhcmdvIFNjcmFtYmxlIHdhcm5pbmcgYmVlcHNcbiAgICAgIHRoaXMudGltZUxlZnQgPSBNYXRoLm1heCgwLCB0aGlzLnRpbWVMZWZ0IC0gZHQpO1xuICAgICAgaWYgKHRoaXMudGltZUxlZnQgPD0gMTUgJiYgdGhpcy50aW1lTGVmdCA+IDApIHtcbiAgICAgICAgdGhpcy5zY3JhbWJsZUFjdGl2ZSA9IHRydWU7XG4gICAgICAgIHRoaXMuc2NyYW1ibGVCZWVwVGltZXIgLT0gZHQ7XG4gICAgICAgIGNvbnN0IGJlZXBJbnRlcnZhbCA9IHRoaXMudGltZUxlZnQgPD0gNSA/IDAuNTUgOiAxLjA7XG4gICAgICAgIGlmICh0aGlzLnNjcmFtYmxlQmVlcFRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnNjcmFtYmxlQmVlcFRpbWVyID0gYmVlcEludGVydmFsO1xuICAgICAgICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfd2FybmluZycsIDAuNTUpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNjcmFtYmxlQWN0aXZlID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnRpbWVMZWZ0IDw9IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyTWlzc2lvbkZhaWxlZCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIFN0ZXAgemVyby1HIHBoeXNpY3NcbiAgICAgIGNvbnN0IGV2ZW50cyA9IHN0ZXBaZXJvR1BoeXNpY3MoXG4gICAgICAgIGR0LFxuICAgICAgICB0aGlzLnBsYXllcixcbiAgICAgICAgdGhpcy5wdWNrcyxcbiAgICAgICAgdGhpcy5sZXZlbERlZi53YWxscyxcbiAgICAgICAgdGhpcy5sZXZlbERlZi5idW1wZXJzLFxuICAgICAgICB0aGlzLmxldmVsRGVmLmJheXMsXG4gICAgICAgIHRoaXMudXBncmFkZXMsXG4gICAgICApO1xuICAgICAgdGhpcy5oYW5kbGVQaHlzaWNzRXZlbnRzKGV2ZW50cyk7XG5cbiAgICAgIC8vIENoZWNrIHNlY3RvciBjbGVhclxuICAgICAgY29uc3QgZGVsaXZlcmVkID0gdGhpcy5wdWNrcy5maWx0ZXIoKHApID0+IHAubG9ja2VkKS5sZW5ndGg7XG4gICAgICBpZiAoZGVsaXZlcmVkID09PSB0aGlzLnB1Y2tzLmxlbmd0aCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJTZWN0b3JDbGVhcigpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudXBkYXRlVmlzdWFscyhkdCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBoeXNpY3NFdmVudHMoZXZlbnRzOiBQaHlzaWNzRXZlbnRbXSk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZXYgb2YgZXZlbnRzKSB7XG4gICAgICBpZiAoZXYudHlwZSA9PT0gJ2J1bXBlcicpIHtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9idW1wZXInLCAwLjcyLCAxMDApO1xuICAgICAgICB2aWJyYXRlKDI0KTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTIwLCAwLjAwNTUgKiBldi5pbnRlbnNpdHkpO1xuICAgICAgICB0aGlzLnNob2Nrd2F2ZXMucHVzaCh7XG4gICAgICAgICAgeDogZXYueCxcbiAgICAgICAgICB5OiBldi55LFxuICAgICAgICAgIHJhZGl1czogMTIsXG4gICAgICAgICAgbWF4UmFkaXVzOiA2NCxcbiAgICAgICAgICBjb2xvcjogMHhmZjVlM2EsXG4gICAgICAgICAgYWxwaGE6IDAuOTUsXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnNwYXduQ2FsbG91dChldi54LCBldi55IC0gMjQsICdCT1VOQ0UhJywgJyNmZjhhNjUnKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ3dhbGwnKSB7XG4gICAgICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfd2FsbCcsIDAuMzUgKyBldi5pbnRlbnNpdHkgKiAwLjMsIDE0MCk7XG4gICAgICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgICAgICB4OiBldi54LFxuICAgICAgICAgIHk6IGV2LnksXG4gICAgICAgICAgcmFkaXVzOiA2LFxuICAgICAgICAgIG1heFJhZGl1czogMjgsXG4gICAgICAgICAgY29sb3I6IDB4OGNlOGZmLFxuICAgICAgICAgIGFscGhhOiAwLjYsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAncHVja19oaXQnKSB7XG4gICAgICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfcHVja19oaXQnLCAwLjQ1ICsgZXYuaW50ZW5zaXR5ICogMC4zNSwgMTEwKTtcbiAgICAgICAgdmlicmF0ZSgxMCk7XG4gICAgICAgIHRoaXMuc2hvY2t3YXZlcy5wdXNoKHtcbiAgICAgICAgICB4OiBldi54LFxuICAgICAgICAgIHk6IGV2LnksXG4gICAgICAgICAgcmFkaXVzOiA4LFxuICAgICAgICAgIG1heFJhZGl1czogMzYsXG4gICAgICAgICAgY29sb3I6IDB4ZmZkMTY2LFxuICAgICAgICAgIGFscGhhOiAwLjgsXG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnZGVsaXZlcicpIHtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9kZWxpdmVyJywgMC44KTtcbiAgICAgICAgdmlicmF0ZSgyOCk7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMjUwO1xuICAgICAgICBpZiAoZXYuZW50aXR5SWQpIHtcbiAgICAgICAgICBjb25zdCBzcCA9IHRoaXMucHVja1Nwcml0ZXMuZ2V0KGV2LmVudGl0eUlkKTtcbiAgICAgICAgICBpZiAoc3ApIHtcbiAgICAgICAgICAgIHNwLnNldFRleHR1cmUoJ2NhcmdvX3B1Y2tfbG9ja2VkJyk7XG4gICAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgICB0YXJnZXRzOiBzcCxcbiAgICAgICAgICAgICAgc2NhbGVYOiBzcC5zY2FsZVggKiAxLjE4LFxuICAgICAgICAgICAgICBzY2FsZVk6IHNwLnNjYWxlWSAqIDEuMTgsXG4gICAgICAgICAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHR5cGVvZiBldi5iYXlJbmRleCA9PT0gJ251bWJlcicgJiYgdGhpcy5iYXlTcHJpdGVzW2V2LmJheUluZGV4XSkge1xuICAgICAgICAgIHRoaXMuYmF5U3ByaXRlc1tldi5iYXlJbmRleF0uc2V0VGludCgweDY2ZmZiYik7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zaG9ja3dhdmVzLnB1c2goe1xuICAgICAgICAgIHg6IGV2LngsXG4gICAgICAgICAgeTogZXYueSxcbiAgICAgICAgICByYWRpdXM6IDE4LFxuICAgICAgICAgIG1heFJhZGl1czogODgsXG4gICAgICAgICAgY29sb3I6IDB4MzhmZmFhLFxuICAgICAgICAgIGFscGhhOiAxLFxuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5zcGF3bkNhbGxvdXQoZXYueCwgZXYueSAtIDM0LCAnRE9DS0VEICsyNTAnLCAnIzRkZmZiOCcpO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAndG9vX2Zhc3QnKSB7XG4gICAgICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfdG9vX2Zhc3QnLCAwLjYpO1xuICAgICAgICB0aGlzLnNwYXduQ2FsbG91dChldi54LCBldi55LCAnVE9PIEZBU1QhIEJSQUtFIScsICcjZmY3YjZiJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNhbGxvdXQod3g6IG51bWJlciwgd3k6IG51bWJlciwgbWVzc2FnZTogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHd4LCB3eSwgbWVzc2FnZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA0MTIxZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQodHh0KTtcbiAgICB0aGlzLmNhbGxvdXRzLnB1c2goeyB0ZXh0OiB0eHQsIHZ5OiAtMzQsIGxpZmU6IDAsIG1heExpZmU6IDAuODUgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVZpc3VhbHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFN5bmMgc3ByaXRlc1xuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMucGxheWVyLngsIHRoaXMucGxheWVyLnkpO1xuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFJvdGF0aW9uKHRoaXMucGxheWVyLmFuZ2xlKTtcblxuICAgIGZvciAoY29uc3QgcHVjayBvZiB0aGlzLnB1Y2tzKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMucHVja1Nwcml0ZXMuZ2V0KHB1Y2suaWQpO1xuICAgICAgaWYgKHNwKSB7XG4gICAgICAgIHNwLnNldFBvc2l0aW9uKHB1Y2sueCwgcHVjay55KTtcbiAgICAgICAgaWYgKCFwdWNrLmxvY2tlZCkge1xuICAgICAgICAgIHNwLnJvdGF0aW9uICs9IE1hdGguaHlwb3QocHVjay52eCwgcHVjay52eSkgKiBkdCAqIDAuMDA0O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHB1bHNlIG9uIGFjdGl2ZSBsb2FkaW5nIGJheXNcbiAgICBjb25zdCBwdWxzZSA9IDAuOTQgKyBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMDUpICogMC4wNjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYmF5U3ByaXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgb2NjdXBpZWQgPSB0aGlzLnB1Y2tzLnNvbWUoKHApID0+IHAubG9ja2VkICYmIHAubG9ja2VkQmF5SW5kZXggPT09IGkpO1xuICAgICAgdGhpcy5iYXlTcHJpdGVzW2ldLnNldEFscGhhKG9jY3VwaWVkID8gMSA6IHB1bHNlKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IGdsb3dpbmcgZ2xpZGUgdHJhaWxzXG4gICAgdGhpcy50cmFpbEdmeC5jbGVhcigpO1xuICAgIHRoaXMuZHJhd1RyYWlsKHRoaXMucGxheWVyLnRyYWlsLCAweDM4ZThmZiwgOSk7XG4gICAgZm9yIChjb25zdCBwdWNrIG9mIHRoaXMucHVja3MpIHtcbiAgICAgIHRoaXMuZHJhd1RyYWlsKHB1Y2sudHJhaWwsIHB1Y2subG9ja2VkID8gMHgzOGZmYWEgOiAweGZmYjgzOCwgNyk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyB2ZWxvY2l0eSAmIG9wcG9zaW5nIGJyYWtlIHZlY3RvcnMgb24gdGhlIHBsYXllciAodmlzdWFsaXppbmcgTmV3dG9uJ3MgMXN0IExhdyEpXG4gICAgdGhpcy52ZWN0b3JHZnguY2xlYXIoKTtcbiAgICBjb25zdCBzcGVlZCA9IE1hdGguaHlwb3QodGhpcy5wbGF5ZXIudngsIHRoaXMucGxheWVyLnZ5KTtcbiAgICBpZiAoc3BlZWQgPiAxNCAmJiB0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IG54ID0gdGhpcy5wbGF5ZXIudnggLyBzcGVlZDtcbiAgICAgIGNvbnN0IG55ID0gdGhpcy5wbGF5ZXIudnkgLyBzcGVlZDtcbiAgICAgIGNvbnN0IGxlbiA9IE1hdGgubWluKDgyLCAyNiArIHNwZWVkICogMC4xNik7XG4gICAgICBjb25zdCBzeCA9IHRoaXMucGxheWVyLnggKyBueCAqIChCT1RfUkFESVVTICsgNCk7XG4gICAgICBjb25zdCBzeSA9IHRoaXMucGxheWVyLnkgKyBueSAqIChCT1RfUkFESVVTICsgNCk7XG4gICAgICBjb25zdCBleCA9IHN4ICsgbnggKiBsZW47XG4gICAgICBjb25zdCBleSA9IHN5ICsgbnkgKiBsZW47XG5cbiAgICAgIC8vIEZvcndhcmQgaW5lcnRpYSB2ZWxvY2l0eSB2ZWN0b3IgKGN5YW4pXG4gICAgICB0aGlzLnZlY3RvckdmeC5saW5lU3R5bGUoMywgMHg0ZWYwZmYsIDAuOSk7XG4gICAgICB0aGlzLnZlY3RvckdmeC5saW5lQmV0d2VlbihzeCwgc3ksIGV4LCBleSk7XG4gICAgICBjb25zdCBoZWFkID0gOTtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLmF0YW4yKG55LCBueCk7XG4gICAgICB0aGlzLnZlY3RvckdmeC5maWxsU3R5bGUoMHg0ZWYwZmYsIDAuOTUpO1xuICAgICAgdGhpcy52ZWN0b3JHZnguZmlsbFRyaWFuZ2xlKFxuICAgICAgICBleCxcbiAgICAgICAgZXksXG4gICAgICAgIGV4IC0gTWF0aC5jb3MoYSAtIDAuNSkgKiBoZWFkLFxuICAgICAgICBleSAtIE1hdGguc2luKGEgLSAwLjUpICogaGVhZCxcbiAgICAgICAgZXggLSBNYXRoLmNvcyhhICsgMC41KSAqIGhlYWQsXG4gICAgICAgIGV5IC0gTWF0aC5zaW4oYSArIDAuNSkgKiBoZWFkLFxuICAgICAgKTtcblxuICAgICAgLy8gRXF1YWwtYW5kLW9wcG9zaXRlIHJldHJvLWJyYWtlIGd1aWRlIChzdWJ0bGUgY29yYWwtbWludCBkYXNoZWQgdGlja3Mgb3Bwb3NpdGUgdilcbiAgICAgIGNvbnN0IGJMZW4gPSBNYXRoLm1pbig0NCwgMTYgKyBzcGVlZCAqIDAuMDgpO1xuICAgICAgY29uc3QgYngwID0gdGhpcy5wbGF5ZXIueCAtIG54ICogKEJPVF9SQURJVVMgKyA1KTtcbiAgICAgIGNvbnN0IGJ5MCA9IHRoaXMucGxheWVyLnkgLSBueSAqIChCT1RfUkFESVVTICsgNSk7XG4gICAgICBjb25zdCBieDEgPSBieDAgLSBueCAqIGJMZW47XG4gICAgICBjb25zdCBieTEgPSBieTAgLSBueSAqIGJMZW47XG4gICAgICB0aGlzLnZlY3RvckdmeC5saW5lU3R5bGUoMiwgMHhmZjdiNjMsIDAuNTUpO1xuICAgICAgdGhpcy52ZWN0b3JHZngubGluZUJldHdlZW4oYngwLCBieTAsIGJ4MSwgYnkxKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IHN1YnRsZSBzcGVlZCByaW5nIGFyb3VuZCB1bmxvY2tlZCBwdWNrcyB3aGVuIGFwcHJvYWNoaW5nIHNhZmUgZG9jayBzcGVlZFxuICAgIGNvbnN0IHNhZmVTcGVlZCA9IGdldFNhZmVEb2NrU3BlZWQodGhpcy51cGdyYWRlcyk7XG4gICAgZm9yIChjb25zdCBwdWNrIG9mIHRoaXMucHVja3MpIHtcbiAgICAgIGlmIChwdWNrLmxvY2tlZCkgY29udGludWU7XG4gICAgICBjb25zdCBwcyA9IE1hdGguaHlwb3QocHVjay52eCwgcHVjay52eSk7XG4gICAgICBpZiAocHMgPiAxNSkge1xuICAgICAgICBjb25zdCByaW5nQ29sb3IgPSBwcyA8PSBzYWZlU3BlZWQgPyAweDRkZmZiOCA6IDB4ZmY3YjYzO1xuICAgICAgICB0aGlzLnZlY3RvckdmeC5saW5lU3R5bGUoMiwgcmluZ0NvbG9yLCAwLjU1KTtcbiAgICAgICAgdGhpcy52ZWN0b3JHZnguc3Ryb2tlQ2lyY2xlKHB1Y2sueCwgcHVjay55LCBQVUNLX1JBRElVUyArIDUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBzaG9ja3dhdmVzXG4gICAgdGhpcy5meEdmeC5jbGVhcigpO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNob2Nrd2F2ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHN3ID0gdGhpcy5zaG9ja3dhdmVzW2ldO1xuICAgICAgc3cucmFkaXVzICs9IChzdy5tYXhSYWRpdXMgLSBzdy5yYWRpdXMpICogTWF0aC5taW4oMSwgZHQgKiAxMSk7XG4gICAgICBzdy5hbHBoYSAtPSBkdCAqIDIuNDtcbiAgICAgIGlmIChzdy5hbHBoYSA8PSAwLjAyKSB7XG4gICAgICAgIHRoaXMuc2hvY2t3YXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgzLjUsIHN3LmNvbG9yLCBzdy5hbHBoYSk7XG4gICAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKHN3LngsIHN3LnksIHN3LnJhZGl1cyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZsb2F0aW5nIGNhbGxvdXRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY2FsbG91dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNhbGxvdXRzW2ldO1xuICAgICAgYy5saWZlICs9IGR0O1xuICAgICAgYy50ZXh0LnkgKz0gYy52eSAqIGR0O1xuICAgICAgYy50ZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIDEgLSBjLmxpZmUgLyBjLm1heExpZmUpKTtcbiAgICAgIGlmIChjLmxpZmUgPj0gYy5tYXhMaWZlKSB7XG4gICAgICAgIGMudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuY2FsbG91dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBIVUQgcmVhZG91dHNcbiAgICBjb25zdCBkZWxpdmVyZWQgPSB0aGlzLnB1Y2tzLmZpbHRlcigocCkgPT4gcC5sb2NrZWQpLmxlbmd0aDtcbiAgICB0aGlzLnB1Y2tzVGV4dC5zZXRUZXh0KGBQVUNLUyAke2RlbGl2ZXJlZH0vJHt0aGlzLnB1Y2tzLmxlbmd0aH1gKTtcbiAgICB0aGlzLnRpbWVyVGV4dC5zZXRUZXh0KGBUSU1FICR7dGhpcy50aW1lTGVmdC50b0ZpeGVkKDEpfXNgKTtcbiAgICB0aGlzLnRpbWVyVGV4dC5zZXRDb2xvcih0aGlzLnNjcmFtYmxlQWN0aXZlID8gJyNmZjY0NTQnIDogJyNkOGY2ZmYnKTtcbiAgICB0aGlzLnZlbFRleHQuc2V0VGV4dChcbiAgICAgIHRoaXMuc2NhbGUud2lkdGggPCA5NDAgPyBgVkVMICR7TWF0aC5yb3VuZChzcGVlZCl9YCA6IGBWRUwgJHtNYXRoLnJvdW5kKHNwZWVkKX0gcHgvc2AsXG4gICAgKTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG5cbiAgICBpZiAodGhpcy5zY3JhbWJsZUFjdGl2ZSAmJiB0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc2NyYW1ibGVCYW5uZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMuc2NyYW1ibGVCYW5uZXIuc2V0QWxwaGEoMC41NSArIE1hdGguYWJzKE1hdGguc2luKHRoaXMudGltZS5ub3cgKiAwLjAxMikpICogMC40NSk7XG4gICAgICB0aGlzLnRpcEJhbm5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY3JhbWJsZUJhbm5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdUcmFpbCh0cmFpbDogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgYWdlOiBudW1iZXIgfVtdLCBjb2xvcjogbnVtYmVyLCBtYXhXaWR0aDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRyYWlsLmxlbmd0aCA8IDIpIHJldHVybjtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRyYWlsLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwMCA9IHRyYWlsW2kgLSAxXTtcbiAgICAgIGNvbnN0IHAxID0gdHJhaWxbaV07XG4gICAgICBjb25zdCB0ID0gaSAvIHRyYWlsLmxlbmd0aDtcbiAgICAgIGNvbnN0IGZhZGUgPSBNYXRoLm1heCgwLCAxIC0gcDEuYWdlIC8gMC41NSkgKiB0O1xuICAgICAgLy8gU29mdCBvdXRlciBnbG93XG4gICAgICB0aGlzLnRyYWlsR2Z4LmxpbmVTdHlsZShtYXhXaWR0aCAqIDIuMSAqIHQsIGNvbG9yLCBmYWRlICogMC4yNSk7XG4gICAgICB0aGlzLnRyYWlsR2Z4LmxpbmVCZXR3ZWVuKHAwLngsIHAwLnksIHAxLngsIHAxLnkpO1xuICAgICAgLy8gQ3Jpc3AgYnJpZ2h0IGlubmVyIGNvcmVcbiAgICAgIHRoaXMudHJhaWxHZngubGluZVN0eWxlKG1heFdpZHRoICogMC44NSAqIHQsIDB4ZThmYmZmLCBmYWRlICogMC43Mik7XG4gICAgICB0aGlzLnRyYWlsR2Z4LmxpbmVCZXR3ZWVuKHAwLngsIHAwLnksIHAxLngsIHAxLnkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclNlY3RvckNsZWFyKCk6IHZvaWQge1xuICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfbGV2ZWxfY2xlYXInLCAwLjgpO1xuICAgIGNvbnN0IHRpbWVCb251cyA9IE1hdGgucm91bmQodGhpcy50aW1lTGVmdCAqIDEyKTtcbiAgICBjb25zdCBlZmZpY2llbmN5Qm9udXMgPSB0aGlzLnB1bHNlc1VzZWQgPD0gdGhpcy5sZXZlbERlZi5wYXJQdWxzZXMgPyAyMDAgOiAwO1xuICAgIHRoaXMuc2NvcmUgKz0gdGltZUJvbnVzICsgZWZmaWNpZW5jeUJvbnVzO1xuXG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmVEYXRhKCk7XG4gICAgY29uc3QgbmV4dEJlc3RTZWN0b3IgPSBNYXRoLm1heChzYXZlLmJlc3RTZWN0b3IsIE1hdGgubWluKExFVkVMUy5sZW5ndGgsIHRoaXMubGV2ZWxJbmRleCArIDIpKTtcbiAgICBwZXJzaXN0U2F2ZURhdGEoe1xuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heChzYXZlLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBiZXN0U2VjdG9yOiBuZXh0QmVzdFNlY3RvcixcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLmxldmVsSW5kZXggPj0gTEVWRUxTLmxlbmd0aCAtIDEpIHtcbiAgICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnNob3dFbmRNb2RhbCh0cnVlLCB0aW1lQm9udXMsIGVmZmljaWVuY3lCb251cyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAndXBncmFkZSc7XG4gICAgICB0aGlzLnNob3dVcGdyYWRlTW9kYWwodGltZUJvbnVzLCBlZmZpY2llbmN5Qm9udXMpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlck1pc3Npb25GYWlsZWQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdnYW1lb3Zlcic7XG4gICAgc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9mYWlsJywgMC43OCk7XG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmVEYXRhKCk7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiBzYXZlLmhpZ2hTY29yZSkge1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHsgaGlnaFNjb3JlOiB0aGlzLnNjb3JlIH0pO1xuICAgIH1cbiAgICB0aGlzLnNob3dFbmRNb2RhbChmYWxzZSwgMCwgMCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dVcGdyYWRlTW9kYWwodGltZUJvbnVzOiBudW1iZXIsIGVmZmljaWVuY3lCb251czogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSBoZWlnaHQgPCA0NjAgfHwgd2lkdGggPCA3NjA7XG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4od2lkdGggLSAzMiwgY29tcGFjdCA/IDY0MCA6IDc2MCk7XG4gICAgY29uc3QgcGFuZWxIID0gTWF0aC5taW4oaGVpZ2h0IC0gMzIsIGNvbXBhY3QgPyAzMjAgOiAzOTApO1xuXG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZSgweDA0MTAxZCwgMC43Mik7XG4gICAgYmcuZmlsbFJlY3QoLXdpZHRoLCAtaGVpZ2h0LCB3aWR0aCAqIDIsIGhlaWdodCAqIDIpO1xuICAgIGJnLmZpbGxTdHlsZSgweDA3MWEyZSwgMC45Nik7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDE2KTtcbiAgICBiZy5saW5lU3R5bGUoMi41LCAweDM4ZGNmNywgMC45KTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiwgLXBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAxNik7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoYmcpO1xuXG4gICAgY29uc3QgaGVhZGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC1wYW5lbEggKiAwLjM4LCBgU0VDVE9SICR7dGhpcy5sZXZlbERlZi5pZH0gQ0xFQVJFRCFgLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjZweCcgOiAnMzRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM0ZGZmYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJvbnVzU3RyID0gYFRJTUUgQk9OVVMgKyR7dGltZUJvbnVzfSR7ZWZmaWNpZW5jeUJvbnVzID4gMCA/IGAgIFx1MDBCNyAgUEFSIFBVTFNFUyArJHtlZmZpY2llbmN5Qm9udXN9YCA6ICcnfSAgXHUwMEI3ICBUT1RBTCAke3RoaXMuc2NvcmV9YDtcbiAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLXBhbmVsSCAqIDAuMjQsIGJvbnVzU3RyLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgcHJvbXB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC1wYW5lbEggKiAwLjEzLCAnU0VMRUNUIEFOIFVQR1JBREUgRk9SIE5FWFQgU0VDVE9SIChDTElDSyBPUiBQUkVTUyAxIC8gMiAvIDMpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOWVlOGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbaGVhZGVyLCBzdWIsIHByb21wdF0pO1xuXG4gICAgY29uc3Qgb3B0aW9uczogeyBpZDogVXBncmFkZUlkOyBrZXk6IHN0cmluZzsgdGl0bGU6IHN0cmluZzsgbHY6IG51bWJlcjsgZGVzYzogc3RyaW5nOyBjb2xvcjogbnVtYmVyIH1bXSA9IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdneXJvcycsXG4gICAgICAgIGtleTogJzEnLFxuICAgICAgICB0aXRsZTogJ1BSRUNJU0lPTiBHWVJPUycsXG4gICAgICAgIGx2OiB0aGlzLnVwZ3JhZGVzLmd5cm9zICsgMSxcbiAgICAgICAgZGVzYzogJ1RpZ2h0ZXIgcm90YXRpb24gc2xldyAmIC0xOCUgcHVsc2UgY29vbGRvd24gZm9yIGNyaXNwIHJldmVyc2Fscy4nLFxuICAgICAgICBjb2xvcjogMHgzOGRjZjcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3N0YWJpbGl6ZXJzJyxcbiAgICAgICAga2V5OiAnMicsXG4gICAgICAgIHRpdGxlOiAnTUFHLVNUQUJJTElaRVJTJyxcbiAgICAgICAgbHY6IHRoaXMudXBncmFkZXMuc3RhYmlsaXplcnMgKyAxLFxuICAgICAgICBkZXNjOiAnKzM1JSBzYWZlIGRvY2sgc3BlZWQgJiBnZW50bGUgY3J5byBjYXB0dXJlIGZpZWxkIGluc2lkZSBiYXlzLicsXG4gICAgICAgIGNvbG9yOiAweDRkZmZiOCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbm96emxlcycsXG4gICAgICAgIGtleTogJzMnLFxuICAgICAgICB0aXRsZTogJ1ZFQ1RPUiBOT1paTEVTJyxcbiAgICAgICAgbHY6IHRoaXMudXBncmFkZXMubm96emxlcyArIDEsXG4gICAgICAgIGRlc2M6ICcrMjAlIHRocnVzdGVyIGltcHVsc2UgJiBkYW1wZW5zIHdpbGQgZWxhc3RpYyBidW1wZXIgcmVib3VuZHMuJyxcbiAgICAgICAgY29sb3I6IDB4ZmZiODM4LFxuICAgICAgfSxcbiAgICBdO1xuXG4gICAgY29uc3QgY2FyZEdhcCA9IGNvbXBhY3QgPyAxMiA6IDE4O1xuICAgIGNvbnN0IGNhcmRXID0gKHBhbmVsVyAtIDQ4IC0gY2FyZEdhcCAqIDIpIC8gMztcbiAgICBjb25zdCBjYXJkSCA9IGNvbXBhY3QgPyAxNTUgOiAxOTA7XG4gICAgY29uc3QgY2FyZFkgPSBwYW5lbEggKiAwLjE4O1xuXG4gICAgb3B0aW9ucy5mb3JFYWNoKChvcHQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY3ggPSAoaWR4IC0gMSkgKiAoY2FyZFcgKyBjYXJkR2FwKTtcbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGNhcmRZKTtcbiAgICAgIGNvbnN0IGNnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGRyYXdDYXJkID0gKGhvdDogYm9vbGVhbikgPT4ge1xuICAgICAgICBjZy5jbGVhcigpO1xuICAgICAgICBjZy5maWxsU3R5bGUoaG90ID8gMHgxMzM4NTkgOiAweDBjMjQzYiwgMC45OCk7XG4gICAgICAgIGNnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDEyKTtcbiAgICAgICAgY2cubGluZVN0eWxlKGhvdCA/IDMgOiAyLCBvcHQuY29sb3IsIGhvdCA/IDEgOiAwLjc4KTtcbiAgICAgICAgY2cuc3Ryb2tlUm91bmRlZFJlY3QoLWNhcmRXIC8gMiwgLWNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxMik7XG4gICAgICB9O1xuICAgICAgZHJhd0NhcmQoZmFsc2UpO1xuXG4gICAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIC1jYXJkSCAqIDAuMzQsIGBbJHtvcHQua2V5fV0gIExWLiR7b3B0Lmx2fWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogYCMke29wdC5jb2xvci50b1N0cmluZygxNikucGFkU3RhcnQoNiwgJzAnKX1gLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLWNhcmRIICogMC4xNCwgb3B0LnRpdGxlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2VlZmFmZicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIDE4IH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgZGVzYyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIGNhcmRIICogMC4xOCwgb3B0LmRlc2MsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6ICcjYzJlNmY3JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gMjIgfSxcbiAgICAgICAgICBsaW5lU3BhY2luZzogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjYXJkLmFkZChbY2csIGJhZGdlLCB0aXRsZSwgZGVzY10pO1xuICAgICAgY2FyZC5zZXRTaXplKGNhcmRXLCBjYXJkSCk7XG4gICAgICBjYXJkLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNhcmQub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBkcmF3Q2FyZCh0cnVlKTtcbiAgICAgICAgY2FyZC5zZXRTY2FsZSgxLjAzKTtcbiAgICAgIH0pO1xuICAgICAgY2FyZC5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgICAgZHJhd0NhcmQoZmFsc2UpO1xuICAgICAgICBjYXJkLnNldFNjYWxlKDEuMCk7XG4gICAgICB9KTtcbiAgICAgIGNhcmQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5zZWxlY3RVcGdyYWRlKG9wdC5pZCkpO1xuICAgICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoY2FyZCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdFVwZ3JhZGUoaWQ6IFVwZ3JhZGVJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAndXBncmFkZScpIHJldHVybjtcbiAgICBzb3VuZE1hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3VpX2NsaWNrJywgMC43NSk7XG4gICAgY29uc3QgbmV4dFVwZ3JhZGVzOiBVcGdyYWRlTGV2ZWxzID0ge1xuICAgICAgLi4udGhpcy51cGdyYWRlcyxcbiAgICAgIFtpZF06IHRoaXMudXBncmFkZXNbaWRdICsgMSxcbiAgICB9O1xuICAgIHRoaXMuc2NlbmUucmVzdGFydCh7XG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXggKyAxLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICB1cGdyYWRlczogbmV4dFVwZ3JhZGVzLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RW5kTW9kYWwodmljdG9yeTogYm9vbGVhbiwgdGltZUJvbnVzOiBudW1iZXIsIGVmZmljaWVuY3lCb251czogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSBoZWlnaHQgPCA0NjAgfHwgd2lkdGggPCA3NjA7XG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4od2lkdGggLSA0MCwgNTIwKTtcbiAgICBjb25zdCBwYW5lbEggPSBNYXRoLm1pbihoZWlnaHQgLSA0MCwgY29tcGFjdCA/IDI3MCA6IDMyMCk7XG5cbiAgICBjb25zdCBhY2NlbnQgPSB2aWN0b3J5ID8gMHg0ZGZmYjggOiAweGZmNjQ1NDtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4MDQxMDFkLCAwLjc2KTtcbiAgICBiZy5maWxsUmVjdCgtd2lkdGgsIC1oZWlnaHQsIHdpZHRoICogMiwgaGVpZ2h0ICogMik7XG4gICAgYmcuZmlsbFN0eWxlKDB4MDcxYTJlLCAwLjk2KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLXBhbmVsVyAvIDIsIC1wYW5lbEggLyAyLCBwYW5lbFcsIHBhbmVsSCwgMTYpO1xuICAgIGJnLmxpbmVTdHlsZSgyLjUsIGFjY2VudCwgMC45NSk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXBhbmVsVyAvIDIsIC1wYW5lbEggLyAyLCBwYW5lbFcsIHBhbmVsSCwgMTYpO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIuYWRkKGJnKTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC1wYW5lbEggKiAwLjMsIHZpY3RvcnkgPyAnQUxMIFNFQ1RPUlMgREVMSVZFUkVEIScgOiAnQ0FSR08gVElNRVIgRVhQSVJFRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyNnB4JyA6ICczMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiB2aWN0b3J5ID8gJyM0ZGZmYjgnIDogJyNmZjZiNWInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlRGF0YSgpO1xuICAgIGNvbnN0IGRldGFpbCA9IHZpY3RvcnlcbiAgICAgID8gYFplcm8tRyBtYXN0ZXJ5IGNvbXBsZXRlIVxcbkZpbmFsIFNjb3JlOiAke3RoaXMuc2NvcmV9ICAoSGlnaCBTY29yZTogJHtzYXZlLmhpZ2hTY29yZX0pJHt0aW1lQm9udXMgPiAwID8gYFxcbkxhc3QgU2VjdG9yIEJvbnVzOiArJHt0aW1lQm9udXMgKyBlZmZpY2llbmN5Qm9udXN9YCA6ICcnfWBcbiAgICAgIDogYFNlY3RvciAke3RoaXMubGV2ZWxEZWYuaWR9IGNhcmdvIHNjcmFtYmxlIHJhbiBvdXQgb2YgdGltZS5cXG5SZW1lbWJlcjogdGFwIG9wcG9zaXRlIHRocnVzdGVycyB0byBicmFrZSBzbW9vdGhseSFgO1xuXG4gICAgY29uc3QgYm9keSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtcGFuZWxIICogMC4wMywgZGV0YWlsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2Q4ZjRmZicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IHBhbmVsVyAtIDQ4IH0sXG4gICAgICAgIGxpbmVTcGFjaW5nOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCBwYW5lbEggKiAwLjI4KTtcbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgYncgPSAyMjA7XG4gICAgY29uc3QgYmggPSA1MjtcbiAgICBjb25zdCBkcmF3QnRuID0gKGhvdDogYm9vbGVhbikgPT4ge1xuICAgICAgYnRuQmcuY2xlYXIoKTtcbiAgICAgIGJ0bkJnLmZpbGxTdHlsZShob3QgPyAweDdlZjJmZiA6IGFjY2VudCwgMSk7XG4gICAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxMCk7XG4gICAgfTtcbiAgICBkcmF3QnRuKGZhbHNlKTtcbiAgICBjb25zdCBidG5UeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgdmljdG9yeSA/ICdQTEFZIEFHQUlOJyA6ICdSRVRSWSBTRUNUT1InLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzA2MTkyYScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGJ0bi5hZGQoW2J0bkJnLCBidG5UeHRdKTtcbiAgICBidG4uc2V0U2l6ZShidywgYmgpO1xuICAgIGJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXdCdG4odHJ1ZSkpO1xuICAgIGJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdCdG4oZmFsc2UpKTtcbiAgICBidG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF91aV9jbGljaycsIDAuNzUpO1xuICAgICAgaWYgKHZpY3RvcnkpIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgIGVsc2UgdGhpcy5yZXN0YXJ0TGV2ZWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubW9kYWxDb250YWluZXIuYWRkKFt0aXRsZSwgYm9keSwgYnRuXSk7XG4gIH1cblxuICBwdWJsaWMgcmVzdGFydExldmVsKCk6IHZvaWQge1xuICAgIHRoaXMuc2NlbmUucmVzdGFydCh7XG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHVwZ3JhZGVzOiB7IC4uLnRoaXMudXBncmFkZXMgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld1J1bigpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5lLnJlc3RhcnQoe1xuICAgICAgbGV2ZWxJbmRleDogMCxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgdXBncmFkZXM6IHsgZ3lyb3M6IDAsIHN0YWJpbGl6ZXJzOiAwLCBub3p6bGVzOiAwIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmVEYXRhKCk7XG4gICAgY29uc3Qgc3BlZWQgPSBNYXRoLmh5cG90KHRoaXMucGxheWVyLnZ4LCB0aGlzLnBsYXllci52eSk7XG4gICAgY29uc3QgZGVsaXZlcmVkID0gdGhpcy5wdWNrcy5maWx0ZXIoKHApID0+IHAubG9ja2VkKS5sZW5ndGg7XG4gICAgY29uc3Qgc25hcHNob3Q6IEdhbWVTdGF0ZVNuYXBzaG90ID0ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlblN0YXRlLFxuICAgICAgbGV2ZWw6IHRoaXMubGV2ZWxEZWYuaWQsXG4gICAgICB0b3RhbExldmVsczogTEVWRUxTLmxlbmd0aCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heChzYXZlLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBsaXZlczogdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ2dhbWVvdmVyJyA/IDAgOiAxLFxuICAgICAgdGltZUxlZnQ6IE51bWJlcih0aGlzLnRpbWVMZWZ0LnRvRml4ZWQoMikpLFxuICAgICAgc2NyYW1ibGVBY3RpdmU6IHRoaXMuc2NyYW1ibGVBY3RpdmUsXG4gICAgICBwdWNrc0RlbGl2ZXJlZDogZGVsaXZlcmVkLFxuICAgICAgcHVja3NUb3RhbDogdGhpcy5wdWNrcy5sZW5ndGgsXG4gICAgICBwdWxzZXNVc2VkOiB0aGlzLnB1bHNlc1VzZWQsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnBsYXllci54KSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnBsYXllci55KSxcbiAgICAgICAgdng6IE1hdGgucm91bmQodGhpcy5wbGF5ZXIudngpLFxuICAgICAgICB2eTogTWF0aC5yb3VuZCh0aGlzLnBsYXllci52eSksXG4gICAgICAgIHNwZWVkOiBNYXRoLnJvdW5kKHNwZWVkKSxcbiAgICAgICAgYW5nbGU6IE51bWJlcih0aGlzLnBsYXllci5hbmdsZS50b0ZpeGVkKDIpKSxcbiAgICAgIH0sXG4gICAgICB1cGdyYWRlczogeyAuLi50aGlzLnVwZ3JhZGVzIH0sXG4gICAgfTtcblxuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHNuYXBzaG90LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQsIGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICByZXN0YXJ0TGV2ZWw6ICgpID0+IHRoaXMucmVzdGFydExldmVsKCksXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IExldmVsRGVmIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBBUkVOQV9XSURUSCA9IDExMjA7XG5leHBvcnQgY29uc3QgQVJFTkFfSEVJR0hUID0gNjQwO1xuZXhwb3J0IGNvbnN0IFdBTExfVEhJQ0tORVNTID0gNDA7XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsRGVmW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnU0VDVE9SIDAxIFx1MDBCNyBGSVJTVCBMQVcnLFxuICAgIHRpcDogJ1plcm8gZnJpY3Rpb24hIFRhcCB0aHJ1c3RlcnMgdG8gZ2xpZGUsIHRoZW4gZmlyZSBvcHBvc2l0ZSBwdWxzZXMgKG9yIFNQQUNFKSB0byBicmFrZS4nLFxuICAgIHRpbWVMaW1pdDogNTUsXG4gICAgcGFyUHVsc2VzOiAxMixcbiAgICBwbGF5ZXJTdGFydDogeyB4OiAxODAsIHk6IDMyMCB9LFxuICAgIHdhbGxzOiBbXG4gICAgICAvLyBHZW50bGUgZGl2aWRlciBjcmVhdGluZyBhbiBTLXBhdGhcbiAgICAgIHsgeDogNTIwLCB5OiA0MCwgdzogNDAsIGg6IDI0MCB9LFxuICAgICAgeyB4OiA1MjAsIHk6IDQyMCwgdzogNDAsIGg6IDE4MCB9LFxuICAgIF0sXG4gICAgYnVtcGVyczogW1xuICAgICAgeyB4OiA1NDAsIHk6IDM1MCwgcmFkaXVzOiAyOCB9LFxuICAgIF0sXG4gICAgYmF5czogW1xuICAgICAgeyB4OiA5MjAsIHk6IDMyMCwgcmFkaXVzOiA0NCB9LFxuICAgIF0sXG4gICAgcHVja3M6IFtcbiAgICAgIHsgeDogMzQwLCB5OiAzMjAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ1NFQ1RPUiAwMiBcdTAwQjcgUklDT0NIRVQgQUxMRVknLFxuICAgIHRpcDogJ0NvcmFsIGJ1bXBlcnMgcmVib3VuZCB3aWxkbHkhIEtlZXAgYXBwcm9hY2ggc3BlZWQgbG93IG5lYXIgZWxhc3RpYyB3YWxscy4nLFxuICAgIHRpbWVMaW1pdDogNjUsXG4gICAgcGFyUHVsc2VzOiAyMCxcbiAgICBwbGF5ZXJTdGFydDogeyB4OiAxNDAsIHk6IDMyMCB9LFxuICAgIHdhbGxzOiBbXG4gICAgICB7IHg6IDM2MCwgeTogNDAsIHc6IDQwLCBoOiAyMDAgfSxcbiAgICAgIHsgeDogMzYwLCB5OiA0MDAsIHc6IDQwLCBoOiAyMDAgfSxcbiAgICAgIHsgeDogNzAwLCB5OiAxODAsIHc6IDQwLCBoOiAyODAgfSxcbiAgICAgIC8vIEVsYXN0aWMgYnVtcGVyIHdhbGwgc2VnbWVudHNcbiAgICAgIHsgeDogNTAwLCB5OiAxMjAsIHc6IDEyMCwgaDogMzIsIGlzQnVtcGVyOiB0cnVlIH0sXG4gICAgICB7IHg6IDUwMCwgeTogNDg4LCB3OiAxMjAsIGg6IDMyLCBpc0J1bXBlcjogdHJ1ZSB9LFxuICAgIF0sXG4gICAgYnVtcGVyczogW1xuICAgICAgeyB4OiA1NjAsIHk6IDMyMCwgcmFkaXVzOiAzMCB9LFxuICAgIF0sXG4gICAgYmF5czogW1xuICAgICAgeyB4OiA5NDAsIHk6IDE3MCwgcmFkaXVzOiA0NCB9LFxuICAgICAgeyB4OiA5NDAsIHk6IDQ3MCwgcmFkaXVzOiA0NCB9LFxuICAgIF0sXG4gICAgcHVja3M6IFtcbiAgICAgIHsgeDogMjUwLCB5OiAyMTAgfSxcbiAgICAgIHsgeDogMjUwLCB5OiA0MzAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ1NFQ1RPUiAwMyBcdTAwQjcgUkVGRVJFTkNFIEZSQU1FJyxcbiAgICB0aXA6ICdQdWNrcyBnbGlkZSBmb3JldmVyIHVudGlsIGFjdGVkIG9uIFx1MjAxNCBiYW5rIGdlbnRseSBvZmYgY3J5by1pY2Ugd2FsbHMgb3IgYnJha2UgYXQgdGhlIGRvY2shJyxcbiAgICB0aW1lTGltaXQ6IDcyLFxuICAgIHBhclB1bHNlczogMjQsXG4gICAgcGxheWVyU3RhcnQ6IHsgeDogMTQwLCB5OiA1MDAgfSxcbiAgICB3YWxsczogW1xuICAgICAgeyB4OiAzMjAsIHk6IDIwMCwgdzogNDAsIGg6IDQwMCB9LFxuICAgICAgeyB4OiA1ODAsIHk6IDQwLCB3OiA0MCwgaDogMzgwIH0sXG4gICAgICB7IHg6IDgyMCwgeTogMjIwLCB3OiA0MCwgaDogMzgwIH0sXG4gICAgXSxcbiAgICBidW1wZXJzOiBbXG4gICAgICB7IHg6IDIwMCwgeTogMTYwLCByYWRpdXM6IDI4IH0sXG4gICAgICB7IHg6IDQ2MCwgeTogNDYwLCByYWRpdXM6IDMwIH0sXG4gICAgICB7IHg6IDcyMCwgeTogMTUwLCByYWRpdXM6IDI4IH0sXG4gICAgXSxcbiAgICBiYXlzOiBbXG4gICAgICB7IHg6IDk4MCwgeTogMTQwLCByYWRpdXM6IDQ0IH0sXG4gICAgICB7IHg6IDk4MCwgeTogNTAwLCByYWRpdXM6IDQ0IH0sXG4gICAgXSxcbiAgICBwdWNrczogW1xuICAgICAgeyB4OiAyMTAsIHk6IDM0MCB9LFxuICAgICAgeyB4OiA0NjAsIHk6IDIyMCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnU0VDVE9SIDA0IFx1MDBCNyBDUllPIFNMQUxPTScsXG4gICAgdGlwOiAnVGhyZWUgY2FyZ28gcHVja3MhIFVzZSBzaG9ydCBicmFraW5nIGJ1cnN0cyBzbyBwdWNrcyBzZXR0bGUgYmVsb3cgc2FmZSBkb2NrIHNwZWVkLicsXG4gICAgdGltZUxpbWl0OiA4NSxcbiAgICBwYXJQdWxzZXM6IDMyLFxuICAgIHBsYXllclN0YXJ0OiB7IHg6IDE0MCwgeTogMzIwIH0sXG4gICAgd2FsbHM6IFtcbiAgICAgIHsgeDogMzAwLCB5OiAxNjAsIHc6IDQwLCBoOiAzMjAgfSxcbiAgICAgIHsgeDogNTQwLCB5OiA0MCwgdzogNDAsIGg6IDIwMCB9LFxuICAgICAgeyB4OiA1NDAsIHk6IDQwMCwgdzogNDAsIGg6IDIwMCB9LFxuICAgICAgeyB4OiA3ODAsIHk6IDE2MCwgdzogNDAsIGg6IDMyMCB9LFxuICAgICAgeyB4OiAzNDAsIHk6IDMwNCwgdzogMTIwLCBoOiAzMiwgaXNCdW1wZXI6IHRydWUgfSxcbiAgICBdLFxuICAgIGJ1bXBlcnM6IFtcbiAgICAgIHsgeDogNjcwLCB5OiAyMTAsIHJhZGl1czogMjYgfSxcbiAgICAgIHsgeDogNjcwLCB5OiA0MzAsIHJhZGl1czogMjYgfSxcbiAgICBdLFxuICAgIGJheXM6IFtcbiAgICAgIHsgeDogOTYwLCB5OiAxNTAsIHJhZGl1czogNDQgfSxcbiAgICAgIHsgeDogOTYwLCB5OiAzMjAsIHJhZGl1czogNDQgfSxcbiAgICAgIHsgeDogOTYwLCB5OiA0OTAsIHJhZGl1czogNDQgfSxcbiAgICBdLFxuICAgIHB1Y2tzOiBbXG4gICAgICB7IHg6IDIxMCwgeTogMTMwIH0sXG4gICAgICB7IHg6IDIxMCwgeTogNTEwIH0sXG4gICAgICB7IHg6IDQ0MCwgeTogMTYwIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWU6ICdTRUNUT1IgMDUgXHUwMEI3IFpFUk8tRyBDUk9TU0ZJUkUnLFxuICAgIHRpcDogJ0NlbnRyYWwgZWxhc3RpYyBjb3JlISBMb29wIGFyb3VuZCB0aGUgcGVyaW1ldGVyIGFuZCBtYXRjaCB2ZWxvY2l0eSBiZWZvcmUgcHVzaGluZy4nLFxuICAgIHRpbWVMaW1pdDogOTAsXG4gICAgcGFyUHVsc2VzOiAzNixcbiAgICBwbGF5ZXJTdGFydDogeyB4OiAxNTAsIHk6IDMyMCB9LFxuICAgIHdhbGxzOiBbXG4gICAgICB7IHg6IDQ2MCwgeTogMjIwLCB3OiAyMDAsIGg6IDMyLCBpc0J1bXBlcjogdHJ1ZSB9LFxuICAgICAgeyB4OiA0NjAsIHk6IDM4OCwgdzogMjAwLCBoOiAzMiwgaXNCdW1wZXI6IHRydWUgfSxcbiAgICAgIHsgeDogMjgwLCB5OiA0MCwgdzogNDAsIGg6IDE2MCB9LFxuICAgICAgeyB4OiAyODAsIHk6IDQ0MCwgdzogNDAsIGg6IDE2MCB9LFxuICAgICAgeyB4OiA4MDAsIHk6IDQwLCB3OiA0MCwgaDogMTYwIH0sXG4gICAgICB7IHg6IDgwMCwgeTogNDQwLCB3OiA0MCwgaDogMTYwIH0sXG4gICAgXSxcbiAgICBidW1wZXJzOiBbXG4gICAgICB7IHg6IDU2MCwgeTogMzIwLCByYWRpdXM6IDM0IH0sXG4gICAgICB7IHg6IDQxMCwgeTogMTQwLCByYWRpdXM6IDI0IH0sXG4gICAgICB7IHg6IDcxMCwgeTogNTAwLCByYWRpdXM6IDI0IH0sXG4gICAgXSxcbiAgICBiYXlzOiBbXG4gICAgICB7IHg6IDk2MCwgeTogMTUwLCByYWRpdXM6IDQ0IH0sXG4gICAgICB7IHg6IDk2MCwgeTogMzIwLCByYWRpdXM6IDQ0IH0sXG4gICAgICB7IHg6IDk2MCwgeTogNDkwLCByYWRpdXM6IDQ0IH0sXG4gICAgXSxcbiAgICBwdWNrczogW1xuICAgICAgeyB4OiAxNzAsIHk6IDE0MCB9LFxuICAgICAgeyB4OiAxNzAsIHk6IDUwMCB9LFxuICAgICAgeyB4OiAzODAsIHk6IDMyMCB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBuYW1lOiAnU0VDVE9SIDA2IFx1MDBCNyBPUkJJVEFMIEdBVU5UTEVUJyxcbiAgICB0aXA6ICdGaW5hbCBjcnlvLXNoaWZ0ISBNYXN0ZXIgZXF1YWwtYW5kLW9wcG9zaXRlIGJ1cnN0cyB0byBjbGVhciBhbGwgNCBjYXJnbyBiYXlzLicsXG4gICAgdGltZUxpbWl0OiAxMDUsXG4gICAgcGFyUHVsc2VzOiA0NixcbiAgICBwbGF5ZXJTdGFydDogeyB4OiAxMzAsIHk6IDMyMCB9LFxuICAgIHdhbGxzOiBbXG4gICAgICB7IHg6IDI4MCwgeTogMTIwLCB3OiA0MCwgaDogMTgwIH0sXG4gICAgICB7IHg6IDI4MCwgeTogMzYwLCB3OiA0MCwgaDogMTYwIH0sXG4gICAgICB7IHg6IDUyMCwgeTogNDAsIHc6IDQwLCBoOiAxOTAgfSxcbiAgICAgIHsgeDogNTIwLCB5OiA0MTAsIHc6IDQwLCBoOiAxOTAgfSxcbiAgICAgIHsgeDogNzYwLCB5OiAxNDAsIHc6IDQwLCBoOiAzNjAgfSxcbiAgICAgIHsgeDogMzYwLCB5OiAzMDQsIHc6IDEyMCwgaDogMzIsIGlzQnVtcGVyOiB0cnVlIH0sXG4gICAgICB7IHg6IDYwMCwgeTogMjAwLCB3OiAxMjAsIGg6IDMyLCBpc0J1bXBlcjogdHJ1ZSB9LFxuICAgICAgeyB4OiA2MDAsIHk6IDQwOCwgdzogMTIwLCBoOiAzMiwgaXNCdW1wZXI6IHRydWUgfSxcbiAgICBdLFxuICAgIGJ1bXBlcnM6IFtcbiAgICAgIHsgeDogNDIwLCB5OiAxMzAsIHJhZGl1czogMjYgfSxcbiAgICAgIHsgeDogNDIwLCB5OiA1MTAsIHJhZGl1czogMjYgfSxcbiAgICAgIHsgeDogNjYwLCB5OiAzMjAsIHJhZGl1czogMjggfSxcbiAgICBdLFxuICAgIGJheXM6IFtcbiAgICAgIHsgeDogOTUwLCB5OiAxMzAsIHJhZGl1czogNDQgfSxcbiAgICAgIHsgeDogOTUwLCB5OiAyNjAsIHJhZGl1czogNDQgfSxcbiAgICAgIHsgeDogOTUwLCB5OiAzODUsIHJhZGl1czogNDQgfSxcbiAgICAgIHsgeDogOTUwLCB5OiA1MTAsIHJhZGl1czogNDQgfSxcbiAgICBdLFxuICAgIHB1Y2tzOiBbXG4gICAgICB7IHg6IDE3MCwgeTogMTQwIH0sXG4gICAgICB7IHg6IDE3MCwgeTogNTAwIH0sXG4gICAgICB7IHg6IDQxMCwgeTogMjMwIH0sXG4gICAgICB7IHg6IDQxMCwgeTogNDEwIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgQVJFTkFfSEVJR0hULCBBUkVOQV9XSURUSCwgV0FMTF9USElDS05FU1MgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQge1xuICBCYXlEZWYsXG4gIEJvZHlFbnRpdHksXG4gIEJ1bXBlckRlZixcbiAgUGh5c2ljc0V2ZW50LFxuICBVcGdyYWRlTGV2ZWxzLFxuICBXYWxsRGVmLFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEJPVF9SQURJVVMgPSAyMjtcbmV4cG9ydCBjb25zdCBQVUNLX1JBRElVUyA9IDIwO1xuZXhwb3J0IGNvbnN0IE1BWF9TUEVFRCA9IDU2MDtcbmV4cG9ydCBjb25zdCBCQVNFX1NBRkVfRE9DS19TUEVFRCA9IDExODtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFNhZmVEb2NrU3BlZWQodXBncmFkZXM6IFVwZ3JhZGVMZXZlbHMpOiBudW1iZXIge1xuICByZXR1cm4gQkFTRV9TQUZFX0RPQ0tfU1BFRUQgKiAoMSArIHVwZ3JhZGVzLnN0YWJpbGl6ZXJzICogMC4zNSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRQdWxzZURlbHRhVih1cGdyYWRlczogVXBncmFkZUxldmVscyk6IG51bWJlciB7XG4gIHJldHVybiAxMTggKiAoMSArIHVwZ3JhZGVzLm5venpsZXMgKiAwLjIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QnJha2VEZWx0YVYodXBncmFkZXM6IFVwZ3JhZGVMZXZlbHMpOiBudW1iZXIge1xuICByZXR1cm4gMTM1ICogKDEgKyB1cGdyYWRlcy5ub3p6bGVzICogMC4xNik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRQdWxzZUNvb2xkb3duKHVwZ3JhZGVzOiBVcGdyYWRlTGV2ZWxzKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KDAuMDgsIDAuMTcgKiBNYXRoLnBvdygwLjgyLCB1cGdyYWRlcy5neXJvcykpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0R3lyb1R1cm5TcGVlZCh1cGdyYWRlczogVXBncmFkZUxldmVscyk6IG51bWJlciB7XG4gIHJldHVybiA5LjUgKyB1cGdyYWRlcy5neXJvcyAqIDcuNTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFwcGx5RGlyZWN0aW9uYWxQdWxzZShcbiAgYm9keTogQm9keUVudGl0eSxcbiAgZGlyWDogbnVtYmVyLFxuICBkaXJZOiBudW1iZXIsXG4gIGRlbHRhVjogbnVtYmVyLFxuKTogdm9pZCB7XG4gIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZGlyWCwgZGlyWSk7XG4gIGlmIChsZW4gPCAxZS00KSByZXR1cm47XG4gIGNvbnN0IG54ID0gZGlyWCAvIGxlbjtcbiAgY29uc3QgbnkgPSBkaXJZIC8gbGVuO1xuICBib2R5LnZ4ICs9IG54ICogZGVsdGFWO1xuICBib2R5LnZ5ICs9IG55ICogZGVsdGFWO1xuICBjbGFtcFNwZWVkKGJvZHksIE1BWF9TUEVFRCk7XG4gIGJvZHkudGFyZ2V0QW5nbGUgPSBNYXRoLmF0YW4yKG55LCBueCkgKyBNYXRoLlBJIC8gMjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFwcGx5UmV0cm9CcmFrZShib2R5OiBCb2R5RW50aXR5LCBicmFrZURlbHRhVjogbnVtYmVyKToge1xuICBkaXJYOiBudW1iZXI7XG4gIGRpclk6IG51bWJlcjtcbiAgYXBwbGllZDogYm9vbGVhbjtcbn0ge1xuICBjb25zdCBzcGVlZCA9IE1hdGguaHlwb3QoYm9keS52eCwgYm9keS52eSk7XG4gIGlmIChzcGVlZCA8IDQpIHtcbiAgICBib2R5LnZ4ID0gMDtcbiAgICBib2R5LnZ5ID0gMDtcbiAgICByZXR1cm4geyBkaXJYOiAwLCBkaXJZOiAwLCBhcHBsaWVkOiBmYWxzZSB9O1xuICB9XG4gIGNvbnN0IG9wcFggPSAtYm9keS52eCAvIHNwZWVkO1xuICBjb25zdCBvcHBZID0gLWJvZHkudnkgLyBzcGVlZDtcbiAgaWYgKHNwZWVkIDw9IGJyYWtlRGVsdGFWKSB7XG4gICAgYm9keS52eCA9IDA7XG4gICAgYm9keS52eSA9IDA7XG4gIH0gZWxzZSB7XG4gICAgYm9keS52eCArPSBvcHBYICogYnJha2VEZWx0YVY7XG4gICAgYm9keS52eSArPSBvcHBZICogYnJha2VEZWx0YVY7XG4gIH1cbiAgcmV0dXJuIHsgZGlyWDogb3BwWCwgZGlyWTogb3BwWSwgYXBwbGllZDogdHJ1ZSB9O1xufVxuXG5mdW5jdGlvbiBjbGFtcFNwZWVkKGJvZHk6IEJvZHlFbnRpdHksIG1heFNwZWVkOiBudW1iZXIpOiB2b2lkIHtcbiAgY29uc3Qgc3BkID0gTWF0aC5oeXBvdChib2R5LnZ4LCBib2R5LnZ5KTtcbiAgaWYgKHNwZCA+IG1heFNwZWVkKSB7XG4gICAgY29uc3Qgc2NhbGUgPSBtYXhTcGVlZCAvIHNwZDtcbiAgICBib2R5LnZ4ICo9IHNjYWxlO1xuICAgIGJvZHkudnkgKj0gc2NhbGU7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN0ZXBaZXJvR1BoeXNpY3MoXG4gIGR0OiBudW1iZXIsXG4gIHBsYXllcjogQm9keUVudGl0eSxcbiAgcHVja3M6IEJvZHlFbnRpdHlbXSxcbiAgd2FsbHM6IFdhbGxEZWZbXSxcbiAgYnVtcGVyczogQnVtcGVyRGVmW10sXG4gIGJheXM6IEJheURlZltdLFxuICB1cGdyYWRlczogVXBncmFkZUxldmVscyxcbik6IFBoeXNpY3NFdmVudFtdIHtcbiAgY29uc3QgZXZlbnRzOiBQaHlzaWNzRXZlbnRbXSA9IFtdO1xuICBjb25zdCBzdWJzdGVwcyA9IDM7XG4gIGNvbnN0IHN1YkR0ID0gZHQgLyBzdWJzdGVwcztcbiAgY29uc3Qgc2FmZURvY2tTcGVlZCA9IGdldFNhZmVEb2NrU3BlZWQodXBncmFkZXMpO1xuICBjb25zdCBib3RCdW1wZXJSZXN0aXR1dGlvbiA9IE1hdGgubWF4KDEuMDgsIDEuNDggLSB1cGdyYWRlcy5ub3p6bGVzICogMC4xNCk7XG4gIGNvbnN0IHB1Y2tCdW1wZXJSZXN0aXR1dGlvbiA9IDEuNDQ7XG4gIGNvbnN0IHdhbGxSZXN0aXR1dGlvbiA9IDAuODtcblxuICAvLyBTbW9vdGhseSBzbGV3IHBsYXllciBoZWFkaW5nIHRvd2FyZCB0YXJnZXRBbmdsZSAoUHJlY2lzaW9uIEd5cm9zIHVwZ3JhZGUhKVxuICBjb25zdCB0dXJuU3BlZWQgPSBnZXRHeXJvVHVyblNwZWVkKHVwZ3JhZGVzKTtcbiAgY29uc3QgYW5nbGVEaWZmID0gbm9ybWFsaXplQW5nbGUocGxheWVyLnRhcmdldEFuZ2xlIC0gcGxheWVyLmFuZ2xlKTtcbiAgcGxheWVyLmFuZ2xlICs9IGFuZ2xlRGlmZiAqIE1hdGgubWluKDEsIHR1cm5TcGVlZCAqIGR0KTtcblxuICBjb25zdCBhbGxCb2RpZXM6IEJvZHlFbnRpdHlbXSA9IFtwbGF5ZXIsIC4uLnB1Y2tzXTtcblxuICBmb3IgKGxldCBzID0gMDsgcyA8IHN1YnN0ZXBzOyBzKyspIHtcbiAgICAvLyAxLiBQdXJlIE5ld3RvbidzIEZpcnN0IExhdzogY29uc3RhbnQgdmVsb2NpdHkgZ2xpZGUgKHplcm8gcGFzc2l2ZSBkcmFnISlcbiAgICBmb3IgKGNvbnN0IGIgb2YgYWxsQm9kaWVzKSB7XG4gICAgICBpZiAoYi5sb2NrZWQpIGNvbnRpbnVlO1xuICAgICAgYi54ICs9IGIudnggKiBzdWJEdDtcbiAgICAgIGIueSArPSBiLnZ5ICogc3ViRHQ7XG4gICAgfVxuXG4gICAgLy8gMi4gQXJlbmEgb3V0ZXIgaWNlIGJvdW5kYXJpZXNcbiAgICBjb25zdCBtaW5YID0gV0FMTF9USElDS05FU1M7XG4gICAgY29uc3QgbWF4WCA9IEFSRU5BX1dJRFRIIC0gV0FMTF9USElDS05FU1M7XG4gICAgY29uc3QgbWluWSA9IFdBTExfVEhJQ0tORVNTO1xuICAgIGNvbnN0IG1heFkgPSBBUkVOQV9IRUlHSFQgLSBXQUxMX1RISUNLTkVTUztcblxuICAgIGZvciAoY29uc3QgYiBvZiBhbGxCb2RpZXMpIHtcbiAgICAgIGlmIChiLmxvY2tlZCkgY29udGludWU7XG4gICAgICBsZXQgaGl0V2FsbCA9IGZhbHNlO1xuICAgICAgbGV0IGhpdFggPSBiLng7XG4gICAgICBsZXQgaGl0WSA9IGIueTtcbiAgICAgIGxldCBpbXBhY3QgPSAwO1xuXG4gICAgICBpZiAoYi54IC0gYi5yYWRpdXMgPCBtaW5YKSB7XG4gICAgICAgIGIueCA9IG1pblggKyBiLnJhZGl1cztcbiAgICAgICAgaW1wYWN0ID0gTWF0aC5hYnMoYi52eCk7XG4gICAgICAgIGIudnggPSBNYXRoLmFicyhiLnZ4KSAqIHdhbGxSZXN0aXR1dGlvbjtcbiAgICAgICAgaGl0V2FsbCA9IHRydWU7XG4gICAgICAgIGhpdFggPSBtaW5YO1xuICAgICAgfSBlbHNlIGlmIChiLnggKyBiLnJhZGl1cyA+IG1heFgpIHtcbiAgICAgICAgYi54ID0gbWF4WCAtIGIucmFkaXVzO1xuICAgICAgICBpbXBhY3QgPSBNYXRoLmFicyhiLnZ4KTtcbiAgICAgICAgYi52eCA9IC1NYXRoLmFicyhiLnZ4KSAqIHdhbGxSZXN0aXR1dGlvbjtcbiAgICAgICAgaGl0V2FsbCA9IHRydWU7XG4gICAgICAgIGhpdFggPSBtYXhYO1xuICAgICAgfVxuXG4gICAgICBpZiAoYi55IC0gYi5yYWRpdXMgPCBtaW5ZKSB7XG4gICAgICAgIGIueSA9IG1pblkgKyBiLnJhZGl1cztcbiAgICAgICAgaW1wYWN0ID0gTWF0aC5tYXgoaW1wYWN0LCBNYXRoLmFicyhiLnZ5KSk7XG4gICAgICAgIGIudnkgPSBNYXRoLmFicyhiLnZ5KSAqIHdhbGxSZXN0aXR1dGlvbjtcbiAgICAgICAgaGl0V2FsbCA9IHRydWU7XG4gICAgICAgIGhpdFkgPSBtaW5ZO1xuICAgICAgfSBlbHNlIGlmIChiLnkgKyBiLnJhZGl1cyA+IG1heFkpIHtcbiAgICAgICAgYi55ID0gbWF4WSAtIGIucmFkaXVzO1xuICAgICAgICBpbXBhY3QgPSBNYXRoLm1heChpbXBhY3QsIE1hdGguYWJzKGIudnkpKTtcbiAgICAgICAgYi52eSA9IC1NYXRoLmFicyhiLnZ5KSAqIHdhbGxSZXN0aXR1dGlvbjtcbiAgICAgICAgaGl0V2FsbCA9IHRydWU7XG4gICAgICAgIGhpdFkgPSBtYXhZO1xuICAgICAgfVxuXG4gICAgICBpZiAoaGl0V2FsbCAmJiBpbXBhY3QgPiAyOCkge1xuICAgICAgICBldmVudHMucHVzaCh7XG4gICAgICAgICAgdHlwZTogJ3dhbGwnLFxuICAgICAgICAgIHg6IGhpdFgsXG4gICAgICAgICAgeTogaGl0WSxcbiAgICAgICAgICBpbnRlbnNpdHk6IE1hdGgubWluKDEsIGltcGFjdCAvIDMyMCksXG4gICAgICAgICAgZW50aXR5SWQ6IGIuaWQsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIEludGVyaW9yIHdhbGxzICYgZWxhc3RpYyBidW1wZXIgd2FsbHNcbiAgICBmb3IgKGNvbnN0IGIgb2YgYWxsQm9kaWVzKSB7XG4gICAgICBpZiAoYi5sb2NrZWQpIGNvbnRpbnVlO1xuICAgICAgZm9yIChjb25zdCB3IG9mIHdhbGxzKSB7XG4gICAgICAgIGNvbnN0IGNsb3Nlc3RYID0gTWF0aC5tYXgody54LCBNYXRoLm1pbihiLngsIHcueCArIHcudykpO1xuICAgICAgICBjb25zdCBjbG9zZXN0WSA9IE1hdGgubWF4KHcueSwgTWF0aC5taW4oYi55LCB3LnkgKyB3LmgpKTtcbiAgICAgICAgY29uc3QgZHggPSBiLnggLSBjbG9zZXN0WDtcbiAgICAgICAgY29uc3QgZHkgPSBiLnkgLSBjbG9zZXN0WTtcbiAgICAgICAgY29uc3QgZGlzdFNxID0gZHggKiBkeCArIGR5ICogZHk7XG5cbiAgICAgICAgaWYgKGRpc3RTcSA8IGIucmFkaXVzICogYi5yYWRpdXMpIHtcbiAgICAgICAgICBsZXQgbnggPSAwO1xuICAgICAgICAgIGxldCBueSA9IDA7XG4gICAgICAgICAgbGV0IGRpc3QgPSBNYXRoLnNxcnQoZGlzdFNxKTtcbiAgICAgICAgICBpZiAoZGlzdCA8IDFlLTQpIHtcbiAgICAgICAgICAgIC8vIENlbnRlciBpbnNpZGUgQUFCQiBcdTIwMTQgcHVzaCBvdXQgYWxvbmcgc2hhbGxvd2VzdCBheGlzXG4gICAgICAgICAgICBjb25zdCBkTGVmdCA9IE1hdGguYWJzKGIueCAtIHcueCk7XG4gICAgICAgICAgICBjb25zdCBkUmlnaHQgPSBNYXRoLmFicyh3LnggKyB3LncgLSBiLngpO1xuICAgICAgICAgICAgY29uc3QgZFRvcCA9IE1hdGguYWJzKGIueSAtIHcueSk7XG4gICAgICAgICAgICBjb25zdCBkQm90dG9tID0gTWF0aC5hYnMody55ICsgdy5oIC0gYi55KTtcbiAgICAgICAgICAgIGNvbnN0IG0gPSBNYXRoLm1pbihkTGVmdCwgZFJpZ2h0LCBkVG9wLCBkQm90dG9tKTtcbiAgICAgICAgICAgIGlmIChtID09PSBkTGVmdCkgbnggPSAtMTtcbiAgICAgICAgICAgIGVsc2UgaWYgKG0gPT09IGRSaWdodCkgbnggPSAxO1xuICAgICAgICAgICAgZWxzZSBpZiAobSA9PT0gZFRvcCkgbnkgPSAtMTtcbiAgICAgICAgICAgIGVsc2UgbnkgPSAxO1xuICAgICAgICAgICAgZGlzdCA9IDA7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIG54ID0gZHggLyBkaXN0O1xuICAgICAgICAgICAgbnkgPSBkeSAvIGRpc3Q7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgY29uc3Qgb3ZlcmxhcCA9IGIucmFkaXVzIC0gZGlzdDtcbiAgICAgICAgICBiLnggKz0gbnggKiBvdmVybGFwO1xuICAgICAgICAgIGIueSArPSBueSAqIG92ZXJsYXA7XG5cbiAgICAgICAgICBjb25zdCB2biA9IGIudnggKiBueCArIGIudnkgKiBueTtcbiAgICAgICAgICBpZiAodm4gPCAwKSB7XG4gICAgICAgICAgICBjb25zdCBpc1BsYXllciA9IGIuaWQgPT09ICdwbGF5ZXInO1xuICAgICAgICAgICAgY29uc3QgZSA9IHcuaXNCdW1wZXJcbiAgICAgICAgICAgICAgPyBpc1BsYXllclxuICAgICAgICAgICAgICAgID8gYm90QnVtcGVyUmVzdGl0dXRpb25cbiAgICAgICAgICAgICAgICA6IHB1Y2tCdW1wZXJSZXN0aXR1dGlvblxuICAgICAgICAgICAgICA6IHdhbGxSZXN0aXR1dGlvbjtcbiAgICAgICAgICAgIGIudnggLT0gKDEgKyBlKSAqIHZuICogbng7XG4gICAgICAgICAgICBiLnZ5IC09ICgxICsgZSkgKiB2biAqIG55O1xuXG4gICAgICAgICAgICBpZiAody5pc0J1bXBlcikge1xuICAgICAgICAgICAgICAvLyBFeHRyYSBlbGFzdGljIGtpY2sgc28gYnVtcGVycyBmZWVsIHNuYXBweSBldmVuIG9uIGxpZ2h0IHRhcHNcbiAgICAgICAgICAgICAgY29uc3Qga2ljayA9IGlzUGxheWVyID8gTWF0aC5tYXgoNjUsIDExNSAtIHVwZ3JhZGVzLm5venpsZXMgKiAxOCkgOiA5NTtcbiAgICAgICAgICAgICAgYi52eCArPSBueCAqIGtpY2s7XG4gICAgICAgICAgICAgIGIudnkgKz0gbnkgKiBraWNrO1xuICAgICAgICAgICAgICBjbGFtcFNwZWVkKGIsIE1BWF9TUEVFRCk7XG4gICAgICAgICAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgICAgICAgICB0eXBlOiAnYnVtcGVyJyxcbiAgICAgICAgICAgICAgICB4OiBjbG9zZXN0WCxcbiAgICAgICAgICAgICAgICB5OiBjbG9zZXN0WSxcbiAgICAgICAgICAgICAgICBpbnRlbnNpdHk6IE1hdGgubWluKDEsIChNYXRoLmFicyh2bikgKyBraWNrKSAvIDM2MCksXG4gICAgICAgICAgICAgICAgZW50aXR5SWQ6IGIuaWQsXG4gICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChNYXRoLmFicyh2bikgPiAyNSkge1xuICAgICAgICAgICAgICBldmVudHMucHVzaCh7XG4gICAgICAgICAgICAgICAgdHlwZTogJ3dhbGwnLFxuICAgICAgICAgICAgICAgIHg6IGNsb3Nlc3RYLFxuICAgICAgICAgICAgICAgIHk6IGNsb3Nlc3RZLFxuICAgICAgICAgICAgICAgIGludGVuc2l0eTogTWF0aC5taW4oMSwgTWF0aC5hYnModm4pIC8gMzIwKSxcbiAgICAgICAgICAgICAgICBlbnRpdHlJZDogYi5pZCxcbiAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gQ2lyY3VsYXIgZWxhc3RpYyBoYXphcmQgYnVtcGVyc1xuICAgIGZvciAoY29uc3QgYiBvZiBhbGxCb2RpZXMpIHtcbiAgICAgIGlmIChiLmxvY2tlZCkgY29udGludWU7XG4gICAgICBmb3IgKGNvbnN0IGJwIG9mIGJ1bXBlcnMpIHtcbiAgICAgICAgY29uc3QgZHggPSBiLnggLSBicC54O1xuICAgICAgICBjb25zdCBkeSA9IGIueSAtIGJwLnk7XG4gICAgICAgIGNvbnN0IG1pbkRpc3QgPSBiLnJhZGl1cyArIGJwLnJhZGl1cztcbiAgICAgICAgY29uc3QgZGlzdFNxID0gZHggKiBkeCArIGR5ICogZHk7XG4gICAgICAgIGlmIChkaXN0U3EgPCBtaW5EaXN0ICogbWluRGlzdCkge1xuICAgICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLm1heCgwLjAwMSwgTWF0aC5zcXJ0KGRpc3RTcSkpO1xuICAgICAgICAgIGNvbnN0IG54ID0gZHggLyBkaXN0O1xuICAgICAgICAgIGNvbnN0IG55ID0gZHkgLyBkaXN0O1xuICAgICAgICAgIGNvbnN0IG92ZXJsYXAgPSBtaW5EaXN0IC0gZGlzdDtcbiAgICAgICAgICBiLnggKz0gbnggKiBvdmVybGFwO1xuICAgICAgICAgIGIueSArPSBueSAqIG92ZXJsYXA7XG5cbiAgICAgICAgICBjb25zdCB2biA9IGIudnggKiBueCArIGIudnkgKiBueTtcbiAgICAgICAgICBpZiAodm4gPCAwKSB7XG4gICAgICAgICAgICBjb25zdCBpc1BsYXllciA9IGIuaWQgPT09ICdwbGF5ZXInO1xuICAgICAgICAgICAgY29uc3QgZSA9IGlzUGxheWVyID8gYm90QnVtcGVyUmVzdGl0dXRpb24gOiBwdWNrQnVtcGVyUmVzdGl0dXRpb247XG4gICAgICAgICAgICBiLnZ4IC09ICgxICsgZSkgKiB2biAqIG54O1xuICAgICAgICAgICAgYi52eSAtPSAoMSArIGUpICogdm4gKiBueTtcbiAgICAgICAgICAgIGNvbnN0IGtpY2sgPSBpc1BsYXllciA/IE1hdGgubWF4KDcwLCAxMjUgLSB1cGdyYWRlcy5ub3p6bGVzICogMTgpIDogMTA1O1xuICAgICAgICAgICAgYi52eCArPSBueCAqIGtpY2s7XG4gICAgICAgICAgICBiLnZ5ICs9IG55ICoga2ljaztcbiAgICAgICAgICAgIGNsYW1wU3BlZWQoYiwgTUFYX1NQRUVEKTtcbiAgICAgICAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgICAgICAgdHlwZTogJ2J1bXBlcicsXG4gICAgICAgICAgICAgIHg6IGJwLnggKyBueCAqIGJwLnJhZGl1cyxcbiAgICAgICAgICAgICAgeTogYnAueSArIG55ICogYnAucmFkaXVzLFxuICAgICAgICAgICAgICBpbnRlbnNpdHk6IE1hdGgubWluKDEsIChNYXRoLmFicyh2bikgKyBraWNrKSAvIDM1MCksXG4gICAgICAgICAgICAgIGVudGl0eUlkOiBiLmlkLFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gQ2lyY2xlLXZzLWNpcmNsZSBjb2xsaXNpb25zIChwbGF5ZXIgdnMgcHVja3MsIHB1Y2sgdnMgcHVjaylcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGFsbEJvZGllcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYSA9IGFsbEJvZGllc1tpXTtcbiAgICAgIGlmIChhLmxvY2tlZCkgY29udGludWU7XG4gICAgICBmb3IgKGxldCBqID0gaSArIDE7IGogPCBhbGxCb2RpZXMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgY29uc3QgYiA9IGFsbEJvZGllc1tqXTtcbiAgICAgICAgaWYgKGIubG9ja2VkKSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCBkeCA9IGIueCAtIGEueDtcbiAgICAgICAgY29uc3QgZHkgPSBiLnkgLSBhLnk7XG4gICAgICAgIGNvbnN0IG1pbkRpc3QgPSBhLnJhZGl1cyArIGIucmFkaXVzO1xuICAgICAgICBjb25zdCBkaXN0U3EgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICAgICAgaWYgKGRpc3RTcSA8IG1pbkRpc3QgKiBtaW5EaXN0KSB7XG4gICAgICAgICAgY29uc3QgZGlzdCA9IE1hdGgubWF4KDAuMDAxLCBNYXRoLnNxcnQoZGlzdFNxKSk7XG4gICAgICAgICAgY29uc3QgbnggPSBkeCAvIGRpc3Q7XG4gICAgICAgICAgY29uc3QgbnkgPSBkeSAvIGRpc3Q7XG4gICAgICAgICAgY29uc3Qgb3ZlcmxhcCA9IG1pbkRpc3QgLSBkaXN0O1xuXG4gICAgICAgICAgY29uc3QgaW52TWFzc0EgPSAxIC8gYS5tYXNzO1xuICAgICAgICAgIGNvbnN0IGludk1hc3NCID0gMSAvIGIubWFzcztcbiAgICAgICAgICBjb25zdCBpbnZTdW0gPSBpbnZNYXNzQSArIGludk1hc3NCO1xuICAgICAgICAgIGEueCAtPSBueCAqIG92ZXJsYXAgKiAoaW52TWFzc0EgLyBpbnZTdW0pO1xuICAgICAgICAgIGEueSAtPSBueSAqIG92ZXJsYXAgKiAoaW52TWFzc0EgLyBpbnZTdW0pO1xuICAgICAgICAgIGIueCArPSBueCAqIG92ZXJsYXAgKiAoaW52TWFzc0IgLyBpbnZTdW0pO1xuICAgICAgICAgIGIueSArPSBueSAqIG92ZXJsYXAgKiAoaW52TWFzc0IgLyBpbnZTdW0pO1xuXG4gICAgICAgICAgY29uc3QgcnZ4ID0gYi52eCAtIGEudng7XG4gICAgICAgICAgY29uc3QgcnZ5ID0gYi52eSAtIGEudnk7XG4gICAgICAgICAgY29uc3QgdmVsQWxvbmdOb3JtYWwgPSBydnggKiBueCArIHJ2eSAqIG55O1xuICAgICAgICAgIGlmICh2ZWxBbG9uZ05vcm1hbCA8IDApIHtcbiAgICAgICAgICAgIGNvbnN0IHJlc3RpdHV0aW9uID0gMC45NDtcbiAgICAgICAgICAgIGNvbnN0IGpJbXB1bHNlID0gKC0oMSArIHJlc3RpdHV0aW9uKSAqIHZlbEFsb25nTm9ybWFsKSAvIGludlN1bTtcbiAgICAgICAgICAgIGNvbnN0IGl4ID0gakltcHVsc2UgKiBueDtcbiAgICAgICAgICAgIGNvbnN0IGl5ID0gakltcHVsc2UgKiBueTtcbiAgICAgICAgICAgIGEudnggLT0gaXggKiBpbnZNYXNzQTtcbiAgICAgICAgICAgIGEudnkgLT0gaXkgKiBpbnZNYXNzQTtcbiAgICAgICAgICAgIGIudnggKz0gaXggKiBpbnZNYXNzQjtcbiAgICAgICAgICAgIGIudnkgKz0gaXkgKiBpbnZNYXNzQjtcbiAgICAgICAgICAgIGNsYW1wU3BlZWQoYSwgTUFYX1NQRUVEKTtcbiAgICAgICAgICAgIGNsYW1wU3BlZWQoYiwgTUFYX1NQRUVEKTtcblxuICAgICAgICAgICAgaWYgKE1hdGguYWJzKHZlbEFsb25nTm9ybWFsKSA+IDIwKSB7XG4gICAgICAgICAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgICAgICAgICB0eXBlOiAncHVja19oaXQnLFxuICAgICAgICAgICAgICAgIHg6IChhLnggKyBiLngpICogMC41LFxuICAgICAgICAgICAgICAgIHk6IChhLnkgKyBiLnkpICogMC41LFxuICAgICAgICAgICAgICAgIGludGVuc2l0eTogTWF0aC5taW4oMSwgTWF0aC5hYnModmVsQWxvbmdOb3JtYWwpIC8gMzAwKSxcbiAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gNi4gTG9hZGluZyBCYXkgQ2FwdHVyZSAmIENyeW8tTWFnbmV0aWMgU3RhYmlsaXplcnNcbiAgZm9yIChjb25zdCBwdWNrIG9mIHB1Y2tzKSB7XG4gICAgaWYgKHB1Y2sudG9vRmFzdENvb2xkb3duID4gMCkge1xuICAgICAgcHVjay50b29GYXN0Q29vbGRvd24gPSBNYXRoLm1heCgwLCBwdWNrLnRvb0Zhc3RDb29sZG93biAtIGR0KTtcbiAgICB9XG4gICAgaWYgKHB1Y2subG9ja2VkKSBjb250aW51ZTtcblxuICAgIGZvciAobGV0IGJpID0gMDsgYmkgPCBiYXlzLmxlbmd0aDsgYmkrKykge1xuICAgICAgLy8gQ2hlY2sgaWYgYmF5IGlzIGFscmVhZHkgb2NjdXBpZWRcbiAgICAgIGNvbnN0IG9jY3VwaWVkID0gcHVja3Muc29tZSgocCkgPT4gcC5sb2NrZWQgJiYgcC5sb2NrZWRCYXlJbmRleCA9PT0gYmkpO1xuICAgICAgaWYgKG9jY3VwaWVkKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgYmF5ID0gYmF5c1tiaV07XG4gICAgICBjb25zdCBkeCA9IHB1Y2sueCAtIGJheS54O1xuICAgICAgY29uc3QgZHkgPSBwdWNrLnkgLSBiYXkueTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG5cbiAgICAgIGlmIChkaXN0IDw9IGJheS5yYWRpdXMgKiAwLjk1KSB7XG4gICAgICAgIGNvbnN0IHNwZWVkID0gTWF0aC5oeXBvdChwdWNrLnZ4LCBwdWNrLnZ5KTtcblxuICAgICAgICAvLyBNYWduZXRpYyBTdGFiaWxpemVycyB1cGdyYWRlIGdlbnRseSBkYW1wZW5zIHB1Y2tzIGluc2lkZSBiYXlcbiAgICAgICAgaWYgKHVwZ3JhZGVzLnN0YWJpbGl6ZXJzID4gMCAmJiBzcGVlZCA8IHNhZmVEb2NrU3BlZWQgKiAxLjQ1KSB7XG4gICAgICAgICAgY29uc3QgZGFtcCA9IE1hdGgubWF4KDAsIDEgLSAoMS44ICsgdXBncmFkZXMuc3RhYmlsaXplcnMgKiAxLjEpICogZHQpO1xuICAgICAgICAgIHB1Y2sudnggKj0gZGFtcDtcbiAgICAgICAgICBwdWNrLnZ5ICo9IGRhbXA7XG4gICAgICAgICAgLy8gR2VudGxlIGNlbnRlcmluZyBwdWxsXG4gICAgICAgICAgcHVjay52eCAtPSBkeCAqICgxLjggKiB1cGdyYWRlcy5zdGFiaWxpemVycykgKiBkdDtcbiAgICAgICAgICBwdWNrLnZ5IC09IGR5ICogKDEuOCAqIHVwZ3JhZGVzLnN0YWJpbGl6ZXJzKSAqIGR0O1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgZmluYWxTcGVlZCA9IE1hdGguaHlwb3QocHVjay52eCwgcHVjay52eSk7XG4gICAgICAgIGlmIChkaXN0IDw9IGJheS5yYWRpdXMgKiAwLjc4ICYmIGZpbmFsU3BlZWQgPD0gc2FmZURvY2tTcGVlZCkge1xuICAgICAgICAgIHB1Y2subG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICBwdWNrLmxvY2tlZEJheUluZGV4ID0gYmk7XG4gICAgICAgICAgcHVjay54ID0gYmF5Lng7XG4gICAgICAgICAgcHVjay55ID0gYmF5Lnk7XG4gICAgICAgICAgcHVjay52eCA9IDA7XG4gICAgICAgICAgcHVjay52eSA9IDA7XG4gICAgICAgICAgZXZlbnRzLnB1c2goe1xuICAgICAgICAgICAgdHlwZTogJ2RlbGl2ZXInLFxuICAgICAgICAgICAgeDogYmF5LngsXG4gICAgICAgICAgICB5OiBiYXkueSxcbiAgICAgICAgICAgIGludGVuc2l0eTogMSxcbiAgICAgICAgICAgIGVudGl0eUlkOiBwdWNrLmlkLFxuICAgICAgICAgICAgYmF5SW5kZXg6IGJpLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9IGVsc2UgaWYgKGZpbmFsU3BlZWQgPiBzYWZlRG9ja1NwZWVkICYmIHB1Y2sudG9vRmFzdENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgICBwdWNrLnRvb0Zhc3RDb29sZG93biA9IDAuODU7XG4gICAgICAgICAgZXZlbnRzLnB1c2goe1xuICAgICAgICAgICAgdHlwZTogJ3Rvb19mYXN0JyxcbiAgICAgICAgICAgIHg6IGJheS54LFxuICAgICAgICAgICAgeTogYmF5LnkgLSAzNixcbiAgICAgICAgICAgIGludGVuc2l0eTogMC44LFxuICAgICAgICAgICAgZW50aXR5SWQ6IHB1Y2suaWQsXG4gICAgICAgICAgICBiYXlJbmRleDogYmksXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyA3LiBVcGRhdGUgZ2xpZGUgdHJhaWxzXG4gIGZvciAoY29uc3QgYiBvZiBhbGxCb2RpZXMpIHtcbiAgICBjb25zdCBzcGVlZCA9IE1hdGguaHlwb3QoYi52eCwgYi52eSk7XG4gICAgZm9yIChsZXQgaSA9IGIudHJhaWwubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGIudHJhaWxbaV0uYWdlICs9IGR0O1xuICAgICAgaWYgKGIudHJhaWxbaV0uYWdlID4gMC41NSkge1xuICAgICAgICBiLnRyYWlsLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCFiLmxvY2tlZCAmJiBzcGVlZCA+IDE4KSB7XG4gICAgICBjb25zdCBsYXN0ID0gYi50cmFpbFtiLnRyYWlsLmxlbmd0aCAtIDFdO1xuICAgICAgaWYgKCFsYXN0IHx8IE1hdGguaHlwb3QoYi54IC0gbGFzdC54LCBiLnkgLSBsYXN0LnkpID4gNykge1xuICAgICAgICBiLnRyYWlsLnB1c2goeyB4OiBiLngsIHk6IGIueSwgYWdlOiAwIH0pO1xuICAgICAgICBpZiAoYi50cmFpbC5sZW5ndGggPiAyNikge1xuICAgICAgICAgIGIudHJhaWwuc2hpZnQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiBldmVudHM7XG59XG5cbmZ1bmN0aW9uIG5vcm1hbGl6ZUFuZ2xlKGE6IG51bWJlcik6IG51bWJlciB7XG4gIGxldCBvdXQgPSBhO1xuICB3aGlsZSAob3V0ID4gTWF0aC5QSSkgb3V0IC09IE1hdGguUEkgKiAyO1xuICB3aGlsZSAob3V0IDwgLU1hdGguUEkpIG91dCArPSBNYXRoLlBJICogMjtcbiAgcmV0dXJuIG91dDtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBnZXRTYXZlRGF0YSwgaXNUb3VjaERldmljZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IEdhbWVTdGF0ZVNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRGVtb0FjdG9yIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICB0cmFpbDogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgYWdlOiBudW1iZXIgfVtdO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgVGl0bGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgcmlua0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmFpbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB1aUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZGVtb0FjdG9yczogRGVtb0FjdG9yW10gPSBbXTtcbiAgcHJpdmF0ZSBkZW1vQnVtcGVyczogeyBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlciB9W10gPSBbXTtcbiAgcHJpdmF0ZSBzdGFydGluZyA9IGZhbHNlO1xuICBwcml2YXRlIHRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN1YnRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJyaWVmUGxhdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYnJpZWZUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29udHJvbEhpbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmVzdFNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxhdW5jaEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGF1bmNoQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGF1bmNoTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGl0bGVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5kZW1vQWN0b3JzID0gW107XG4gICAgdGhpcy5kZW1vQnVtcGVycyA9IFtdO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG5cbiAgICAvLyBBbmltYXRlZCBnbGVhbWluZyBpY2UgcmluayBiYWNrZHJvcFxuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIHdpZHRoLCBoZWlnaHQsICdpY2Vfcmlua190aWxlJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRUaW50KDB4N2JhNGMwKVxuICAgICAgLnNldFRpbGVTY2FsZSgwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnJpbmtHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudHJhaWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gTGl2ZSBhbWJpZW50IHplcm8tRyBkZW1vIGFjdG9ycyBnbGlkaW5nICYgYm91bmNpbmcgaW4gdGhlIGJhY2tncm91bmRcbiAgICBjb25zdCBjeCA9IHdpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gaGVpZ2h0ICogMC41O1xuICAgIGNvbnN0IGJ1bXBlckNvb3JkcyA9IFtcbiAgICAgIHsgeDogY3ggLSBNYXRoLm1pbigzNDAsIHdpZHRoICogMC4zKSwgeTogY3kgLSBNYXRoLm1pbigxNjAsIGhlaWdodCAqIDAuMjQpIH0sXG4gICAgICB7IHg6IGN4ICsgTWF0aC5taW4oMzQwLCB3aWR0aCAqIDAuMyksIHk6IGN5ICsgTWF0aC5taW4oMTYwLCBoZWlnaHQgKiAwLjI0KSB9LFxuICAgICAgeyB4OiBjeCArIE1hdGgubWluKDMyMCwgd2lkdGggKiAwLjI4KSwgeTogY3kgLSBNYXRoLm1pbigxNTAsIGhlaWdodCAqIDAuMjIpIH0sXG4gICAgICB7IHg6IGN4IC0gTWF0aC5taW4oMzIwLCB3aWR0aCAqIDAuMjgpLCB5OiBjeSArIE1hdGgubWluKDE1MCwgaGVpZ2h0ICogMC4yMikgfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgYiBvZiBidW1wZXJDb29yZHMpIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2UoYi54LCBiLnksICdidW1wZXJfcGlsbGFyJykuc2V0RGlzcGxheVNpemUoNTQsIDU0KS5zZXRBbHBoYSgwLjg1KTtcbiAgICAgIHRoaXMuZGVtb0J1bXBlcnMucHVzaCh7IHNwcml0ZTogc3AsIHg6IGIueCwgeTogYi55LCByOiAyNyB9KTtcbiAgICB9XG5cbiAgICBjb25zdCBib3RTcCA9IHRoaXMuYWRkLmltYWdlKGN4IC0gMTgwLCBjeSAtIDQwLCAnYnVtcGVyX2JvdCcpLnNldERpc3BsYXlTaXplKDUwLCA1MCk7XG4gICAgY29uc3QgcHVjazEgPSB0aGlzLmFkZC5pbWFnZShjeCArIDE2MCwgY3kgKyA1MCwgJ2NhcmdvX3B1Y2snKS5zZXREaXNwbGF5U2l6ZSg0NCwgNDQpO1xuICAgIGNvbnN0IHB1Y2syID0gdGhpcy5hZGQuaW1hZ2UoY3ggLSA4MCwgY3kgKyAxMjAsICdjYXJnb19wdWNrX2xvY2tlZCcpLnNldERpc3BsYXlTaXplKDQ0LCA0NCk7XG4gICAgdGhpcy5kZW1vQWN0b3JzID0gW1xuICAgICAgeyBzcHJpdGU6IGJvdFNwLCB2eDogMTM1LCB2eTogODIsIHJhZGl1czogMjUsIHRyYWlsOiBbXSwgY29sb3I6IDB4MzhlOGZmIH0sXG4gICAgICB7IHNwcml0ZTogcHVjazEsIHZ4OiAtMTE1LCB2eTogOTUsIHJhZGl1czogMjIsIHRyYWlsOiBbXSwgY29sb3I6IDB4ZmZiODM4IH0sXG4gICAgICB7IHNwcml0ZTogcHVjazIsIHZ4OiA5OCwgdnk6IC0xMTgsIHJhZGl1czogMjIsIHRyYWlsOiBbXSwgY29sb3I6IDB4MzhmZmFhIH0sXG4gICAgXTtcblxuICAgIC8vIEZyb3N0ZWQgc2NpLWZpIFVJIG92ZXJsYXkgKGluLWNhbnZhcywgemVybyBnZW5lcmljIHdlYiBjaHJvbWUpXG4gICAgdGhpcy51aUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG5cbiAgICB0aGlzLmJyaWVmUGxhdGUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudWlDb250YWluZXIuYWRkKHRoaXMuYnJpZWZQbGF0ZSk7XG5cbiAgICB0aGlzLnRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnWkVSTyBHIFNMQVBTSE9UJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlOGZiZmYnLFxuICAgICAgICBzdHJva2U6ICcjMDYyMDM2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA4LFxuICAgICAgICBzaGFkb3c6IHsgb2Zmc2V0WDogMCwgb2Zmc2V0WTogNCwgY29sb3I6ICcjMDBjOGZmJywgYmx1cjogMTgsIGZpbGw6IHRydWUgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN1YnRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBcIk5FV1RPTidTIEZJUlNUIExBVyAgXHUwMEI3ICBJTkVSVElBICYgUkVGRVJFTkNFIEZSQU1FU1wiLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzZjZThmZicsXG4gICAgICAgIGxldHRlclNwYWNpbmc6IDIsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5icmllZlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIDAsXG4gICAgICAgICdaZXJvIGZyaWN0aW9uLiBPYmplY3RzIGluIG1vdGlvbiBnbGlkZSBmb3JldmVyLlxcblRhcCBkaXJlY3Rpb25hbCB0aHJ1c3RlcnMgdG8gbnVkZ2UgY2FyZ28gcHVja3MsIHRoZW4gZmlyZSBlcXVhbCAmIG9wcG9zaXRlIHB1bHNlcyB0byBicmFrZSBpbnNpZGUgZWFjaCBsb2FkaW5nIGJheS4nLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjZDRmMWZmJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDUyMCB9LFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA2LFxuICAgICAgICB9LFxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGludENvcHkgPSBpc1RvdWNoRGV2aWNlKClcbiAgICAgID8gJ1RBUCBBUkVOQSBPUiBUSFJVU1RFUiBQQUQgVE8gUFVMU0UgIFx1MDBCNyAgVEFQIEJSQUtFIFRPIFNUT1AnXG4gICAgICA6ICdXQVNEIC8gQVJST1dTOiBQVUxTRSBUSFJVU1QgIFx1MDBCNyAgU1BBQ0U6IFJFVFJPLUJSQUtFICBcdTAwQjcgIENMSUNLOiBWRUNUT1IgUFVMU0UnO1xuXG4gICAgdGhpcy5jb250cm9sSGludFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgaGludENvcHksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyM4OGQ0ZWUnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmVEYXRhKCk7XG4gICAgY29uc3QgYmVzdExhYmVsID1cbiAgICAgIHNhdmUuaGlnaFNjb3JlID4gMFxuICAgICAgICA/IGBISUdIIFNDT1JFOiAke3NhdmUuaGlnaFNjb3JlfSAgIFx1MDBCNyAgIEJFU1QgU0VDVE9SOiAke3NhdmUuYmVzdFNlY3Rvcn0vNmBcbiAgICAgICAgOiAnNiBaRVJPLUcgQ1JZTyBTRUNUT1JTICAgXHUwMEI3ICAgQkVUV0VFTi1ST1VORCBVUEdSQURFUyc7XG5cbiAgICB0aGlzLmJlc3RTY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgYmVzdExhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBUYWN0aWxlIExhdW5jaCBDVEEgYnV0dG9uXG4gICAgdGhpcy5sYXVuY2hCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5sYXVuY2hCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5sYXVuY2hMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTEFVTkNIIFJJTksnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzA2MTkyYScsXG4gICAgICAgIGxldHRlclNwYWNpbmc6IDIsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sYXVuY2hCdG4uYWRkKFt0aGlzLmxhdW5jaEJnLCB0aGlzLmxhdW5jaExhYmVsXSk7XG4gICAgdGhpcy5sYXVuY2hCdG4uc2V0U2l6ZSgyNDAsIDU4KTtcbiAgICB0aGlzLmxhdW5jaEJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLmRyYXdMYXVuY2hCdXR0b24oZmFsc2UpO1xuXG4gICAgdGhpcy5sYXVuY2hCdG4ub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgdGhpcy5kcmF3TGF1bmNoQnV0dG9uKHRydWUpO1xuICAgICAgdGhpcy5sYXVuY2hCdG4uc2V0U2NhbGUoMS4wNCk7XG4gICAgfSk7XG4gICAgdGhpcy5sYXVuY2hCdG4ub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmRyYXdMYXVuY2hCdXR0b24oZmFsc2UpO1xuICAgICAgdGhpcy5sYXVuY2hCdG4uc2V0U2NhbGUoMS4wKTtcbiAgICB9KTtcbiAgICB0aGlzLmxhdW5jaEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmxhdW5jaEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMudGl0bGVUZXh0LFxuICAgICAgdGhpcy5zdWJ0aXRsZVRleHQsXG4gICAgICB0aGlzLmJyaWVmVGV4dCxcbiAgICAgIHRoaXMubGF1bmNoQnRuLFxuICAgICAgdGhpcy5jb250cm9sSGludFRleHQsXG4gICAgICB0aGlzLmJlc3RTY29yZVRleHQsXG4gICAgXSk7XG5cbiAgICAvLyBBbHNvIGFjY2VwdCBrZXlib2FyZCBTcGFjZSAvIEVudGVyIHRvIHN0YXJ0IGltbWVkaWF0ZWx5XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLmxhdW5jaEdhbWUoKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB0aGlzLmxhdW5jaEdhbWUoKSk7XG5cbiAgICB0aGlzLmxheW91dCh3aWR0aCwgaGVpZ2h0KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5wdWJsaXNoSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdMYXVuY2hCdXR0b24oaG92ZXJlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubGF1bmNoQmcuY2xlYXIoKTtcbiAgICBjb25zdCB3ID0gMjQwO1xuICAgIGNvbnN0IGggPSA1ODtcbiAgICBjb25zdCBmaWxsID0gaG92ZXJlZCA/IDB4N2VmMmZmIDogMHgzOGRjZjc7XG4gICAgY29uc3QgYm9yZGVyID0gaG92ZXJlZCA/IDB4ZmZmZmZmIDogMHhiOGY2ZmY7XG4gICAgdGhpcy5sYXVuY2hCZy5maWxsU3R5bGUoZmlsbCwgMSk7XG4gICAgdGhpcy5sYXVuY2hCZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEyKTtcbiAgICB0aGlzLmxhdW5jaEJnLmxpbmVTdHlsZSgzLCBib3JkZXIsIDEpO1xuICAgIHRoaXMubGF1bmNoQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEyKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5iZ1RpbGUuc2V0U2l6ZSh3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIERyYXcgc3VidGxlIHJpbmsgbWFya2luZ3NcbiAgICB0aGlzLnJpbmtHZnguY2xlYXIoKTtcbiAgICB0aGlzLnJpbmtHZngubGluZVN0eWxlKDQsIDB4MWU2MDkxLCAwLjM1KTtcbiAgICB0aGlzLnJpbmtHZngubGluZUJldHdlZW4od2lkdGggKiAwLjUsIDAsIHdpZHRoICogMC41LCBoZWlnaHQpO1xuICAgIHRoaXMucmlua0dmeC5saW5lU3R5bGUoMywgMHgzOGQ5ZjUsIDAuMjgpO1xuICAgIHRoaXMucmlua0dmeC5zdHJva2VDaXJjbGUod2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSwgTWF0aC5taW4od2lkdGgsIGhlaWdodCkgKiAwLjIyKTtcblxuICAgIGNvbnN0IGN4ID0gd2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoZWlnaHQgKiAwLjU7XG4gICAgY29uc3QgY29tcGFjdCA9IGhlaWdodCA8IDQ2MCB8fCB3aWR0aCA8IDc2MDtcblxuICAgIC8vIERhcmsgZnJvc3RlZCBjZW50ZXIgYmFja2Ryb3AgcGxhdGUgc28gdHlwb2dyYXBoeSBoYXMgc2hhcnAgY29udHJhc3Qgb3ZlciB0aGUgaWNlXG4gICAgY29uc3QgcGxhdGVXID0gTWF0aC5taW4od2lkdGggLSA0MCwgY29tcGFjdCA/IDU4MCA6IDY4MCk7XG4gICAgY29uc3QgcGxhdGVIID0gTWF0aC5taW4oaGVpZ2h0IC0gMzIsIGNvbXBhY3QgPyAzMTYgOiAzOTYpO1xuICAgIHRoaXMuYnJpZWZQbGF0ZS5jbGVhcigpO1xuICAgIHRoaXMuYnJpZWZQbGF0ZS5maWxsU3R5bGUoMHgwNjE1MjYsIDAuODYpO1xuICAgIHRoaXMuYnJpZWZQbGF0ZS5maWxsUm91bmRlZFJlY3QoY3ggLSBwbGF0ZVcgLyAyLCBjeSAtIHBsYXRlSCAvIDIsIHBsYXRlVywgcGxhdGVILCAxOCk7XG4gICAgdGhpcy5icmllZlBsYXRlLmxpbmVTdHlsZSgyLCAweDM4ZDlmNSwgMC43OCk7XG4gICAgdGhpcy5icmllZlBsYXRlLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gcGxhdGVXIC8gMiwgY3kgLSBwbGF0ZUggLyAyLCBwbGF0ZVcsIHBsYXRlSCwgMTgpO1xuXG4gICAgY29uc3QgdGl0bGVTaXplID0gY29tcGFjdCA/IDM2IDogNTI7XG4gICAgdGhpcy50aXRsZVRleHQuc2V0Rm9udFNpemUoYCR7dGl0bGVTaXplfXB4YCkuc2V0UG9zaXRpb24oY3gsIGN5IC0gcGxhdGVIICogMC4zMSk7XG4gICAgdGhpcy5zdWJ0aXRsZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSAtIHBsYXRlSCAqIDAuMTcpO1xuICAgIHRoaXMuYnJpZWZUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JylcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKHBsYXRlVyAtIDY0KVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSAtIHBsYXRlSCAqIDAuMDEpO1xuXG4gICAgdGhpcy5sYXVuY2hCdG4uc2V0UG9zaXRpb24oY3gsIGN5ICsgcGxhdGVIICogMC4yKTtcbiAgICB0aGlzLmNvbnRyb2xIaW50VGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChwbGF0ZVcgLSA0NClcbiAgICAgIC5zZXRQb3NpdGlvbihjeCwgY3kgKyBwbGF0ZUggKiAwLjM2KTtcbiAgICB0aGlzLmJlc3RTY29yZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSArIHBsYXRlSCAqIDAuNDQpO1xuICB9XG5cbiAgcHVibGljIGxhdW5jaEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLnN0YXJ0aW5nID0gdHJ1ZTtcbiAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF91aV9jbGljaycsIDAuNyk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJywgeyBsZXZlbEluZGV4OiAwIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIHRoaXMudHJhaWxHZnguY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgYWN0b3Igb2YgdGhpcy5kZW1vQWN0b3JzKSB7XG4gICAgICBhY3Rvci5zcHJpdGUueCArPSBhY3Rvci52eCAqIGR0O1xuICAgICAgYWN0b3Iuc3ByaXRlLnkgKz0gYWN0b3IudnkgKiBkdDtcblxuICAgICAgaWYgKGFjdG9yLnNwcml0ZS54IDwgYWN0b3IucmFkaXVzICsgMTApIHtcbiAgICAgICAgYWN0b3Iuc3ByaXRlLnggPSBhY3Rvci5yYWRpdXMgKyAxMDtcbiAgICAgICAgYWN0b3IudnggPSBNYXRoLmFicyhhY3Rvci52eCk7XG4gICAgICB9IGVsc2UgaWYgKGFjdG9yLnNwcml0ZS54ID4gd2lkdGggLSBhY3Rvci5yYWRpdXMgLSAxMCkge1xuICAgICAgICBhY3Rvci5zcHJpdGUueCA9IHdpZHRoIC0gYWN0b3IucmFkaXVzIC0gMTA7XG4gICAgICAgIGFjdG9yLnZ4ID0gLU1hdGguYWJzKGFjdG9yLnZ4KTtcbiAgICAgIH1cbiAgICAgIGlmIChhY3Rvci5zcHJpdGUueSA8IGFjdG9yLnJhZGl1cyArIDEwKSB7XG4gICAgICAgIGFjdG9yLnNwcml0ZS55ID0gYWN0b3IucmFkaXVzICsgMTA7XG4gICAgICAgIGFjdG9yLnZ5ID0gTWF0aC5hYnMoYWN0b3IudnkpO1xuICAgICAgfSBlbHNlIGlmIChhY3Rvci5zcHJpdGUueSA+IGhlaWdodCAtIGFjdG9yLnJhZGl1cyAtIDEwKSB7XG4gICAgICAgIGFjdG9yLnNwcml0ZS55ID0gaGVpZ2h0IC0gYWN0b3IucmFkaXVzIC0gMTA7XG4gICAgICAgIGFjdG9yLnZ5ID0gLU1hdGguYWJzKGFjdG9yLnZ5KTtcbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMuZGVtb0J1bXBlcnMpIHtcbiAgICAgICAgY29uc3QgZHggPSBhY3Rvci5zcHJpdGUueCAtIGIueDtcbiAgICAgICAgY29uc3QgZHkgPSBhY3Rvci5zcHJpdGUueSAtIGIueTtcbiAgICAgICAgY29uc3QgbWluRGlzdCA9IGFjdG9yLnJhZGl1cyArIGIucjtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgaWYgKGRpc3QgPCBtaW5EaXN0ICYmIGRpc3QgPiAwLjAwMSkge1xuICAgICAgICAgIGNvbnN0IG54ID0gZHggLyBkaXN0O1xuICAgICAgICAgIGNvbnN0IG55ID0gZHkgLyBkaXN0O1xuICAgICAgICAgIGFjdG9yLnNwcml0ZS54ID0gYi54ICsgbnggKiBtaW5EaXN0O1xuICAgICAgICAgIGFjdG9yLnNwcml0ZS55ID0gYi55ICsgbnkgKiBtaW5EaXN0O1xuICAgICAgICAgIGNvbnN0IHZuID0gYWN0b3IudnggKiBueCArIGFjdG9yLnZ5ICogbnk7XG4gICAgICAgICAgaWYgKHZuIDwgMCkge1xuICAgICAgICAgICAgYWN0b3IudnggLT0gMiAqIHZuICogbng7XG4gICAgICAgICAgICBhY3Rvci52eSAtPSAyICogdm4gKiBueTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgYWN0b3Iuc3ByaXRlLnJvdGF0aW9uID0gTWF0aC5hdGFuMihhY3Rvci52eSwgYWN0b3IudngpICsgTWF0aC5QSSAvIDI7XG5cbiAgICAgIGZvciAobGV0IGkgPSBhY3Rvci50cmFpbC5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgICBhY3Rvci50cmFpbFtpXS5hZ2UgKz0gZHQ7XG4gICAgICAgIGlmIChhY3Rvci50cmFpbFtpXS5hZ2UgPiAwLjcpIGFjdG9yLnRyYWlsLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICAgIGFjdG9yLnRyYWlsLnB1c2goeyB4OiBhY3Rvci5zcHJpdGUueCwgeTogYWN0b3Iuc3ByaXRlLnksIGFnZTogMCB9KTtcbiAgICAgIGlmIChhY3Rvci50cmFpbC5sZW5ndGggPiAyNCkgYWN0b3IudHJhaWwuc2hpZnQoKTtcblxuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBhY3Rvci50cmFpbC5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBwcmV2ID0gYWN0b3IudHJhaWxbaSAtIDFdO1xuICAgICAgICBjb25zdCBjdXJyID0gYWN0b3IudHJhaWxbaV07XG4gICAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIGN1cnIuYWdlIC8gMC43KSAqIDAuNTtcbiAgICAgICAgdGhpcy50cmFpbEdmeC5saW5lU3R5bGUoNSAqIChpIC8gYWN0b3IudHJhaWwubGVuZ3RoKSwgYWN0b3IuY29sb3IsIGFscGhhKTtcbiAgICAgICAgdGhpcy50cmFpbEdmeC5saW5lQmV0d2VlbihwcmV2LngsIHByZXYueSwgY3Vyci54LCBjdXJyLnkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcHVibGlzaEhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZURhdGEoKTtcbiAgICBjb25zdCBzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QgPSB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBsZXZlbDogMSxcbiAgICAgIHRvdGFsTGV2ZWxzOiA2LFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBoaWdoU2NvcmU6IHNhdmUuaGlnaFNjb3JlLFxuICAgICAgbGl2ZXM6IDEsXG4gICAgICB0aW1lTGVmdDogNTUsXG4gICAgICBzY3JhbWJsZUFjdGl2ZTogZmFsc2UsXG4gICAgICBwdWNrc0RlbGl2ZXJlZDogMCxcbiAgICAgIHB1Y2tzVG90YWw6IDEsXG4gICAgICBwdWxzZXNVc2VkOiAwLFxuICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAsIHZ4OiAwLCB2eTogMCwgc3BlZWQ6IDAsIGFuZ2xlOiAwIH0sXG4gICAgICB1cGdyYWRlczogeyBneXJvczogMCwgc3RhYmlsaXplcnM6IDAsIG5venpsZXM6IDAgfSxcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHNuYXBzaG90LFxuICAgICAgc2ltOiAoKSA9PiB7fSxcbiAgICAgIHBhdXNlOiAoKSA9PiB0aGlzLnNjZW5lLnBhdXNlKCksXG4gICAgICByZXN1bWU6ICgpID0+IHRoaXMuc2NlbmUucmVzdW1lKCksXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHRoaXMubGF1bmNoR2FtZSgpLFxuICAgIH07XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLE1BQU0sY0FBYyxvQkFBSSxJQUFvQjtBQUM1QyxNQUFNLGNBQWM7QUFRcEIsTUFBTSxlQUF5QjtBQUFBLElBQzdCLFdBQVc7QUFBQSxJQUNYLFlBQVk7QUFBQSxJQUNaLE9BQU87QUFBQSxFQUNUO0FBRUEsTUFBSSxhQUF1QixFQUFFLEdBQUcsYUFBYTtBQUU3QyxXQUFTLGFBQWEsS0FBNEI7QUFDaEQsUUFBSTtBQUNGLGFBQU8sT0FBTyxhQUFhLFFBQVEsR0FBRztBQUFBLElBQ3hDLFFBQVE7QUFDTixhQUFPLFlBQVksSUFBSSxHQUFHLEtBQUs7QUFBQSxJQUNqQztBQUFBLEVBQ0Y7QUFFQSxXQUFTLGFBQWEsS0FBYSxLQUFtQjtBQUNwRCxnQkFBWSxJQUFJLEtBQUssR0FBRztBQUN4QixRQUFJO0FBQ0YsYUFBTyxhQUFhLFFBQVEsS0FBSyxHQUFHO0FBQUEsSUFDdEMsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBRU8sV0FBUyxjQUF3QjtBQUN0QyxXQUFPLEVBQUUsR0FBRyxXQUFXO0FBQUEsRUFDekI7QUFFQSxpQkFBc0Isa0JBQXFDO0FBQ3pELFFBQUk7QUFDRixVQUFJLE1BQXFCO0FBQ3pCLFlBQU0sWUFBWSxPQUFPLFlBQVk7QUFDckMsVUFBSSxXQUFXLFNBQVM7QUFDdEIsY0FBTSxVQUFVLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxNQUFNLFFBQVEsSUFBSSxHQUFHLEdBQUcsQ0FBQztBQUNuRixjQUFNLE1BQU0sUUFBUSxLQUFLLENBQUMsUUFBUSxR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Y0FBUSxLQUFLLE1BQU0sS0FBSyxJQUFJLEVBQUU7QUFDOUIsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFFBQVEsR0FBRyxRQUFRO0FBQ3pCLFlBQU0sV0FDSixDQUFDLEdBQUcsYUFDSixPQUFPLFVBQVUsZUFBQUMsUUFBTyxTQUFTLFNBQVMsVUFDMUMsT0FBTyxVQUFVLGVBQUFBLFFBQU8sU0FBUyxTQUFTLFVBQzFDLEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTztBQUNYLGdCQUFVLGVBQWUsWUFBWSxDQUFDO0FBQ3RDLFVBQUksVUFBVTtBQUNaLGNBQU0sSUFBSSxLQUFLLFNBQVM7QUFDeEIsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsaUJBQWUsT0FBc0I7QUFFbkMsU0FBSyxnQkFBZ0I7QUFHckIsUUFBSSxTQUFTLE9BQU8sT0FBTztBQUN6QixZQUFNLFFBQVEsS0FBSztBQUFBLFFBQ2pCLFNBQVMsTUFBTTtBQUFBLFFBQ2YsSUFBSSxRQUFRLENBQUMsWUFBWSxXQUFXLFNBQVMsR0FBRyxDQUFDO0FBQUEsTUFDbkQsQ0FBQztBQUFBLElBQ0g7QUFFQSxVQUFNLFNBQXVDO0FBQUEsTUFDM0MsTUFBTSxlQUFBQSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixPQUFPLE9BQU8sY0FBYztBQUFBLE1BQzVCLFFBQVEsT0FBTyxlQUFlO0FBQUEsTUFDOUIsaUJBQWlCO0FBQUEsTUFDakIsV0FBVztBQUFBLE1BQ1gsUUFBUTtBQUFBLFFBQ04sY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxNQUNWO0FBQUEsTUFDQSxXQUFXO0FBQUEsUUFDVCxVQUFVLENBQUMsU0FBc0I7QUFDL0IseUNBQStCLElBQUk7QUFDbkMsZUFBSyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ3ZELGNBQUUsZUFBZTtBQUFBLFVBQ25CLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFdBQVcsWUFBWSxTQUFTO0FBQUEsSUFDMUM7QUFFQSxRQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBQUEsRUFDeEI7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
