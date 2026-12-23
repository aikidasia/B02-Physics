import { TelemetrySample } from '../types';

export interface ForceGraphRenderState {
  samples: TelemetrySample[];
  previousSamples: TelemetrySample[] | null;
  progressIndex: number; // How many samples to reveal (0..samples.length)
  fractureLimitN: number;
  impulseNs: number;
  peakForceN: number;
  passed: boolean | null;
}

export class ForceGraph {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable for ForceGraph');
    this.ctx = ctx;
  }

  public render(state: ForceGraphRenderState): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(220, Math.round(rect.width || 300));
    const cssH = Math.max(110, Math.round(rect.height || 150));

    if (this.canvas.width !== Math.round(cssW * dpr) || this.canvas.height !== Math.round(cssH * dpr)) {
      this.canvas.width = Math.round(cssW * dpr);
      this.canvas.height = Math.round(cssH * dpr);
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Clear with matte lab console dark background
    ctx.fillStyle = '#0f1419';
    ctx.fillRect(0, 0, cssW, cssH);

    const padL = 44;
    const padR = 24;
    const padT = 18;
    const padB = 24;
    const plotW = cssW - padL - padR;
    const plotH = cssH - padT - padB;

    // Determine Y & X axis scales cleanly
    const maxSampleForce = Math.max(
      state.fractureLimitN * 1.35,
      state.peakForceN * 1.12,
      ...(state.previousSamples ? state.previousSamples.map((s) => s.forceN * 1.05) : [0])
    );
    const yMax = Math.ceil(maxSampleForce / 500) * 500;

    const lastT = state.samples.length > 0 ? state.samples[state.samples.length - 1].tMs : 100;
    const prevLastT =
      state.previousSamples && state.previousSamples.length > 0
        ? state.previousSamples[state.previousSamples.length - 1].tMs
        : 0;
    const xMax = Math.max(100, Math.ceil(Math.max(lastT, prevLastT) / 20) * 20);

    const toX = (tMs: number) => padL + (tMs / xMax) * plotW;
    const toY = (fN: number) => padT + plotH - (Math.min(fN, yMax) / yMax) * plotH;

    // Calibration grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    const ySteps = 4;
    for (let i = 0; i <= ySteps; i++) {
      const y = padT + (plotH * i) / ySteps;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();

      const val = Math.round(yMax * (1 - i / ySteps));
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px "Space Mono", monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(val >= 1000 ? `${(val / 1000).toFixed(1)}k` : `${val}`, padL - 6, y);
    }

    const xSteps = 4;
    for (let i = 0; i <= xSteps; i++) {
      const x = padL + (plotW * i) / xSteps;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();

      const tVal = Math.round((xMax * i) / xSteps);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`${tVal}ms`, x, padT + plotH + 6);
    }

    // Previous run ghost curve (for visual Δt comparison!)
    if (state.previousSamples && state.previousSamples.length > 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.36)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      state.previousSamples.forEach((s, idx) => {
        const px = toX(s.tMs);
        const py = toY(s.forceN);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();
    }

    // Horizontal dashed Fracture Limit line
    const limitY = toY(state.fractureLimitN);
    ctx.save();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, limitY);
    ctx.lineTo(padL + plotW, limitY);
    ctx.stroke();
    ctx.restore();

    // Limit label pill
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 10px "Space Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`FRACTURE LIMIT ${state.fractureLimitN} N`, padL + plotW - 2, Math.max(padT + 10, limitY - 3));

    // Current active force curve + shaded Impulse area (J = ∫F dt)
    const count = Math.min(state.samples.length, Math.max(0, state.progressIndex));
    if (count > 1) {
      const exceeded = state.samples.slice(0, count).some((s) => s.forceN > state.fractureLimitN);
      const strokeColor = exceeded ? '#f97316' : '#facc15';
      const fillTop = exceeded ? 'rgba(239, 68, 68, 0.34)' : 'rgba(250, 204, 21, 0.30)';
      const fillBot = exceeded ? 'rgba(239, 68, 68, 0.05)' : 'rgba(250, 204, 21, 0.04)';

      const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      grad.addColorStop(0, fillTop);
      grad.addColorStop(1, fillBot);

      // Shaded area under curve
      ctx.beginPath();
      ctx.moveTo(toX(state.samples[0].tMs), padT + plotH);
      for (let i = 0; i < count; i++) {
        ctx.lineTo(toX(state.samples[i].tMs), toY(state.samples[i].forceN));
      }
      ctx.lineTo(toX(state.samples[count - 1].tMs), padT + plotH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Curve stroke
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const px = toX(state.samples[i].tMs);
        const py = toY(state.samples[i].forceN);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Peak marker dot
      let peakIdx = 0;
      for (let i = 1; i < count; i++) {
        if (state.samples[i].forceN > state.samples[peakIdx].forceN) peakIdx = i;
      }
      const peakS = state.samples[peakIdx];
      const peakX = toX(peakS.tMs);
      const peakY = toY(peakS.forceN);
      ctx.fillStyle = peakS.forceN > state.fractureLimitN ? '#ef4444' : '#22c55e';
      ctx.beginPath();
      ctx.arc(peakX, peakY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f1419';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Impulse area label inside shaded zone
      if (count > 20) {
        const midS = state.samples[Math.floor(count * 0.45)];
        const labelX = Math.min(padL + plotW - 54, Math.max(padL + 46, toX(midS.tMs)));
        const labelY = padT + plotH - 12;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.font = 'bold 10px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`J = ${Math.round(state.impulseNs)} N·s`, labelX, labelY);
      }
    } else {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
      ctx.font = '11px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AWAITING IMPACT TELEMETRY...', padL + plotW / 2, padT + plotH / 2);
    }

    // Axes border
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    // Y-axis unit header
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 10px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('FORCE (N)', padL + 4, 3);

    ctx.restore();
  }
}
