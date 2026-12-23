import Phaser from 'phaser';
import { audio } from '../audio';
import { LEVELS } from '../levels';
import { getSave } from '../platform';
import { setGlobalGameState } from '../stateBridge';

export class TitleScene extends Phaser.Scene {
  private waterTile!: Phaser.GameObjects.TileSprite;
  private fieldGfx!: Phaser.GameObjects.Graphics;
  private magLeft!: Phaser.GameObjects.Image;
  private magRight!: Phaser.GameObjects.Image;
  private boat!: Phaser.GameObjects.Image;
  private uiRoot!: Phaser.GameObjects.Container;
  private elapsed = 0;
  private starting = false;
  private onResizeBound?: () => void;

  constructor() {
    super('TitleScene');
  }

  init(): void {
    this.starting = false;
    this.elapsed = 0;
  }

  create(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#12394a');

    // Seamless animated harbor water backdrop
    this.waterTile = this.add.tileSprite(0, 0, width, height, 'harbor_water').setOrigin(0, 0);
    this.waterTile.setTileScale(0.55, 0.55);

    // Live animated magnetic field lines & demo props behind title
    this.fieldGfx = this.add.graphics();

    this.magLeft = this.add.image(0, 0, 'bar_magnet').setScale(0.36);
    this.magRight = this.add.image(0, 0, 'bar_magnet').setScale(0.36);
    this.boat = this.add.image(0, 0, getSave().upgrades.alloyHull ? 'tugboat_alloy' : 'tugboat').setScale(0.34);

    // UI Container centered in viewport
    this.uiRoot = this.add.container(0, 0);
    this.buildUI();

    this.layout();
    this.onResizeBound = () => this.layout();
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    // Keyboard start
    this.input.keyboard?.on('keydown-ENTER', () => this.startGame(1));
    this.input.keyboard?.on('keydown-SPACE', () => this.startGame(1));

    setGlobalGameState({
      screen: 'title',
      levelId: 1,
      levelName: LEVELS[0].name,
      score: 0,
      lives: 3,
      fuel: 100,
      maxFuel: 100,
      elapsedSec: 0,
      fogAlpha: 0,
      alloyHull: getSave().upgrades.alloyHull,
      player: { x: width / 2, y: height / 2, vx: 0, vy: 0, angle: 0, vaulting: false },
      magnetCount: 2,
      activeBridges: 1,
    });
  }

