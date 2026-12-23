import { DIELECTRICS, SUPPLY_VOLTAGE_V } from './data';
import type { CapacitorCircuit } from './physics';
import type { ActiveTarget, CircuitSnapshot } from './types';

export class OscilloscopeRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Oscilloscope 2D context unavailable');
    this.ctx = ctx;
  }

  public render(
    circuit: CapacitorCircuit,
    snap: CircuitSnapshot,
    primaryTarget: ActiveTarget | null,
    timeSec: number
  ): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(120, Math.round(rect.width));
    const h = Math.max(64, Math.round(rect.height));
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);

    // Background CRT phosphor dark slate
    ctx.fillStyle = '#07111c';
    ctx.fillRect(0, 0, w, h);

    // Subtle oscilloscope grid
    ctx.strokeStyle = 'rgba(72, 168, 212, 0.14)';
    ctx.lineWidth = 1;
    const cols = 6;
    const rows = 4;
    for (let i = 1; i < cols; i++) {
      const x = (w / cols) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let j = 1; j < rows; j++) {
      const y = (h / rows) * j;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const padL = 8;
    const padR = 8;
    const padT = 14;
    const padB = 14;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    // Theoretical exponential curve preview: V(t)/V0 = 1 - e^(-t/tau) across 6s window
    const windowSec = 6.0;
    const tau = Math.max(0.05, snap.tauSec);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(130, 195, 255, 0.32)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const frac = i / 48;
      const t = frac * windowSec;
      const yVal = 1 - Math.exp(-t / tau);
      const px = padL + frac * plotW;
      const py = padT + (1 - yVal) * plotH;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Mark 1*tau (63.2% V0) if inside 6s window
    if (tau <= windowSec) {
      const tauX = padL + (tau / windowSec) * plotW;
      const tauY = padT + (1 - 0.632) * plotH;
      ctx.strokeStyle = 'rgba(255, 184, 77, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tauX, padT + plotH);
      ctx.lineTo(tauX, tauY);
      ctx.stroke();

      ctx.fillStyle = '#ffb84d';
      ctx.beginPath();
      ctx.arc(tauX, tauY, 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 9px "SpaceMono", monospace';
      ctx.fillStyle = 'rgba(255, 200, 110, 0.9)';
      ctx.fillText('1τ', Math.min(w - 18, tauX + 3), Math.max(10, tauY - 3));
    }

    // Target Energy Threshold line mapped to required voltage ratio: V_req = sqrt(2*E_req / C) / V0
    if (primaryTarget && !primaryTarget.captured) {
      const cFarads = snap.capacitanceUF * 1e-6;
      const vReq = Math.sqrt((2 * primaryTarget.spec.energyRequiredJ) / Math.max(1e-9, cFarads));
      const reqRatio = vReq / SUPPLY_VOLTAGE_V;
      if (reqRatio <= 1.0) {
        const ty = padT + (1 - reqRatio) * plotH;
        const met = snap.energyJ >= primaryTarget.spec.energyRequiredJ;
        ctx.save();
        ctx.setLineDash([5, 3]);
        ctx.strokeStyle = met ? 'rgba(82, 242, 184, 0.85)' : 'rgba(255, 107, 107, 0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(padL, ty);
        ctx.lineTo(padL + plotW, ty);
        ctx.stroke();
        ctx.restore();

        ctx.font = 'bold 9px "SpaceMono", monospace';
        ctx.fillStyle = met ? '#52f2b8' : '#ff7b7b';
        ctx.fillText(
          `REQ ${primaryTarget.spec.energyRequiredJ}J`,
          padL + 3,
          Math.max(10, ty - 3)
        );
      } else {
        // Undersized capacitor warning on graph!
        ctx.font = 'bold 9px "SpaceMono", monospace';
        ctx.fillStyle = '#ff6b6b';
        ctx.fillText(
          `CAP TOO SMALL (MAX ${snap.maxEnergyJ.toFixed(0)}J < ${primaryTarget.spec.energyRequiredJ}J)`,
          padL + 3,
          padT + 9
        );
      }
    }

    // Live exponential history trace
    const history = circuit.getHistory();
    if (history.length > 1) {
      const diel = DIELECTRICS[snap.dielectricId];
      const traceColor = snap.fuseBurnoutSec > 0 ? '#ff5555' : diel.colorHex;

      // Area under curve
      ctx.beginPath();
      for (let i = 0; i < history.length; i++) {
        const px = padL + (i / (history.length - 1)) * plotW;
        const py = padT + (1 - history[i].chargeRatio) * plotH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.lineTo(padL + plotW, padT + plotH);
      ctx.lineTo(padL, padT + plotH);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      grad.addColorStop(0, snap.fuseBurnoutSec > 0 ? 'rgba(255, 70, 70, 0.30)' : 'rgba(82, 242, 184, 0.28)');
      grad.addColorStop(1, 'rgba(82, 242, 184, 0.0)');
      ctx.fillStyle = grad;
      ctx.fill();

      // Glowing trace line
      ctx.save();
      ctx.shadowColor = traceColor;
      ctx.shadowBlur = 7;
      ctx.strokeStyle = traceColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < history.length; i++) {
        const px = padL + (i / (history.length - 1)) * plotW;
        // Subtle static jitter during high humidity leakage
        const jitter =
          snap.leakageRate > 0.08
            ? Math.sin(timeSec * 37 + i * 2.1) * Math.min(2.2, snap.leakageRate * 7)
            : 0;
        const py = padT + (1 - history[i].chargeRatio) * plotH + jitter;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // Live phosphor dot at rightmost point
      const last = history[history.length - 1];
      const dotX = padL + plotW;
      const dotY = padT + (1 - last.chargeRatio) * plotH;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(dotX, dotY, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Static interference scanlines when humidity causes dielectric leakage
    if (snap.leakageRate > 0.08) {
      const intensity = Math.min(1, snap.leakageRate * 3.5);
      ctx.strokeStyle = `rgba(255, 130, 90, ${0.18 * intensity})`;
      ctx.lineWidth = 1;
      for (let s = 0; s < 5; s++) {
        const sy = ((timeSec * 80 + s * 29) % h);
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(w, sy);
        ctx.stroke();
      }
    }

    // Bottom corner formula label
    ctx.font = 'bold 9px "SpaceMono", monospace';
    ctx.fillStyle = 'rgba(175, 215, 240, 0.72)';
    ctx.fillText('V(t)=V₀(1-e⁻ᵗ/ᵀ)', padL, h - 4);
    ctx.fillStyle = snap.fuseBurnoutSec > 0 ? '#ff6b6b' : '#7ef7d4';
    const rightLabel =
      snap.fuseBurnoutSec > 0
        ? `FUSE BLOWN ${snap.fuseBurnoutSec.toFixed(1)}s`
        : `${Math.round(snap.chargeRatio * 100)}% CHG`;
    const m = ctx.measureText(rightLabel);
    ctx.fillText(rightLabel, w - padR - m.width, h - 4);

    ctx.restore();
  }
}
