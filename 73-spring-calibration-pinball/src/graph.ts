import { computeElasticPE, computeForce, MAX_STRETCH_M, SPRINGS } from './physics';

export interface GraphRenderParams {
  selectedSpringIndex: number;
  pullBackX: number;
  targetPE: number;
}

export class ForceStretchGraph {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for ForceStretchGraph');
    this.ctx = ctx;
  }

  public render(params: GraphRenderParams): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(180, Math.floor(rect.width));
    const cssH = Math.max(84, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const targetW = Math.floor(cssW * dpr);
    const targetH = Math.floor(cssH * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Background fill
    ctx.fillStyle = '#050a18';
    ctx.fillRect(0, 0, cssW, cssH);

    const padL = 34;
    const padR = 12;
    const padT = 14;
    const padB = 26;
    const plotW = cssW - padL - padR;
    const plotH = cssH - padT - padB;

    const maxX = MAX_STRETCH_M; // 0.50 m
    const maxF = 100; // 100 N (covers k=180 * 0.50 = 90 N cleanly)

    const toPxX = (x: number) => padL + (x / maxX) * plotW;
    const toPxY = (f: number) => padT + plotH - (f / maxF) * plotH;

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 1;
    for (let xTick = 0.1; xTick <= 0.501; xTick += 0.1) {
      const px = toPxX(xTick);
      ctx.beginPath();
      ctx.moveTo(px, padT);
      ctx.lineTo(px, padT + plotH);
      ctx.stroke();
    }
    for (let fTick = 20; fTick <= 100; fTick += 20) {
      const py = toPxY(fTick);
      ctx.beginPath();
      ctx.moveTo(padL, py);
      ctx.lineTo(padL + plotW, py);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    // Axis ticks & labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 9px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let xTick = 0.1; xTick <= 0.501; xTick += 0.1) {
      ctx.fillText(xTick.toFixed(1), toPxX(xTick), padT + plotH + 3);
    }
    ctx.fillStyle = '#22d3ee';
    ctx.fillText('Stretch x (m)', padL + plotW * 0.5, padT + plotH + 14);

    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let fTick = 20; fTick <= 100; fTick += 40) {
      ctx.fillText(`${fTick}`, padL - 5, toPxY(fTick));
    }
    ctx.fillStyle = '#22d3ee';
    ctx.textAlign = 'left';
    ctx.fillText('F (N)', padL + 4, padT + 4);

    // Draw reference slope lines for all 4 springs
    SPRINGS.forEach((sp, idx) => {
      const isSelected = idx === params.selectedSpringIndex;
      if (isSelected) return;
      ctx.save();
      ctx.strokeStyle = sp.colorHex;
      ctx.globalAlpha = 0.22;
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(toPxX(0), toPxY(0));
      ctx.lineTo(toPxX(maxX), toPxY(computeForce(sp.k, maxX)));
      ctx.stroke();
      ctx.restore();
    });

    const active = SPRINGS[params.selectedSpringIndex] ?? SPRINGS[1];
    const xVal = params.pullBackX;
    const fVal = computeForce(active.k, xVal);
    const peVal = computeElasticPE(active.k, xVal);

    // Shaded triangle area = 1/2 * k * x^2 = Elastic Potential Energy
    const xPx = toPxX(xVal);
    const yPx = toPxY(fVal);
    const baseY = toPxY(0);

    const grad = ctx.createLinearGradient(padL, yPx, xPx, baseY);
    grad.addColorStop(0, `${active.colorHex}66`);
    grad.addColorStop(1, `${active.colorHex}18`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(toPxX(0), baseY);
    ctx.lineTo(xPx, yPx);
    ctx.lineTo(xPx, baseY);
    ctx.closePath();
    ctx.fill();

    // Active full spring slope line
    ctx.save();
    ctx.strokeStyle = active.colorHex;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(toPxX(0), baseY);
    ctx.lineTo(toPxX(maxX), toPxY(computeForce(active.k, maxX)));
    ctx.stroke();
    ctx.restore();

    // Bright active segment from 0 to xVal
    ctx.save();
    ctx.strokeStyle = active.colorHex;
    ctx.shadowColor = active.colorHex;
    ctx.shadowBlur = 8;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(toPxX(0), baseY);
    ctx.lineTo(xPx, yPx);
    ctx.stroke();
    ctx.restore();

    // Dashed coordinate crosshairs
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.setLineDash([3, 2]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xPx, yPx);
    ctx.lineTo(xPx, baseY);
    ctx.moveTo(padL, yPx);
    ctx.lineTo(xPx, yPx);
    ctx.stroke();
    ctx.restore();

    // Goal energy marker along current spring slope (if reachable with current k)
    const xGoal = Math.sqrt((2 * params.targetPE) / active.k);
    if (xGoal <= maxX && xGoal >= 0.08) {
      const gx = toPxX(xGoal);
      const gy = toPxY(computeForce(active.k, xGoal));
      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(gx, gy, 5.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (xGoal > maxX && cssH >= 110) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 9px "Chakra Petch", sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText('USE STIFFER k', padL + plotW - 2, padT + 2);
    }

    // Current operating point dot
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = active.colorHex;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = active.colorHex;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(xPx, yPx, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Area label inside/near triangle
    if (cssH >= 100) {
      ctx.fillStyle = '#fde68a';
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`Area = ${peVal.toFixed(2)} J`, padL + plotW - 3, padT + plotH - 4);
    }

    ctx.restore();
  }
}