  private buildUI(): void {
    this.uiRoot.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 700;

    // Subtle dark-navy nautical vignette plate behind title text for crisp contrast
    const plateW = Math.min(w - 32, compact ? 540 : 620);
    const plateH = compact ? 290 : 370;

    const plate = this.add.graphics();
    plate.fillStyle(0x0b2430, 0.84);
    plate.fillRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, 20);
    plate.lineStyle(3, 0xd8a648, 0.95);
    plate.strokeRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, 20);
    plate.lineStyle(1, 0xf6df9b, 0.45);
    plate.strokeRoundedRect(-plateW / 2 + 7, -plateH / 2 + 7, plateW - 14, plateH - 14, 14);
    this.uiRoot.add(plate);

    // Compass emblem icon seated cleanly on the top border of the plaque
    const compassIcon = this.add.image(0, -plateH / 2, 'compass_base')
      .setScale(compact ? 0.2 : 0.26);
    this.uiRoot.add(compassIcon);

    const title = this.add.text(0, -plateH / 2 + (compact ? 68 : 92), 'MAGNETIC HARBOR\nNAVIGATOR', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: compact ? '28px' : '42px',
      fontStyle: 'bold',
      color: '#f7ead0',
      align: 'center',
      lineSpacing: compact ? 2 : 4,
      stroke: '#081b24',
      strokeThickness: 6,
    }).setOrigin(0.5);
    this.uiRoot.add(title);

    const isTouch = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)')?.matches;
    const subtitleStr = isTouch
      ? 'Drag or tap bar magnets to guide your tugboat through the misty harbor'
      : 'Rotate & flip bar magnets to steer your magnetized tugboat to the lighthouse';

    const subtitle = this.add.text(0, -plateH / 2 + (compact ? 128 : 168), subtitleStr, {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: compact ? '14px' : '16px',
      color: '#bfe0ea',
      align: 'center',
      wordWrap: { width: plateW - 48 },
    }).setOrigin(0.5);
    this.uiRoot.add(subtitle);

    // Primary Start Button (SET SAIL)
    const btnY = compact ? 24 : 36;
    const btnW = compact ? 200 : 230;
    const btnH = compact ? 48 : 56;
    const btnBg = this.add.graphics();
    const drawBtn = (hover: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(hover ? 0xe0573d : 0xc8412b, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
      btnBg.lineStyle(3, 0xf6d379, 1);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
    };
    drawBtn(false);

    const btnText = this.add.text(0, 0, 'SET SAIL', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: compact ? '22px' : '26px',
      fontStyle: 'bold',
      color: '#fff8e7',
      stroke: '#59160c',
      strokeThickness: 4,
    }).setOrigin(0.5);

    const startBtn = this.add.container(0, btnY, [btnBg, btnText]);
    startBtn.setSize(btnW, btnH);
    startBtn.setInteractive({ useHandCursor: true });
    startBtn.on('pointerover', () => drawBtn(true));
    startBtn.on('pointerout', () => drawBtn(false));
    startBtn.on('pointerdown', () => {
      audio.unlockAndPlayBgm();
      audio.playClick();
      this.startGame(1);
    });
    this.uiRoot.add(startBtn);

    // Stage Select Pills (4 harbors, showing earned Bronze/Silver/Gold emblems)
    const save = getSave();
    const pillY = compact ? 92 : 122;
    const pillW = compact ? 116 : 132;
    const pillH = compact ? 38 : 44;
    const gap = 10;
    const totalW = LEVELS.length * pillW + (LEVELS.length - 1) * gap;

    LEVELS.forEach((lvl, idx) => {
      const unlocked = lvl.id <= save.unlockedLevel;
      const emblem = save.bestEmblems[lvl.id] || 'none';
      const px = -totalW / 2 + pillW / 2 + idx * (pillW + gap);

      const pillBg = this.add.graphics();
      const fillCol = unlocked ? 0x164457 : 0x0e2a36;
      const borderCol =
        emblem === 'gold'
          ? 0xf7c948
          : emblem === 'silver'
          ? 0xcbd5e1
          : emblem === 'bronze'
          ? 0xd6844b
          : unlocked
          ? 0x6ea8bc
          : 0x325566;

      const drawPill = (hover: boolean) => {
        pillBg.clear();
        pillBg.fillStyle(hover && unlocked ? 0x205d75 : fillCol, 0.95);
        pillBg.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 9);
        pillBg.lineStyle(2, borderCol, unlocked ? 1 : 0.45);
        pillBg.strokeRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 9);
      };
      drawPill(false);

      const badge =
        emblem === 'gold'
          ? '★ '
          : emblem === 'silver'
          ? '✦ '
          : emblem === 'bronze'
          ? '● '
          : unlocked
          ? ''
          : '🔒 ';

      const shortName = lvl.id === 1 ? 'Calm Cove' : lvl.id === 2 ? 'Riptide' : lvl.id === 3 ? 'Fog Shoals' : 'Grand Strait';
      const pillTxt = this.add.text(0, 0, `${badge}${lvl.id}. ${shortName}`, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '12px' : '13px',
        color: unlocked ? '#eaf4f8' : '#7195a3',
      }).setOrigin(0.5);

      const pill = this.add.container(px, pillY, [pillBg, pillTxt]);
      if (unlocked) {
        pill.setSize(pillW, pillH);
        pill.setInteractive({ useHandCursor: true });
        pill.on('pointerover', () => drawPill(true));
        pill.on('pointerout', () => drawPill(false));
        pill.on('pointerdown', () => {
          audio.unlockAndPlayBgm();
          audio.playClick();
          this.startGame(lvl.id);
        });
      }
      this.uiRoot.add(pill);
    });
  }

  private layout(): void {
    const { width, height } = this.scale;
    this.waterTile.setSize(width, height);
    this.uiRoot.setPosition(width / 2, height / 2);

    const spread = Math.min(width * 0.38, 430);
    this.magLeft.setPosition(width / 2 - spread, height * 0.5);
    this.magRight.setPosition(width / 2 + spread, height * 0.5);
    this.buildUI();
  }

  private startGame(levelId: number): void {
    if (this.starting) return;
    this.starting = true;
    audio.unlockAndPlayBgm();
    this.scene.start('HarborScene', { levelId });
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;

    // Gentle scrolling harbor water
    this.waterTile.tilePositionX += dt * 14;
    this.waterTile.tilePositionY += dt * 7;

    // Gently sway background magnets & tugboat
    const { width, height } = this.scale;
    this.magLeft.rotation = Math.sin(this.elapsed * 0.8) * 0.25;
    this.magRight.rotation = Math.sin(this.elapsed * 0.8 + 1.2) * 0.25;

    const boatX = width / 2 + Math.sin(this.elapsed * 0.9) * Math.min(260, width * 0.24);
    const boatY = height * 0.13 + Math.cos(this.elapsed * 1.4) * 10;
    this.boat.setPosition(boatX, boatY);
    this.boat.rotation = Math.cos(this.elapsed * 0.9) > 0 ? 0.08 * Math.sin(this.elapsed * 2) : Math.PI;

    // Draw decorative dipole field arcs around the two title magnets
    this.fieldGfx.clear();
    this.drawDemoArcs(this.magLeft.x, this.magLeft.y, this.magLeft.rotation);
    this.drawDemoArcs(this.magRight.x, this.magRight.y, this.magRight.rotation);
  }

  private drawDemoArcs(mx: number, my: number, angle: number): void {
    const rings = [56, 86, 118];
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    this.fieldGfx.lineStyle(2, 0xf2e3be, 0.22);
    for (const r of rings) {
      for (const side of [-1, 1]) {
        const steps = 16;
        for (let i = 0; i < steps; i += 2) {
          const t0 = (i / steps) * Math.PI;
          const t1 = ((i + 1) / steps) * Math.PI;
          const lx0 = Math.cos(t0) * r;
          const ly0 = Math.sin(t0) * r * 0.65 * side;
          const lx1 = Math.cos(t1) * r;
          const ly1 = Math.sin(t1) * r * 0.65 * side;
          this.fieldGfx.lineBetween(
            mx + lx0 * cos - ly0 * sin,
            my + lx0 * sin + ly0 * cos,
            mx + lx1 * cos - ly1 * sin,
            my + lx1 * sin + ly1 * cos
          );
        }
      }
    }
  }
}
