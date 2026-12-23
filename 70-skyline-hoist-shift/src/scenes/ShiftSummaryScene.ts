import Phaser from 'phaser';
import { SHIFTS, UPGRADES } from '../data/shifts';
import { getCachedSave, persistSaveData } from '../platform';
import { ShiftResult, UpgradeKey } from '../types';
import { AudioManager } from '../systems/AudioManager';

export class ShiftSummaryScene extends Phaser.Scene {
  private result!: ShiftResult;
  private resizeHandler?: () => void;
  private _transitioning = false;

  constructor() {
    super({ key: 'ShiftSummaryScene' });
  }

  public init(data?: Partial<ShiftResult>): void {
    this._transitioning = false;
    this.result = {
      shiftNumber: data?.shiftNumber ?? 1,
      shiftName: data?.shiftName ?? 'Golden Hour Framing',
      won: data?.won ?? true,
      reason: data?.reason ?? 'SHIFT COMPLETE',
      delivered: data?.delivered ?? 3,
      totalGirders: data?.totalGirders ?? 3,
      timeRemainingSec: data?.timeRemainingSec ?? 42,
      timeLimitSec: data?.timeLimitSec ?? 95,
      totalWorkKj: data?.totalWorkKj ?? 485,
      peakPowerKw: data?.peakPowerKw ?? 24.5,
      efficiencyPct: data?.efficiencyPct ?? 88,
      brakeSaves: data?.brakeSaves ?? 0,
      drops: data?.drops ?? 0,
      stars: data?.stars ?? 3,
      creditsEarned: data?.creditsEarned ?? 215,
      scoreEarned: data?.scoreEarned ?? 1450,
    };
  }

