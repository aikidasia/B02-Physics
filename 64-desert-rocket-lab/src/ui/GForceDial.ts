import Phaser from 'phaser';
import { GRAVITY_MS2 } from '../data';

export interface GForceDialState {
  currentG: number;
  currentAccelMs2: number;
  targetAccelMs2: number;
  toleranceMs2: number;
  maxGLimit: number;
  alarmActive: boolean;
}

export class GForceDial extends Phaser.GameObjects.Container {
  private bgGfx: Phaser.GameObjects.Graphics;
  private needleGfx: Phaser.GameObjects.Graphics;
  private gText: Phaser.GameObjects.Text;
  private aText: Phaser.GameObjects.Text;
  private alarmBadge: Phaser.GameObjects.Text;
  private radius: number;
  private displayedG: number = 0;
  private pulseTime: number = 0;
  private lastState: GForceDialState;

  constructor(scene: Phaser.Scene, x: number, y: number, radius = 58) {
    super(scene, x, y);
    this.radius = radius;

    this.bgGfx = scene.add.graphics();
    this.needleGfx = scene.add.graphics();

    this.gText = scene.add
      .text(0, 14, '0.00 G', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#f8e9c8',
        stroke: '#16110d',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    this.aText = scene.add
      .text(0, 31, '0.0 m/s²', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#f5b041',
      })
      .setOrigin(0.5);

    this.alarmBadge = scene.add
      .text(0, radius + 13, 'G-LIMIT ALARM!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#ffffff',
        backgroundColor: '#d92626',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.add([this.bgGfx, this.needleGfx, this.gText, this.aText, this.alarmBadge]);

    this.lastState = {
      currentG: 0,
      currentAccelMs2: 0,
      targetAccelMs2: 5.0,
      toleranceMs2: 0.5,
      maxGLimit: 0.75,
      alarmActive: false,
    };

    this.redrawDialFace();
    this.redrawNeedle();
  }

  public setDialState(state: GForceDialState, snap = false): void {
    const faceChanged =
      Math.abs(state.targetAccelMs2 - this.lastState.targetAccelMs2) > 0.001 ||
      Math.abs(state.toleranceMs2 - this.lastState.toleranceMs2) > 0.001 ||
      Math.abs(state.maxGLimit - this.lastState.maxGLimit) > 0.001;

    this.lastState = { ...state };
    if (snap) {
      this.displayedG = state.currentG;
    }
    if (faceChanged) {
      this.redrawDialFace();
    }

    this.gText.setText(`${state.currentG.toFixed(2)} G`);
    this.aText.setText(`${state.currentAccelMs2.toFixed(1)} m/s²`);
    this.gText.setColor(state.alarmActive ? '#ff5c5c' : '#f8e9c8');
    this.alarmBadge.setVisible(state.alarmActive);
  }

  public tick(dt: number): void {
    this.pulseTime += dt;
    const lerp = 1 - Math.exp(-dt * 12);
    this.displayedG += (this.lastState.currentG - this.displayedG) * lerp;
    this.redrawNeedle();

    if (this.lastState.alarmActive) {
      const flash = Math.sin(this.pulseTime * 16) > 0;
      this.alarmBadge.setAlpha(flash ? 1 : 0.35);
    }
  }

  private getMaxScaleG(): number {
    return Math.max(1.5, Math.ceil((this.lastState.maxGLimit * 1.35) * 4) / 4);
  }

  private gToAngle(g: number): number {
    const startDeg = 145;
    const sweepDeg = 250;
    const frac = Phaser.Math.Clamp(g / this.getMaxScaleG(), 0, 1.05);
    return Phaser.Math.DegToRad(startDeg + sweepDeg * frac);
  }

  private redrawDialFace(): void {
    const g = this.bgGfx;
    const r = this.radius;
    g.clear();

    // Outer gunmetal bezel
    g.fillStyle(0x1f1916, 0.94);
    g.fillCircle(0, 0, r + 5);
    g.lineStyle(3, 0xb89968, 0.9);
    g.strokeCircle(0, 0, r + 4);

    // Inner dial face
    g.fillStyle(0x131110, 0.96);
    g.fillCircle(0, 0, r - 1);

    const maxScaleG = this.getMaxScaleG();
    const arcR = r - 10;

    // Base track arc
    g.lineStyle(8, 0x38322e, 1);
    g.beginPath();
    g.arc(0, 0, arcR, Phaser.Math.DegToRad(145), Phaser.Math.DegToRad(395), false);
    g.strokePath();

    // Green target window arc
    const targetMinG = Math.max(0, (this.lastState.targetAccelMs2 - this.lastState.toleranceMs2) / GRAVITY_MS2);
    const targetMaxG = (this.lastState.targetAccelMs2 + this.lastState.toleranceMs2) / GRAVITY_MS2;
    g.lineStyle(8, 0x2ecc71, 0.95);
    g.beginPath();
    g.arc(0, 0, arcR, this.gToAngle(targetMinG), this.gToAngle(targetMaxG), false);
    g.strokePath();

    // Red G-limit danger zone arc
    const dangerStart = this.gToAngle(this.lastState.maxGLimit);
    const dangerEnd = Phaser.Math.DegToRad(395);
    g.lineStyle(8, 0xe74c3c, 0.95);
    g.beginPath();
    g.arc(0, 0, arcR, dangerStart, dangerEnd, false);
    g.strokePath();

    // Tick marks
    const steps = 8;
    for (let i = 0; i <= steps; i++) {
      const val = (maxScaleG * i) / steps;
      const ang = this.gToAngle(val);
      const inner = i % 2 === 0 ? r - 17 : r - 14;
      const outer = r - 5;
      g.lineStyle(i % 2 === 0 ? 2 : 1, 0xeadbc0, 0.85);
      g.beginPath();
      g.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
      g.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
      g.strokePath();
    }
  }

  private redrawNeedle(): void {
    const g = this.needleGfx;
    const r = this.radius;
    g.clear();

    const ang = this.gToAngle(this.displayedG);
    const needleLen = r - 13;
    const color = this.lastState.alarmActive ? 0xff3b30 : 0xffb732;

    g.lineStyle(3, color, 1);
    g.beginPath();
    g.moveTo(-Math.cos(ang) * 8, -Math.sin(ang) * 8);
    g.lineTo(Math.cos(ang) * needleLen, Math.sin(ang) * needleLen);
    g.strokePath();

    g.fillStyle(0xd8c8a8, 1);
    g.fillCircle(0, 0, 5);
    g.fillStyle(color, 1);
    g.fillCircle(0, 0, 2.5);
  }
}
