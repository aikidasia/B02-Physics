import Phaser from 'phaser';
import { AudioManager } from '../audio';
import {
  AUTO_CHUTE_ALTITUDE,
  CORRIDOR_HALF_WIDTH,
  ControlInput,
  DropSim,
  START_ALTITUDE,
  getHullLimit,
} from '../physics';
import { loadSaveData, persistSaveData, registerAutoSave, triggerHaptic } from '../platform';
import {
  CHUTE_PRESETS,
  ChutePreset,
  DEFAULT_SAVE,
  DropConfig,
  GameScreen,
  HULL_UPGRADES,
  MassPreset,
  SaveData,
  THRUSTER_UPGRADES,
  WORLDS,
  WorldId,
  getAgencyRank,
} from '../types';
import { GameUI } from '../ui';

export class ObservatoryScene extends Phaser.Scene {
  private ui!: GameUI;
  private audio!: AudioManager;
  private sim!: DropSim;

  private save: SaveData = { ...DEFAULT_SAVE, completedWorlds: [] };
  private config: DropConfig = {
    worldId: 'earth',
    massPreset: 'medium',
    chutePreset: 'medium',
    hullLevel: 1,
    thrusterLevel: 1,
  };

  private screen: GameScreen = 'title';
  private sessionScore = 0;
  private streak = 0;
  private dropSeed = 101;
  private paused = false;

  // Visual objects
  private bgImage!: Phaser.GameObjects.Image;
  private padSprite!: Phaser.GameObjects.Image;
  private podSprite!: Phaser.GameObjects.Image;
  private canopySprite!: Phaser.GameObjects.Image;
  private sealSprite!: Phaser.GameObjects.Image;
  private sealBanner!: Phaser.GameObjects.Text;
  private vacuumCallout!: Phaser.GameObjects.Text;
  private rulerGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private debrisSprites: Map<number, Phaser.GameObjects.Image> = new Map();