  public create(): void {
    AudioManager.stopWinchHum();

    if (window.game) {
      window.game.state.screen = this.result.won ? 'summary' : 'gameover';
      window.game.state.score = this.result.scoreEarned;
      window.game.state.credits = getCachedSave().credits;
    }

    this.buildUI();

    this.resizeHandler = () => {
      if (!this.scene.isActive('ShiftSummaryScene')) return;
      this.buildUI();
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });
  }

  private buildUI(): void {
    this.children.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const isCompact = w < 900 || h < 480;
    const save = getCachedSave();

    // Backdrop
    const bg = this.add.image(w / 2, h / 2, 'skyline_sunset');
    bg.setScale(Math.max(w / bg.width, h / bg.height));
    this.add.rectangle(w / 2, h / 2, w, h, 0x120d1d, 0.72);

    const panelW = Math.min(780, w - 32);
    const panelH = Math.min(isCompact ? h - 24 : 520, h - 24);
    const px = w / 2 - panelW / 2;
    const py = h / 2 - panelH / 2;

    const card = this.add.graphics();
    card.fillStyle(0x181326, 0.94);
    card.fillRoundedRect(px, py, panelW, panelH, 14);
    card.lineStyle(3, this.result.won ? 0xffb703 : 0xff595e, 1);
    card.strokeRoundedRect(px, py, panelW, panelH, 14);

    // Header
    const headerTitle = this.result.won
      ? `SHIFT ${this.result.shiftNumber} COMPLETE!`
      : `SUNSET DEADLINE MISSED`;
    this.add
      .text(w / 2, py + (isCompact ? 26 : 34), headerTitle, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: isCompact ? '24px' : '32px',
        fontStyle: 'bold',
        color: this.result.won ? '#ffd166' : '#ff6b6b',
      })
      .setOrigin(0.5);

    const starsStr = this.result.won
      ? '★'.repeat(this.result.stars) + '☆'.repeat(3 - this.result.stars)
      : this.result.reason;
    this.add
      .text(w / 2, py + (isCompact ? 54 : 68), starsStr, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: isCompact ? '18px' : '22px',
        fontStyle: 'bold',
        color: this.result.won ? '#ffb703' : '#e5dfd3',
      })
      .setOrigin(0.5);

    // Stats grid
    const statsY = py + (isCompact ? 86 : 112);
    const stats = [
      { label: 'GIRDERS', val: `${this.result.delivered}/${this.result.totalGirders}` },
      { label: 'WORK (W=mgh)', val: `${this.result.totalWorkKj.toFixed(0)} kJ` },
      { label: 'PEAK POWER', val: `${this.result.peakPowerKw.toFixed(1)} kW` },
      { label: 'EFFICIENCY', val: `${Math.round(this.result.efficiencyPct)}%` },
      { label: 'CREDITS', val: `+⚡${this.result.creditsEarned}` },
    ];
    const colW = (panelW - 40) / stats.length;
    stats.forEach((st, i) => {
      const sx = px + 20 + colW * i + colW / 2;
      this.add
        .rectangle(sx, statsY + 22, colW - 8, isCompact ? 46 : 56, 0x251e3a, 0.95)
        .setStrokeStyle(1.5, 0x453b63);
      this.add
        .text(sx, statsY + (isCompact ? 11 : 13), st.label, {
          fontFamily: '"Space Mono", monospace',
          fontSize: isCompact ? '10px' : '11px',
          fontStyle: 'bold',
          color: '#a9a2be',
        })
        .setOrigin(0.5);
      this.add
        .text(sx, statsY + (isCompact ? 31 : 36), st.val, {
          fontFamily: '"Space Mono", monospace',
          fontSize: isCompact ? '14px' : '16px',
          fontStyle: 'bold',
          color: i === 4 ? '#38d9a9' : '#fff6e0',
        })
        .setOrigin(0.5);
    });

    // Motor Tuning Upgrade Shop
    const shopHeaderY = statsY + (isCompact ? 62 : 76);
    this.add
      .text(px + 24, shopHeaderY, 'MOTOR TUNING BAY', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: isCompact ? '15px' : '18px',
        fontStyle: 'bold',
        color: '#ffb703',
      })
      .setOrigin(0, 0.5);

    this.add
      .text(px + panelW - 24, shopHeaderY, `BANK: ⚡${save.credits}`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: isCompact ? '14px' : '16px',
        fontStyle: 'bold',
        color: '#38d9a9',
      })
      .setOrigin(1, 0.5);

    const cardStartY = shopHeaderY + (isCompact ? 16 : 22);
    const upCardW = (panelW - 56) / 3;
    const upCardH = isCompact ? Math.max(96, panelH - (cardStartY - py) - 70) : 168;

    UPGRADES.forEach((up, idx) => {
      const ux = px + 20 + idx * (upCardW + 8);
      const lvl = save.upgrades[up.key];
      const maxed = lvl >= up.maxLevel;
      const cost = maxed ? 0 : up.costs[lvl];
      const canAfford = !maxed && save.credits >= cost;

      const box = this.add.graphics();
      box.fillStyle(0x231d36, 0.96);
      box.fillRoundedRect(ux, cardStartY, upCardW, upCardH, 10);
      box.lineStyle(2, canAfford ? 0x38d9a9 : 0x453b63, 1);
      box.strokeRoundedRect(ux, cardStartY, upCardW, upCardH, 10);

      this.add
        .text(ux + 12, cardStartY + 12, up.name, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: isCompact ? '13px' : '16px',
          fontStyle: 'bold',
          color: '#fff6e0',
          wordWrap: { width: upCardW - 24 },
        });

      // Level pips
      for (let p = 0; p < up.maxLevel; p++) {
        this.add.rectangle(
          ux + 18 + p * 22,
          cardStartY + (isCompact ? 38 : 44),
          16,
          6,
          p < lvl ? 0xffb703 : 0x3a3252
        );
      }

      if (!isCompact) {
        this.add.text(ux + 12, cardStartY + 58, up.desc, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '13px',
          color: '#c9c1db',
          wordWrap: { width: upCardW - 24 },
        });
      }

      const buyBtnY = cardStartY + upCardH - (isCompact ? 22 : 28);
      const buyBtn = this.add.container(ux + upCardW / 2, buyBtnY);
      const buyW = upCardW - 24;
      const buyH = isCompact ? 32 : 36;
      const buyBg = this.add
        .rectangle(
          0,
          0,
          buyW,
          buyH,
          maxed ? 0x342d4a : canAfford ? 0x38d9a9 : 0x3a3252
        )
        .setStrokeStyle(1.5, canAfford ? 0xa3ffe2 : 0x564c75);
      const buyLbl = this.add
        .text(0, 0, maxed ? 'MAXED' : `UPGRADE ⚡${cost}`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: isCompact ? '12px' : '13px',
          fontStyle: 'bold',
          color: maxed ? '#948cab' : canAfford ? '#111820' : '#948cab',
        })
        .setOrigin(0.5);
      buyBtn.add([buyBg, buyLbl]);
      if (canAfford) {
        buyBtn.setSize(buyW, buyH);
        buyBtn.setInteractive({ useHandCursor: true });
        buyBtn.on('pointerdown', () => this.purchaseUpgrade(up.key, cost));
      }
    });

    // Bottom navigation buttons
    const footerY = py + panelH - (isCompact ? 30 : 38);
    const hasNext = this.result.won && this.result.shiftNumber < SHIFTS.length;
    const primaryLabel = hasNext
      ? `NEXT: SHIFT ${this.result.shiftNumber + 1}`
      : this.result.won
      ? 'REPLAY SHIFT 5'
      : `RETRY SHIFT ${this.result.shiftNumber}`;

    this.makeActionButton(w / 2 + 95, footerY, 210, isCompact ? 40 : 46, primaryLabel, 0xffb703, '#191326', () => {
      if (this._transitioning) return;
      this._transitioning = true;
      AudioManager.playSfx(this, 'sfx_switch', 0.5);
      const nextShift = hasNext ? this.result.shiftNumber + 1 : this.result.shiftNumber;
      this.scene.start('PlayScene', { shiftNumber: nextShift });
    });

    this.makeActionButton(w / 2 - 115, footerY, 160, isCompact ? 40 : 46, 'TITLE MENU', 0x2c2442, '#fff6e0', () => {
      if (this._transitioning) return;
      this._transitioning = true;
      AudioManager.playSfx(this, 'sfx_switch', 0.45);
      this.scene.start('TitleScene');
    });
  }

  private purchaseUpgrade(key: UpgradeKey, cost: number): void {
    const save = getCachedSave();
    if (save.credits < cost || save.upgrades[key] >= 3) return;
    AudioManager.playSfx(this, 'sfx_place', 0.55);
    persistSaveData({
      ...save,
      credits: save.credits - cost,
      upgrades: {
        ...save.upgrades,
        [key]: save.upgrades[key] + 1,
      },
    });
    this.buildUI();
  }

  private makeActionButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fill: number,
    textColor: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add.rectangle(0, 0, w, h, fill).setStrokeStyle(2, 0xffd166);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: textColor,
      })
      .setOrigin(0.5);
    c.add([bg, txt]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerdown', onClick);
    return c;
  }
}
