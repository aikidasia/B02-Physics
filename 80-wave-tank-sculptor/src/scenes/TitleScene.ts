import Phaser from 'phaser';
import { audio } from '../audio';
import { LEVELS } from '../levels';
import { platform } from '../platform';
import { evaluateWaveSlope, evaluateWaveY } from '../physics';

export class TitleScene extends Phaser.Scene {
  private bgImage!: Phaser.GameObjects.Image;
  private researcher!: Phaser.GameObjects.Image;
  private paddleWheel!: Phaser.GameObjects.Image;
  private buoys: Phaser.GameObjects.Image[] = [];
  private waveGfx!: Phaser.GameObjects.Graphics;
  private tankGfx!: Phaser.GameObjects.Graphics;
  private uiContainer!: Phaser.GameObjects.Container;
  private phase = 0;
  private starting = false;

  constructor() {
    super({ key: 'TitleScene' });
  }

  init(): void {
    this.starting = false;
    this.phase = 0;
  }

  create(): void {
    const { width, height } = this.scale;

    this.bgImage = this.add.image(width / 2, height / 2, 'lab_backdrop');
    this.tankGfx = this.add.graphics();
    this.waveGfx = this.add.graphics();

    this.researcher = this.add.image(0, 0, 'researcher').setOrigin(0.5, 1);
    this.paddleWheel = this.add.image(0, 0, 'paddle_wheel').setOrigin(0.5, 0.5);

    this.buoys = [
      this.add.image(0, 0, 'buoy_yellow').setOrigin(0.5, 0.62),
      this.add.image(0, 0, 'buoy_yellow').setOrigin(0.5, 0.62),
      this.add.image(0, 0, 'buoy_yellow').setOrigin(0.5, 0.62),
    ];

    this.uiContainer = this.add.container(0, 0);
    this.buildLayout(width, height);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene.isActive()) return;
      this.buildLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    // Keyboard shortcuts to start immediately
    this.input.keyboard?.on('keydown-ENTER', () => this.launchGame(0));
    this.input.keyboard?.on('keydown-SPACE', () => this.launchGame(0));

