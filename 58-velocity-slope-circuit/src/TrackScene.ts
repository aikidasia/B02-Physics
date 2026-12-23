import Phaser from 'phaser';
import { StageConfig } from './types';

export const PIXELS_PER_METER = 14;
const START_LINE_X = 210;

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
}

interface ParticleDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

export class TrackScene extends Phaser.Scene {
  private skyTile!: Phaser.GameObjects.TileSprite;
  private tarmacTile!: Phaser.GameObjects.TileSprite;
  private trackMarkings!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private rainGraphics!: Phaser.GameObjects.Graphics;
  private dragster!: Phaser.GameObjects.Image;
  private barrier!: Phaser.GameObjects.Image;
  private distanceLabels: Phaser.GameObjects.Text[] = [];
  private padLabel!: Phaser.GameObjects.Text;
  private barrierLabel!: Phaser.GameObjects.Text;

  private currentStage: StageConfig | null = null;
  private carMeters = 0;
  private carVelocity = 0;
  private carAccel = 0;
  private isWet = false;
  private barrierCrashed = false;
  private cameraScrollMeters = 0;

  private rainDrops: RainDrop[] = [];
  private particles: ParticleDot[] = [];
  private onReadyCallback?: () => void;

  constructor(onReady?: () => void) {
    super({ key: 'TrackScene' });
    this.onReadyCallback = onReady;
  }

  public preload(): void {
    this.load.image('bg_track_sky', 'assets/backgrounds/bg_track_sky.png');
    this.load.image('bg_tarmac', 'assets/backgrounds/bg_tarmac.png');
    this.load.image('ev_dragster', 'assets/sprites/ev_dragster.png');
    this.load.image('foam_barrier', 'assets/sprites/foam_barrier.png');
  }

  public create(): void {
    this.distanceLabels = [];
    this.particles = [];
    this.rainDrops = [];
    this.barrierCrashed = false;

    const w = this.scale.width;
    const h = this.scale.height;

    // Sky & Tarmac TileSprites (viewport-locked, scrolled via tilePositionX)
    this.skyTile = this.add.tileSprite(0, 0, w, Math.floor(h * 0.68), 'bg_track_sky').setOrigin(0, 0);
    this.tarmacTile = this.add.tileSprite(0, Math.floor(h * 0.62), w, Math.ceil(h * 0.38), 'bg_tarmac').setOrigin(0, 0);

    // Track markings (finish pad, distance ticks, start line)
    this.trackMarkings = this.add.graphics();
    this.trackMarkings.setDepth(4);

    // Foam crash barrier sprite
    this.barrier = this.add.image(0, 0, 'foam_barrier').setOrigin(0.5, 1);
    this.barrier.setDepth(6);

    // Streamlined EV Dragster sprite (bottom-center aligned to tarmac)
    this.dragster = this.add.image(START_LINE_X, 0, 'ev_dragster').setOrigin(0.5, 0.94);
    this.dragster.setDepth(8);

    // Particle / regen glow / skid graphics
    this.fxGraphics = this.add.graphics();
    this.fxGraphics.setDepth(9);

    // Rain overlay graphics (Wet Tarmac)
    this.rainGraphics = this.add.graphics();
    this.rainGraphics.setDepth(12);

    this.padLabel = this.add
      .text(0, 0, 'FINISH PAD', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#00e676',
        backgroundColor: 'rgba(6, 11, 20, 0.85)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(10);

    this.barrierLabel = this.add
      .text(0, 0, 'FOAM BARRIER', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '10px',
        color: '#ff6e40',
        backgroundColor: 'rgba(6, 11, 20, 0.85)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(10);

    this.initRainDrops(w, h);
    this.applyLayout(w, h);

    const handleResize = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', handleResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', handleResize);
    });

    if (this.currentStage) {
      this.configureStage(this.currentStage);
    }

