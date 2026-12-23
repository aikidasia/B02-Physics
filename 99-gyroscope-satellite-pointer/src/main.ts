import * as THREE from 'three';
import { AudioEngine } from './audio.js';
import {
  createInitialPhysics,
  generateSectorExoplanets,
  spawnDebris,
  stepPhysics,
} from './physics.js';
import { loadProgress, saveProgress } from './platform.js';
import type {
  DebrisObject,
  ExoplanetSpec,
  GameHandle,
  GameScreen,
  InputState,
  PhysicsState,
  UpgradeLevels,
} from './types.js';
import { GameUI } from './ui.js';
import { SpaceWorld } from './world.js';

// Seeded PRNG for deterministic debris simulation
function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

class GyroscopeGame {
  private world: SpaceWorld;
  private audio: AudioEngine;
  private ui: GameUI;

  private screen: GameScreen = 'title';
  private paused = false;
  private ready = false;

  private phys: PhysicsState = createInitialPhysics();
  private input: InputState = {
    wheelCCW: false,
    wheelCW: false,
    wingRetract: false,
    wingExtend: false,
    brake: false,
  };
  private keyInput: InputState = {
    wheelCCW: false,
    wheelCW: false,
    wingRetract: false,
    wingExtend: false,
    brake: false,
  };

  private score = 0;
  private bestScore = 0;
  private researchPoints = 0;
  private lives = 4;
  private maxLives = 4;
  private sector = 1;
  private catalogedTotal = 0;
  private upgrades: UpgradeLevels = { gyro: 1, actuators: 1, shield: 1 };

  private exoplanets: ExoplanetSpec[] = [];
  private currentTargetIdx = 0;
  private debris: DebrisObject[] = [];
  private debrisSpawnTimer = 3.2;
  private rng = makeRng(2026);

  // Slow-motion snap timer before opening spectra scan
  private focusTimer = 0;
  private alertTimer = 0;
  private alertMsg: string | null = null;
  private alertDanger = false;

  private timer = new THREE.Timer();
  private rafId = 0;

  constructor() {
    const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
    this.world = new SpaceWorld(canvas);
    this.audio = new AudioEngine(false);

    this.ui = new GameUI(
      {
        onStart: () => this.startNewGame(),
        onToggleMute: () => this.toggleMute(),
        onSpectraCapture: (val) => this.handleSpectraCapture(val),
        onBuyUpgrade: (key) => this.buyUpgrade(key),
        onNextSector: () => this.startNextSector(),
        onRestart: () => this.startNewGame(),
      },
      this.input
    );

    this.setupKeyboard();
    this.registerWindowHandle();
    this.boot();
  }

  private async boot(): Promise<void> {
    // Load saved mute/best score asynchronously without blocking boot
    loadProgress().then((saved) => {
      this.bestScore = saved.bestScore;
      this.audio.setMuted(saved.muted);
      this.ui.setMuteLabel(saved.muted);
    });

    // Generate preview exoplanets for the live title backdrop
    this.exoplanets = generateSectorExoplanets(1, this.phys.sunAngle);
    this.world.setExoplanets(this.exoplanets);

    await this.world.loadAssets();
    this.ready = true;
    this.ui.setReady();
    this.syncWindowState();

    this.timer.reset();
    this.loop(performance.now());
  }

  private setupKeyboard(): void {
    const unlockOnce = () => this.audio.unlock();
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
        if (this.ready) {
          e.preventDefault();
          this.startNewGame();
        }
        return;
      }

