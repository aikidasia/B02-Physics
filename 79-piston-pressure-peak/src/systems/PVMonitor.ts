import Phaser from 'phaser';
import { ThermoSnapshot } from '../types';
import { MODE_CONFIGS } from './ThermoSim';
import { EngineLayoutRect } from './EngineRoomRenderer';

export class PVMonitor {
  private scene: Phaser.Scene;
  private gfx: Phaser.GameObjects.Graphics;
  private rect: EngineLayoutRect = { x: 800, y: 76, w: 460, h: 480 };

  private titleText: Phaser.GameObjects.Text;
  private pAxisText: Phaser.GameObjects.Text;
  private vAxisText: Phaser.GameObjects.Text;
  private areaLabel: Phaser.GameObjects.Text;
  private effHeaderText: Phaser.GameObjects.Text;
  private actualEffText: Phaser.GameObjects.Text;
  private carnotEffText: Phaser.GameObjects.Text;
  private formulaText: Phaser.GameObjects.Text;
  private rpmText: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.gfx = scene.add.graphics().setDepth(12);

    this.titleText = scene.add
      .text(0, 0, 'LIVE P-V DIAGRAM', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#f8e7c2',
      })
      .setOrigin(0, 0.5)
      .setDepth(14);

    this.rpmText = scene.add
      .text(0, 0, '0 RPM', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#38bdf8',
      })
      .setOrigin(1, 0.5)
      .setDepth(14);

    this.pAxisText = scene.add
      .text(0, 0, 'P (bar)', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#94a3b8',
      })
      .setOrigin(0, 0.5)
      .setDepth(14);

    this.vAxisText = scene.add
      .text(0, 0, 'Volume V (L)', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#94a3b8',
      })
      .setOrigin(1, 0.5)
      .setDepth(14);

    this.areaLabel = scene.add
      .text(0, 0, 'WORK: 0.0 kJ', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#fef08a',
        stroke: '#091118',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(15);

    this.effHeaderText = scene.add
      .text(0, 0, 'EFFICIENCY vs CARNOT LIMIT', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#cbd5e1',
      })
      .setOrigin(0, 0.5)
      .setDepth(14);

    this.actualEffText = scene.add
      .text(0, 0, 'ACTUAL: 0%', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#4ade80',
      })
      .setOrigin(0, 0.5)
      .setDepth(14);

    this.carnotEffText = scene.add
      .text(0, 0, 'CARNOT: 0%', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#fbbf24',
      })
      .setOrigin(1, 0.5)
      .setDepth(14);

    this.formulaText = scene.add
      .text(0, 0, 'Carnot Max = 1 - T_cold / T_hot', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        color: '#94a3b8',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(14);
  }

  public setBounds(rect: EngineLayoutRect): void {
    this.rect = rect;
  }

  public draw(snap: ThermoSnapshot): void {
    const g = this.gfx;
    g.clear();

    const { x, y, w, h } = this.rect;
    const cfg = MODE_CONFIGS[snap.mode];
    const compact = h < 270 || w < 290;

    // Monitor bezel
    g.fillStyle(0x091118, 0.9);
    g.fillRoundedRect(x, y, w, h, 14);
    g.lineStyle(2.5, snap.thermalLock ? 0xef4444 : 0xb47b38, 0.95);
    g.strokeRoundedRect(x, y, w, h, 14);

    // Header bar
    const headerY = y + (compact ? 16 : 20);
    this.titleText
      .setFontSize(compact ? '12px' : '14px')
      .setPosition(x + 14, headerY);
    this.rpmText
      .setFontSize(compact ? '11px' : '13px')
      .setText(snap.thermalLock ? 'STALLED' : `${Math.round(snap.rpm)} RPM`)
      .setColor(snap.thermalLock ? '#f87171' : '#38bdf8')
      .setPosition(x + w - 14, headerY);

    // Plot box
    const effSectionH = compact ? 72 : 94;
    const plotLeft = x + (compact ? 26 : 34);
    const plotRight = x + w - 16;
    const plotTop = headerY + (compact ? 18 : 24);
    const plotBottom = y + h - effSectionH - 18;
    const plotW = Math.max(80, plotRight - plotLeft);
    const plotH = Math.max(70, plotBottom - plotTop);

    // Oscilloscope grid background
    g.fillStyle(0x071a20, 0.95);
    g.fillRoundedRect(plotLeft, plotTop, plotW, plotH, 6);
    g.lineStyle(1, 0x164e63, 0.55);
    for (let i = 1; i < 5; i++) {
      const gx = plotLeft + (plotW * i) / 5;
      const gy = plotTop + (plotH * i) / 5;
      g.lineBetween(gx, plotTop, gx, plotBottom);
      g.lineBetween(plotLeft, gy, plotRight, gy);
    }

    // Axes lines
    g.lineStyle(2, 0x64748b, 0.9);
    g.lineBetween(plotLeft, plotTop, plotLeft, plotBottom);
    g.lineBetween(plotLeft, plotBottom, plotRight, plotBottom);

    this.pAxisText
      .setFontSize(compact ? '9px' : '10px')
      .setPosition(plotLeft + 4, plotTop + 8);
    this.vAxisText
      .setFontSize(compact ? '9px' : '10px')
      .setPosition(plotRight - 2, plotBottom + 9);

    // Map (V, P) -> screen coordinates
    const maxP = cfg.blowoffPressure + 1.0;
    const mapX = (v: number) => plotLeft + ((v - 0.1) / 0.95) * plotW;
    const mapY = (p: number) => plotBottom - Phaser.Math.Clamp(p / maxP, 0, 1) * plotH;

    // Safe pressure ceiling dashed line
    const safeY = mapY(cfg.maxSafePressure);
    g.lineStyle(1.5, 0xef4444, 0.55);
    for (let sx = plotLeft + 4; sx < plotRight - 6; sx += 12) {
      g.lineBetween(sx, safeY, Math.min(plotRight - 2, sx + 6), safeY);
    }

    // Draw enclosed P-V work area polygon
    if (snap.pvLoop.length > 2) {
      const polyPts = snap.pvLoop.map((pt) => new Phaser.Math.Vector2(mapX(pt.v), mapY(pt.p)));
      const fillCol = snap.thermalLock ? 0xef4444 : 0x10b981;
      const strokeCol = snap.thermalLock ? 0xf87171 : 0x34d399;

      g.fillStyle(fillCol, snap.thermalLock ? 0.22 : 0.34);
      g.fillPoints(polyPts, true);

      g.lineStyle(2.5, strokeCol, 0.96);
      g.strokePoints(polyPts, true);

      // Compute centroid for live Work Area badge
      let cx = 0;
      let cy = 0;
      for (const p of polyPts) {
        cx += p.x;
        cy += p.y;
      }
      cx /= polyPts.length;
      cy /= polyPts.length;

      this.areaLabel
        .setFontSize(compact ? '11px' : '13px')
        .setText(
          snap.thermalLock
            ? 'LOCKED (0 kJ)'
            : `W = ${snap.cycleWorkKJ.toFixed(1)} kJ`
        )
        .setColor(snap.thermalLock ? '#fca5a5' : '#fef08a')
        .setPosition(
          Phaser.Math.Clamp(cx, plotLeft + 52, plotRight - 52),
          Phaser.Math.Clamp(cy, plotTop + 20, plotBottom - 16)
        );
    }

    // Current live state dot moving around the P-V loop
    const dotX = mapX(snap.currentPV.v);
    const dotY = mapY(snap.currentPV.p);
    g.fillStyle(0xfef08a, 0.35);
    g.fillCircle(dotX, dotY, 9);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(dotX, dotY, 4.5);

    // Efficiency vs. Carnot Limit section
    const effTop = plotBottom + (compact ? 22 : 26);
    const barX = x + 14;
    const barW = w - 28;
    const barH = compact ? 14 : 18;

    this.effHeaderText
      .setFontSize(compact ? '10px' : '12px')
      .setPosition(barX, effTop);

    const barY = effTop + (compact ? 14 : 18);
    // Bar track
    g.fillStyle(0x1e293b, 1);
    g.fillRoundedRect(barX, barY, barW, barH, 5);

    // Carnot limit zone (translucent amber ceiling)
    const carnotW = Math.max(0, barW * snap.carnotEfficiency);
    if (carnotW > 2) {
      g.fillStyle(0xf59e0b, 0.32);
      g.fillRoundedRect(barX, barY, carnotW, barH, 5);
    }

    // Actual efficiency bar (emerald green, ALWAYS strictly inside Carnot limit)
    const actualW = Math.max(0, Math.min(carnotW - 1, barW * snap.actualEfficiency));
    if (actualW > 2) {
      g.fillStyle(snap.thermalLock ? 0xef4444 : 0x22c55e, 0.95);
      g.fillRoundedRect(barX, barY, actualW, barH, 5);
    }

    // Crisp Carnot ceiling tick line
    const carnotX = barX + carnotW;
    g.lineStyle(3, 0xfbbf24, 1);
    g.lineBetween(carnotX, barY - 3, carnotX, barY + barH + 3);

    // Bar border
    g.lineStyle(1.5, 0x475569, 0.9);
    g.strokeRoundedRect(barX, barY, barW, barH, 5);

    // Efficiency percentages
    const pctY = barY + barH + (compact ? 12 : 16);
    const actualPct = (snap.actualEfficiency * 100).toFixed(1);
    const carnotPct = (snap.carnotEfficiency * 100).toFixed(1);
    this.actualEffText
      .setFontSize(compact ? '10px' : '12px')
      .setText(`ACTUAL: ${actualPct}%`)
      .setPosition(barX, pctY);
    this.carnotEffText
      .setFontSize(compact ? '10px' : '12px')
      .setText(`CARNOT MAX: ${carnotPct}%`)
      .setPosition(barX + barW, pctY);

    this.formulaText
      .setFontSize(compact ? '9px' : '10px')
      .setVisible(!compact || h >= 255)
      .setPosition(x + w * 0.5, pctY + (compact ? 14 : 18));
  }

  public destroy(): void {
    this.gfx.destroy();
    this.titleText.destroy();
    this.pAxisText.destroy();
    this.vAxisText.destroy();
    this.areaLabel.destroy();
    this.effHeaderText.destroy();
    this.actualEffText.destroy();
    this.carnotEffText.destroy();
    this.formulaText.destroy();
    this.rpmText.destroy();
  }
}