    this.onReadyCallback?.();
  }

  private initRainDrops(w: number, h: number): void {
    this.rainDrops = [];
    for (let i = 0; i < 95; i++) {
      this.rainDrops.push({
        x: Math.random() * (w + 160),
        y: Math.random() * h,
        len: 12 + Math.random() * 14,
        speed: 440 + Math.random() * 260,
      });
    }
  }

  private getRoadY(): number {
    return Math.floor(this.scale.height * 0.82);
  }

  private applyLayout(w: number, h: number): void {
    if (!this.skyTile || !this.tarmacTile) return;
    const skyH = Math.floor(h * 0.68);
    const tarmacTop = Math.floor(h * 0.62);
    const tarmacH = Math.max(40, h - tarmacTop);

    this.skyTile.setPosition(0, 0).setSize(w, skyH);
    const skyScale = skyH / 1024;
    this.skyTile.setTileScale(skyScale, skyScale);

    this.tarmacTile.setPosition(0, tarmacTop).setSize(w, tarmacH);
    const tarmacScale = tarmacH / 1024;
    this.tarmacTile.setTileScale(Math.max(0.25, tarmacScale * 1.4), tarmacScale);

    const carScale = Math.max(0.22, Math.min(0.42, (h * 0.34) / 130));
    this.dragster.setScale(carScale);

    const barrierScale = Math.max(0.24, Math.min(0.46, (h * 0.32) / 220));
    this.barrier.setScale(barrierScale);

    this.initRainDrops(w, h);
    this.redrawTrackWorld();
  }

  public configureStage(stage: StageConfig): void {
    this.currentStage = stage;
    this.isWet = stage.wet;
    this.carMeters = 0;
    this.carVelocity = 0;
    this.carAccel = 0;
    this.cameraScrollMeters = 0;
    this.barrierCrashed = false;
    this.particles = [];

    if (!this.scene || !this.sys.isActive()) return;

    // Rebuild distance markers
    for (const lbl of this.distanceLabels) lbl.destroy();
    this.distanceLabels = [];

    const maxMeters = stage.barrierDistance + 80;
    for (let m = 0; m <= maxMeters; m += 50) {
      const lbl = this.add
        .text(0, 0, `${m}m`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '10px',
          color: '#8fa6c2',
        })
        .setOrigin(0.5, 0)
        .setDepth(5);
      lbl.setData('meters', m);
      this.distanceLabels.push(lbl);
    }

    if (this.barrier) {
      this.barrier.setAngle(0).setAlpha(1);
    }

    this.redrawTrackWorld();
  }

  public setTelemetry(meters: number, velocity: number, accel: number): void {
    this.carMeters = meters;
    this.carVelocity = velocity;
    this.carAccel = accel;
  }

  public triggerBarrierImpact(): void {
    if (this.barrierCrashed) return;
    this.barrierCrashed = true;
    this.cameras.main.shake(260, 0.012);

    const roadY = this.getRoadY();
    const barrierScreenX = this.metersToScreenX(this.currentStage?.barrierDistance ?? 220);

    // Burst of safety orange & white foam chunks
    for (let i = 0; i < 32; i++) {
      this.particles.push({
        x: barrierScreenX + (Math.random() - 0.5) * 18,
        y: roadY - 12 - Math.random() * 48,
        vx: 90 + Math.random() * 260,
        vy: -80 - Math.random() * 240,
        life: 0,
        maxLife: 0.7 + Math.random() * 0.65,
        size: 4 + Math.random() * 6,
        color: i % 2 === 0 ? 0xff6d00 : 0xffffff,
      });
    }

    if (this.barrier) {
      this.tweens.add({
        targets: this.barrier,
        angle: 26,
        x: this.barrier.x + 22,
        duration: 240,
        ease: 'Cubic.easeOut',
      });
    }
  }

  private metersToScreenX(meters: number): number {
    return START_LINE_X + (meters - this.cameraScrollMeters) * PIXELS_PER_METER;
  }

  private redrawTrackWorld(): void {
    if (!this.currentStage || !this.trackMarkings) return;
    const stage = this.currentStage;
    const w = this.scale.width;
    const h = this.scale.height;
    const roadY = this.getRoadY();
    const tarmacTop = Math.floor(h * 0.62);

    // Smooth camera tracking: keep dragster around ~24% of viewport width once moving
    const targetScroll = Math.max(0, this.carMeters - (w * 0.22) / PIXELS_PER_METER);
    this.cameraScrollMeters += (targetScroll - this.cameraScrollMeters) * 0.16;

    // Parallax scrolling
    this.skyTile.tilePositionX = this.cameraScrollMeters * 2.2;
    this.tarmacTile.tilePositionX = this.cameraScrollMeters * PIXELS_PER_METER;

    const g = this.trackMarkings;
    g.clear();

    // Wet tarmac sheen tint
    if (this.isWet) {
      g.fillStyle(0x00a8ff, 0.08);
      g.fillRect(0, tarmacTop, w, h - tarmacTop);
    }

    // Start line
    const startX = this.metersToScreenX(0);
    if (startX > -20 && startX < w + 20) {
      g.lineStyle(3, 0x00e5ff, 0.9);
      g.lineBetween(startX, tarmacTop + 4, startX, h - 6);
    }

    // Distance ticks every 25m
    const maxM = stage.barrierDistance + 80;
    for (let m = 0; m <= maxM; m += 25) {
      const sx = this.metersToScreenX(m);
      if (sx < -20 || sx > w + 20) continue;
      const major = m % 50 === 0;
      g.lineStyle(major ? 2 : 1, 0x5c7794, major ? 0.55 : 0.25);
      g.lineBetween(sx, roadY + 8, sx, roadY + (major ? 20 : 14));
    }

    for (const lbl of this.distanceLabels) {
      const m = lbl.getData('meters') as number;
      const sx = this.metersToScreenX(m);
      lbl.setPosition(sx, roadY + 21);
      lbl.setVisible(sx > -30 && sx < w + 30);
    }

    // Finish Pad illuminated zone
    const padStart = this.metersToScreenX(stage.targetDistance - stage.padHalfWidth);
    const padEnd = this.metersToScreenX(stage.targetDistance + stage.padHalfWidth);
    const padCenter = this.metersToScreenX(stage.targetDistance);
    const padW = Math.max(8, padEnd - padStart);

    if (padEnd > -40 && padStart < w + 40) {
      // Glowing green landing pad strip on tarmac
      g.fillStyle(0x00e676, 0.22);
      g.fillRect(padStart, tarmacTop + 6, padW, h - tarmacTop - 12);

      // Crisp pad boundary lines
      g.lineStyle(2, 0x00e676, 0.9);
      g.strokeRect(padStart, tarmacTop + 6, padW, h - tarmacTop - 12);

      // Center target bullseye line
      g.lineStyle(2, 0xffffff, 0.85);
      g.lineBetween(padCenter, tarmacTop + 6, padCenter, h - 6);
    }

    this.padLabel.setText(`PAD ${stage.targetDistance}m ±${stage.padHalfWidth}m`);
    this.padLabel.setPosition(padCenter, tarmacTop - 4);
    this.padLabel.setVisible(padCenter > -80 && padCenter < w + 80);

    // Foam crash barrier position
    const barrierX = this.metersToScreenX(stage.barrierDistance);
    if (!this.barrierCrashed) {
      this.barrier.setPosition(barrierX, roadY + 10);
    } else {
      this.barrier.setY(roadY + 10);
    }
    this.barrierLabel.setPosition(barrierX, roadY - this.barrier.displayHeight - 2);
    this.barrierLabel.setVisible(barrierX > -80 && barrierX < w + 80);

    // Dragster position: at 0m, front nose sits cleanly at the start line
    const carHalfW = (this.dragster.displayWidth || 160) * 0.45;
    const carX = this.metersToScreenX(this.carMeters) - carHalfW;
    const suspensionOffset = Phaser.Math.Clamp(this.carAccel * 0.25, -2.5, 2.5);
    this.dragster.setPosition(carX, roadY + 8 + suspensionOffset);
    this.dragster.setAngle(0);

    // Compact full-track progress strip along very bottom of track viewport
    const barMargin = 20;
    const barW = Math.max(120, w - barMargin * 2);
    const barY = h - 7;
    const totalTrackM = stage.barrierDistance + 15;
    const toBarX = (m: number) => barMargin + (Math.min(m, totalTrackM) / totalTrackM) * barW;

    g.fillStyle(0x060b14, 0.72);
    g.fillRect(barMargin, barY - 4, barW, 8);
    // Finish pad green segment on mini strip
    const padBarStart = toBarX(stage.targetDistance - stage.padHalfWidth);
    const padBarEnd = toBarX(stage.targetDistance + stage.padHalfWidth);
    g.fillStyle(0x00e676, 0.85);
    g.fillRect(padBarStart, barY - 4, Math.max(4, padBarEnd - padBarStart), 8);
    // Foam barrier orange tick
    const barBarrierX = toBarX(stage.barrierDistance);
    g.fillStyle(0xff6d00, 0.95);
    g.fillRect(barBarrierX - 2, barY - 5, 4, 10);
    // Car progress fill & marker
    const carBarX = toBarX(this.carMeters);
    g.fillStyle(0x00e5ff, 0.55);
    g.fillRect(barMargin, barY - 2, Math.max(2, carBarX - barMargin), 4);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(carBarX, barY, 3.5);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    const w = this.scale.width;
    const h = this.scale.height;

    this.redrawTrackWorld();

    // Spawn live EV particles (electric cyan slipstream on accel, tire smoke & regen sparks on heavy brake)
    const carX = this.dragster.x;
    const roadY = this.getRoadY();
    if (this.carVelocity > 2) {
      if (this.carAccel > 2.5 && Math.random() < 0.65) {
        this.particles.push({
          x: carX - this.dragster.displayWidth * 0.42,
          y: roadY - 4 - Math.random() * 10,
          vx: -60 - this.carVelocity * 3,
          vy: (Math.random() - 0.5) * 20,
          life: 0,
          maxLife: 0.25 + Math.random() * 0.18,
          size: 2.2 + Math.random() * 2,
          color: 0x00e5ff,
        });
      } else if (this.carAccel < -3.0 && Math.random() < 0.85) {
        // Tire smoke / regen arcs under braking
        const isSpark = Math.random() < 0.35;
        this.particles.push({
          x: carX - this.dragster.displayWidth * 0.28 + (Math.random() - 0.5) * 35,
          y: roadY + 2,
          vx: -40 - this.carVelocity * 1.6,
          vy: -15 - Math.random() * 45,
          life: 0,
          maxLife: isSpark ? 0.28 : 0.55,
          size: isSpark ? 2.5 : 4 + Math.random() * 4.5,
          color: isSpark ? 0xffb300 : 0x90a4ae,
        });
      }
    }

    // Update & render particles + brake light / regen glow
    const fx = this.fxGraphics;
    fx.clear();

    if (this.carAccel < -1.0 && this.carVelocity > 0.5) {
      // Glowing crimson brake tail flare + cyan regen aura
      const rearX = carX - this.dragster.displayWidth * 0.44;
      const rearY = roadY - this.dragster.displayHeight * 0.34;
      fx.fillStyle(0xff1744, 0.72);
      fx.fillCircle(rearX, rearY, 8);
      fx.fillStyle(0x00e5ff, 0.24);
      fx.fillEllipse(carX, roadY + 2, this.dragster.displayWidth * 0.9, 14);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (this.barrierCrashed) p.vy += 480 * dt;
      const alpha = 1 - p.life / p.maxLife;
      fx.fillStyle(p.color, alpha * 0.85);
      fx.fillCircle(p.x, p.y, p.size);
    }

    // Wet Tarmac Rain Showers
    const rg = this.rainGraphics;
    rg.clear();
    if (this.isWet) {
      rg.lineStyle(1.2, 0x80d8ff, 0.42);
      for (const drop of this.rainDrops) {
        drop.x -= (140 + this.carVelocity * 3.5) * dt;
        drop.y += drop.speed * dt;
        if (drop.y > h) {
          drop.y = -drop.len;
          drop.x = Math.random() * (w + 180);
        }
        if (drop.x < -40) {
          drop.x = w + Math.random() * 80;
        }
        rg.lineBetween(drop.x, drop.y, drop.x - 5, drop.y + drop.len);
      }
    }
  }
}

export function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (n: string) => any } })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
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
