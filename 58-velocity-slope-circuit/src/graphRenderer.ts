import { StageConfig, TrajectoryPlan, TuningParams } from './types';

export interface GraphInteractionCallbacks {
  onDragNode: (newBrakeTime: number, newAccel: number) => void;
}

export class TelemetryGraphRenderer {
  private vtCanvas: HTMLCanvasElement;
  private jerkCanvas: HTMLCanvasElement;
  private vtCtx: CanvasRenderingContext2D;
  private jerkCtx: CanvasRenderingContext2D;
  private dragging = false;
  private callbacks: GraphInteractionCallbacks;

  private lastStage: StageConfig | null = null;
  private lastTuning: TuningParams | null = null;
  private lastPlan: TrajectoryPlan | null = null;
  private interactive = true;

  // Cached plot bounds for pointer hit-testing
  private vtPad = { left: 46, right: 18, top: 14, bottom: 26 };

  constructor(
    vtCanvas: HTMLCanvasElement,
    jerkCanvas: HTMLCanvasElement,
    callbacks: GraphInteractionCallbacks
  ) {
    this.vtCanvas = vtCanvas;
    this.jerkCanvas = jerkCanvas;
    const vtCtx = vtCanvas.getContext('2d');
    const jerkCtx = jerkCanvas.getContext('2d');
    if (!vtCtx || !jerkCtx) {
      throw new Error('Could not initialize 2D graph contexts');
    }
    this.vtCtx = vtCtx;
    this.jerkCtx = jerkCtx;
    this.callbacks = callbacks;

    this.bindPointerEvents();
  }

  public setInteractive(enabled: boolean): void {
    this.interactive = enabled;
    if (!enabled) this.dragging = false;
    this.vtCanvas.style.cursor = enabled ? 'crosshair' : 'default';
  }

  private bindPointerEvents(): void {
    const updateFromPointer = (clientX: number, clientY: number) => {
      if (!this.lastStage || !this.interactive) return;
      const rect = this.vtCanvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const plotW = Math.max(10, rect.width - this.vtPad.left - this.vtPad.right);
      const plotH = Math.max(10, rect.height - this.vtPad.top - this.vtPad.bottom);

      const tNorm = Math.max(0.08, Math.min(0.88, (x - this.vtPad.left) / plotW));
      const vNorm = Math.max(0.12, Math.min(0.95, 1 - (y - this.vtPad.top) / plotH));

      const tBrake = Math.max(1.5, Math.min(12, Number((tNorm * this.lastStage.maxGraphTime).toFixed(1))));
      const targetV = vNorm * this.lastStage.maxGraphVel;
      const impliedAccel = Math.max(2.0, Math.min(14.0, Number((targetV / tBrake).toFixed(1))));
      this.callbacks.onDragNode(tBrake, impliedAccel);
    };

    this.vtCanvas.addEventListener('pointerdown', (e) => {
      if (!this.interactive) return;
      this.dragging = true;
      this.vtCanvas.setPointerCapture?.(e.pointerId);
      updateFromPointer(e.clientX, e.clientY);
    });

    this.vtCanvas.addEventListener('pointermove', (e) => {
      if (!this.dragging || !this.interactive) return;
      updateFromPointer(e.clientX, e.clientY);
    });

    const endDrag = () => {
      this.dragging = false;
    };
    this.vtCanvas.addEventListener('pointerup', endDrag);
    this.vtCanvas.addEventListener('pointercancel', endDrag);
  }