      if (this.screen === 'spectra') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.handleSpectraCapture(this.ui.getSpectraTuner());
        } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          this.keyInput.wheelCCW = true;
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          this.keyInput.wheelCW = true;
        }
        return;
      }

      if (this.screen === 'upgrade' && e.code === 'Enter') {
        e.preventDefault();
        this.startNextSector();
        return;
      }

      if (this.screen === 'gameover' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        this.startNewGame();
        return;
      }

      if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        e.preventDefault();
        this.keyInput.wheelCCW = true;
      } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        e.preventDefault();
        this.keyInput.wheelCW = true;
      } else if (e.code === 'KeyW' || e.code === 'ArrowUp') {
        e.preventDefault();
        this.keyInput.wingRetract = true;
      } else if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        e.preventDefault();
        this.keyInput.wingExtend = true;
      } else if (e.code === 'Space') {
        e.preventDefault();
        this.keyInput.brake = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keyInput.wheelCCW = false;
      else if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keyInput.wheelCW = false;
      else if (e.code === 'KeyW' || e.code === 'ArrowUp') this.keyInput.wingRetract = false;
      else if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keyInput.wingExtend = false;
      else if (e.code === 'Space') this.keyInput.brake = false;
    });
  }

  private pollGamepad(): InputState {
    const merged: InputState = {
      wheelCCW: this.input.wheelCCW || this.keyInput.wheelCCW,
      wheelCW: this.input.wheelCW || this.keyInput.wheelCW,
      wingRetract: this.input.wingRetract || this.keyInput.wingRetract,
      wingExtend: this.input.wingExtend || this.keyInput.wingExtend,
      brake: this.input.brake || this.keyInput.brake,
    };
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const pad of pads) {
        if (!pad) continue;
        const ax = pad.axes[0] ?? 0;
        const ay = pad.axes[1] ?? 0;
        if (ax < -0.25 || pad.buttons[14]?.pressed) merged.wheelCCW = true;
        if (ax > 0.25 || pad.buttons[15]?.pressed) merged.wheelCW = true;
        if (ay < -0.25 || pad.buttons[12]?.pressed) merged.wingRetract = true;
        if (ay > 0.25 || pad.buttons[13]?.pressed) merged.wingExtend = true;
        if (pad.buttons[0]?.pressed || pad.buttons[1]?.pressed) merged.brake = true;
      }
    } catch {
      // Ignore gamepad API restrictions
    }
    return merged;
  }

  private toggleMute(): void {
    this.audio.unlock();
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    this.ui.setMuteLabel(next);
    saveProgress({ bestScore: this.bestScore, bestSector: this.sector, muted: next });
  }

  private getCurrentTarget(): ExoplanetSpec | null {
    if (this.currentTargetIdx < this.exoplanets.length) {
      return this.exoplanets[this.currentTargetIdx];
    }
    return null;
  }

  private startNewGame(): void {
    this.audio.unlock();
    this.audio.play('ui_click');
    this.score = 0;
    this.researchPoints = 0;
    this.lives = this.maxLives;
    this.sector = 1;
    this.catalogedTotal = 0;
    this.upgrades = { gyro: 1, actuators: 1, shield: 1 };
    this.rng = makeRng(2026);
    this.setupSector(1);
    this.setScreen('playing');
  }

  private setupSector(sectorNum: number): void {
    this.sector = sectorNum;
    this.phys = createInitialPhysics();
    // Keep sun well clear of starting hullAngle (0) so player never spawns blinded
    this.phys.sunAngle = sectorNum === 1 ? 1.05 : (((sectorNum * 1.45 + 0.95) % (Math.PI * 1.4)) + 0.75);
    this.exoplanets = generateSectorExoplanets(sectorNum, this.phys.sunAngle);
    this.currentTargetIdx = 0;
    this.debris = [];
    this.debrisSpawnTimer = 3.0;
    this.world.setExoplanets(this.exoplanets);
    this.world.syncDebris(this.debris, 0);
  }

  private startNextSector(): void {
    this.audio.play('ui_click');
    this.setupSector(this.sector + 1);
    this.setScreen('playing');
  }

  private setScreen(next: GameScreen): void {
    this.screen = next;
    this.ui.setScreen(next);
    this.syncWindowState();
  }

  private showAlert(msg: string, danger: boolean, duration = 1.6): void {
    this.alertMsg = msg;
    this.alertDanger = danger;
    this.alertTimer = duration;
  }

  private handleSpectraCapture(tunerVal: number): void {
    if (this.screen !== 'spectra') return;
    const target = this.getCurrentTarget();
    if (!target) return;
    const nextBand = target.chemicals.find((c) => !c.captured);
    if (!nextBand) return;

    const err = Math.abs(tunerVal - nextBand.position);
    if (err <= 0.055) {
      nextBand.captured = true;
      this.ui.flashSpectraFeedback(true);
      this.score += 75;
      this.researchPoints += 35;

      const remaining = target.chemicals.some((c) => !c.captured);
      if (!remaining) {
        this.audio.play('scan_complete', 0.72);
        target.scanned = true;
        this.catalogedTotal += 1;
        this.score += 150 + this.sector * 25;
        this.researchPoints += 50;
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          saveProgress({
            bestScore: this.bestScore,
            bestSector: this.sector,
            muted: this.audio.isMuted(),
          });
        }

        // Advance to next exoplanet or open upgrade bay
        this.currentTargetIdx += 1;
        this.phys.lockProgress = 0;
        if (this.currentTargetIdx >= this.exoplanets.length) {
          this.ui.showUpgradeBay(
            this.sector,
            this.researchPoints,
            this.upgrades,
            this.lives,
            this.maxLives
          );
          this.setScreen('upgrade');
        } else {
          this.showAlert(`${target.name} CATALOGED · NEXT TARGET ACQUIRED`, false, 2.2);
          this.setScreen('playing');
        }
      } else {
        this.audio.play('scan_hit', 0.68);
      }
    } else {
      this.audio.play('scan_miss', 0.55);
      this.ui.flashSpectraFeedback(false);
    }
    this.syncWindowState();
  }

  private buyUpgrade(key: 'gyro' | 'actuators' | 'shield' | 'repair'): void {
    if (key === 'repair') {
      if (this.researchPoints >= 60 && this.lives < this.maxLives) {
        this.researchPoints -= 60;
        this.lives += 1;
        this.audio.play('upgrade_buy', 0.65);
      }
    } else {
      const lv = this.upgrades[key];
      const cost =
        key === 'gyro'
          ? 80 + (lv - 1) * 70
          : key === 'actuators'
          ? 70 + (lv - 1) * 65
          : 75 + (lv - 1) * 65;
      if (lv < 4 && this.researchPoints >= cost) {
        this.researchPoints -= cost;
        this.upgrades[key] = lv + 1;
        this.audio.play('upgrade_buy', 0.65);
      }
    }
    this.ui.showUpgradeBay(
      this.sector,
      this.researchPoints,
      this.upgrades,
      this.lives,
      this.maxLives
    );
    this.syncWindowState();
  }

  private stepSimulation(dt: number): void {
    if (this.alertTimer > 0) {
      this.alertTimer = Math.max(0, this.alertTimer - dt);
      if (this.alertTimer === 0) this.alertMsg = null;
    }

    const activeTarget = this.getCurrentTarget();

    if (this.screen === 'title') {
      // Gentle showcase rotation on title screen
      this.phys.wheelOmega = 5.5;
      this.phys.hullOmega = -0.22;
      this.phys.hullAngle += this.phys.hullOmega * dt;
      this.phys.wheelAngle += this.phys.wheelOmega * dt;
      this.phys.wingExtension = 0.55 + Math.sin(performance.now() * 0.0008) * 0.35;
      this.world.update(this.phys, activeTarget, 'title', dt);
      this.audio.updateMotors(0, false, false);
      return;
    }

    if (this.screen === 'playing') {
      const mergedInput = this.pollGamepad();

      // Spawn orbital micro-meteorite debris
      this.debrisSpawnTimer -= dt;
      if (this.debrisSpawnTimer <= 0) {
        this.debris.push(spawnDebris(this.sector, this.rng));
        const baseInterval = Math.max(2.1, 4.8 - this.sector * 0.35);
        this.debrisSpawnTimer = baseInterval + this.rng() * 1.4;
      }

      const res = stepPhysics(
        this.phys,
        mergedInput,
        this.upgrades,
        activeTarget,
        this.debris,
        dt
      );

      // Compact inactive debris
      if (this.debris.length > 16) {
        this.debris = this.debris.filter((d) => d.active);
      }

      this.world.syncDebris(this.debris, dt);
      this.audio.updateMotors(res.wheelNormSpeed, res.wingMoving, true);

      if (res.glareWarning) {
        this.audio.play('glare_alert', 0.45);
        this.showAlert('SOLAR GLARE — SLEW AWAY FROM STAR', false, 0.45);
      }

      if (res.debrisHit) {
        this.audio.play('debris_hit', 0.78);
        this.world.triggerDamageShake();
        this.lives = Math.max(0, this.lives - 1);
        this.showAlert('DEBRIS IMPACT — RETRACT WINGS TO DODGE', true, 2.0);
        if (this.lives <= 0) {
          this.ui.showGameOver(this.score, this.catalogedTotal, this.sector);
          this.setScreen('gameover');
          return;
        }
      }

      if (res.lockJustCompleted && activeTarget) {
        this.audio.play('lock_chime', 0.65);
        this.audio.play('slowmo_snap', 0.75);
        this.focusTimer = 1.15;
        // Stop hull rotation cleanly during slow-mo focus snap
        this.phys.hullOmega = 0;
        this.phys.wheelOmega = 0;
        this.phys.externalMomentum = 0;
        this.showAlert(`TARGET LOCKED // ${activeTarget.name}`, false, 1.2);
        this.setScreen('focus');
      }

      this.world.update(this.phys, activeTarget, 'playing', dt);
    } else if (this.screen === 'focus') {
      // Slow-motion snap while camera smoothly glides into close-up exoplanet focus shot!
      const slowDt = dt * 0.18;
      this.world.syncDebris(this.debris, slowDt);
      this.world.update(this.phys, activeTarget, 'focus', dt);
      this.audio.updateMotors(0, false, false);
      this.focusTimer -= dt;
      if (this.focusTimer <= 0) {
        this.setScreen('spectra');
      }
    } else if (this.screen === 'spectra') {
      // Allow keyboard A/D or Left/Right to tune the spectrometer smoothly
      const merged = this.pollGamepad();
      if (merged.wheelCCW) this.ui.nudgeSpectraTuner(-0.55 * dt);
      if (merged.wheelCW) this.ui.nudgeSpectraTuner(0.55 * dt);
      this.world.update(this.phys, activeTarget, 'spectra', dt);
      this.ui.renderSpectra(activeTarget, dt);
      this.audio.updateMotors(0, false, false);
    } else {
      // Upgrade or Game Over screen
      this.world.update(this.phys, activeTarget, 'playing', dt * 0.25);
      this.audio.updateMotors(0, false, false);
    }

    const sectorCataloged = this.exoplanets.filter((e) => e.scanned).length;
    this.ui.updateHud(
      this.phys,
      activeTarget,
      this.sector,
      sectorCataloged,
      this.exoplanets.length,
      this.researchPoints,
      this.lives,
      this.maxLives,
      this.alertMsg,
      this.alertDanger
    );
    this.syncWindowState();
  }

  private loop = (now: number): void => {
    this.rafId = requestAnimationFrame(this.loop);
    this.timer.update(now);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    if (!this.paused) {
      this.stepSimulation(dt);
    }
    this.world.render();
  };

  private syncWindowState(): void {
    if (!window.game) return;
    const wheelRPM = Math.round((this.phys.wheelOmega * 60) / (Math.PI * 2));
    window.game.state = {
      screen: this.screen,
      score: this.score,
      researchPoints: this.researchPoints,
      lives: this.lives,
      maxLives: this.maxLives,
      sector: this.sector,
      catalogedTotal: this.catalogedTotal,
      sectorCataloged: this.exoplanets.filter((e) => e.scanned).length,
      sectorTargetCount: this.exoplanets.length,
      player: {
        hullAngle: Number(this.phys.hullAngle.toFixed(4)),
        hullOmega: Number(this.phys.hullOmega.toFixed(4)),
        wheelRPM,
        momentOfInertia: Number(this.phys.momentOfInertia.toFixed(3)),
        wingExtension: Number(this.phys.wingExtension.toFixed(3)),
        lockProgress: Number(this.phys.lockProgress.toFixed(3)),
        glareIntensity: Number(this.phys.glareIntensity.toFixed(3)),
      },
      upgrades: { ...this.upgrades },
    };
  }

  private registerWindowHandle(): void {
    const handle: GameHandle = {
      state: {
        screen: 'title',
        score: 0,
        researchPoints: 0,
        lives: this.lives,
        maxLives: this.maxLives,
        sector: 1,
        catalogedTotal: 0,
        sectorCataloged: 0,
        sectorTargetCount: 1,
        player: {
          hullAngle: 0,
          hullOmega: 0,
          wheelRPM: 0,
          momentOfInertia: this.phys.momentOfInertia,
          wingExtension: this.phys.wingExtension,
          lockProgress: 0,
          glareIntensity: 0,
        },
        upgrades: { ...this.upgrades },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(stepDt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      aimAtCurrentTarget: () => {
        const t = this.getCurrentTarget();
        if (!t) return;
        this.phys.hullAngle = t.angle;
        this.phys.hullOmega = 0;
        this.phys.wheelOmega = 0;
        this.phys.externalMomentum = 0;
        this.phys.glareIntensity = 0;
        this.syncWindowState();
      },
      completeCurrentSpectra: () => {
        const t = this.getCurrentTarget();
        if (!t || this.screen !== 'spectra') return;
        for (const band of t.chemicals) {
          if (!band.captured) {
            this.handleSpectraCapture(band.position);
          }
        }
      },
    };
    window.game = handle;
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.world.dispose();
  }
}

new GyroscopeGame();