  // Lightweight particle pool
  private particles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    size: number;
    color: number;
  }> = [];

  // Input state
  private keys!: {
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    p: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
    r: Phaser.Input.Keyboard.Key;
  };

  private touchInput: ControlInput = {
    left: false,
    right: false,
    thrust: false,
    deployChute: false,
  };

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private groundY = 580;
  private skyTopY = 86;
  private centerX = 640;
  private metersToPxX = 3.2;
  private accumulator = 0;
  private titleBobTime = 0;
  private unsubscribeAutoSave: (() => void) | null = null;
  private boundResize: ((gameSize: Phaser.Structs.Size) => void) | null = null;

  constructor() {
    super({ key: 'ObservatoryScene' });
  }

  public preload(): void {
    this.load.image('bg_moon', 'assets/backgrounds/bg_moon.png');
    this.load.image('bg_mars', 'assets/backgrounds/bg_mars.png');
    this.load.image('bg_earth', 'assets/backgrounds/bg_earth.png');
    this.load.image('pod', 'assets/sprites/pod.png');
    this.load.image('canopy', 'assets/sprites/canopy.png');
    this.load.image('debris', 'assets/sprites/debris.png');
    this.load.image('pad', 'assets/sprites/pad.png');
    this.load.image('seal', 'assets/sprites/seal.png');
  }

  public create(): void {
    // Reset per-run state cleanly
    this.screen = 'title';
    this.sessionScore = 0;
    this.streak = 0;
    this.paused = false;
    this.accumulator = 0;
    this.titleBobTime = 0;
    this.particles = [];
    this.debrisSprites.clear();

    this.audio = new AudioManager(false);
    this.audio.init();

    this.sim = new DropSim(this.config, this.dropSeed);

    // Build visual scene layers
    this.bgImage = this.add.image(0, 0, WORLDS[this.config.worldId].bgKey).setOrigin(0.5, 0.8);
    this.rulerGfx = this.add.graphics().setDepth(5);
    this.padSprite = this.add.image(0, 0, 'pad').setOrigin(0.5, 0.72).setDepth(6);
    this.fxGfx = this.add.graphics().setDepth(8);

    this.canopySprite = this.add.image(0, 0, 'canopy').setOrigin(0.5, 0.96).setDepth(9).setVisible(false);
    this.podSprite = this.add.image(0, 0, 'pod').setOrigin(0.5, 0.82).setDepth(10);

    this.vacuumCallout = this.add
      .text(0, 0, 'VACUUM: 0 DRAG!', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '15px',
        color: '#fbbf24',
        backgroundColor: 'rgba(9, 16, 29, 0.86)',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setDepth(14)
      .setVisible(false);

    this.sealSprite = this.add.image(0, 0, 'seal').setOrigin(0.5, 0.5).setDepth(20).setVisible(false);
    this.sealBanner = this.add
      .text(0, 0, 'AGENCY APPROVED', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '20px',
        color: '#fde68a',
        stroke: '#09101d',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0)
      .setDepth(21)
      .setVisible(false);

    // Keyboard bindings
    if (this.input.keyboard) {
      this.keys = {
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        p: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.P),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        enter: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
        r: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R),
      };
    }

    // Initialize UI
    this.ui = new GameUI({
      onStartGame: () => this.enterPrep(),
      onSelectWorld: (w) => this.selectWorld(w),
      onSelectMass: (m) => this.selectMass(m),
      onSelectChute: (c) => this.selectChute(c),
      onUpgradeHull: () => this.upgradeHull(),
      onUpgradeThruster: () => this.upgradeThruster(),
      onLaunchDrop: () => this.launchDrop(),
      onAbortToPrep: () => this.enterPrep(),
      onRetryDrop: () => this.launchDrop(),
      onToggleMute: () => this.toggleMute(),
      onTouchControl: (ctrl, active) => {
        this.audio.unlock();
        if (ctrl === 'chute') this.touchInput.deployChute = active;
        else this.touchInput[ctrl] = active;
      },
    });

    this.ui.setScreen('title');
    this.ui.updateHeader(this.sessionScore, this.streak, this.save);
    this.ui.updatePrep(this.config, this.save);

    // Responsive layout
    this.layout(this.scale.width, this.scale.height);
    this.boundResize = (size: Phaser.Structs.Size) => {
      this.layout(size.width, size.height);
    };
    this.scale.on('resize', this.boundResize);

    // Hydrate saved state asynchronously without blocking initial render
    void loadSaveData().then((loaded) => {
      this.save = loaded;
      this.config.hullLevel = loaded.hullLevel;
      this.config.thrusterLevel = loaded.thrusterLevel;
      this.audio.setMuted(loaded.muted);
      this.ui.updateMuteButton(loaded.muted);
      this.ui.updateHeader(this.sessionScore, this.streak, this.save);
      this.ui.updatePrep(this.config, this.save);
    });

    this.unsubscribeAutoSave = registerAutoSave(() => this.save);

    this.events.once('shutdown', () => {
      if (this.boundResize) {
        this.scale.off('resize', this.boundResize);
        this.boundResize = null;
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
      this.audio.setThruster(false);
    });

    // Register deterministic window.game handle
    this.registerWindowHandle();
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: 'title',
        score: 0,
        lives: 3,
        streak: 0,
        credits: 0,
        world: this.config.worldId,
        player: {
          x: 0,
          altitude: START_ALTITUDE,
          vx: 0,
          vy: 0,
          fuel: 1,
          chuteState: 'stowed',
          outcome: 'flying',
        },
      },
      sim: (seconds: number) => {
        if (this.screen === 'prep') {
          this.launchDrop();
        }
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.renderScene();
      },
      pause: () => {
        this.paused = true;
        this.audio.setThruster(false);
      },
      resume: () => {
        this.paused = false;
      },
      launchDrop: () => this.launchDrop(),
      selectWorld: (w: WorldId) => this.selectWorld(w),
    };

    this.syncWindowState();
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const st = window.game.state;
    st.screen = this.screen === 'title' ? 'title' : 'playing';
    st.score = this.sessionScore;
    st.streak = this.streak;
    st.credits = this.save.credits;
    st.world = this.config.worldId;
    st.player = {
      x: Number(this.sim.x.toFixed(2)),
      altitude: Number(this.sim.altitude.toFixed(2)),
      vx: Number(this.sim.vx.toFixed(2)),
      vy: Number(this.sim.vy.toFixed(2)),
      fuel: Number(this.sim.fuel.toFixed(2)),
      chuteState: this.sim.chuteState,
      outcome: this.sim.outcome,
    };
  }

  private layout(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(300, h);
    this.groundY = Math.round(this.viewH * 0.89);
    this.skyTopY = Math.round(Math.max(58, this.viewH * 0.13));

    // Shift drop corridor slightly left on desktop when prep panel or telemetry HUD is docked right
    const isWide = this.viewW >= 780;
    this.centerX = isWide ? Math.round(this.viewW * 0.42) : Math.round(this.viewW * 0.46);
    const usableHalfW = Math.max(120, Math.min(this.centerX - 48, this.viewW * 0.38));
    this.metersToPxX = usableHalfW / CORRIDOR_HALF_WIDTH;

    // Cover-scale planetary background anchored at bottom edge so terrain frames cleanly with zero top gap
    const bgW = this.bgImage.width || 2048;
    const bgH = this.bgImage.height || 1024;
    const scale = Math.max(this.viewW / bgW, (this.viewH * 1.06) / bgH);
    this.bgImage.setOrigin(0.5, 1.0);
    this.bgImage.setScale(scale);
    this.bgImage.setPosition(this.viewW * 0.5, this.viewH);

    // Landing pad sized to match world's padHalfWidth, feet planted on groundY
    const world = WORLDS[this.config.worldId];
    const padPxWidth = Math.max(96, world.padHalfWidth * 2 * this.metersToPxX * 1.35);
    const padScale = padPxWidth / 384; // body deck width in 512x128 texture is 384px
    this.padSprite.setOrigin(0.5, 0.88);
    this.padSprite.setScale(padScale);
    this.padSprite.setPosition(this.centerX, this.groundY + 12);

    // Pod scale
    const podScale = Math.max(0.18, Math.min(0.32, this.viewH / 2350));
    this.podSprite.setScale(podScale);

    // Seal position (left-center so it doesn't collide with right-docked result card)
    const sealX = this.viewW >= 720 ? this.viewW * 0.30 : this.viewW * 0.5;
    const sealY = this.viewW >= 720 ? this.viewH * 0.46 : this.viewH * 0.24;
    this.sealSprite.setPosition(sealX, sealY);
    this.sealBanner.setPosition(sealX, sealY + Math.min(115, this.viewH * 0.19));

    this.renderScene();
  }

  private enterPrep(): void {
    this.audio.unlock();
    this.audio.play('ui_click');
    this.audio.setThruster(false);
    this.screen = 'prep';
    this.sealSprite.setVisible(false);
    this.sealBanner.setVisible(false);
    this.vacuumCallout.setVisible(false);
    this.clearDebrisSprites();
    this.sim.reset(this.config, this.dropSeed);
    this.ui.setScreen('prep');
    this.ui.updatePrep(this.config, this.save);
    this.ui.updateHeader(this.sessionScore, this.streak, this.save);
    this.layout(this.viewW, this.viewH);
    this.syncWindowState();
  }

  public selectWorld(worldId: WorldId): void {
    this.audio.unlock();
    this.audio.play('ui_click');
    this.config.worldId = worldId;
    this.bgImage.setTexture(WORLDS[worldId].bgKey);
    this.sim.reset(this.config, this.dropSeed);
    this.ui.updatePrep(this.config, this.save);
    this.layout(this.viewW, this.viewH);
    this.syncWindowState();
  }

  private selectMass(mass: MassPreset): void {
    this.audio.unlock();
    this.audio.play('ui_click');
    this.config.massPreset = mass;
    this.ui.updatePrep(this.config, this.save);
  }

  private selectChute(chute: ChutePreset): void {
    this.audio.unlock();
    this.audio.play('ui_click');
    this.config.chutePreset = chute;
    this.ui.updatePrep(this.config, this.save);
  }

  private upgradeHull(): void {
    this.audio.unlock();
    const next = HULL_UPGRADES[this.save.hullLevel];
    if (!next || this.save.credits < next.cost) return;
    this.save.credits -= next.cost;
    this.save.hullLevel = next.level;
    this.config.hullLevel = next.level;
    this.audio.play('seal');
    this.ui.updatePrep(this.config, this.save);
    void persistSaveData(this.save);
  }

  private upgradeThruster(): void {
    this.audio.unlock();
    const next = THRUSTER_UPGRADES[this.save.thrusterLevel];
    if (!next || this.save.credits < next.cost) return;
    this.save.credits -= next.cost;
    this.save.thrusterLevel = next.level;
    this.config.thrusterLevel = next.level;
    this.audio.play('seal');
    this.ui.updatePrep(this.config, this.save);
    void persistSaveData(this.save);
  }

  private toggleMute(): void {
    this.audio.unlock();
    const nextMuted = !this.audio.isMuted();
    this.audio.setMuted(nextMuted);
    this.save.muted = nextMuted;
    this.ui.updateMuteButton(nextMuted);
    void persistSaveData(this.save);
  }

  public launchDrop(): void {
    this.audio.unlock();
    this.audio.play('launch');
    this.dropSeed = (this.dropSeed + 7919) % 100000;
    this.config.hullLevel = this.save.hullLevel;
    this.config.thrusterLevel = this.save.thrusterLevel;
    this.sim.reset(this.config, this.dropSeed);
    this.screen = 'playing';
    this.particles = [];
    this.sealSprite.setVisible(false);
    this.sealBanner.setVisible(false);
    this.vacuumCallout.setVisible(false);
    this.touchInput = { left: false, right: false, thrust: false, deployChute: false };
    this.syncDebrisSprites();
    this.ui.setScreen('playing');
    this.ui.updateTelemetry(this.sim);
    this.layout(this.viewW, this.viewH);
    this.syncWindowState();
  }

  private clearDebrisSprites(): void {
    this.debrisSprites.forEach((s) => s.destroy());
    this.debrisSprites.clear();
  }

  private syncDebrisSprites(): void {
    this.clearDebrisSprites();
    const debrisScale = Math.max(0.14, Math.min(0.24, this.viewH / 3200));
    for (const d of this.sim.debris) {
      const sprite = this.add.image(0, 0, 'debris').setScale(debrisScale).setDepth(9);
      this.debrisSprites.set(Math.abs(d.id), sprite);
    }
  }

  private readInput(): ControlInput {
    let gpLeft = false;
    let gpRight = false;
    let gpThrust = false;
    let gpChute = false;

    try {
      const pads = navigator.getGamepads?.();
      const pad = pads?.[0];
      if (pad) {
        if ((pad.axes[0] ?? 0) < -0.3 || pad.buttons[14]?.pressed) gpLeft = true;
        if ((pad.axes[0] ?? 0) > 0.3 || pad.buttons[15]?.pressed) gpRight = true;
        if (pad.buttons[0]?.pressed || pad.buttons[7]?.pressed) gpThrust = true;
        if (pad.buttons[2]?.pressed || pad.buttons[3]?.pressed) gpChute = true;
      }
    } catch {
      // ignore gamepad security restrictions
    }

    const kb = this.keys;
    return {
      left: Boolean(this.touchInput.left || gpLeft || kb?.left.isDown || kb?.a.isDown),
      right: Boolean(this.touchInput.right || gpRight || kb?.right.isDown || kb?.d.isDown),
      thrust: Boolean(this.touchInput.thrust || gpThrust || kb?.space.isDown || kb?.w.isDown || kb?.up.isDown),
      deployChute: Boolean(this.touchInput.deployChute || gpChute || kb?.p.isDown || kb?.s.isDown || kb?.down.isDown),
    };
  }

  public update(_time: number, deltaMs: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, deltaMs / 1000);

    // Quick keyboard shortcuts on prep/result screens
    if (this.screen === 'prep' && this.keys && Phaser.Input.Keyboard.JustDown(this.keys.enter)) {
      this.launchDrop();
      return;
    }
    if (this.screen === 'result' && this.keys && (Phaser.Input.Keyboard.JustDown(this.keys.r) || Phaser.Input.Keyboard.JustDown(this.keys.enter))) {
      this.launchDrop();
      return;
    }

    if (this.screen === 'playing') {
      this.accumulator += dt;
      const fixedDt = 1 / 60;
      while (this.accumulator >= fixedDt) {
        this.stepSimulation(fixedDt);
        this.accumulator -= fixedDt;
      }
      this.ui.updateTelemetry(this.sim);
    } else {
      this.titleBobTime += dt;
      this.audio.setThruster(false);
    }

    this.updateParticles(dt);
    this.renderScene();
    this.syncWindowState();
  }

  private stepSimulation(dt: number): void {
    if (this.screen !== 'playing') return;
    const input = this.readInput();
    const events = this.sim.step(dt, input, this.streak);

    this.audio.setThruster(this.sim.thrusting);

    // Spawn thruster exhaust particles
    if (this.sim.thrusting) {
      const podPx = this.worldToScreen(this.sim.x, this.sim.altitude);
      for (let i = 0; i < 2; i++) {
        this.particles.push({
          x: podPx.x + (Math.random() - 0.5) * 12,
          y: podPx.y + 4,
          vx: (Math.random() - 0.5) * 35,
          vy: 110 + Math.random() * 80,
          life: 0.28,
          maxLife: 0.28,
          size: 4 + Math.random() * 4,
          color: Math.random() > 0.4 ? 0xf59e0b : 0x38bdf8,
        });
      }
    }

    // Lateral RCS puffs
    if (this.sim.lateralDir !== 0 && this.sim.outcome === 'flying') {
      const podPx = this.worldToScreen(this.sim.x, this.sim.altitude);
      this.particles.push({
        x: podPx.x - this.sim.lateralDir * 16,
        y: podPx.y - 20,
        vx: -this.sim.lateralDir * (60 + Math.random() * 30),
        vy: (Math.random() - 0.5) * 20,
        life: 0.18,
        maxLife: 0.18,
        size: 3,
        color: 0xe0f2fe,
      });
    }

    for (const ev of events) {
      if (ev.type === 'chute_deploy') {
        this.audio.play('chute');
        triggerHaptic(18);
      } else if (ev.type === 'chute_vacuum') {
        this.audio.play('chute');
        this.vacuumCallout.setVisible(true);
      } else if (ev.type === 'debris_graze') {
        this.audio.play('debris');
      } else if (ev.type === 'debris_hit') {
        this.audio.play('impact_hard');
        this.cameras.main.shake(180, 0.008);
        triggerHaptic(35);
        const podPx = this.worldToScreen(this.sim.x, this.sim.altitude);
        this.spawnBurst(podPx.x, podPx.y - 16, 0xfbbf24, 14);
      } else if (ev.type === 'impact_soft') {
        this.audio.play('impact_soft');
        triggerHaptic(22);
        const podPx = this.worldToScreen(this.sim.x, 0);
        this.spawnBurst(podPx.x, podPx.y, WORLDS[this.config.worldId].dustColor, 16);
      } else if (ev.type === 'impact_hard') {
        this.audio.play('impact_hard');
        this.cameras.main.shake(220, 0.012);
        triggerHaptic(45);
        const podPx = this.worldToScreen(this.sim.x, 0);
        this.spawnBurst(podPx.x, podPx.y, 0xef4444, 18);
        this.spawnBurst(podPx.x, podPx.y, WORLDS[this.config.worldId].dustColor, 12);
      } else if (ev.type === 'finished' && this.sim.result) {
        this.finishDrop();
      }
    }
  }

  private finishDrop(): void {
    const res = this.sim.result;
    if (!res) return;
    this.audio.setThruster(false);
    this.screen = 'result';

    if (res.outcome === 'success') {
      this.streak += 1;
      this.sessionScore += res.totalScore;
      this.save.bestStreak = Math.max(this.save.bestStreak, this.streak);
      this.save.highScore = Math.max(this.save.highScore, this.sessionScore);
      if (!this.save.completedWorlds.includes(this.config.worldId)) {
        this.save.completedWorlds.push(this.config.worldId);
      }
      this.triggerAgencySealSlam();
    } else {
      this.streak = 0;
    }

    this.save.credits += res.creditsEarned;
    void persistSaveData(this.save);

    this.ui.updateHeader(this.sessionScore, this.streak, this.save);
    this.ui.showResult(res, this.streak);
    this.syncWindowState();
  }

  private triggerAgencySealSlam(): void {
    this.audio.play('seal');
    this.cameras.main.shake(140, 0.009);
    triggerHaptic(30);

    const burstX = this.viewW >= 720 ? this.viewW * 0.30 : this.viewW * 0.5;
    const burstY = this.viewW >= 720 ? this.viewH * 0.46 : this.viewH * 0.30;
    this.spawnBurst(burstX, burstY, 0x38bdf8, 20);
    this.spawnBurst(burstX, burstY, 0xfbbf24, 16);
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        size: 3 + Math.random() * 4,
        color,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
    }
  }

  private worldToScreen(xMeters: number, altMeters: number): { x: number; y: number } {
    const px = this.centerX + xMeters * this.metersToPxX;
    const normAlt = Math.max(0, Math.min(1, altMeters / START_ALTITUDE));
    const py = this.groundY - normAlt * (this.groundY - this.skyTopY);
    return { x: px, y: py };
  }

  private renderScene(): void {
    const world = WORLDS[this.config.worldId];

    // Subtle vertical parallax on background during descent
    const normAlt = this.screen === 'playing' ? this.sim.altitude / START_ALTITUDE : 1;
    this.bgImage.setY(this.viewH + (1 - normAlt) * 8);

    // Draw cross-section altimeter ruler & landing zone corridor guides
    this.rulerGfx.clear();

    // Vertical ruler line on left
    const rulerX = 24;
    this.rulerGfx.lineStyle(1.5, 0x38bdf8, 0.42);
    this.rulerGfx.lineBetween(rulerX, this.skyTopY, rulerX, this.groundY);

    for (let alt = 0; alt <= START_ALTITUDE; alt += 60) {
      const pt = this.worldToScreen(0, alt);
      this.rulerGfx.lineStyle(1.5, 0x38bdf8, 0.55);
      this.rulerGfx.lineBetween(rulerX - 6, pt.y, rulerX + 6, pt.y);
    }

    // Auto-chute altitude dashed reference line
    if (CHUTE_PRESETS[this.config.chutePreset].area > 0 && world.airDensity > 0) {
      const chuteY = this.worldToScreen(0, AUTO_CHUTE_ALTITUDE).y;
      this.rulerGfx.lineStyle(1.5, 0xf59e0b, 0.42);
      for (let x = rulerX + 12; x < this.centerX + CORRIDOR_HALF_WIDTH * this.metersToPxX; x += 18) {
        this.rulerGfx.lineBetween(x, chuteY, x + 9, chuteY);
      }
    }

    // Illuminated landing corridor guide beams above the pad
    const padHalfPx = world.padHalfWidth * this.metersToPxX;
    this.rulerGfx.lineStyle(1.5, 0x22c55e, 0.35);
    this.rulerGfx.lineBetween(this.centerX - padHalfPx, this.groundY - 4, this.centerX - padHalfPx, this.groundY - 72);
    this.rulerGfx.lineBetween(this.centerX + padHalfPx, this.groundY - 4, this.centerX + padHalfPx, this.groundY - 72);

    // Pod position
    const podPos =
      this.screen === 'playing' || this.screen === 'result'
        ? this.worldToScreen(this.sim.x, this.sim.altitude)
        : {
            x: this.centerX,
            y: this.skyTopY + 34 + Math.sin(this.titleBobTime * 2.2) * 8,
          };

    this.podSprite.setPosition(podPos.x, podPos.y);
    this.podSprite.setRotation(this.screen === 'playing' || this.screen === 'result' ? this.sim.angle : Math.sin(this.titleBobTime * 1.4) * 0.04);

    // Pod altitude marker on ruler
    this.rulerGfx.fillStyle(0xf59e0b, 0.95);
    this.rulerGfx.fillTriangle(rulerX + 10, podPos.y, rulerX + 20, podPos.y - 5, rulerX + 20, podPos.y + 5);

    // Parachute canopy
    const chutePreset = CHUTE_PRESETS[this.config.chutePreset];
    if (
      this.screen === 'playing' &&
      chutePreset.area > 0 &&
      this.sim.chuteState !== 'stowed'
    ) {
      const baseScale = this.podSprite.scale * 1.35 * chutePreset.scale;
      const bloom = Math.max(0.15, this.sim.chuteDeployProgress);
      this.canopySprite.setVisible(true);
      this.canopySprite.setPosition(podPos.x, podPos.y - this.podSprite.displayHeight * 0.72);
      if (this.sim.chuteState === 'limp_vacuum') {
        // Droopy limp canopy in Moon vacuum!
        this.canopySprite.setScale(baseScale * 0.45 * bloom, baseScale * 0.85 * bloom);
        this.canopySprite.setRotation(0.85 + Math.sin(this.sim.elapsedTime * 5) * 0.12);
        this.canopySprite.setAlpha(0.75);
        this.vacuumCallout.setPosition(podPos.x, podPos.y - this.podSprite.displayHeight * 1.55);
      } else {
        this.canopySprite.setScale(baseScale * bloom, baseScale * (0.75 + 0.25 * bloom));
        this.canopySprite.setRotation(this.sim.angle * 0.7 + Math.sin(this.sim.elapsedTime * 3.5) * 0.04);
        this.canopySprite.setAlpha(this.sim.chuteState === 'damaged' ? 0.65 : 1);
      }
    } else {
      this.canopySprite.setVisible(false);
    }

    // Render debris & warning trajectories
    this.fxGfx.clear();

    // Retro-thruster flame cone
    if (this.screen === 'playing' && this.sim.thrusting) {
      const flameLen = 24 + Math.random() * 18;
      this.fxGfx.fillStyle(0xf59e0b, 0.88);
      this.fxGfx.fillTriangle(
        podPos.x - 10,
        podPos.y - 2,
        podPos.x + 10,
        podPos.y - 2,
        podPos.x,
        podPos.y + flameLen,
      );
      this.fxGfx.fillStyle(0x38bdf8, 0.92);
      this.fxGfx.fillTriangle(
        podPos.x - 5,
        podPos.y - 2,
        podPos.x + 5,
        podPos.y - 2,
        podPos.x,
        podPos.y + flameLen * 0.62,
      );
    }

    // Moon Vacuum Equivalence mini telemetry indicator (feather & boulder falling side by side!)
    if (this.screen === 'playing' && world.airDensity === 0 && this.sim.outcome === 'flying') {
      const refX = rulerX + 38;
      const refY = podPos.y;
      this.fxGfx.fillStyle(0x94a3b8, 0.9);
      this.fxGfx.fillCircle(refX, refY, 5); // boulder
      this.fxGfx.fillStyle(0xe0f2fe, 0.9);
      this.fxGfx.fillEllipse(refX + 14, refY, 10, 4); // feather at exact same y!
    }

    if (this.screen === 'playing') {
      for (const d of this.sim.debris) {
        const sprite = this.debrisSprites.get(Math.abs(d.id));
        if (!sprite) continue;
        const pos = this.worldToScreen(d.x, d.altitude);
        sprite.setPosition(pos.x, pos.y).setRotation(d.angle).setVisible(!d.hit && d.altitude > 6);
        // Subtle hazard trajectory hint ahead of debris
        if (!d.hit && d.altitude > 10 && Math.abs(d.altitude - this.sim.altitude) < 95) {
          this.fxGfx.lineStyle(1.5, 0xef4444, 0.35);
          this.fxGfx.lineBetween(pos.x, pos.y, pos.x + d.vx * 1.4, pos.y + d.vy * 1.4);
        }
      }
    }

    // Draw particles
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      this.fxGfx.fillStyle(p.color, alpha);
      this.fxGfx.fillCircle(p.x, p.y, p.size * alpha);
    }

    // Highlight safe vs unsafe speed ring under pod near ground
    if (this.screen === 'playing' && this.sim.altitude < 95 && this.sim.outcome === 'flying') {
      const hullLimit = getHullLimit(this.config.hullLevel);
      const safe = this.sim.vy <= hullLimit;
      const onPad = Math.abs(this.sim.x) <= world.padHalfWidth;
      const ringColor = safe && onPad ? 0x22c55e : safe ? 0xf59e0b : 0xef4444;
      this.fxGfx.lineStyle(2, ringColor, 0.65);
      this.fxGfx.strokeEllipse(podPos.x, this.groundY, 34, 9);
    }
  }
}
