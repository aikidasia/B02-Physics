import Phaser from 'phaser';
import { getCachedSave } from '../platform';
import { SHIFTS } from '../data/shifts';
import { AudioManager } from '../systems/AudioManager';

export class TitleScene extends Phaser.Scene {
  private _starting = false;
  private selectedShift = 1;
  private uiRoot?: Phaser.GameObjects.Container;
  private swayGroup?: Phaser.GameObjects.Container;
  private swayTime = 0;
  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(data?: { shiftNumber?: number }): void {
    this._starting = false;
    const save = getCachedSave();
    this.selectedShift = data?.shiftNumber
      ? Math.max(1, Math.min(SHIFTS.length, data.shiftNumber))
      : Math.max(1, Math.min(SHIFTS.length, save.highestShift));
  }

  public create(): void {
    AudioManager.init(this);
    AudioManager.stopWinchHum();

    if (window.game) {
      window.game.state.screen = 'title';
      window.game.state.shift = this.selectedShift;
    }

    this.buildScene();

    this.resizeHandler = () => {
      if (!this.scene.isActive('TitleScene')) return;
      this.buildScene();
    };
    this.scale.on('resize', this.resizeHandler);

    this.input.keyboard?.on('keydown-ENTER', () => this.launchSelectedShift());
    this.input.keyboard?.on('keydown-SPACE', () => this.launchSelectedShift());

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.input.keyboard?.removeAllListeners();
    });
  }

  private buildScene(): void {
    this.children.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const isCompact = w < 900 || h < 480;

    // 1. Golden-hour skyline backdrop (cover-fit)
    const bg = this.add.image(w / 2, h / 2, 'skyline_sunset');
    const bgScale = Math.max(w / bg.width, h / bg.height);
    bg.setScale(bgScale);

    // Warm golden atmospheric vignette
    const grad = this.add.graphics();
    grad.fillStyle(0x140d1e, 0.36);
    grad.fillRect(0, 0, w, h);

    // 2. Live animated crane lattice silhouette + glass sky-cab on left
    const mastX = Math.max(44, w * 0.11);
    const jibY = Math.max(46, h * 0.15);
    const craneGfx = this.add.graphics();
    this.drawLatticeMast(craneGfx, mastX, jibY, h);
    this.drawLatticeJib(craneGfx, mastX - 40, jibY, w * 0.86);

    // Crane glass sky-cab mounted at mast-jib junction
    const cab = this.add.image(mastX + 26, jibY + 46, 'crane_cab');
    const cabScale = Math.min(0.28, (h * 0.24) / cab.height);
    cab.setScale(cabScale);

    // Swaying suspended girder on right-center for live atmospheric motion
    const trolleyX = w * 0.78;
    const cableLen = Math.max(60, h * 0.22);
    this.swayGroup = this.add.container(trolleyX, jibY + 12);

    const cable = this.add.rectangle(0, cableLen / 2, 3, cableLen, 0x262336);
    const hook = this.add.image(0, cableLen, 'crane_hook');
    const hookScale = Math.min(0.24, (h * 0.14) / hook.height);
    hook.setScale(hookScale).setOrigin(0.5, 0.15);

    const girder = this.add.image(0, cableLen + hook.displayHeight * 0.92, 'girder_steel');
    const girderScale = Math.min(0.36, (w * 0.2) / girder.width);
    girder.setScale(girderScale);

    this.swayGroup.add([cable, hook, girder]);

    // 3. Title & CTA UI centered cleanly over open sky
    this.uiRoot = this.add.container(0, 0);
    const cx = w * 0.5;
    const cy = h * 0.5;

    // Industrial badge header plate
    const plateW = Math.min(620, w - 48);
    const plateH = isCompact ? Math.min(310, h - 32) : 370;
    const plate = this.add.graphics();
    plate.fillStyle(0x161224, 0.82);
    plate.fillRoundedRect(cx - plateW / 2, cy - plateH / 2, plateW, plateH, 14);
    plate.lineStyle(3, 0xffb703, 0.92);
    plate.strokeRoundedRect(cx - plateW / 2, cy - plateH / 2, plateW, plateH, 14);
    // Hazard corner accent bar
    plate.fillStyle(0xffb703, 1);
    plate.fillRect(cx - plateW / 2 + 20, cy - plateH / 2, plateW - 40, 5);
    this.uiRoot.add(plate);

    const topY = cy - plateH / 2;

    const ktag = this.add
      .text(cx, topY + (isCompact ? 24 : 30), 'HS PHYSICS  •  WORK & POWER SIM', {
        fontFamily: '"Space Mono", monospace',
        fontSize: isCompact ? '12px' : '14px',
        fontStyle: 'bold',
        color: '#ffb703',
      })
      .setOrigin(0.5);

    const title = this.add
      .text(cx, topY + (isCompact ? 62 : 78), 'SKYLINE HOIST SHIFT', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: isCompact ? '34px' : '48px',
        fontStyle: 'bold',
        color: '#fff6e0',
        stroke: '#1b1126',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const formulaPlate = this.add
      .rectangle(cx, topY + (isCompact ? 104 : 128), Math.min(plateW - 50, 460), isCompact ? 30 : 34, 0x261f3b, 0.95)
      .setStrokeStyle(1.5, 0x38d9a9, 0.7);
    const formulaText = this.add
      .text(cx, topY + (isCompact ? 104 : 128), 'W = F d cos θ    |    P = W / t = mgh / t', {
        fontFamily: '"Space Mono", monospace',
        fontSize: isCompact ? '13px' : '16px',
        fontStyle: 'bold',
        color: '#38d9a9',
      })
      .setOrigin(0.5);

    const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches;
    const descCopy = isTouch
      ? 'Match motor kW to girder mass & height before sunset.\nHorizontal trolley = 0 J gravity work. Slam E-BRAKE if overloaded!'
      : 'Move [WASD / Arrows]  •  Motor Gear [1/2/3]  •  Hook [SPACE]  •  E-Brake [E]\nMatch motor wattage to girder weight & lift speed before sunset!';

    const desc = this.add
      .text(cx, topY + (isCompact ? 148 : 178), descCopy, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: isCompact ? '13px' : '15px',
        color: '#e5dfd3',
        align: 'center',
        lineSpacing: 5,
        wordWrap: { width: plateW - 44 },
      })
      .setOrigin(0.5);

    this.uiRoot.add([ktag, title, formulaPlate, formulaText, desc]);

    // Shift selector row
    const save = getCachedSave();
    const shiftCfg = SHIFTS[this.selectedShift - 1];
    const selY = topY + (isCompact ? 196 : 232);

    const shiftInfo = this.add
      .text(
        cx,
        selY,
        `SHIFT ${shiftCfg.shiftNumber}: ${shiftCfg.name.toUpperCase()}  (${shiftCfg.girders.length} Girders • ${shiftCfg.timeLimitSec}s)`,
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: isCompact ? '14px' : '16px',
          fontStyle: 'bold',
          color: '#ffd166',
        }
      )
      .setOrigin(0.5);
    this.uiRoot.add(shiftInfo);

    if (save.highestShift > 1) {
      const prevBtn = this.makeMiniButton(cx - plateW * 0.38, selY, '◀', () => {
        this.selectedShift = this.selectedShift > 1 ? this.selectedShift - 1 : save.highestShift;
        AudioManager.playSfx(this, 'sfx_switch', 0.4);
        this.buildScene();
      });
      const nextBtn = this.makeMiniButton(cx + plateW * 0.38, selY, '▶', () => {
        this.selectedShift = this.selectedShift < save.highestShift ? this.selectedShift + 1 : 1;
        AudioManager.playSfx(this, 'sfx_switch', 0.4);
        this.buildScene();
      });
      this.uiRoot.add([prevBtn, nextBtn]);
    }

    // Primary START SHIFT CTA button
    const btnY = topY + plateH - (isCompact ? 46 : 56);
    const btnW = isCompact ? 220 : 260;
    const btnH = isCompact ? 48 : 54;
    const startBtn = this.add.container(cx, btnY);
    const btnBg = this.add
      .rectangle(0, 0, btnW, btnH, 0xffb703)
      .setStrokeStyle(3, 0xfff3c4);
    const btnLbl = this.add
      .text(0, 0, `START SHIFT ${this.selectedShift}`, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: isCompact ? '20px' : '24px',
        fontStyle: 'bold',
        color: '#191326',
      })
      .setOrigin(0.5);
    startBtn.add([btnBg, btnLbl]);
    startBtn.setSize(btnW, btnH);
    startBtn.setInteractive({ useHandCursor: true });
    startBtn.on('pointerover', () => btnBg.setFillStyle(0xffd166));
    startBtn.on('pointerout', () => btnBg.setFillStyle(0xffb703));
    startBtn.on('pointerdown', () => this.launchSelectedShift());
    this.uiRoot.add(startBtn);

    // Top-right mute & best score badge
    const muteBtn = this.makeMiniButton(w - 34, 30, AudioManager.isMuted() ? '🔇' : '🔊', () => {
      AudioManager.unlockAndStartBgm(this);
      AudioManager.toggleMute();
      this.buildScene();
    });
    this.uiRoot.add(muteBtn);

    if (save.bestScore > 0 || save.credits > 0) {
      const statBadge = this.add
        .text(w - 64, 30, `BEST ${save.bestScore}  •  ⚡${save.credits}`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#ffd166',
          backgroundColor: '#161224cc',
          padding: { x: 10, y: 6 },
        })
        .setOrigin(1, 0.5);
      this.uiRoot.add(statBadge);
    }
  }

  private makeMiniButton(
    x: number,
    y: number,
    label: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const r = this.add.rectangle(0, 0, 44, 38, 0x261f3b, 0.95).setStrokeStyle(2, 0xffb703);
    const t = this.add
      .text(0, 0, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#fff6e0',
      })
      .setOrigin(0.5);
    c.add([r, t]);
    c.setSize(44, 38);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => r.setFillStyle(0x3a2f59));
    c.on('pointerout', () => r.setFillStyle(0x261f3b));
    c.on('pointerdown', onClick);
    return c;
  }

  private drawLatticeMast(g: Phaser.GameObjects.Graphics, x: number, topY: number, bottomY: number): void {
    const halfW = 18;
    g.lineStyle(4, 0x231d33, 1);
    g.lineBetween(x - halfW, topY, x - halfW, bottomY);
    g.lineBetween(x + halfW, topY, x + halfW, bottomY);
    g.lineStyle(3, 0xe89f1c, 0.95);
    g.lineBetween(x - halfW + 2, topY, x - halfW + 2, bottomY);
    g.lineBetween(x + halfW - 2, topY, x + halfW - 2, bottomY);

    const step = 32;
    for (let y = topY; y < bottomY; y += step) {
      g.lineStyle(2, 0xd48715, 0.85);
      g.lineBetween(x - halfW, y, x + halfW, y + step);
      g.lineBetween(x + halfW, y, x - halfW, y + step);
      g.lineBetween(x - halfW, y, x + halfW, y);
    }
  }

  private drawLatticeJib(g: Phaser.GameObjects.Graphics, startX: number, y: number, length: number): void {
    const jibH = 24;
    g.lineStyle(4, 0x231d33, 1);
    g.lineBetween(startX, y - jibH / 2, startX + length, y - jibH / 2);
    g.lineBetween(startX, y + jibH / 2, startX + length, y + jibH / 2);
    g.lineStyle(3, 0xffb703, 0.95);
    g.lineBetween(startX, y - jibH / 2 + 2, startX + length, y - jibH / 2 + 2);
    g.lineBetween(startX, y + jibH / 2 - 2, startX + length, y + jibH / 2 - 2);

    const step = 28;
    for (let x = startX; x < startX + length - step; x += step) {
      g.lineStyle(2, 0xe89f1c, 0.85);
      g.lineBetween(x, y - jibH / 2, x + step, y + jibH / 2);
      g.lineBetween(x + step, y - jibH / 2, x, y + jibH / 2);
    }
  }

  public launchSelectedShift(): void {
    if (this._starting) return;
    this._starting = true;
    AudioManager.unlockAndStartBgm(this);
    AudioManager.playSfx(this, 'sfx_switch', 0.55);
    this.scene.start('PlayScene', { shiftNumber: this.selectedShift });
  }

  public update(_time: number, delta: number): void {
    this.swayTime += delta * 0.001;
    if (this.swayGroup) {
      this.swayGroup.rotation = Math.sin(this.swayTime * 1.1) * 0.045;
    }
  }
}
