import Phaser from 'phaser';
import { EngineMode, ThermoSnapshot } from '../types';
import { MODE_CONFIGS } from './ThermoSim';

interface CoalArc {
  sprite: Phaser.GameObjects.Image;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  t: number;
  duration: number;
}

interface SimpleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  alpha: number;
}

export interface EngineLayoutRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export class EngineRoomRenderer {
  private scene: Phaser.Scene;
  private gfx: Phaser.GameObjects.Graphics;
  private fxGfx: Phaser.GameObjects.Graphics;
  private gaugeSprites: Phaser.GameObjects.Image[] = [];
  private gaugeLabels: Phaser.GameObjects.Text[] = [];
  private gaugeValues: Phaser.GameObjects.Text[] = [];
  private sectionLabels: Phaser.GameObjects.Text[] = [];

  private rect: EngineLayoutRect = { x: 20, y: 76, w: 760, h: 480 };
  private coalArcs: CoalArc[] = [];
  private particles: SimpleParticle[] = [];
  private waterPhase = 0;
  private flamePhase = 0;

  // Key anchor coordinates for VFX spawning
  private fireboxCenter = { x: 160, y: 360 };
  private ventNozzle = { x: 170, y: 180 };
  private condenserCenter = { x: 640, y: 310 };

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.gfx = scene.add.graphics().setDepth(10);
    this.fxGfx = scene.add.graphics().setDepth(16);

    const gaugeTitles = ['BOILER T_HOT', 'PRESSURE', 'SINK T_COLD'];
    for (let i = 0; i < 3; i++) {
      const img = scene.add.image(0, 0, 'brass_gauge').setDepth(12);
      this.gaugeSprites.push(img);

      const lbl = scene.add
        .text(0, 0, gaugeTitles[i], {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '12px',
          color: '#f8e7c2',
          stroke: '#0b0d12',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0)
        .setDepth(14);
      this.gaugeLabels.push(lbl);

      const val = scene.add
        .text(0, 0, '--', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '13px',
          color: '#1b1610',
        })
        .setOrigin(0.5, 0.5)
        .setDepth(14);
      this.gaugeValues.push(val);
    }