    // Register debug state
    this.syncWindowGame();
  }

  private syncWindowGame(): void {
    if (!window.game) return;
    window.game.state.screen = 'title';
    window.game.state.score = platform.getTotalScore();
    window.game.state.level = 1;
    window.game.state.totalLevels = LEVELS.length;
  }

  private buildLayout(w: number, h: number): void {
    // Cover background cleanly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale).setTint(0x88b8cc);

    const compact = h < 480 || w < 700;

    // Position decorative live wave tank in the lower half
    const tankLeft = Math.max(compact ? 95 : 155, w * 0.14);
    const tankRight = w - Math.max(24, w * 0.05);
    const tankBottom = h - (compact ? 18 : 34);
    const tankHeight = Math.min(compact ? 150 : 250, h * 0.38);
    const tankTop = tankBottom - tankHeight;
    const waterlineY = tankTop + tankHeight * 0.52;

    // Researcher & paddle wheel
    const researcherH = Math.min(compact ? 160 : 250, h * 0.42);
    // Visible character height is ~320px inside 512px canvas
    this.researcher
      .setScale(researcherH / 320)
      .setPosition(tankLeft * 0.46, tankBottom + 4);

    const wheelSize = Math.min(compact ? 62 : 96, tankHeight * 0.48);
    this.paddleWheel
      .setScale(wheelSize / 256)
      .setPosition(tankLeft + wheelSize * 0.12, waterlineY);

    const buoyScale = Math.min(compact ? 0.15 : 0.22, tankHeight / 1050);
    this.buoys.forEach((b) => b.setScale(buoyScale));

    // Draw tank glass frame
    this.tankGfx.clear();
    this.tankGfx.fillStyle(0x031826, 0.52);
    this.tankGfx.fillRoundedRect(tankLeft, tankTop, tankRight - tankLeft, tankHeight, 10);
    this.tankGfx.lineStyle(3, 0x3ce8ff, 0.65);
    this.tankGfx.strokeRoundedRect(tankLeft, tankTop, tankRight - tankLeft, tankHeight, 10);

    // Subtle waterline
    this.tankGfx.lineStyle(1, 0x7ef6ff, 0.28);
    this.tankGfx.lineBetween(tankLeft + 8, waterlineY, tankRight - 8, waterlineY);

    // Rebuild centered Title UI
    this.uiContainer.removeAll(true);

    const centerX = w / 2;
    const titleY = compact ? h * 0.22 : h * 0.25;

    // Sleek dark-teal lab header backing plate
    const plateW = Math.min(w - 32, compact ? 540 : 660);
    const plateH = compact ? 165 : 225;
    const plateGfx = this.add.graphics();
    plateGfx.fillStyle(0x041a29, 0.84);
    plateGfx.fillRoundedRect(centerX - plateW / 2, titleY - plateH * 0.36, plateW, plateH, 16);
    plateGfx.lineStyle(2, 0x2de2ff, 0.72);
    plateGfx.strokeRoundedRect(centerX - plateW / 2, titleY - plateH * 0.36, plateW, plateH, 16);
    // Corner accent ticks
    plateGfx.lineStyle(3, 0xffd53d, 0.9);
    const lx = centerX - plateW / 2 + 12;
    const rx = centerX + plateW / 2 - 12;
    const ty = titleY - plateH * 0.36 + 10;
    plateGfx.lineBetween(lx, ty, lx + 24, ty);
    plateGfx.lineBetween(rx - 24, ty, rx, ty);
    this.uiContainer.add(plateGfx);

    const badgeText = this.add
      .text(centerX, titleY - (compact ? 42 : 56), 'MARINE HYDRODYNAMICS LAB • v = fλ', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '12px' : '14px',
        fontStyle: 'bold',
        color: '#ffd84d',
        letterSpacing: 1.5,
      })
      .setOrigin(0.5);
    this.uiContainer.add(badgeText);

    const titleText = this.add
      .text(centerX, titleY - (compact ? 8 : 10), 'WAVE TANK SCULPTOR', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '34px' : '50px',
        fontStyle: 'bold',
        color: '#e8fbff',
        stroke: '#042a3d',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    this.uiContainer.add(titleText);

    const subtitleText = this.add
      .text(
        centerX,
        titleY + (compact ? 26 : 36),
        'Tune Frequency (f) & Amplitude (A) to guide waves through buoy gates',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '14px' : '17px',
          color: '#9ee9f8',
          align: 'center',
          wordWrap: { width: plateW - 36 },
        }
      )
      .setOrigin(0.5);
    this.uiContainer.add(subtitleText);

    // Primary START button
    const btnY = titleY + (compact ? 74 : 98);
    const btnW = compact ? 200 : 240;
    const btnH = compact ? 46 : 54;

    const startBtn = this.createLabButton(
      centerX,
      btnY,
      btnW,
      btnH,
      'START LAB',
      0x14b8d4,
      0x58f4ff,
      '#031a26',
      () => this.launchGame(0)
    );
    this.uiContainer.add(startBtn);

    // Subtle saved progress indicator if player already completed levels
    const clearedCount = Object.keys(platform.save.bestGrades).length;
    if (clearedCount > 0) {
      const progText = this.add
        .text(
          centerX,
          btnY + (compact ? 34 : 42),
          `LABS CLEARED: ${clearedCount}/${LEVELS.length}  •  TOTAL SCORE: ${platform.getTotalScore()}`,
          {
            fontFamily: 'SpaceMono, monospace',
            fontSize: '12px',
            color: '#7ee6f5',
          }
        )
        .setOrigin(0.5);
      this.uiContainer.add(progText);
    }

    // Store tank rect on scene data for update loop
    this.data.set('tankRect', {
      left: tankLeft,
      right: tankRight,
      top: tankTop,
      bottom: tankBottom,
      waterlineY,
      height: tankHeight,
    });
  }

  private createLabButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fillColor: number,
    borderColor: number,
    textColor: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    const gfx = this.add.graphics();
    const draw = (hovered: boolean, pressed: boolean) => {
      gfx.clear();
      const col = pressed ? 0x0e94ad : hovered ? 0x35e0fa : fillColor;
      gfx.fillStyle(col, 1);
      gfx.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      gfx.lineStyle(2.5, borderColor, 1);
      gfx.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    };
    draw(false, false);

    const text = this.add
      .text(0, 0, label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: h > 48 ? '22px' : '18px',
        fontStyle: 'bold',
        color: textColor,
      })
      .setOrigin(0.5);

    container.add([gfx, text]);
    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', () => draw(true, false));
    container.on('pointerout', () => draw(false, false));
    container.on('pointerdown', () => {
      draw(true, true);
      onClick();
    });

    return container;
  }

  private launchGame(levelIndex: number): void {
    if (this.starting) return;
    this.starting = true;
    audio.unlockAndStartBgm(this);
    audio.playClick();
    this.scene.start('GameScene', { levelIndex });
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepAnimation(dt);
  }

  public stepAnimation(dt: number): void {
    const freq = 1.1;
    const amp = 28;
    const lambda = 220;
    this.phase += 2 * Math.PI * freq * dt;
    this.paddleWheel.rotation += 2 * Math.PI * freq * dt * 0.45;

    const rect = this.data.get('tankRect') as
      | {
          left: number;
          right: number;
          top: number;
          bottom: number;
          waterlineY: number;
          height: number;
        }
      | undefined;
    if (!rect) return;

    const tankW = rect.right - rect.left;
    const scaleY = rect.height / 210;

    this.waveGfx.clear();

    // Translucent cyan water polygon
    this.waveGfx.fillStyle(0x0cb8d8, 0.36);
    this.waveGfx.beginPath();
    this.waveGfx.moveTo(rect.left + 4, rect.bottom - 4);
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const lx = t * 720;
      const sx = rect.left + 4 + t * (tankW - 8);
      const wy = evaluateWaveY(lx, amp, lambda, this.phase, 900);
      const sy = rect.waterlineY - wy * scaleY;
      this.waveGfx.lineTo(sx, sy);
    }
    this.waveGfx.lineTo(rect.right - 4, rect.bottom - 4);
    this.waveGfx.closePath();
    this.waveGfx.fillPath();

    // Outer glow stroke
    this.waveGfx.lineStyle(7, 0x1ee3ff, 0.25);
    this.waveGfx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const lx = t * 720;
      const sx = rect.left + 4 + t * (tankW - 8);
      const wy = evaluateWaveY(lx, amp, lambda, this.phase, 900);
      const sy = rect.waterlineY - wy * scaleY;
      if (i === 0) this.waveGfx.moveTo(sx, sy);
      else this.waveGfx.lineTo(sx, sy);
    }
    this.waveGfx.strokePath();

    // Crisp bright cyan crest line
    this.waveGfx.lineStyle(3, 0x9cfaff, 0.95);
    this.waveGfx.strokePath();

    // Bobbing yellow buoys riding the wave
    const buoyXs = [180, 380, 560];
    this.buoys.forEach((b, i) => {
      const lx = buoyXs[i];
      const t = lx / 720;
      const sx = rect.left + 4 + t * (tankW - 8);
      const wy = evaluateWaveY(lx, amp, lambda, this.phase, 900);
      const slope = evaluateWaveSlope(lx, amp, lambda, this.phase, 900);
      b.setPosition(sx, rect.waterlineY - wy * scaleY);
      b.setRotation(Phaser.Math.Clamp(-Math.atan(slope * 0.45), -0.35, 0.35));
    });
  }
}