  private syncCanvasSize(canvas: HTMLCanvasElement): { w: number; h: number; dpr: number } {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(120, Math.floor(rect.width));
    const h = Math.max(54, Math.floor(rect.height));
    const targetW = Math.floor(w * dpr);
    const targetH = Math.floor(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    return { w, h, dpr };
  }

  public render(
    stage: StageConfig,
    tuning: TuningParams,
    plan: TrajectoryPlan,
    playheadTime: number,
    isRunning: boolean,
    nowMs: number
  ): void {
    this.lastStage = stage;
    this.lastTuning = tuning;
    this.lastPlan = plan;

    this.renderVelocityGraph(stage, tuning, plan, playheadTime, isRunning, nowMs);
    this.renderJerkGraph(stage, plan, playheadTime, isRunning);
  }

  private renderVelocityGraph(
    stage: StageConfig,
    tuning: TuningParams,
    plan: TrajectoryPlan,
    playheadTime: number,
    isRunning: boolean,
    nowMs: number
  ): void {
    const { w, h, dpr } = this.syncCanvasSize(this.vtCanvas);
    const ctx = this.vtCtx;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = '#080e19';
    ctx.fillRect(0, 0, w, h);

    const pad = this.vtPad;
    const plotW = Math.max(40, w - pad.left - pad.right);
    const plotH = Math.max(40, h - pad.top - pad.bottom);

    const maxT = stage.maxGraphTime;
    const maxV = stage.maxGraphVel;
    const toX = (t: number) => pad.left + (Math.min(t, maxT) / maxT) * plotW;
    const toY = (v: number) => pad.top + (1 - Math.min(Math.max(v, 0), maxV) / maxV) * plotH;

    // Crisp gridlines
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.11)';
    ctx.lineWidth = 1;
    const tStep = maxT <= 14 ? 2 : 3;
    ctx.font = '10px "Space Mono", monospace';
    ctx.fillStyle = '#738ca8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    for (let t = 0; t <= maxT; t += tStep) {
      const gx = toX(t);
      ctx.beginPath();
      ctx.moveTo(gx, pad.top);
      ctx.lineTo(gx, pad.top + plotH);
      ctx.stroke();
      ctx.fillText(`${t}s`, gx, pad.top + plotH + 6);
    }