    const secNames = ['HOT BOILER', 'PISTON & FLYWHEEL', 'COLD CONDENSER'];
    for (let i = 0; i < 3; i++) {
      const t = scene.add
        .text(0, 0, secNames[i], {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '12px',
          color: '#cbd5e1',
          backgroundColor: '#0f172acc',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setDepth(14);
      this.sectionLabels.push(t);
    }
  }

  public setBounds(rect: EngineLayoutRect): void {
    this.rect = rect;
  }

  public spawnCoalThrow(fromX?: number, fromY?: number): void {
    const sx = fromX ?? this.rect.x + this.rect.w * 0.14;
    const sy = fromY ?? this.rect.y + this.rect.h + 24;
    const img = this.scene.add
      .image(sx, sy, 'coal_chunk')
      .setDepth(18)
      .setScale(0.14);
    this.coalArcs.push({
      sprite: img,
      startX: sx,
      startY: sy,
      targetX: this.fireboxCenter.x + (Math.random() - 0.5) * 26,
      targetY: this.fireboxCenter.y + (Math.random() - 0.5) * 14,
      t: 0,
      duration: 0.34,
    });
  }

  public spawnSteamVentBurst(): void {
    for (let i = 0; i < 16; i++) {
      this.particles.push({
        x: this.ventNozzle.x + (Math.random() - 0.5) * 10,
        y: this.ventNozzle.y,
        vx: (Math.random() - 0.5) * 75,
        vy: -95 - Math.random() * 110,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        size: 7 + Math.random() * 10,
        color: 0xe2e8f0,
        alpha: 0.78,
      });
    }
  }

  public spawnCoolantSplash(): void {
    for (let i = 0; i < 12; i++) {
      this.particles.push({
        x: this.condenserCenter.x + (Math.random() - 0.5) * 54,
        y: this.condenserCenter.y + (Math.random() - 0.5) * 44,
        vx: (Math.random() - 0.5) * 40,
        vy: -20 - Math.random() * 35,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.3,
        size: 4 + Math.random() * 5,
        color: 0x38bdf8,
        alpha: 0.85,
      });
    }
  }

  public updateAndDraw(snap: ThermoSnapshot, dt: number): void {
    const g = this.gfx;
    const fg = this.fxGfx;
    g.clear();
    fg.clear();

    this.flamePhase += dt * (6 + snap.fireIntensity * 9);
    this.waterPhase += dt * (2.5 + snap.coolingFlow * 10);

    const { x, y, w, h } = this.rect;
    const isGeo = snap.mode === 'geothermal';
    const cfg = MODE_CONFIGS[snap.mode];

    // Subtle dark cutaway backing frame so machinery pops crisply over backdrop
    g.fillStyle(0x0b0f17, 0.72);
    g.fillRoundedRect(x, y, w, h, 14);
    g.lineStyle(2.5, isGeo ? 0x475569 : 0x92622b, 0.92);
    g.strokeRoundedRect(x, y, w, h, 14);

    // Top Brass Gauges row
    const gaugeRadius = Math.max(28, Math.min(44, h * 0.115, w * 0.068));
    const gaugeY = y + gaugeRadius + 14;
    const gaugeXs = [x + w * 0.18, x + w * 0.5, x + w * 0.82];

    const tHotNorm = Phaser.Math.Clamp(
      (snap.tHot - cfg.tHotMin) / (cfg.tHotMax - cfg.tHotMin),
      0,
      1
    );
    const pNorm = Phaser.Math.Clamp(snap.pressure / cfg.blowoffPressure, 0, 1);
    const tColdNorm = Phaser.Math.Clamp(
      (snap.tCold - cfg.tColdMin) / (cfg.tColdMax - cfg.tColdMin),
      0,
      1
    );

    this.drawGauge(
      0,
      gaugeXs[0],
      gaugeY,
      gaugeRadius,
      tHotNorm,
      `${Math.round(snap.tHot)}K`,
      0xf97316,
      false,
      g
    );
    this.drawGauge(
      1,
      gaugeXs[1],
      gaugeY,
      gaugeRadius,
      pNorm,
      `${snap.pressure.toFixed(1)}b`,
      snap.overpressure ? 0xef4444 : 0x22c55e,
      snap.overpressure,
      g
    );
    this.drawGauge(
      2,
      gaugeXs[2],
      gaugeY,
      gaugeRadius,
      tColdNorm,
      `${Math.round(snap.tCold)}K`,
      snap.thermalLock ? 0xef4444 : 0x38bdf8,
      snap.thermalLock,
      g
    );

    // Machinery cutaway band beneath gauges
    const machTop = gaugeY + gaugeRadius + 24;
    const machH = Math.max(120, y + h - machTop - 22);
    const machMidY = machTop + machH * 0.52;

    // 1. HOT BOILER & FIREBOX (Left ~27% of bay)
    const boilerW = w * 0.24;
    const boilerH = machH * 0.84;
    const boilerX = x + w * 0.04;
    const boilerY = machTop + (machH - boilerH) * 0.5;
    this.drawBoiler(g, boilerX, boilerY, boilerW, boilerH, snap, isGeo);

    // 2. COLD CONDENSER (Right ~24% of bay)
    const condW = w * 0.22;
    const condH = machH * 0.82;
    const condX = x + w - condW - w * 0.04;
    const condY = machTop + (machH - condH) * 0.5;
    this.drawCondenser(g, condX, condY, condW, condH, snap, isGeo);

    // 3. CONNECTING PIPES (Boiler -> Cylinder -> Condenser)
    const cylLeftX = boilerX + boilerW + w * 0.035;
    const cylW = w * 0.19;
    const cylH = Math.min(machH * 0.44, 86);
    const cylY = machMidY - cylH * 0.5;

    // High-pressure hot steam pipe (Boiler -> Cylinder)
    g.lineStyle(12, 0x334155, 1);
    g.lineBetween(boilerX + boilerW - 2, cylY + cylH * 0.35, cylLeftX + 4, cylY + cylH * 0.35);
    g.lineStyle(6, snap.thermalLock ? 0x64748b : 0xf59e0b, 0.85);
    g.lineBetween(boilerX + boilerW - 2, cylY + cylH * 0.35, cylLeftX + 4, cylY + cylH * 0.35);

    // Exhaust steam pipe (Cylinder bottom -> Condenser)
    const exhaustY = cylY + cylH + 16;
    g.lineStyle(10, 0x334155, 1);
    g.beginPath();
    g.moveTo(cylLeftX + cylW * 0.35, cylY + cylH);
    g.lineTo(cylLeftX + cylW * 0.35, exhaustY);
    g.lineTo(condX + 4, exhaustY);
    g.strokePath();
    g.lineStyle(4, snap.thermalLock ? 0xef4444 : 0x94a3b8, 0.85);
    g.beginPath();
    g.moveTo(cylLeftX + cylW * 0.35, cylY + cylH);
    g.lineTo(cylLeftX + cylW * 0.35, exhaustY);
    g.lineTo(condX + 4, exhaustY);
    g.strokePath();

    // 4. PISTON CYLINDER, CONNECTING ROD & FLYWHEEL (Center)
    const wheelR = Math.min(machH * 0.34, w * 0.095, 68);
    const wheelX = Math.min(condX - wheelR - 16, cylLeftX + cylW + wheelR * 1.45);
    const wheelY = machMidY;
    this.drawPistonAndFlywheel(
      g,
      cylLeftX,
      cylY,
      cylW,
      cylH,
      wheelX,
      wheelY,
      wheelR,
      snap,
      isGeo
    );

    // Section labels along bottom of machinery bay
    const labelY = y + h - 13;
    const labelFont = w < 540 ? '10px' : '12px';
    this.sectionLabels[0]
      .setFontSize(labelFont)
      .setText(isGeo ? 'GEOTHERMAL CORE' : 'HOT BOILER')
      .setPosition(boilerX + boilerW * 0.5, labelY);
    this.sectionLabels[1]
      .setFontSize(labelFont)
      .setText(isGeo ? 'TURBINE PISTON' : 'PISTON & FLYWHEEL')
      .setPosition((cylLeftX + wheelX + wheelR * 0.4) * 0.5, labelY);
    this.sectionLabels[2]
      .setFontSize(labelFont)
      .setText('COLD CONDENSER')
      .setPosition(condX + condW * 0.5, labelY);

    // Ambient embers when firebox is hot
    if (snap.fireIntensity > 0.35 && Math.random() < snap.fireIntensity * 0.45) {
      this.particles.push({
        x: this.fireboxCenter.x + (Math.random() - 0.5) * (boilerW * 0.5),
        y: this.fireboxCenter.y + 8,
        vx: (Math.random() - 0.5) * 18,
        vy: -28 - Math.random() * 35,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        size: 2.2 + Math.random() * 2.5,
        color: Math.random() < 0.5 ? 0xfbbf24 : 0xf97316,
        alpha: 0.9,
      });
    }

    // Continuous steam wisp when venting
    if (snap.ventingAmount > 0.15 && Math.random() < 0.7) {
      this.particles.push({
        x: this.ventNozzle.x + (Math.random() - 0.5) * 6,
        y: this.ventNozzle.y,
        vx: (Math.random() - 0.5) * 35,
        vy: -80 - Math.random() * 60,
        life: 0,
        maxLife: 0.45,
        size: 6 + Math.random() * 7,
        color: 0xf1f5f9,
        alpha: 0.65 * snap.ventingAmount,
      });
    }

    // Update flying coal arcs & particles
    this.updateCoalArcs(dt);
    this.updateParticles(dt, fg);
  }

  private drawGauge(
    idx: number,
    cx: number,
    cy: number,
    radius: number,
    normValue: number,
    valueText: string,
    arcColor: number,
    alertFlash: boolean,
    g: Phaser.GameObjects.Graphics
  ): void {
    const img = this.gaugeSprites[idx];
    const scale = (radius * 2) / 256;
    img.setPosition(cx, cy).setScale(scale);

    // Colored status arc on inner parchment rim
    const startRad = Phaser.Math.DegToRad(135);
    const sweepRad = Phaser.Math.DegToRad(270);
    const valRad = startRad + sweepRad * normValue;

    const innerR = radius * 0.64;
    g.lineStyle(Math.max(3, radius * 0.11), arcColor, alertFlash ? 0.95 : 0.72);
    g.beginPath();
    g.arc(cx, cy, innerR, startRad, valRad, false);
    g.strokePath();

    // Animated dial needle
    const needleLen = radius * 0.58;
    const nx = cx + Math.cos(valRad) * needleLen;
    const ny = cy + Math.sin(valRad) * needleLen;
    this.fxGfx.lineStyle(Math.max(2.2, radius * 0.075), alertFlash ? 0xdc2626 : 0x1e293b, 1);
    this.fxGfx.lineBetween(cx, cy, nx, ny);
    this.fxGfx.fillStyle(0xb45309, 1);
    this.fxGfx.fillCircle(cx, cy, Math.max(3.5, radius * 0.11));

    // Readout & title
    const valFont = radius < 34 ? '10px' : '12px';
    this.gaugeValues[idx]
      .setFontSize(valFont)
      .setText(valueText)
      .setPosition(cx, cy + radius * 0.34);
    this.gaugeLabels[idx]
      .setFontSize(radius < 34 ? '10px' : '11px')
      .setPosition(cx, cy + radius + 3);
  }

  private drawBoiler(
    g: Phaser.GameObjects.Graphics,
    bx: number,
    by: number,
    bw: number,
    bh: number,
    snap: ThermoSnapshot,
    isGeo: boolean
  ): void {
    const hullColor = isGeo ? 0x334155 : 0x452c1e;
    const trimColor = isGeo ? 0x64748b : 0xb47b38;

    // Outer boiler tank
    g.fillStyle(hullColor, 1);
    g.fillRoundedRect(bx, by, bw, bh, 12);
    g.lineStyle(3, trimColor, 1);
    g.strokeRoundedRect(bx, by, bw, bh, 12);

    // Top steam vent valve nozzle (on upper-right boiler shoulder, clear of T_HOT dial)
    const nozzleX = bx + bw * 0.84;
    const nozzleY = by - 10;
    this.ventNozzle = { x: nozzleX, y: nozzleY };
    g.fillStyle(snap.overpressure ? 0xef4444 : 0xd97706, 1);
    g.fillRect(nozzleX - 9, by - 11, 18, 12);
    g.lineStyle(2, 0xfef3c7, 0.9);
    g.strokeRect(nozzleX - 9, by - 11, 18, 12);

    // Upper steam chamber cutaway
    const steamX = bx + 8;
    const steamY = by + 10;
    const steamW = bw - 16;
    const steamH = bh * 0.44;
    g.fillStyle(0x1e293b, 0.95);
    g.fillRoundedRect(steamX, steamY, steamW, steamH, 6);

    // Pressurized steam glow inside upper chamber
    const pRatio = Phaser.Math.Clamp(snap.pressure / MODE_CONFIGS[snap.mode].maxSafePressure, 0, 1);
    const steamColor = snap.overpressure ? 0xf87171 : 0xfbbf24;
    g.fillStyle(steamColor, 0.18 + pRatio * 0.45);
    g.fillRoundedRect(steamX + 2, steamY + 2, steamW - 4, steamH - 4, 5);

    // Boiling water band at base of steam chamber
    const waterH = steamH * 0.32;
    g.fillStyle(isGeo ? 0x0ea5e9 : 0x3b82f6, 0.65);
    g.fillRect(steamX + 2, steamY + steamH - waterH - 2, steamW - 4, waterH);

    // Lower firebox chamber
    const fireX = bx + 8;
    const fireY = steamY + steamH + 8;
    const fireW = bw - 16;
    const fireH = bh - steamH - 26;
    this.fireboxCenter = { x: fireX + fireW * 0.5, y: fireY + fireH * 0.62 };

    g.fillStyle(0x140d0a, 1);
    g.fillRoundedRect(fireX, fireY, fireW, fireH, 6);
    g.lineStyle(2, isGeo ? 0xf97316 : 0x78350f, 0.9);
    g.strokeRoundedRect(fireX, fireY, fireW, fireH, 6);

    // Glowing coal bed / geothermal core
    const heatGlow = Phaser.Math.Clamp(snap.fireIntensity, 0.15, 1);
    g.fillStyle(0xea580c, 0.35 + heatGlow * 0.55);
    g.fillRoundedRect(fireX + 3, fireY + fireH * 0.52, fireW - 6, fireH * 0.44, 4);

    // Animated roaring flames
    const flameCount = 5;
    for (let i = 0; i < flameCount; i++) {
      const fx = fireX + 10 + ((fireW - 20) * i) / (flameCount - 1);
      const sway = Math.sin(this.flamePhase + i * 1.4) * 4;
      const fh = (fireH * 0.3 + fireH * 0.5 * heatGlow) * (0.8 + 0.25 * Math.sin(this.flamePhase * 1.3 + i));
      const baseY = fireY + fireH - 5;

      g.fillStyle(0xf97316, 0.85);
      g.fillTriangle(fx - 9, baseY, fx + 9, baseY, fx + sway, baseY - fh);
      g.fillStyle(0xfde047, 0.88);
      g.fillTriangle(fx - 5, baseY, fx + 5, baseY, fx + sway * 0.6, baseY - fh * 0.62);
    }
  }

  private drawPistonAndFlywheel(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    cw: number,
    ch: number,
    wx: number,
    wy: number,
    wr: number,
    snap: ThermoSnapshot,
    isGeo: boolean
  ): void {
    // Cutaway cylinder housing
    g.fillStyle(0x1e293b, 0.95);
    g.fillRoundedRect(cx, cy, cw, ch, 8);
    g.lineStyle(3.5, isGeo ? 0x94a3b8 : 0xd99b43, 1);
    g.strokeRoundedRect(cx, cy, cw, ch, 8);

    // Piston travel range inside cylinder
    const pistonW = Math.max(14, cw * 0.16);
    const minPistonX = cx + 12;
    const maxPistonX = cx + cw - pistonW - 10;
    const pistonX = minPistonX + (maxPistonX - minPistonX) * snap.pistonNorm;

    // Pressurized working steam inside left chamber of cylinder
    const chamberW = Math.max(4, pistonX - (cx + 4));
    const isExpanding = snap.crankAngle <= Math.PI;
    const steamTint = snap.thermalLock
      ? 0xef4444
      : isExpanding
        ? 0xf59e0b
        : 0x64748b;
    const steamAlpha = snap.thermalLock ? 0.42 : isExpanding ? 0.58 : 0.3;
    g.fillStyle(steamTint, steamAlpha);
    g.fillRect(cx + 4, cy + 4, chamberW, ch - 8);

    // Flywheel rim & spokes
    g.lineStyle(7, isGeo ? 0x38bdf8 : 0xb47b38, 1);
    g.strokeCircle(wx, wy, wr);
    g.lineStyle(2, 0xfef3c7, 0.65);
    g.strokeCircle(wx, wy, wr - 4);
    g.fillStyle(0x0f172a, 0.72);
    g.fillCircle(wx, wy, wr - 6);

    // Rotating spokes
    const spokeCount = isGeo ? 6 : 5;
    for (let i = 0; i < spokeCount; i++) {
      const a = snap.crankAngle + (i * Math.PI * 2) / spokeCount;
      g.lineStyle(isGeo ? 3.5 : 4.5, isGeo ? 0x7dd3fc : 0xd99b43, 0.92);
      g.lineBetween(wx, wy, wx + Math.cos(a) * (wr - 6), wy + Math.sin(a) * (wr - 6));
    }

    // Crankpin on flywheel
    const crankR = wr * 0.56;
    const pinX = wx + Math.cos(snap.crankAngle + Math.PI) * crankR;
    const pinY = wy + Math.sin(snap.crankAngle + Math.PI) * crankR;

    // Piston rod & articulated connecting rod
    const wristX = pistonX + pistonW * 0.5;
    const wristY = cy + ch * 0.5;
    g.lineStyle(6, 0x94a3b8, 1);
    g.lineBetween(wristX, wristY, pinX, pinY);
    g.lineStyle(2, 0xf8fafc, 0.85);
    g.lineBetween(wristX, wristY, pinX, pinY);

    // Piston head with brass rings
    g.fillStyle(isGeo ? 0xcbd5e1 : 0xeab308, 1);
    g.fillRoundedRect(pistonX, cy + 5, pistonW, ch - 10, 3);
    g.lineStyle(2, 0x1e293b, 0.9);
    g.strokeRoundedRect(pistonX, cy + 5, pistonW, ch - 10, 3);
    g.lineBetween(pistonX + 4, cy + 6, pistonX + 4, cy + ch - 6);

    // Flywheel center hub & crankpin rivets
    g.fillStyle(0xf59e0b, 1);
    g.fillCircle(wx, wy, 7);
    g.fillStyle(0xfef08a, 1);
    g.fillCircle(pinX, pinY, 5);
  }

  private drawCondenser(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    cw: number,
    ch: number,
    snap: ThermoSnapshot,
    isGeo: boolean
  ): void {
    const cfg = MODE_CONFIGS[snap.mode];
    this.condenserCenter = { x: cx + cw * 0.5, y: cy + ch * 0.5 };

    const heatNorm = Phaser.Math.Clamp(
      (snap.tCold - cfg.tColdMin) / (cfg.tColdLock - cfg.tColdMin),
      0,
      1
    );

    // Tank housing
    g.fillStyle(0x0f172a, 0.96);
    g.fillRoundedRect(cx, cy, cw, ch, 12);
    g.lineStyle(
      3,
      snap.thermalLock ? 0xef4444 : isGeo ? 0x38bdf8 : 0x60a5fa,
      1
    );
    g.strokeRoundedRect(cx, cy, cw, ch, 12);

    // Condenser coolant water fill (color shifts from crisp cyan -> warm amber -> danger red)
    const waterColor = snap.thermalLock
      ? 0xdc2626
      : heatNorm > 0.72
        ? 0xf59e0b
        : 0x0284c7;
    const fillH = ch * 0.78;
    const fillY = cy + ch - fillH - 6;
    g.fillStyle(waterColor, 0.42 + snap.coolingFlow * 0.28);
    g.fillRoundedRect(cx + 6, fillY, cw - 12, fillH, 6);

    // Serpentine cooling coil pipes inside condenser
    const coils = 4;
    const coilTop = cy + 18;
    const coilSpan = ch - 36;
    g.lineStyle(5, snap.coolingFlow > 0.15 ? 0x38bdf8 : 0x64748b, 0.95);
    g.beginPath();
    for (let i = 0; i <= coils; i++) {
      const py = coilTop + (coilSpan * i) / coils;
      const left = cx + 14;
      const right = cx + cw - 14;
      if (i === 0) {
        g.moveTo(left, py);
      } else {
        g.lineTo(i % 2 === 1 ? right : left, py);
      }
      if (i < coils) {
        const nextY = coilTop + (coilSpan * (i + 1)) / coils;
        g.lineTo(i % 2 === 1 ? right : left, nextY);
      }
    }
    g.strokePath();

    // Animated flowing coolant pulses directly along the horizontal coils when pumping
    if (snap.coolingFlow > 0.08) {
      g.fillStyle(0xe0f2fe, 0.95);
      for (let i = 0; i < 8; i++) {
        const t = (this.waterPhase * 0.16 + i / 8) % 1;
        const seg = Math.min(coils, Math.floor(t * (coils + 1)));
        const segT = (t * (coils + 1)) % 1;
        const py = coilTop + (coilSpan * seg) / coils;
        const px =
          seg % 2 === 0
            ? cx + 14 + (cw - 28) * segT
            : cx + cw - 14 - (cw - 28) * segT;
        g.fillCircle(px, py, 3.6);
      }
    }

    // Thermal Lock flashing warning X overlay inside condenser
    if (snap.thermalLock) {
      const pulse = 0.55 + 0.45 * Math.sin(this.flamePhase * 1.4);
      g.lineStyle(4, 0xfef2f2, pulse);
      g.lineBetween(cx + 18, cy + 18, cx + cw - 18, cy + ch - 18);
      g.lineBetween(cx + cw - 18, cy + 18, cx + 18, cy + ch - 18);
    }
  }

  private updateCoalArcs(dt: number): void {
    for (let i = this.coalArcs.length - 1; i >= 0; i--) {
      const arc = this.coalArcs[i];
      arc.t += dt;
      const u = Math.min(1, arc.t / arc.duration);
      const px = Phaser.Math.Linear(arc.startX, arc.targetX, u);
      const py =
        Phaser.Math.Linear(arc.startY, arc.targetY, u) - Math.sin(u * Math.PI) * 70;
      arc.sprite.setPosition(px, py);
      arc.sprite.setRotation(u * Math.PI * 2.2);
      arc.sprite.setScale(0.14 * (1 - u * 0.35));

      if (u >= 1) {
        // Ember burst on impact
        for (let k = 0; k < 8; k++) {
          this.particles.push({
            x: arc.targetX,
            y: arc.targetY,
            vx: (Math.random() - 0.5) * 90,
            vy: -30 - Math.random() * 80,
            life: 0,
            maxLife: 0.35 + Math.random() * 0.25,
            size: 3 + Math.random() * 3,
            color: k % 2 === 0 ? 0xfbbf24 : 0xf97316,
            alpha: 1,
          });
        }
        arc.sprite.destroy();
        this.coalArcs.splice(i, 1);
      }
    }
  }

  private updateParticles(dt: number, fg: Phaser.GameObjects.Graphics): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const a = p.alpha * (1 - p.life / p.maxLife);
      fg.fillStyle(p.color, a);
      fg.fillCircle(p.x, p.y, p.size * (0.7 + 0.5 * (p.life / p.maxLife)));
    }
  }

  public destroy(): void {
    this.gfx.destroy();
    this.fxGfx.destroy();
    this.gaugeSprites.forEach((s) => s.destroy());
    this.gaugeLabels.forEach((t) => t.destroy());
    this.gaugeValues.forEach((t) => t.destroy());
    this.sectionLabels.forEach((t) => t.destroy());
    this.coalArcs.forEach((a) => a.sprite.destroy());
    this.coalArcs = [];
    this.particles = [];
  }
}
