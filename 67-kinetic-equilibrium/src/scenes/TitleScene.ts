import Phaser from 'phaser';
import { getCachedSave } from '../platform';
import { soundManager } from '../audio/SoundManager';
import { GameMode } from '../types';
import { WORKSHOP_LEVELS } from '../levels/levelData';

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private mobileGfx!: Phaser.GameObjects.Graphics;
  private decorWeights: Array<{
    sprite: Phaser.GameObjects.Image;
    tier: 0 | 1;
    offset: number;
  }> = [];
  private artistSprite!: Phaser.GameObjects.Image;
  private uiContainer!: Phaser.GameObjects.Container;
  private muteBtnText!: Phaser.GameObjects.Text;
  private elapsed = 0;
  private starting = false;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this.starting = false;
    this.elapsed = 0;
    this.decorWeights = [];
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#F4F0E8');
    if (window.game) {
      window.game.state.screen = 'title';
    }

    this.bg = this.add.image(0, 0, 'gallery_bg').setOrigin(0.5);
    this.mobileGfx = this.add.graphics();

    // Live decorative hanging kinetic mobile weights
    const wA = this.add.image(0, 0, 'weight_3kg').setOrigin(0.5, 0.08);
    const wB = this.add.image(0, 0, 'weight_2kg').setOrigin(0.5, 0.08);
    const wC = this.add.image(0, 0, 'weight_1kg').setOrigin(0.5, 0.08);
    const wD = this.add.image(0, 0, 'weight_5kg').setOrigin(0.5, 0.08);
    this.decorWeights = [
      { sprite: wA, tier: 0, offset: 1.0 },
      { sprite: wB, tier: 1, offset: -1.0 },
      { sprite: wC, tier: 1, offset: 1.0 },
      { sprite: wD, tier: 0, offset: -0.45 },
    ];

    this.artistSprite = this.add.image(0, 0, 'artist_ladder').setOrigin(0.5, 0.99);

    this.uiContainer = this.add.container(0, 0);
    this.buildUI();
    this.layout();

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    // Keyboard quick-start
    this.input.keyboard?.on('keydown-ENTER', () => this.launchMode('workshop', 1));
    this.input.keyboard?.on('keydown-SPACE', () => this.launchMode('workshop', 1));
  }

  private handleResize(): void {
    if (!this.scene || !this.scene.isActive('TitleScene')) return;
    this.uiContainer.removeAll(true);
    this.buildUI();
    this.layout();
  }

  private buildUI(): void {
    const { width, height } = this.scale;
    const isCompact = height < 500 || width < 760;
    const cx = width / 2;
    const save = getCachedSave();

    // Soft Scandinavian architectural scrim behind title block for pristine contrast
    const cardW = Math.min(width - 40, isCompact ? 540 : 620);
    const cardH = isCompact ? 266 : 344;
    const cardY = isCompact ? height * 0.56 : height * 0.58;

    const plate = this.add.graphics();
    plate.fillStyle(0xfaf7f1, 0.91);
    plate.fillRoundedRect(cx - cardW / 2, cardY - cardH / 2, cardW, cardH, 16);
    plate.lineStyle(2, 0xc9a45c, 0.85);
    plate.strokeRoundedRect(cx - cardW / 2, cardY - cardH / 2, cardW, cardH, 16);
    // Subtle inner hairline frame
    plate.lineStyle(1, 0xd8cdb8, 0.7);
    plate.strokeRoundedRect(cx - cardW / 2 + 7, cardY - cardH / 2 + 7, cardW - 14, cardH - 14, 11);
    this.uiContainer.add(plate);

    // Kicker label
    const kicker = this.add
      .text(cx, cardY - cardH / 2 + (isCompact ? 26 : 36), 'SEESAW TORQUE WORKSHOP  ·  τ = rF sin θ', {
        fontFamily: 'SpaceMonoBold, monospace',
        fontSize: isCompact ? '11px' : '13px',
        color: '#8C6D32',
        letterSpacing: 1.5,
      })
      .setOrigin(0.5);
    this.uiContainer.add(kicker);

    // Main Title
    const title = this.add
      .text(cx, cardY - cardH / 2 + (isCompact ? 62 : 84), 'KINETIC EQUILIBRIUM', {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: isCompact ? '32px' : '46px',
        color: '#23201C',
      })
      .setOrigin(0.5);
    this.uiContainer.add(title);

    // Subtitle
    const subtitle = this.add
      .text(
        cx,
        cardY - cardH / 2 + (isCompact ? 98 : 128),
        'Hang brass art mobiles & harbor cranes in rotational equilibrium.',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: isCompact ? '14px' : '16px',
          color: '#5C5449',
          align: 'center',
          wordWrap: { width: cardW - 56 },
        }
      )
      .setOrigin(0.5);
    this.uiContainer.add(subtitle);

    // Mode Selector Buttons
    const btnY = cardY + (isCompact ? 12 : 20);
    const btnW = isCompact ? 215 : 244;
    const btnH = isCompact ? 48 : 54;
    const gap = 18;

    this.createButton(
      cx - btnW / 2 - gap / 2,
      btnY,
      btnW,
      btnH,
      'WORKSHOP LEVELS',
      0x2f4d7a,
      0x3b6096,
      '#FAF7F1',
      () => this.launchMode('workshop', Math.min(save.unlockedLevel, WORKSHOP_LEVELS.length))
    );

    this.createButton(
      cx + btnW / 2 + gap / 2,
      btnY,
      btnW,
      btnH,
      'WARMUP SANDBOX',
      0xc86d51,
      0xd97d60,
      '#FAF7F1',
      () => this.launchMode('sandbox', 0)
    );

    // Quick Level Selector Row (01 - 06)
    const rowY = btnY + (isCompact ? 56 : 74);
    const rowLabel = this.add
      .text(cx, rowY - (isCompact ? 20 : 24), 'DIRECT STAGE SELECT', {
        fontFamily: 'SpaceMonoBold, monospace',
        fontSize: '11px',
        color: '#7A7062',
      })
      .setOrigin(0.5);
    this.uiContainer.add(rowLabel);

    const pillW = isCompact ? 52 : 62;
    const pillH = isCompact ? 32 : 36;
    const pillGap = isCompact ? 8 : 12;
    const totalW = WORKSHOP_LEVELS.length * pillW + (WORKSHOP_LEVELS.length - 1) * pillGap;
    const startX = cx - totalW / 2 + pillW / 2;

    WORKSHOP_LEVELS.forEach((lvl, idx) => {
      const px = startX + idx * (pillW + pillGap);
      const completed = save.completedLevels.includes(lvl.index);
      const fill = completed ? 0x466b5a : lvl.theme === 'harbor' ? 0xe5ecf2 : 0xefe8da;
      const border = completed ? 0x365446 : 0xc9a45c;
      const textCol = completed ? '#FAF7F1' : '#322D27';
      const label = completed ? `0${lvl.index} ✓` : `0${lvl.index}`;
      this.createPill(px, rowY + 6, pillW, pillH, label, fill, border, textCol, () =>
        this.launchMode('workshop', lvl.index)
      );
    });

    // Top-right Audio Mute Toggle
    const muteX = width - 22;
    const muteY = 22;
    const muteBg = this.add.graphics();
    const drawMute = (hover: boolean) => {
      muteBg.clear();
      muteBg.fillStyle(hover ? 0xefe8da : 0xfaf7f1, 0.92);
      muteBg.fillRoundedRect(muteX - 96, muteY, 96, 38, 10);
      muteBg.lineStyle(1.5, 0xc9a45c, 0.9);
      muteBg.strokeRoundedRect(muteX - 96, muteY, 96, 38, 10);
    };
    drawMute(false);
    this.uiContainer.add(muteBg);

    this.muteBtnText = this.add
      .text(muteX - 48, muteY + 19, soundManager.isMuted() ? 'AUDIO OFF' : 'AUDIO ON', {
        fontFamily: 'SpaceMonoBold, monospace',
        fontSize: '12px',
        color: '#3B3630',
      })
      .setOrigin(0.5);
    this.uiContainer.add(this.muteBtnText);

    const muteZone = this.add
      .zone(muteX - 48, muteY + 19, 96, 44)
      .setInteractive({ useHandCursor: true });
    muteZone.on('pointerover', () => drawMute(true));
    muteZone.on('pointerout', () => drawMute(false));
    muteZone.on('pointerdown', () => {
      soundManager.unlock();
      const muted = soundManager.toggleMute();
      this.muteBtnText.setText(muted ? 'AUDIO OFF' : 'AUDIO ON');
    });
    this.uiContainer.add(muteZone);
  }

  private createButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    color: number,
    hoverColor: number,
    textColor: string,
    onClick: () => void
  ): void {
    const g = this.add.graphics();
    const draw = (fill: number, pressed = false) => {
      g.clear();
      const dy = pressed ? 2 : 0;
      g.fillStyle(0x23201c, 0.14);
      g.fillRoundedRect(x - w / 2, y - h / 2 + 4, w, h, 10);
      g.fillStyle(fill, 1);
      g.fillRoundedRect(x - w / 2, y - h / 2 + dy, w, h, 10);
      g.lineStyle(1.5, 0xead49b, 0.65);
      g.strokeRoundedRect(x - w / 2 + 1, y - h / 2 + 1 + dy, w - 2, h - 2, 9);
    };
    draw(color);

    const txt = this.add
      .text(x, y, label, {
        fontFamily: 'SpaceMonoBold, monospace',
        fontSize: '14px',
        color: textColor,
      })
      .setOrigin(0.5);

    const zone = this.add.zone(x, y, w, Math.max(h, 44)).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => draw(hoverColor));
    zone.on('pointerout', () => draw(color));
    zone.on('pointerdown', () => {
      draw(hoverColor, true);
      soundManager.unlock();
      soundManager.playCaliperClick();
      onClick();
    });

    this.uiContainer.add([g, txt, zone]);
  }

  private createPill(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fill: number,
    border: number,
    textColor: string,
    onClick: () => void
  ): void {
    const g = this.add.graphics();
    const draw = (hover: boolean) => {
      g.clear();
      g.fillStyle(hover ? 0xc9a45c : fill, 1);
      g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
      g.lineStyle(1.5, border, 0.9);
      g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 8);
    };
    draw(false);
    const txt = this.add
      .text(x, y, label, {
        fontFamily: 'SpaceMonoBold, monospace',
        fontSize: '12px',
        color: textColor,
      })
      .setOrigin(0.5);
    const zone = this.add.zone(x, y, Math.max(w, 44), Math.max(h, 44)).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => draw(true));
    zone.on('pointerout', () => draw(false));
    zone.on('pointerdown', () => {
      soundManager.unlock();
      soundManager.playCaliperClick();
      onClick();
    });
    this.uiContainer.add([g, txt, zone]);
  }

  public launchMode(mode: GameMode, levelIndex = 1): void {
    if (this.starting) return;
    this.starting = true;
    soundManager.unlock();
    this.scene.start('WorkshopScene', { mode, levelIndex });
  }

  private layout(): void {
    const { width, height } = this.scale;
    const bgScale = Math.max(width / this.bg.width, height / this.bg.height);
    this.bg.setPosition(width / 2, height / 2).setScale(bgScale);

    const floorY = height * 0.92;
    const artistH = Math.min(height * 0.42, 260);
    const artistScale = artistH / 512;
    this.artistSprite
      .setScale(artistScale)
      .setPosition(Math.max(84, width * 0.13), floorY);

    const wScale = Math.min(width / 1280, height / 720) * 0.22;
    this.decorWeights.forEach((d) => d.sprite.setScale(Math.max(0.14, wScale)));
  }

  public update(_time: number, delta: number): void {
    this.elapsed += Math.min(delta, 50) / 1000;
    this.drawAmbientMobile();
  }

  private drawAmbientMobile(): void {
    const { width, height } = this.scale;
    const g = this.mobileGfx;
    g.clear();

    const cx = width * 0.5;
    const topY = 0;
    const pivotY = height * 0.11;
    const armHalf = Math.min(width * 0.24, 240);
    const angle0 = Math.sin(this.elapsed * 0.85) * 0.075;

    // Ceiling suspension wire
    g.lineStyle(2, 0x8b6b2e, 0.75);
    g.lineBetween(cx, topY, cx, pivotY);

    // Main brass rod
    const lx = cx - Math.cos(angle0) * armHalf;
    const ly = pivotY - Math.sin(angle0) * armHalf;
    const rx = cx + Math.cos(angle0) * armHalf;
    const ry = pivotY + Math.sin(angle0) * armHalf;

    g.lineStyle(6, 0x8b6b2e, 0.85);
    g.lineBetween(lx, ly + 1.5, rx, ry + 1.5);
    g.lineStyle(4, 0xc9a45c, 1);
    g.lineBetween(lx, ly, rx, ry);

    // Pivot glow
    g.fillStyle(0xead49b, 0.4);
    g.fillCircle(cx, pivotY, 13);
    g.fillStyle(0xc9a45c, 1);
    g.fillCircle(cx, pivotY, 6);

    // Sub-tier hanging from left end
    const subLen = height * 0.095;
    const subX = lx;
    const subY = ly + subLen;
    const subHalf = armHalf * 0.48;
    const angle1 = Math.sin(this.elapsed * 1.15 + 1.2) * 0.11;

    g.lineStyle(1.5, 0x8b6b2e, 0.7);
    g.lineBetween(lx, ly, subX, subY);

    const slx = subX - Math.cos(angle1) * subHalf;
    const sly = subY - Math.sin(angle1) * subHalf;
    const srx = subX + Math.cos(angle1) * subHalf;
    const sry = subY + Math.sin(angle1) * subHalf;

    g.lineStyle(4, 0xc9a45c, 1);
    g.lineBetween(slx, sly, srx, sry);
    g.fillStyle(0xc9a45c, 1);
    g.fillCircle(subX, subY, 5);

    // Position decorative hanging weights
    const [wRight, wSubL, wSubR, wMid] = this.decorWeights;
    const hangDrop = 26;
    if (wRight) {
      g.lineStyle(1.5, 0x8b6b2e, 0.65);
      g.lineBetween(rx, ry, rx, ry + hangDrop);
      wRight.sprite.setPosition(rx, ry + hangDrop).setRotation(Math.sin(this.elapsed * 1.3) * 0.05);
    }
    if (wMid) {
      const mx = cx - Math.cos(angle0) * (armHalf * 0.42);
      const my = pivotY - Math.sin(angle0) * (armHalf * 0.42);
      g.lineStyle(1.5, 0x8b6b2e, 0.65);
      g.lineBetween(mx, my, mx, my + hangDrop);
      wMid.sprite.setPosition(mx, my + hangDrop).setRotation(Math.sin(this.elapsed * 1.1 + 0.5) * 0.04);
    }
    if (wSubL) {
      g.lineStyle(1.5, 0x8b6b2e, 0.65);
      g.lineBetween(slx, sly, slx, sly + hangDrop * 0.8);
      wSubL.sprite.setPosition(slx, sly + hangDrop * 0.8).setRotation(Math.sin(this.elapsed * 1.5) * 0.06);
    }
    if (wSubR) {
      g.lineStyle(1.5, 0x8b6b2e, 0.65);
      g.lineBetween(srx, sry, srx, sry + hangDrop * 0.8);
      wSubR.sprite.setPosition(srx, sry + hangDrop * 0.8).setRotation(Math.sin(this.elapsed * 1.4 + 1) * 0.06);
    }
  }
}