    const vStep = maxV <= 60 ? 15 : 20;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let v = 0; v <= maxV; v += vStep) {
      const gy = toY(v);
      ctx.beginPath();
      ctx.moveTo(pad.left, gy);
      ctx.lineTo(pad.left + plotW, gy);
      ctx.stroke();
      ctx.fillText(`${v}`, pad.left - 6, gy);
    }

    // Y-axis unit label
    ctx.save();
    ctx.fillStyle = '#5c7794';
    ctx.font = '9px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('v (m/s)', pad.left + 4, pad.top + 2);
    ctx.restore();

    // Target acceleration slope corridor (green translucent wedge from origin)
    const slopeLow = Math.max(0.5, stage.targetAccel - stage.accelTolerance);
    const slopeHigh = stage.targetAccel + stage.accelTolerance;
    const tCorridor = Math.min(maxT * 0.65, maxV / slopeLow);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(0));
    ctx.lineTo(toX(Math.min(tCorridor, maxV / slopeHigh)), toY(Math.min(maxV, slopeHigh * tCorridor)));
    ctx.lineTo(toX(tCorridor), toY(Math.min(maxV, slopeLow * tCorridor)));
    ctx.closePath();
    ctx.fillStyle = 'rgba(0, 230, 118, 0.08)';
    ctx.fill();

    // Ideal target slope dashed line
    const tIdealEnd = Math.min(maxT * 0.65, maxV / stage.targetAccel);
    ctx.strokeStyle = 'rgba(0, 230, 118, 0.55)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(toX(0), toY(0));
    ctx.lineTo(toX(tIdealEnd), toY(stage.targetAccel * tIdealEnd));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Wet Tarmac: Pulsing Amber Target Bracket marking the optimal braking start point
    if (stage.wet && plan.optimalBrakeTime > 0 && plan.optimalBrakeTime < maxT) {
      const optX = toX(plan.optimalBrakeTime);
      const pulse = 0.55 + 0.45 * Math.sin(nowMs * 0.0075);

      ctx.save();
      // Bracket glow band
      ctx.fillStyle = `rgba(255, 179, 0, ${0.07 + pulse * 0.09})`;
      ctx.fillRect(optX - 9, pad.top, 18, plotH);

      // Pulsing amber vertical line
      ctx.strokeStyle = `rgba(255, 179, 0, ${0.55 + pulse * 0.45})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(optX, pad.top);
      ctx.lineTo(optX, pad.top + plotH);
      ctx.stroke();
      ctx.setLineDash([]);

      // Top bracket ticks
      ctx.strokeStyle = '#ffb300';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(optX - 10, pad.top + 5);
      ctx.lineTo(optX - 10, pad.top);
      ctx.lineTo(optX + 10, pad.top);
      ctx.lineTo(optX + 10, pad.top + 5);
      ctx.stroke();

      // Label pill
      ctx.fillStyle = 'rgba(14, 18, 28, 0.9)';
      ctx.fillRect(optX - 42, pad.top + 6, 84, 15);
      ctx.fillStyle = '#ffb300';
      ctx.font = 'bold 9px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`OPT BRAKE ${plan.optimalBrakeTime.toFixed(1)}s`, optX, pad.top + 13.5);
      ctx.restore();
    }

    // Translucent Shaded Integral Area under v(t) with pulsing neon blue glow
    const glowPulse = 0.5 + 0.5 * Math.sin(nowMs * 0.0045);
    const samples = plan.samples;
    if (samples.length > 1) {
      const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
      grad.addColorStop(0, `rgba(0, 229, 255, ${0.24 + glowPulse * 0.14})`);
      grad.addColorStop(1, `rgba(0, 110, 255, ${0.05 + glowPulse * 0.05})`);

      ctx.beginPath();
      ctx.moveTo(toX(0), toY(0));
      for (let i = 0; i < samples.length; i++) {
        ctx.lineTo(toX(samples[i].t), toY(samples[i].v));
      }
      const lastS = samples[samples.length - 1];
      ctx.lineTo(toX(lastS.t), toY(0));
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // If running or finished, highlight covered integral area up to playheadTime
      if (playheadTime > 0) {
        const activeGrad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
        activeGrad.addColorStop(0, 'rgba(0, 229, 255, 0.48)');
        activeGrad.addColorStop(1, 'rgba(0, 145, 255, 0.14)');
        ctx.beginPath();
        ctx.moveTo(toX(0), toY(0));
        let lastDrawnT = 0;
        for (let i = 0; i < samples.length; i++) {
          if (samples[i].t > playheadTime) break;
          ctx.lineTo(toX(samples[i].t), toY(samples[i].v));
          lastDrawnT = samples[i].t;
        }
        ctx.lineTo(toX(lastDrawnT), toY(0));
        ctx.closePath();
        ctx.fillStyle = activeGrad;
        ctx.fill();
      }

      // Main v(t) curve with neon glow
      ctx.save();
      ctx.shadowColor = '#00e5ff';
      ctx.shadowBlur = 8 + glowPulse * 6;
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i < samples.length; i++) {
        const sx = toX(samples[i].t);
        const sy = toY(samples[i].v);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Interactive Peak / Brake-Start Handle (draggable in planning mode)
    const peakSample = samples.reduce((best, s) => (s.v > best.v ? s : best), samples[0]);
    if (peakSample) {
      const px = toX(tuning.brakeTime);
      const py = toY(peakSample.v);
      ctx.save();
      // Vertical brake-start drop line
      ctx.strokeStyle = 'rgba(255, 179, 0, 0.5)';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, toY(0));
      ctx.stroke();
      ctx.setLineDash([]);

      // Draggable node
      ctx.beginPath();
      ctx.arc(px, py, this.dragging ? 8 : 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#060b14';
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = this.interactive ? '#ffb300' : '#00e5ff';
      ctx.stroke();
      ctx.restore();
    }

    // Live Playhead Cursor
    if (isRunning && playheadTime > 0) {
      const cx = toX(playheadTime);
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx, pad.top);
      ctx.lineTo(cx, pad.top + plotH);
      ctx.stroke();
      ctx.restore();
    }

    // Area Integral Label inside shaded region
    const distDiff = plan.totalDistance - stage.targetDistance;
    const inPad = Math.abs(distDiff) <= stage.padHalfWidth;
    const areaColor = inPad ? '#00e676' : distDiff > 0 ? '#ff3d57' : '#ffb300';
    ctx.save();
    ctx.font = 'bold 11px "Space Mono", monospace';
    ctx.fillStyle = areaColor;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    const statusTxt = inPad
      ? 'PAD WINDOW OK'
      : distDiff > 0
      ? `OVERSHOOT +${distDiff.toFixed(1)}m`
      : `SHORT ${distDiff.toFixed(1)}m`;
    ctx.fillText(statusTxt, pad.left + plotW - 4, pad.top + 3);
    ctx.restore();

    // Axes border
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, pad.top + plotH);
    ctx.lineTo(pad.left + plotW, pad.top + plotH);
    ctx.stroke();

    ctx.restore();
  }

  private renderJerkGraph(
    stage: StageConfig,
    plan: TrajectoryPlan,
    playheadTime: number,
    isRunning: boolean
  ): void {
    const { w, h, dpr } = this.syncCanvasSize(this.jerkCanvas);
    const ctx = this.jerkCtx;
    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#080e19';
    ctx.fillRect(0, 0, w, h);

    const pad = { left: 46, right: 18, top: 8, bottom: 14 };
    const plotW = Math.max(40, w - pad.left - pad.right);
    const plotH = Math.max(24, h - pad.top - pad.bottom);
    const midY = pad.top + plotH * 0.5;

    const maxT = stage.maxGraphTime;
    const maxJ = Math.max(45, plan.peakJerk * 1.15);
    const maxA = 16;

    const toX = (t: number) => pad.left + (Math.min(t, maxT) / maxT) * plotW;
    const toYJ = (j: number) => midY - (Math.max(-maxJ, Math.min(maxJ, j)) / maxJ) * (plotH * 0.45);
    const toYA = (a: number) => midY - (Math.max(-maxA, Math.min(maxA, a)) / maxA) * (plotH * 0.42);

    // Zero baseline
    ctx.strokeStyle = 'rgba(143, 166, 194, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, midY);
    ctx.lineTo(pad.left + plotW, midY);
    ctx.stroke();

    // Left axis labels
    ctx.font = '9px "Space Mono", monospace';
    ctx.fillStyle = '#738ca8';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('+j', pad.left - 6, pad.top + 6);
    ctx.fillText('0', pad.left - 6, midY);
    ctx.fillText('−j', pad.left - 6, pad.top + plotH - 4);

    const samples = plan.samples;
    if (samples.length > 1) {
      // Secondary line: Acceleration a(t) in subtle cyan dashed
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i < samples.length; i++) {
        const sx = toX(samples[i].t);
        const sy = toYA(samples[i].a);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Primary derivative line: Exact Jerk da/dt in vibrant magenta-neon
      ctx.save();
      ctx.shadowColor = '#f500b8';
      ctx.shadowBlur = 6;
      ctx.strokeStyle = '#ff2ad4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < samples.length; i++) {
        const sx = toX(samples[i].t);
        const sy = toYJ(samples[i].j);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Playhead
    if (isRunning && playheadTime > 0) {
      const cx = toX(playheadTime);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, pad.top);
      ctx.lineTo(cx, pad.top + plotH);
      ctx.stroke();
    }

    // Legend tags
    ctx.font = '9px "Space Mono", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#ff2ad4';
    ctx.fillText('━ JERK da/dt', pad.left + plotW - 86, pad.top);
    ctx.fillStyle = 'rgba(0, 229, 255, 0.78)';
    ctx.fillText('┄ ACCEL a(t)', pad.left + plotW - 2, pad.top);

    ctx.restore();
  }
}
