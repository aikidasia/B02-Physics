import Phaser from 'phaser';
import {
  ENDURANCE_CONFIG,
  LEG_ORDER,
  SHOCK_TIERS,
  TERRAINS,
  TIRE_ORDER,
  TIRES,
  WEIGHT_ORDER,
  WEIGHTS,
  computePreviewStats,
  getLegName,
  getLegScienceTip,
  getShockTier,
} from '../data/rallyData';
import { LegId, TireId, WeightId } from '../types';
import { getSave, persistSave, setGamepadControls } from '../platform';
import { soundManager } from '../audio/SoundManager';

export class GarageScene extends Phaser.Scene {
  private rootContainer!: Phaser.GameObjects.Container;
  private roverPreview!: Phaser.GameObjects.Container;
  private wheelRear!: Phaser.GameObjects.Sprite;
  private wheelFront!: Phaser.GameObjects.Sprite;
  private cargoSprite!: Phaser.GameObjects.Sprite;
  private roverBaseY = 0;
  private bounceVel = 0;
  private bounceOffset = 0;
  private starting = false;

  constructor() {
    super({ key: 'GarageScene' });
  }

  create(): void {
    this.starting = false;
    this.bounceVel = 0;
    this.bounceOffset = 0;
    setGamepadControls(null);
    soundManager.stopEngineLoop();

    const save = getSave();
    if (window.game) {
      window.game.state.screen = 'garage';
      window.game.state.leg = save.selectedLeg;
      window.game.state.tire = save.selectedTire;
      window.game.state.weight = save.selectedWeight;
      window.game.state.coins = save.coins;
      window.game.state.shockLevel = save.shockLevel;
    }

    this.cameras.main.setBackgroundColor('#16263b');
    this.rootContainer = this.add.container(0, 0);
    this.rebuildUI();

    const onResize = () => {
      if (!this.scene.isActive()) return;
      this.rebuildUI();
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.input.keyboard?.on('keydown-ENTER', () => this.startRace());
    this.input.keyboard?.on('keydown-SPACE', () => this.startRace());
  }

  private rebuildUI(): void {
    this.rootContainer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 780 || h < 460;
    const save = getSave();

    const pad = compact ? 10 : 18;
    const topBarH = compact ? 44 : 56;

    // Subtle warm workshop backdrop panel
    const bgRect = this.add.rectangle(w / 2, h / 2, w, h, 0x182b44);
    this.rootContainer.add(bgRect);

    // ─── TOP BAR: Leg Tabs + Coins ──────────────────────────────
    const topBg = this.add.rectangle(w / 2, topBarH / 2, w, topBarH, 0x0f172a, 0.92);
    this.rootContainer.add(topBg);

    const coinsBoxW = compact ? 94 : 126;
    const legAreaW = w - pad * 2 - coinsBoxW - 10;
    const tabGap = compact ? 5 : 8;
    const tabW = Math.floor((legAreaW - tabGap * (LEG_ORDER.length - 1)) / LEG_ORDER.length);
    const tabH = compact ? 32 : 40;

    LEG_ORDER.forEach((legId, idx) => {
      const tx = pad + idx * (tabW + tabGap) + tabW / 2;
      const ty = topBarH / 2;
      const isSelected = save.selectedLeg === legId;
      const stars = save.starsByLeg[legId] ?? 0;
      const badgeHex = legId === 'endurance' ? ENDURANCE_CONFIG.badgeHex : TERRAINS[legId].badgeHex;
      const fillCol = isSelected ? Phaser.Display.Color.HexStringToColor(badgeHex).color : 0x1e293b;

      const tabRect = this.add
        .rectangle(tx, ty, tabW, tabH, fillCol)
        .setStrokeStyle(isSelected ? 3 : 1.5, isSelected ? 0xfde047 : 0x475569)
        .setInteractive({ useHandCursor: true });

      const shortName = legId === 'endurance' ? (compact ? '★ ALL 4' : '★ Endurance') : TERRAINS[legId].shortName;
      const starStr = stars > 0 ? ' ' + '★'.repeat(stars) : '';
      const tabTxt = this.add
        .text(tx, ty, `${shortName}${starStr}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '13px' : '16px',
          color: isSelected ? '#ffffff' : '#cbd5e1',
          stroke: '#0f172a',
          strokeThickness: 3,
        })
        .setOrigin(0.5);

      tabRect.on('pointerdown', () => {
        soundManager.unlockAndStartBgm(this);
        soundManager.playSfx(this, 'sfx_click', 0.5);
        save.selectedLeg = legId;
        persistSave();
        this.rebuildUI();
      });

      this.rootContainer.add([tabRect, tabTxt]);
    });

    // Coins pill top-right
    const coinX = w - pad - coinsBoxW / 2;
    const coinBg = this.add
      .rectangle(coinX, topBarH / 2, coinsBoxW, tabH, 0x1e293b)
      .setStrokeStyle(2, 0xfacc15);
    const coinTxt = this.add
      .text(coinX, topBarH / 2, `★ ${save.coins} CR`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '14px' : '18px',
        color: '#fde047',
        stroke: '#0f172a',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    this.rootContainer.add([coinBg, coinTxt]);

    // ─── MAIN TWO-COLUMN CONTENT ────────────────────────────────
    const contentTop = topBarH + pad;
    const contentH = h - contentTop - pad;
    const leftW = Math.floor((w - pad * 3) * 0.45);
    const rightW = w - pad * 3 - leftW;
    const leftX = pad;
    const rightX = pad * 2 + leftW;

    // LEFT COLUMN: Live Terrain + Rover Preview + Mechanic + Stats
    const previewH = Math.floor(contentH * (compact ? 0.56 : 0.60));
    const statsH = contentH - previewH - (compact ? 8 : 12);

    // Terrain preview card
    const previewTerrain = save.selectedLeg === 'endurance' ? 'gravel' : save.selectedLeg;
    const tCfg = TERRAINS[previewTerrain];

    const previewFrame = this.add
      .rectangle(leftX + leftW / 2, contentTop + previewH / 2, leftW, previewH, 0x0f172a)
      .setStrokeStyle(3, 0x38bdf8);
    this.rootContainer.add(previewFrame);

    // Clipped background inside preview card
    const bgPreview = this.add
      .image(leftX + leftW / 2, contentTop + previewH / 2, tCfg.bgKey)
      .setDisplaySize(leftW - 6, previewH - 6);
    this.rootContainer.add(bgPreview);

    // Ground strip at bottom of preview
    const stripH = Math.floor(previewH * 0.24);
    const groundStrip = this.add
      .tileSprite(leftX + 3, contentTop + previewH - stripH - 3, leftW - 6, stripH, tCfg.texKey)
      .setOrigin(0, 0)
      .setTileScale(0.24, 0.24);
    this.rootContainer.add(groundStrip);

    // Leg title ribbon at top-left of preview
    const legTitleBg = this.add
      .rectangle(leftX + 12, contentTop + 10, Math.min(leftW - 24, compact ? 190 : 250), compact ? 26 : 32, 0x0f172a, 0.84)
      .setOrigin(0, 0)
      .setStrokeStyle(2, 0xfde047);
    const legTitleTxt = this.add
      .text(leftX + 20, contentTop + (compact ? 15 : 17), getLegName(save.selectedLeg).toUpperCase(), {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '14px' : '18px',
        color: '#fde047',
      })
      .setOrigin(0, 0);
    this.rootContainer.add([legTitleBg, legTitleTxt]);

    // Mechanic standing on the right of the preview card
    const mechH = Math.min(previewH * 0.68, compact ? 115 : 175);
    const mech = this.add
      .image(leftX + leftW - (compact ? 42 : 62), contentTop + previewH - stripH + 16, 'mechanic')
      .setOrigin(0.5, 1)
      .setScale(mechH / 512);
    this.rootContainer.add(mech);

    // Live Rover Preview with selected tires & cargo
    const roverScale = Math.min((leftW * 0.56) / 380, compact ? 0.54 : 0.78);
    this.roverBaseY = contentTop + previewH - stripH - 48 * roverScale;
    this.roverPreview = this.add.container(leftX + leftW * 0.40, this.roverBaseY);
    this.roverPreview.setScale(roverScale);

    const body = this.add.image(0, 0, 'rover_body').setScale(0.72);
    const tireFrame = TIRES[save.selectedTire].frameIndex;
    const cargoFrame = WEIGHTS[save.selectedWeight].frameIndex;

    this.cargoSprite = this.add.sprite(-36, -68, 'cargo', cargoFrame).setOrigin(0.5, 0.96).setScale(0.50);
    this.wheelRear = this.add.sprite(-82, 66, 'wheels', tireFrame).setOrigin(0.5, 0.742).setScale(0.36);
    this.wheelFront = this.add.sprite(78, 66, 'wheels', tireFrame).setOrigin(0.5, 0.742).setScale(0.36);
    this.roverPreview.add([this.cargoSprite, body, this.wheelRear, this.wheelFront]);
    this.rootContainer.add(this.roverPreview);

    // Mechanic Science Tip banner at bottom of preview
    const tipH = compact ? 32 : 38;
    const tipBg = this.add
      .rectangle(leftX + leftW / 2, contentTop + previewH - tipH / 2 - 3, leftW - 6, tipH, 0x0f172a, 0.86);
    const tipTxt = this.add
      .text(leftX + leftW / 2, contentTop + previewH - tipH / 2 - 3, getLegScienceTip(save.selectedLeg), {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '11px' : '13px',
        color: '#fef08a',
        align: 'center',
        wordWrap: { width: leftW - 22 },
      })
      .setOrigin(0.5);
    this.rootContainer.add([tipBg, tipTxt]);

    // STATS PANEL (Bottom Left): Traction (mu), Rolling Speed, Suspension
    const statsTop = contentTop + previewH + (compact ? 8 : 12);
    const statsBg = this.add
      .rectangle(leftX + leftW / 2, statsTop + statsH / 2, leftW, statsH, 0x0f172a, 0.88)
      .setStrokeStyle(2, 0x334155);
    this.rootContainer.add(statsBg);

    const stats = computePreviewStats(save.selectedLeg, save.selectedTire, save.selectedWeight, save.shockLevel);
    const barRows = [
      {
        label: `Traction (μ = ${stats.avgMu.toFixed(2)})`,
        value: stats.traction,
        color: stats.avgMu >= 0.72 ? 0x22c55e : stats.avgMu >= 0.45 ? 0xf59e0b : 0xef4444,
      },
      {
        label: 'Rolling Speed',
        value: stats.speed,
        color: 0x38bdf8,
      },
      {
        label: `Shock Grip (Lv.${save.shockLevel})`,
        value: stats.stability,
        color: 0xa855f7,
      },
    ];

    const rowStep = statsH / 3;
    barRows.forEach((row, i) => {
      const ry = statsTop + rowStep * i + rowStep * 0.5;
      const lbl = this.add
        .text(leftX + 12, ry - (compact ? 9 : 11), row.label, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: '#f8fafc',
        })
        .setOrigin(0, 0.5);

      const barW = leftW - 24;
      const barH = compact ? 10 : 13;
      const barY = ry + (compact ? 7 : 9);
      const track = this.add.rectangle(leftX + 12, barY, barW, barH, 0x1e293b).setOrigin(0, 0.5);
      const fill = this.add.rectangle(leftX + 12, barY, Math.max(8, barW * row.value), barH, row.color).setOrigin(0, 0.5);
      this.rootContainer.add([lbl, track, fill]);
    });

    // ─── RIGHT COLUMN: Tires, Weight, Shocks Upgrade, Race CTA ──
    const sectionGap = compact ? 6 : 10;
    const tireSecH = Math.floor(contentH * 0.44);
    const weightSecH = Math.floor(contentH * 0.21);
    const shockSecH = Math.floor(contentH * 0.16);
    const ctaH = contentH - tireSecH - weightSecH - shockSecH - sectionGap * 3;

    // 1. TIRES SECTION (2x2 grid)
    const tirePanel = this.add
      .rectangle(rightX + rightW / 2, contentTop + tireSecH / 2, rightW, tireSecH, 0x0f172a, 0.88)
      .setStrokeStyle(2, 0x334155);
    const tireHdr = this.add
      .text(rightX + 12, contentTop + (compact ? 6 : 8), 'TIRE TREADS (Traction vs Rolling Drag)', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '13px' : '16px',
        color: '#38bdf8',
      })
      .setOrigin(0, 0);
    this.rootContainer.add([tirePanel, tireHdr]);

    const headerOff = compact ? 24 : 32;
    const cardGap = compact ? 6 : 8;
    const cardW = Math.floor((rightW - 24 - cardGap) / 2);
    const cardH = Math.floor((tireSecH - headerOff - 10 - cardGap) / 2);

    TIRE_ORDER.forEach((tireId: TireId, idx: number) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = rightX + 12 + col * (cardW + cardGap) + cardW / 2;
      const cy = contentTop + headerOff + row * (cardH + cardGap) + cardH / 2;
      const t = TIRES[tireId];
      const active = save.selectedTire === tireId;

      const card = this.add
        .rectangle(cx, cy, cardW, cardH, active ? 0x1e3a5f : 0x1e293b)
        .setStrokeStyle(active ? 3 : 1.5, active ? 0xfde047 : 0x475569)
        .setInteractive({ useHandCursor: true });

      const iconSize = Math.min(cardH - 10, compact ? 42 : 56);
      const icon = this.add
        .sprite(cx - cardW / 2 + iconSize * 0.58 + 4, cy, 'wheels', t.frameIndex)
        .setOrigin(0.5, 0.742)
        .setScale(iconSize / 260);

      const textX = cx - cardW / 2 + iconSize + 12;
      const nameTxt = this.add
        .text(textX, cy - (compact ? 10 : 12), t.shortName, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '14px' : '17px',
          color: active ? '#fde047' : '#ffffff',
        })
        .setOrigin(0, 0.5);

      const descTxt = this.add
        .text(textX, cy + (compact ? 8 : 11), t.desc, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '10px' : '12px',
          color: '#cbd5e1',
          wordWrap: { width: cardW - iconSize - 18 },
        })
        .setOrigin(0, 0.5);

      card.on('pointerdown', () => {
        soundManager.unlockAndStartBgm(this);
        soundManager.playSfx(this, 'sfx_swap', 0.58);
        save.selectedTire = tireId;
        persistSave();
        this.triggerRoverBounce();
        this.rebuildUI();
      });

      this.rootContainer.add([card, icon, nameTxt, descTxt]);
    });

    // 2. WEIGHT LOAD SECTION (3 horizontal buttons)
    const weightTop = contentTop + tireSecH + sectionGap;
    const weightPanel = this.add
      .rectangle(rightX + rightW / 2, weightTop + weightSecH / 2, rightW, weightSecH, 0x0f172a, 0.88)
      .setStrokeStyle(2, 0x334155);
    const weightHdr = this.add
      .text(rightX + 12, weightTop + (compact ? 5 : 7), 'WEIGHT LOAD (Normal Force vs Acceleration)', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '13px' : '15px',
        color: '#facc15',
      })
      .setOrigin(0, 0);
    this.rootContainer.add([weightPanel, weightHdr]);

    const wBtnTop = weightTop + (compact ? 24 : 30);
    const wBtnH = weightSecH - (compact ? 30 : 38);
    const wBtnW = Math.floor((rightW - 24 - cardGap * 2) / 3);

    WEIGHT_ORDER.forEach((wId: WeightId, idx: number) => {
      const bx = rightX + 12 + idx * (wBtnW + cardGap) + wBtnW / 2;
      const by = wBtnTop + wBtnH / 2;
      const wCfg = WEIGHTS[wId];
      const active = save.selectedWeight === wId;

      const btn = this.add
        .rectangle(bx, by, wBtnW, wBtnH, active ? 0x1e3a5f : 0x1e293b)
        .setStrokeStyle(active ? 3 : 1.5, active ? 0xfde047 : 0x475569)
        .setInteractive({ useHandCursor: true });

      const lbl = this.add
        .text(bx, by - (compact ? 7 : 8), wCfg.name, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '13px' : '15px',
          color: active ? '#fde047' : '#ffffff',
        })
        .setOrigin(0.5);

      const sub = this.add
        .text(bx, by + (compact ? 9 : 11), wId === 'light' ? 'Fast Accel' : wId === 'medium' ? 'Balanced' : '+Grip Force', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '10px' : '12px',
          color: '#94a3b8',
        })
        .setOrigin(0.5);

      btn.on('pointerdown', () => {
        soundManager.unlockAndStartBgm(this);
        soundManager.playSfx(this, 'sfx_swap', 0.55, 0.9);
        save.selectedWeight = wId;
        persistSave();
        this.triggerRoverBounce();
        this.rebuildUI();
      });

      this.rootContainer.add([btn, lbl, sub]);
    });

    // 3. SHOCK ABSORBERS UPGRADE ROW
    const shockTop = weightTop + weightSecH + sectionGap;
    const shockPanel = this.add
      .rectangle(rightX + rightW / 2, shockTop + shockSecH / 2, rightW, shockSecH, 0x0f172a, 0.88)
      .setStrokeStyle(2, 0x7c3aed);

    const curShock = getShockTier(save.shockLevel);
    const nextShock = SHOCK_TIERS.find((s) => s.level === save.shockLevel + 1) ?? null;

    const shockTitle = this.add
      .text(rightX + 12, shockTop + shockSecH * 0.34, `SHOCKS Lv.${curShock.level}: ${curShock.name}`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '13px' : '16px',
        color: '#e9d5ff',
      })
      .setOrigin(0, 0.5);

    const shockSub = this.add
      .text(rightX + 12, shockTop + shockSecH * 0.72, curShock.desc, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '10px' : '12px',
        color: '#cbd5e1',
      })
      .setOrigin(0, 0.5);

    this.rootContainer.add([shockPanel, shockTitle, shockSub]);

    const upgW = compact ? 116 : 148;
    const upgH = Math.max(32, shockSecH - 14);
    const upgX = rightX + rightW - upgW / 2 - 10;
    const upgY = shockTop + shockSecH / 2;

    if (nextShock) {
      const canAfford = save.coins >= nextShock.cost;
      const upgBtn = this.add
        .rectangle(upgX, upgY, upgW, upgH, canAfford ? 0x9333ea : 0x334155)
        .setStrokeStyle(2, canAfford ? 0xfde047 : 0x64748b)
        .setInteractive({ useHandCursor: canAfford });
      const upgTxt = this.add
        .text(upgX, upgY, `UPGRADE ★${nextShock.cost}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '12px' : '15px',
          color: canAfford ? '#ffffff' : '#94a3b8',
        })
        .setOrigin(0.5);

      upgBtn.on('pointerdown', () => {
        if (!canAfford) return;
        soundManager.unlockAndStartBgm(this);
        soundManager.playSfx(this, 'sfx_upgrade', 0.65);
        save.coins -= nextShock.cost;
        save.shockLevel = nextShock.level;
        persistSave();
        this.triggerRoverBounce();
        this.rebuildUI();
      });
      this.rootContainer.add([upgBtn, upgTxt]);
    } else {
      const maxBadge = this.add
        .rectangle(upgX, upgY, upgW, upgH, 0x14532d)
        .setStrokeStyle(2, 0x4ade80);
      const maxTxt = this.add
        .text(upgX, upgY, 'MAX LEVEL!', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '13px' : '15px',
          color: '#86efac',
        })
        .setOrigin(0.5);
      this.rootContainer.add([maxBadge, maxTxt]);
    }

    // 4. BIG START RACE BUTTON
    const ctaTop = shockTop + shockSecH + sectionGap;
    const ctaCenterY = ctaTop + ctaH / 2;
    const raceBtn = this.add
      .rectangle(rightX + rightW / 2, ctaCenterY, rightW, Math.max(40, ctaH), 0x22c55e)
      .setStrokeStyle(4, 0x15803d)
      .setInteractive({ useHandCursor: true });

    const raceLbl = this.add
      .text(rightX + rightW / 2, ctaCenterY, `START ${getLegName(save.selectedLeg).toUpperCase()}! ▶`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '18px' : '24px',
        color: '#ffffff',
        stroke: '#0f172a',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    raceBtn.on('pointerover', () => raceBtn.setFillStyle(0x16a34a));
    raceBtn.on('pointerout', () => raceBtn.setFillStyle(0x22c55e));
    raceBtn.on('pointerdown', () => this.startRace());
    this.rootContainer.add([raceBtn, raceLbl]);
  }

  private triggerRoverBounce(): void {
    this.bounceVel = -210;
  }

  private startRace(): void {
    if (this.starting) return;
    this.starting = true;
    soundManager.unlockAndStartBgm(this);
    soundManager.playSfx(this, 'sfx_go', 0.6);
    const save = getSave();
    this.scene.start('RaceScene', {
      legId: save.selectedLeg,
      tireId: save.selectedTire,
      weightId: save.selectedWeight,
      shockLevel: save.shockLevel,
    });
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    // Springy bounce preview when swapping tires/weight/shocks
    if (Math.abs(this.bounceOffset) > 0.1 || Math.abs(this.bounceVel) > 0.5) {
      this.bounceVel += -this.bounceOffset * 180 * dt;
      this.bounceVel *= Math.exp(-9 * dt);
      this.bounceOffset += this.bounceVel * dt;
      if (this.roverPreview) {
        this.roverPreview.y = this.roverBaseY + this.bounceOffset;
      }
    }
  }
}
