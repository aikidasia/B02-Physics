import Phaser from 'phaser';
import {
  MAX_WAVELENGTH_NM,
  METAL_MAP,
  METALS,
  MIN_WAVELENGTH_NM,
  isAboveThreshold,
  kineticEnergyEv,
  photonEnergyEv,
  wavelengthToColor,
} from '../physics';
import { labAudio } from '../audio';
import { loadBestScore, saveBestScore } from '../platform';
import { FlareState, GameScreen, LabSnapshot, MetalId } from '../types';

interface PhotonPacket {
  t: number; // 0 (prism nozzle) -> 1 (emitter plate)
  laneOffset: number; // -1..1 vertical spread on plate
  wavelengthNm: number;
  colorHex: number;
  phase: number;
}

interface ElectronSpark {
  x: number; // normalized 0 (emitter) -> 1 (collector)
  yNorm: number; // -1..1 vertical offset within plate
  vyNorm: number;
  speedNorm: number; // normalized gap units per second
  keEv: number;
  trail: number; // trail length in px
}

interface ImpactBurst {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  radius: number;
}

interface DebrisItem {
  id: number;
  sprite: Phaser.GameObjects.Image;
  xNorm: number; // 1.08 (right entry) -> 0.06 (impact zone)
  yNorm: number; // 0.16..0.78 within orbital viewport
  speedNorm: number;
  rotSpeed: number;
  scaleBase: number;
  points: number;
  textureKey: string;
}

interface LaserBeamFx {
  targetX: number;
  targetY: number;
  life: number;
  maxLife: number;
}

interface FloatingScore {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
}

interface LayoutRects {
  width: number;
  height: number;
  topHudH: number;
  dockH: number;
  orbitalTop: number;
  orbitalH: number;
  chamberTop: number;
  chamberBottom: number;
  chamberLeft: number;
  chamberRight: number;
  chamberMidY: number;
  prismX: number;
  prismY: number;
  nozzleX: number;
  nozzleY: number;
  emitterX: number;
  collectorX: number;
  plateTopY: number;
  plateH: number;
  turretX: number;
  turretY: number;
}

export class LabScene extends Phaser.Scene {
  private screen: GameScreen = 'title';
  private score = 0;
  private bestScore = 0;
  private lives = 3;
  private cleared = 0;
  private combo = 0;
  private paused = false;

  // Player controls
  private metalId: MetalId = 'Na';
  private wavelengthNm = 450;
  private intensityPct = 65;

  // Lab physics state
  private chargePct = 0;
  private wasChargeReady = false;
  private plateTempPct = 18;
  private overheated = false;
  private overheatCooldown = 0;

  // Solar flare state machine
  private flareState: FlareState = 'calm';
  private flareTimer = 17;

  // Simulation entities
  private photons: PhotonPacket[] = [];
  private electrons: ElectronSpark[] = [];
  private sparks: ImpactBurst[] = [];
  private debris: DebrisItem[] = [];
  private lasers: LaserBeamFx[] = [];
  private popups: FloatingScore[] = [];

  private photonSpawnAcc = 0;
  private debrisSpawnTimer = 1.2;
  private nextDebrisId = 1;
  private elapsed = 0;
  private chargeAlertFlash = 0;
  private shieldHitFlash = 0;

  // Phaser display objects
  private bgEarth!: Phaser.GameObjects.Image;
  private prismSprite!: Phaser.GameObjects.Image;
  private gfxOrbital!: Phaser.GameObjects.Graphics;
  private gfxChamber!: Phaser.GameObjects.Graphics;
  private gfxFx!: Phaser.GameObjects.Graphics;
  private gfxGlitch!: Phaser.GameObjects.Graphics;

  private txtEmitterLabel!: Phaser.GameObjects.Text;
  private txtEmitterPhi!: Phaser.GameObjects.Text;
  private txtCollectorLabel!: Phaser.GameObjects.Text;
  private txtChamberStatus!: Phaser.GameObjects.Text;
  private txtOrbitalLabel!: Phaser.GameObjects.Text;

  private layout!: LayoutRects;
  private onStateChange?: (snap: LabSnapshot) => void;
  private lastUiEmit = 0;
  private gpCooldown = 0;

  constructor() {
    super({ key: 'LabScene' });
  }

  public setStateListener(cb: (snap: LabSnapshot) => void): void {
    this.onStateChange = cb;
    cb(this.getSnapshot());
  }

  public preload(): void {
    this.load.image('orbital_earth', 'assets/backgrounds/orbital_earth.png');
    this.load.image('prism_emitter', 'assets/sprites/prism_emitter.png');
    this.load.image('debris_sat', 'assets/sprites/debris_sat.png');
    this.load.image('debris_panel', 'assets/sprites/debris_panel.png');
    this.load.image('debris_tank', 'assets/sprites/debris_tank.png');
  }

  public init(): void {
    this.screen = 'title';
    this.score = 0;
    this.lives = 3;
    this.cleared = 0;
    this.combo = 0;
    this.paused = false;
    this.metalId = 'Na';
    this.wavelengthNm = 450;
    this.intensityPct = 65;
    this.chargePct = 0;
    this.wasChargeReady = false;
    this.plateTempPct = 18;
    this.overheated = false;
    this.overheatCooldown = 0;
    this.flareState = 'calm';
    this.flareTimer = 17;
    this.photons = [];
    this.electrons = [];
    this.sparks = [];
    this.debris = [];
    this.lasers = [];
    this.popups = [];
    this.photonSpawnAcc = 0;
    this.debrisSpawnTimer = 1.0;
    this.elapsed = 0;
    this.chargeAlertFlash = 0;
    this.shieldHitFlash = 0;
  }

  public create(): void {
    void loadBestScore().then((val) => {
      if (val > this.bestScore) {
        this.bestScore = val;
        this.emitState();
      }
    });

    this.bgEarth = this.add.image(0, 0, 'orbital_earth').setOrigin(0.5, 0.5).setDepth(0);
    this.gfxOrbital = this.add.graphics().setDepth(2);
    this.gfxChamber = this.add.graphics().setDepth(5);

    this.prismSprite = this.add.image(0, 0, 'prism_emitter').setOrigin(0.5, 0.5).setDepth(7);

    this.gfxFx = this.add.graphics().setDepth(9);
    this.gfxGlitch = this.add.graphics().setDepth(15);

    this.txtOrbitalLabel = this.add
      .text(0, 0, 'ORBITAL CORRIDOR · LEO-420KM', {
        fontFamily: 'Space Mono, monospace',
        fontSize: '11px',
        color: '#89c4e8',
        backgroundColor: 'rgba(5, 12, 24, 0.65)',
        padding: { x: 6, y: 2 },
      })
      .setDepth(6);

    this.txtEmitterLabel = this.add
      .text(0, 0, 'Na', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#040a14',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(10);

    this.txtEmitterPhi = this.add
      .text(0, 0, 'φ = 2.28 eV', {
        fontFamily: 'Space Mono, monospace',
        fontSize: '11px',
        color: '#8eeeff',
        backgroundColor: 'rgba(4, 10, 22, 0.78)',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5, 0)
      .setDepth(10);

    this.txtCollectorLabel = this.add
      .text(0, 0, 'ANODE', {
        fontFamily: 'Space Mono, monospace',
        fontSize: '11px',
        color: '#8eeeff',
        backgroundColor: 'rgba(4, 10, 22, 0.78)',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5, 0)
      .setDepth(10);

    this.txtChamberStatus = this.add
      .text(0, 0, 'EMITTING · KE = 0.48 eV', {
        fontFamily: 'Space Mono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#2ef29f',
        backgroundColor: 'rgba(4, 12, 24, 0.85)',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(11);

    this.handleResize(this.scale.gameSize);
    this.scale.on('resize', this.handleResize, this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.handleResize, this);
      this.clearDebris();
      this.clearPopups();
    });

    // Seed initial orbital debris for immediate visual life
    this.spawnDebris(0.76, 0.42);
    this.spawnDebris(0.95, 0.62);

    this.emitState();
  }

  public refreshLayout(): void {
    if (this.scale && this.scale.gameSize) {
      this.handleResize(this.scale.gameSize);
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const w = Math.max(320, gameSize.width);
    const h = Math.max(240, gameSize.height);
    const compact = w <= 920 || h <= 460;

    const topHudH = compact ? 40 : 54;
    const dockEl = document.getElementById('console-dock');
    const measuredDock = dockEl ? dockEl.getBoundingClientRect().height : 0;
    const fallbackDock =
      w <= 640 ? Math.min(250, h * 0.44) : compact ? Math.min(156, h * 0.40) : Math.min(176, h * 0.27);
    const dockH = measuredDock > 40 ? measuredDock + (compact ? 14 : 20) : fallbackDock;
    const playH = Math.max(150, h - dockH);

    const orbitalTop = 0;
    const orbitalH = Math.max(82, playH * (compact ? 0.44 : 0.47));
    const bulkheadH = compact ? 8 : 14;
    const chamberTop = orbitalH + bulkheadH;
    const chamberBottom = playH - (compact ? 4 : 10);
    const chamberH = Math.max(76, chamberBottom - chamberTop);
    const chamberMidY = chamberTop + chamberH * 0.5;

    const sideMargin = Math.max(14, Math.min(48, w * 0.04));
    const chamberLeft = sideMargin;
    const chamberRight = w - sideMargin;
    const chamberW = chamberRight - chamberLeft;

    const prismX = chamberLeft + chamberW * 0.11;
    const prismY = chamberMidY;
    const prismScale = Math.min(0.62, Math.max(0.28, (chamberH * 0.55) / 128));
    const nozzleX = prismX + 94 * prismScale;
    const nozzleY = prismY;

    const emitterX = chamberLeft + chamberW * 0.34;
    const collectorX = chamberLeft + chamberW * 0.84;
    const plateH = Math.max(54, chamberH * 0.62);
    const plateTopY = chamberMidY - plateH * 0.5;

    this.layout = {
      width: w,
      height: h,
      topHudH,
      dockH,
      orbitalTop,
      orbitalH,
      chamberTop,
      chamberBottom,
      chamberLeft,
      chamberRight,
      chamberMidY,
      prismX,
      prismY,
      nozzleX,
      nozzleY,
      emitterX,
      collectorX,
      plateTopY,
      plateH,
      turretX: chamberLeft + chamberW * 0.12,
      turretY: orbitalH - 6,
    };

    // Fit orbital Earth backdrop into the upper orbital viewport
    if (this.bgEarth) {
      const scaleX = w / 2048;
      const scaleY = (orbitalH + 24) / 1024;
      const bgScale = Math.max(scaleX, scaleY);
      this.bgEarth.setScale(bgScale).setPosition(w * 0.5, orbitalH * 0.58);
    }

    if (this.prismSprite) {
      this.prismSprite.setPosition(prismX, prismY).setScale(prismScale);
    }

    if (this.txtOrbitalLabel) {
      this.txtOrbitalLabel.setPosition(compact ? 54 : 16, orbitalH - 22);
      this.txtOrbitalLabel.setVisible(orbitalH > 95);
    }

    if (this.txtEmitterLabel) {
      this.txtEmitterLabel.setPosition(emitterX, chamberMidY);
      this.txtEmitterLabel.setFontSize(compact ? '15px' : '18px');
    }

    if (this.txtEmitterPhi) {
      this.txtEmitterPhi.setPosition(emitterX, plateTopY + plateH + 4);
      this.txtEmitterPhi.setFontSize(compact ? '10px' : '11px');
    }

    if (this.txtCollectorLabel) {
      this.txtCollectorLabel.setPosition(collectorX, plateTopY + plateH + 4);
      this.txtCollectorLabel.setFontSize(compact ? '10px' : '11px');
    }

    if (this.txtChamberStatus) {
      const gapCenterX = (emitterX + collectorX) * 0.5;
      this.txtChamberStatus.setPosition(gapCenterX, chamberTop + (compact ? 14 : 18));
      this.txtChamberStatus.setFontSize(compact ? '11px' : '12px');
    }

    // Reposition active debris sprites
    for (const d of this.debris) {
      const targetSize = Math.min(58, Math.max(30, orbitalH * 0.24));
      d.scaleBase = targetSize / 256;
      d.sprite.setScale(d.scaleBase);
      d.sprite.setPosition(d.xNorm * w, topHudH + d.yNorm * Math.max(40, orbitalH - topHudH - 18));
    }
  }

  public startGame(): void {
    labAudio.unlockAndStartBgm();
    labAudio.play('ui_click');
    this.screen = 'playing';
    this.score = 0;
    this.lives = 3;
    this.cleared = 0;
    this.combo = 0;
    this.chargePct = 0;
    this.wasChargeReady = false;
    this.plateTempPct = 18;
    this.overheated = false;
    this.overheatCooldown = 0;
    this.flareState = 'calm';
    this.flareTimer = 17;
    this.photons = [];
    this.electrons = [];
    this.sparks = [];
    this.lasers = [];
    this.clearDebris();
    this.clearPopups();
    this.spawnDebris(0.84, 0.38);
    this.spawnDebris(1.04, 0.66);
    this.debrisSpawnTimer = 4.2;
    this.emitState();
  }

  public restartGame(): void {
    this.startGame();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public setMetal(id: MetalId): void {
    if (!METAL_MAP[id]) return;
    if (this.metalId !== id) {
      this.metalId = id;
      labAudio.play('ui_click', 1.08);
      this.emitState();
    }
  }

  public setWavelength(nm: number): void {
    const clamped = Math.round(Math.max(MIN_WAVELENGTH_NM, Math.min(MAX_WAVELENGTH_NM, nm)));
    if (clamped !== this.wavelengthNm) {
      this.wavelengthNm = clamped;
      this.emitState();
    }
  }

  public setIntensity(pct: number): void {
    const clamped = Math.round(Math.max(0, Math.min(100, pct)));
    if (clamped !== this.intensityPct) {
      this.intensityPct = clamped;
      this.emitState();
    }
  }

  public fireLaser(): boolean {
    if (this.screen !== 'playing' || this.chargePct < 100) return false;

    this.chargePct = 0;
    this.wasChargeReady = false;
    labAudio.play('laser');

    // Pick up to 2 closest debris pieces (or fire a clearing beam into space if empty)
    const sorted = [...this.debris].sort((a, b) => a.xNorm - b.xNorm);
    const targets = sorted.slice(0, Math.min(2, sorted.length));

    if (targets.length === 0) {
      const tx = this.layout.width * 0.72;
      const ty = this.layout.orbitalH * 0.45;
      this.lasers.push({ targetX: tx, targetY: ty, life: 0.42, maxLife: 0.42 });
      this.spawnBurst(tx, ty, 0x38e8ff, 12);
    } else {
      for (const target of targets) {
        const tx = target.sprite.x;
        const ty = target.sprite.y;
        this.lasers.push({ targetX: tx, targetY: ty, life: 0.48, maxLife: 0.48 });
        this.spawnBurst(tx, ty, 0x38e8ff, 18);
        this.spawnBurst(tx, ty, 0xffb020, 10);

        this.cleared += 1;
        this.combo += 1;
        const metalBonus = METAL_MAP[this.metalId].chargeMultiplier;
        const pts = Math.round(target.points * metalBonus + Math.min(150, this.combo * 15));
        this.score += pts;
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          saveBestScore(this.bestScore);
        }

        this.spawnScorePopup(tx, ty - 10, `+${pts}`);
        target.sprite.destroy();
        this.debris = this.debris.filter((d) => d.id !== target.id);
      }
    }

    // Subtle camera punch
    this.cameras.main.shake(160, 0.004);
    try {
      navigator.vibrate?.(20);
    } catch {
      // Ignore unsupported vibration
    }

    this.emitState();
    return true;
  }

  public getSnapshot(): LabSnapshot {
    const metal = METAL_MAP[this.metalId];
    const eEv = photonEnergyEv(this.wavelengthNm);
    const above = isAboveThreshold(this.wavelengthNm, metal.workFunctionEv);
    const keEv = kineticEnergyEv(this.wavelengthNm, metal.workFunctionEv);
    const activeEmission = above && this.intensityPct > 0 && !this.overheated;
    const currentUa = activeEmission
      ? Math.round(this.intensityPct * 0.85 * metal.chargeMultiplier)
      : 0;

    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.bestScore,
      lives: this.lives,
      cleared: this.cleared,
      combo: this.combo,
      metal: this.metalId,
      wavelengthNm: this.wavelengthNm,
      intensityPct: this.intensityPct,
      photonEnergyEv: Number(eEv.toFixed(2)),
      workFunctionEv: metal.workFunctionEv,
      kineticEnergyEv: Number(keEv.toFixed(2)),
      aboveThreshold: above,
      photocurrentUa: currentUa,
      chargePct: Math.round(this.chargePct),
      plateTempPct: Math.round(this.plateTempPct),
      overheated: this.overheated,
      flareState: this.flareState,
      flareTimer: Number(this.flareTimer.toFixed(1)),
      debrisCount: this.debris.length,
      muted: labAudio.isMuted(),
      player: {
        metal: this.metalId,
        wavelengthNm: this.wavelengthNm,
        intensityPct: this.intensityPct,
        chargePct: Math.round(this.chargePct),
      },
    };
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, delta / 1000);
    this.pollGamepad(dt);
    this.stepSimulation(dt);
    this.renderAll();

    this.lastUiEmit += dt;
    if (this.lastUiEmit >= 0.08) {
      this.lastUiEmit = 0;
      this.emitState();
    }
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
    this.renderAll();
    this.emitState();
  }

  private pollGamepad(dt: number): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads?.[0];
    if (!gp) return;

    this.gpCooldown = Math.max(0, this.gpCooldown - dt);
    const axX = gp.axes[0] ?? 0;
    const axY = gp.axes[1] ?? 0;

    if (Math.abs(axX) > 0.25) {
      this.setWavelength(this.wavelengthNm + axX * 180 * dt);
    }
    if (Math.abs(axY) > 0.25) {
      this.setIntensity(this.intensityPct - axY * 75 * dt);
    }

    if (this.gpCooldown <= 0) {
      if (gp.buttons[0]?.pressed) {
        if (this.screen === 'title' || this.screen === 'gameover') {
          this.startGame();
        } else {
          this.fireLaser();
        }
        this.gpCooldown = 0.25;
      } else if (gp.buttons[4]?.pressed || gp.buttons[5]?.pressed) {
        const idx = METALS.findIndex((m) => m.id === this.metalId);
        const dir = gp.buttons[5]?.pressed ? 1 : -1;
        const next = METALS[(idx + dir + METALS.length) % METALS.length];
        this.setMetal(next.id);
        this.gpCooldown = 0.25;
      }
    }
  }

  private stepSimulation(dt: number): void {
    this.elapsed += dt;
    this.chargeAlertFlash = Math.max(0, this.chargeAlertFlash - dt);
    this.shieldHitFlash = Math.max(0, this.shieldHitFlash - dt);

    const metal = METAL_MAP[this.metalId];
    const above = isAboveThreshold(this.wavelengthNm, metal.workFunctionEv);
    const keEv = kineticEnergyEv(this.wavelengthNm, metal.workFunctionEv);
    const specColor = wavelengthToColor(this.wavelengthNm);

    // 1. Solar flare cycle & plate thermal dynamics (only during active gameplay)
    if (this.screen === 'playing') {
      this.flareTimer -= dt;
      if (this.flareState === 'calm' && this.flareTimer <= 0) {
        this.flareState = 'warning';
        this.flareTimer = 3.2;
        labAudio.play('flare_warn');
        this.emitState();
      } else if (this.flareState === 'warning' && this.flareTimer <= 0) {
        this.flareState = 'active';
        this.flareTimer = 6.2;
        this.emitState();
      } else if (this.flareState === 'active' && this.flareTimer <= 0) {
        this.flareState = 'calm';
        this.flareTimer = 18 + Math.random() * 6;
        this.emitState();
      }

      if (this.overheated) {
        this.overheatCooldown -= dt;
        this.plateTempPct = Math.max(24, this.plateTempPct - 24 * dt);
        if (this.overheatCooldown <= 0 && this.plateTempPct <= 30) {
          this.overheated = false;
          this.emitState();
        }
      } else {
        const intensityFrac = this.intensityPct / 100;
        if (this.flareState === 'active') {
          // Dialing intensity below ~25% vents heat safely during a flare!
          const flareHeat = (intensityFrac * 34 - 7.5) * metal.heatRate;
          this.plateTempPct = Math.max(18, Math.min(100, this.plateTempPct + flareHeat * dt));
        } else if (this.flareState === 'warning') {
          const warm = (intensityFrac * 10 - 3) * metal.heatRate;
          this.plateTempPct = Math.max(18, Math.min(92, this.plateTempPct + warm * dt));
        } else {
          // Calm cooling toward baseline ~20-35%
          const baseline = 16 + intensityFrac * 18;
          this.plateTempPct += (baseline - this.plateTempPct) * Math.min(1, dt * 1.6);
        }

        if (this.plateTempPct >= 100) {
          this.overheated = true;
          this.overheatCooldown = 3.4;
          labAudio.play('overheat');
          this.emitState();
        }
      }
    }

    // 2. Spawn photon packets proportional to intensity
    if (this.intensityPct > 0) {
      const rate = 2.5 + (this.intensityPct / 100) * 16; // photons per second
      this.photonSpawnAcc += rate * dt;
      while (this.photonSpawnAcc >= 1) {
        this.photonSpawnAcc -= 1;
        if (this.photons.length < 48) {
          this.photons.push({
            t: 0,
            laneOffset: (Math.random() - 0.5) * 1.35,
            wavelengthNm: this.wavelengthNm,
            colorHex: specColor.hex,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }
    }

    // 3. Advance photons -> impact emitter plate -> eject photoelectrons if hf >= phi
    for (let i = this.photons.length - 1; i >= 0; i--) {
      const p = this.photons[i];
      p.t += dt * 1.9;
      if (p.t >= 1) {
        this.photons.splice(i, 1);

        const impactY = this.layout.chamberMidY + p.laneOffset * (this.layout.plateH * 0.38);

        if (above && !this.overheated) {
          // Eject photoelectron with speed scaling with sqrt(KE)
          const speedNorm = 0.42 + 0.46 * Math.sqrt(Math.max(0.05, keEv));
          if (this.electrons.length < 70) {
            this.electrons.push({
              x: 0,
              yNorm: Phaser.Math.Clamp(p.laneOffset * 0.72, -0.82, 0.82),
              vyNorm: (Math.random() - 0.5) * 0.14,
              speedNorm,
              keEv,
              trail: 10 + Math.min(28, keEv * 6.5),
            });
          }
          this.spawnBurst(this.layout.emitterX + 6, impactY, 0x38e8ff, 2);
        } else {
          // Below threshold or overheated: photon absorbed/bounced with ZERO electron emission
          this.spawnBurst(
            this.layout.emitterX - 4,
            impactY,
            this.overheated ? 0xff4757 : p.colorHex,
            2
          );
        }
      }
    }

    // 4. Advance photoelectrons across vacuum gap -> charge collector
    for (let i = this.electrons.length - 1; i >= 0; i--) {
      const e = this.electrons[i];
      e.x += e.speedNorm * dt;
      e.yNorm = Phaser.Math.Clamp(e.yNorm + e.vyNorm * dt, -0.86, 0.86);

      if (e.x >= 1) {
        this.electrons.splice(i, 1);
        const hitY = this.layout.chamberMidY + e.yNorm * (this.layout.plateH * 0.42);
        this.spawnBurst(this.layout.collectorX - 6, hitY, 0x60f8ff, 3);

        if (this.screen === 'playing') {
          const chargeGain = 2.4 * metal.chargeMultiplier;
          this.chargePct = Math.min(100, this.chargePct + chargeGain);
          labAudio.play('spark', 0.92 + Math.min(0.45, e.keEv * 0.08));

          if (this.chargePct >= 100 && !this.wasChargeReady) {
            this.wasChargeReady = true;
            this.chargeAlertFlash = 0.6;
            labAudio.play('charge_ready');
            this.emitState();
          }
        }
      }
    }

    // 5. Update impact sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
      }
    }

    // 6. Update laser FX
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      this.lasers[i].life -= dt;
      if (this.lasers[i].life <= 0) {
        this.lasers.splice(i, 1);
      }
    }

    // 7. Update floating score popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.text.y += pop.vy * dt;
      pop.life -= dt;
      pop.text.setAlpha(Math.max(0, Math.min(1, pop.life * 1.6)));
      if (pop.life <= 0) {
        pop.text.destroy();
        this.popups.splice(i, 1);
      }
    }

    // 8. Update orbital debris
    this.debrisSpawnTimer -= dt;
    const maxDebris = this.screen === 'playing' ? 5 : 3;
    if (this.debrisSpawnTimer <= 0 && this.debris.length < maxDebris) {
      this.spawnDebris(1.07, 0.22 + Math.random() * 0.56);
      const speedUp = Math.min(2.0, this.cleared * 0.08);
      this.debrisSpawnTimer = Math.max(3.0, 5.8 - speedUp);
    }

    const { width, topHudH, orbitalH } = this.layout;
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.xNorm -= d.speedNorm * dt;
      d.sprite.rotation += d.rotSpeed * dt;
      d.sprite.setPosition(
        d.xNorm * width,
        topHudH + d.yNorm * Math.max(40, orbitalH - topHudH - 18)
      );

      if (d.xNorm <= 0.06) {
        if (this.screen === 'playing') {
          // Debris breaches orbital shield
          this.spawnBurst(d.sprite.x, d.sprite.y, 0xff4757, 16);
          d.sprite.destroy();
          this.debris.splice(i, 1);

          this.lives = Math.max(0, this.lives - 1);
          this.combo = 0;
          this.shieldHitFlash = 0.5;
          labAudio.play('impact');
          this.cameras.main.shake(220, 0.008);

          if (this.lives <= 0) {
            this.screen = 'gameover';
          }
          this.emitState();
        } else {
          // On title screen, wrap debris smoothly
          d.xNorm = 1.06;
        }
      }
    }
  }

  private spawnDebris(xNorm: number, yNorm: number): void {
    const keys = ['debris_sat', 'debris_panel', 'debris_tank'];
    const pointsMap = [150, 120, 180];
    const idx = Math.floor(Math.random() * keys.length);
    const key = keys[idx];

    const { width, topHudH, orbitalH } = this.layout;
    const targetSize = Math.min(58, Math.max(30, orbitalH * 0.24));
    const scaleBase = targetSize / 256;

    const sprite = this.add
      .image(xNorm * width, topHudH + yNorm * Math.max(40, orbitalH - topHudH - 18), key)
      .setScale(scaleBase)
      .setDepth(4);

    const baseSpeed = this.screen === 'playing' ? 0.022 + Math.min(0.018, this.cleared * 0.0012) : 0.015;
    this.debris.push({
      id: this.nextDebrisId++,
      sprite,
      xNorm,
      yNorm,
      speedNorm: baseSpeed + Math.random() * 0.01,
      rotSpeed: (Math.random() - 0.5) * 0.65,
      scaleBase,
      points: pointsMap[idx],
      textureKey: key,
    });
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      if (this.sparks.length > 140) break;
      const angle = Math.random() * Math.PI * 2;
      const spd = 35 + Math.random() * 140;
      const maxLife = 0.18 + Math.random() * 0.28;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: maxLife,
        maxLife,
        color,
        radius: 1.8 + Math.random() * 2.4,
      });
    }
  }

  private spawnScorePopup(x: number, y: number, label: string): void {
    const text = this.add
      .text(x, y, label, {
        fontFamily: 'Space Mono, monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#2ef29f',
        stroke: '#03121e',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(14);

    this.popups.push({ text, vy: -38, life: 0.9 });
  }

  private clearDebris(): void {
    for (const d of this.debris) {
      d.sprite.destroy();
    }
    this.debris = [];
  }

  private clearPopups(): void {
    for (const p of this.popups) {
      p.text.destroy();
    }
    this.popups = [];
  }

  private renderAll(): void {
    const L = this.layout;
    const metal = METAL_MAP[this.metalId];
    const above = isAboveThreshold(this.wavelengthNm, metal.workFunctionEv);
    const keEv = kineticEnergyEv(this.wavelengthNm, metal.workFunctionEv);
    const specColor = wavelengthToColor(this.wavelengthNm);

    // --- 1. Orbital Viewport Frame, Grid & Targeting ---
    const gO = this.gfxOrbital;
    gO.clear();

    // Subtle orbital lane guide & danger zone line on left
    const dangerX = L.width * 0.08;
    gO.lineStyle(1, 0x38e8ff, 0.14);
    gO.lineBetween(0, L.orbitalH * 0.45, L.width, L.orbitalH * 0.45);
    gO.lineBetween(0, L.orbitalH * 0.72, L.width, L.orbitalH * 0.72);

    gO.lineStyle(2, this.shieldHitFlash > 0 ? 0xff4757 : 0x38e8ff, 0.35);
    gO.lineBetween(dangerX, L.topHudH, dangerX, L.orbitalH);

    // Shield hit red flash vignette
    if (this.shieldHitFlash > 0) {
      gO.fillStyle(0xff4757, this.shieldHitFlash * 0.32);
      gO.fillRect(0, 0, L.width, L.orbitalH);
    }

    // Target lock reticle on nearest debris when laser is ready (or charging > 80%)
    if (this.debris.length > 0 && this.screen === 'playing') {
      const nearest = [...this.debris].sort((a, b) => a.xNorm - b.xNorm)[0];
      const tx = nearest.sprite.x;
      const ty = nearest.sprite.y;
      const ready = this.chargePct >= 100;
      const r = ready ? 26 + Math.sin(this.elapsed * 9) * 3 : 22;
      gO.lineStyle(ready ? 2.5 : 1.2, ready ? 0x2ef29f : 0x38e8ff, ready ? 0.92 : 0.35);
      gO.strokeCircle(tx, ty, r);
      gO.lineBetween(tx - r - 6, ty, tx - r + 4, ty);
      gO.lineBetween(tx + r - 4, ty, tx + r + 6, ty);
      gO.lineBetween(tx, ty - r - 6, tx, ty - r + 4);
      gO.lineBetween(tx, ty + r - 4, tx, ty + r + 6);
    }

    // Bulkhead metallic divider between Orbital Viewport and Vacuum Chamber
    gO.fillStyle(0x07101f, 1);
    gO.fillRect(0, L.orbitalH, L.width, L.height - L.orbitalH);

    gO.fillStyle(0x122238, 1);
    gO.fillRect(0, L.orbitalH - 4, L.width, 10);
    gO.lineStyle(2, 0x38e8ff, 0.55);
    gO.lineBetween(0, L.orbitalH - 4, L.width, L.orbitalH - 4);
    gO.lineStyle(1, 0x38e8ff, 0.25);
    gO.lineBetween(0, L.orbitalH + 6, L.width, L.orbitalH + 6);

    // Orbital laser emitter turret node on bulkhead
    gO.fillStyle(0x1b3352, 1);
    gO.fillRoundedRect(L.turretX - 18, L.turretY - 12, 36, 16, 4);
    gO.fillStyle(this.chargePct >= 100 ? 0x2ef29f : 0x38e8ff, 0.95);
    gO.fillCircle(L.turretX, L.turretY - 6, 5);

    // --- 2. Photoelectric Vacuum Chamber ---
    const gC = this.gfxChamber;
    gC.clear();

    const chW = L.chamberRight - L.chamberLeft;
    const chH = L.chamberBottom - L.chamberTop;

    // Chamber dark interior panel
    gC.fillStyle(0x060f1e, 0.96);
    gC.fillRoundedRect(L.chamberLeft, L.chamberTop, chW, chH, 10);

    // Subtle scientific calibration grid inside vacuum gap
    gC.lineStyle(1, 0x245680, 0.18);
    const gridStep = 28;
    for (let gx = L.emitterX + gridStep; gx < L.collectorX; gx += gridStep) {
      gC.lineBetween(gx, L.chamberTop + 8, gx, L.chamberBottom - 8);
    }
    for (let gy = L.chamberTop + gridStep; gy < L.chamberBottom; gy += gridStep) {
      gC.lineBetween(L.emitterX, gy, L.collectorX, gy);
    }

    // Vacuum quartz tube inner bezel around emitter-collector gap
    const tubePadX = 24;
    const tubeLeft = L.emitterX - tubePadX;
    const tubeRight = L.collectorX + tubePadX;
    gC.lineStyle(2, 0x56c8ff, 0.32);
    gC.strokeRoundedRect(tubeLeft, L.chamberTop + 6, tubeRight - tubeLeft, chH - 12, 14);

    // Glass reflection highlight streak
    gC.lineStyle(2, 0xffffff, 0.08);
    gC.lineBetween(tubeLeft + 16, L.chamberTop + 12, tubeRight - 16, L.chamberTop + 12);

    // Circuit trace connecting collector anode up to the orbital laser turret
    const activeFlow = above && this.intensityPct > 0 && !this.overheated;
    gC.lineStyle(2.5, activeFlow ? 0x38e8ff : 0x224466, activeFlow ? 0.7 : 0.45);
    gC.lineBetween(L.collectorX + 10, L.chamberMidY, L.chamberRight - 10, L.chamberMidY);
    gC.lineBetween(L.chamberRight - 10, L.chamberMidY, L.chamberRight - 10, L.orbitalH + 2);
    gC.lineBetween(L.chamberRight - 10, L.orbitalH + 2, L.turretX, L.orbitalH + 2);

    // Animated current pulse dot travelling along circuit wire when emitting
    if (activeFlow) {
      const pulseT = (this.elapsed * 0.9) % 1;
      const px = L.chamberRight - 10 - pulseT * (L.chamberRight - 10 - L.turretX);
      gC.fillStyle(0x70ffff, 0.95);
      gC.fillCircle(px, L.orbitalH + 2, 3.5);
    }

    // Spectral Light Beam Cone from Prism Nozzle -> Metal Emitter Plate
    if (this.intensityPct > 0) {
      const beamAlpha = 0.07 + (this.intensityPct / 100) * 0.24;
      gC.fillStyle(specColor.hex, beamAlpha);
      gC.beginPath();
      gC.moveTo(L.nozzleX, L.nozzleY - 6);
      gC.lineTo(L.emitterX - 10, L.plateTopY + 8);
      gC.lineTo(L.emitterX - 10, L.plateTopY + L.plateH - 8);
      gC.lineTo(L.nozzleX, L.nozzleY + 6);
      gC.closePath();
      gC.fillPath();

      // Bright core ray
      gC.lineStyle(2, specColor.hex, Math.min(0.85, beamAlpha * 2.2));
      gC.lineBetween(L.nozzleX, L.nozzleY, L.emitterX - 10, L.chamberMidY);
    }

    // Emitter Plate (Cathode) — colored by metal + thermal heat glow
    const plateW = 20;
    const heatNorm = Phaser.Math.Clamp((this.plateTempPct - 45) / 55, 0, 1);
    if (heatNorm > 0.05) {
      gC.fillStyle(0xff4757, heatNorm * 0.42);
      gC.fillRoundedRect(
        L.emitterX - plateW * 0.5 - 6,
        L.plateTopY - 6,
        plateW + 12,
        L.plateH + 12,
        6
      );
    }
    gC.fillStyle(metal.plateColor, 1);
    gC.fillRoundedRect(L.emitterX - plateW * 0.5, L.plateTopY, plateW, L.plateH, 4);
    gC.lineStyle(2, this.overheated ? 0xff4757 : metal.plateAccent, 0.95);
    gC.strokeRoundedRect(L.emitterX - plateW * 0.5, L.plateTopY, plateW, L.plateH, 4);

    // Collector Plate (Anode) — fills vertically with cyan charge glow
    const colW = 16;
    gC.fillStyle(0x182b44, 1);
    gC.fillRoundedRect(L.collectorX - colW * 0.5, L.plateTopY, colW, L.plateH, 4);

    const fillH = (L.plateH - 4) * (this.chargePct / 100);
    if (fillH > 1) {
      gC.fillStyle(this.chargePct >= 100 ? 0x2ef29f : 0x38e8ff, 0.88);
      gC.fillRoundedRect(
        L.collectorX - colW * 0.5 + 2,
        L.plateTopY + L.plateH - 2 - fillH,
        colW - 4,
        fillH,
        2
      );
    }
    gC.lineStyle(2, this.chargePct >= 100 ? 0x2ef29f : 0x54d0ff, 0.9);
    gC.strokeRoundedRect(L.collectorX - colW * 0.5, L.plateTopY, colW, L.plateH, 4);

    // Chamber outer rim
    gC.lineStyle(1.5, 0x38e8ff, 0.42);
    gC.strokeRoundedRect(L.chamberLeft, L.chamberTop, chW, chH, 10);

    // Update chamber text labels
    this.txtEmitterLabel.setText(metal.id);
    this.txtEmitterPhi.setText(`φ=${metal.workFunctionEv.toFixed(2)}eV`);

    if (this.overheated) {
      this.txtChamberStatus.setText('THERMAL OVERLOAD — VENTING HEAT');
      this.txtChamberStatus.setColor('#ff6b7a');
    } else if (this.intensityPct <= 0) {
      this.txtChamberStatus.setText('BEAM OFF — RAISE INTENSITY');
      this.txtChamberStatus.setColor('#9ab4cc');
    } else if (!above) {
      this.txtChamberStatus.setText(`BELOW THRESHOLD (hf < φ) — 0 e⁻`);
      this.txtChamberStatus.setColor('#ffb84d');
    } else {
      this.txtChamberStatus.setText(`EMITTING · KE = ${keEv.toFixed(2)} eV`);
      this.txtChamberStatus.setColor('#2ef29f');
    }

    // --- 3. Animated Photons, Photoelectrons, Sparks & Clearing Laser ---
    const gF = this.gfxFx;
    gF.clear();

    // Draw spectral photon wave-packets
    for (const p of this.photons) {
      const px = Phaser.Math.Linear(L.nozzleX, L.emitterX - 10, p.t);
      const py = Phaser.Math.Linear(
        L.nozzleY,
        L.chamberMidY + p.laneOffset * (L.plateH * 0.36),
        p.t
      );

      // Visual wave oscillation frequency scales inversely with wavelength
      const freqFactor = 1.6 + ((MAX_WAVELENGTH_NM - p.wavelengthNm) / (MAX_WAVELENGTH_NM - MIN_WAVELENGTH_NM)) * 3.0;
      const packetLen = 18;
      gF.lineStyle(2, p.colorHex, 0.95);
      gF.beginPath();
      for (let s = -4; s <= 4; s++) {
        const sx = px + (s / 4) * (packetLen * 0.5);
        const sy = py + Math.sin(s * freqFactor + this.elapsed * 16 + p.phase) * 4.2;
        if (s === -4) gF.moveTo(sx, sy);
        else gF.lineTo(sx, sy);
      }
      gF.strokePath();

      // Bright photon core
      gF.fillStyle(0xffffff, 0.9);
      gF.fillCircle(px, py, 2.2);
    }

    // Draw ejected glowing photoelectrons crossing vacuum gap
    for (const e of this.electrons) {
      const ex = Phaser.Math.Linear(L.emitterX + 12, L.collectorX - 10, e.x);
      const ey = L.chamberMidY + e.yNorm * (L.plateH * 0.42);

      // Glowing trail scaled by KE
      gF.lineStyle(3, 0x16a8ff, 0.45);
      gF.lineBetween(Math.max(L.emitterX + 10, ex - e.trail), ey, ex, ey);
      gF.lineStyle(1.6, 0x90ffff, 0.9);
      gF.lineBetween(Math.max(L.emitterX + 10, ex - e.trail * 0.55), ey, ex, ey);

      // Electron spark orb
      gF.fillStyle(0x38e8ff, 0.4);
      gF.fillCircle(ex, ey, 6.5);
      gF.fillStyle(0xe8ffff, 1);
      gF.fillCircle(ex, ey, 3.0);
    }

    // Draw sparks
    for (const s of this.sparks) {
      const alpha = Math.max(0, s.life / s.maxLife);
      gF.fillStyle(s.color, alpha);
      gF.fillCircle(s.x, s.y, s.radius * alpha);
    }

    // Draw Orbital Clearing Laser Beams
    for (const beam of this.lasers) {
      const alpha = Math.max(0, beam.life / beam.maxLife);
      gF.lineStyle(14 * alpha, 0x38e8ff, alpha * 0.35);
      gF.lineBetween(L.turretX, L.turretY - 6, beam.targetX, beam.targetY);
      gF.lineStyle(6 * alpha, 0x2ef29f, alpha * 0.8);
      gF.lineBetween(L.turretX, L.turretY - 6, beam.targetX, beam.targetY);
      gF.lineStyle(2.5 * alpha, 0xffffff, alpha);
      gF.lineBetween(L.turretX, L.turretY - 6, beam.targetX, beam.targetY);

      gF.fillStyle(0xffffff, alpha * 0.9);
      gF.fillCircle(beam.targetX, beam.targetY, 16 * alpha);
    }

    // --- 4. Solar Flare Static Scanline Glitches ---
    const gG = this.gfxGlitch;
    gG.clear();
    if (this.flareState !== 'calm' && this.screen === 'playing') {
      const intense = this.flareState === 'active';
      const borderColor = intense ? 0xff4757 : 0xffb020;
      const pulse = 0.22 + 0.14 * Math.sin(this.elapsed * (intense ? 14 : 7));

      gG.lineStyle(intense ? 4 : 2, borderColor, pulse);
      gG.strokeRect(2, 2, L.width - 4, L.height - L.dockH - 6);

      // Horizontal static glitch bars
      const barCount = intense ? 9 : 3;
      for (let i = 0; i < barCount; i++) {
        const seed = Math.sin(this.elapsed * 37.3 + i * 19.7);
        if (seed > (intense ? -0.35 : 0.35)) {
          const gy = ((Math.abs(Math.sin(this.elapsed * 13.1 + i * 7.3)) * (L.height - L.dockH)));
          const gw = 50 + Math.abs(Math.cos(i * 11.4 + this.elapsed * 19)) * (L.width * 0.45);
          const gx = Math.abs(Math.sin(i * 5.2 + this.elapsed * 23)) * (L.width - gw);
          gG.fillStyle(intense ? 0xffb86c : 0x58e8ff, intense ? 0.16 : 0.1);
          gG.fillRect(gx, gy, gw, intense ? 2.5 : 1.5);
        }
      }
    }
  }

  private emitState(): void {
    if (this.onStateChange) {
      this.onStateChange(this.getSnapshot());
    }
  }
}
