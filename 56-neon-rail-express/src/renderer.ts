import { RailSimulation } from './simulation';
import { formatClock } from './shifts';
import { Vec2 } from './types';

/**
 * Sleek minimalist 2D illuminated transit-map board renderer.
 */
export class TransitRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 800;
  private height = 600;
  private padX = 48;
  private padY = 48;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.resize();
  }

  public resize(): void {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const cssW = Math.max(300, Math.floor(rect?.width ?? window.innerWidth));
    const cssH = Math.max(220, Math.floor(rect?.height ?? window.innerHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.width = cssW;
    this.height = cssH;
    this.canvas.width = Math.floor(cssW * dpr);
    this.canvas.height = Math.floor(cssH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.padX = Math.max(32, Math.min(64, cssW * 0.07));
    this.padY = Math.max(36, Math.min(62, cssH * 0.11));
  }

  public toScreen(pt: Vec2): Vec2 {
    return {
      x: this.padX + pt.x * (this.width - this.padX * 2),
      y: this.padY + pt.y * (this.height - this.padY * 2),
    };
  }

  public toNorm(clientX: number, clientY: number): Vec2 {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: (sx - this.padX) / Math.max(1, this.width - this.padX * 2),
      y: (sy - this.padY) / Math.max(1, this.height - this.padY * 2),
    };
  }

  public render(sim: RailSimulation): void {
    const ctx = this.ctx;
    const t = sim.getDemoTime();

    // 1. Deep dark illuminated transit board backdrop
    const grad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.48,
      20,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.72
    );
    grad.addColorStop(0, '#0a1426');
    grad.addColorStop(1, '#040811');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Subtle architectural transit grid
    this.drawGrid(ctx);

    // 3. Track segments (glowing neon lines + distance km pills)
    const selectedTrain = sim.getSelectedTrain();
    const selectedSegs = new Set(selectedTrain?.spec.routeSegmentIds ?? []);

    for (const seg of sim.shift.segments) {
      const pts = sim.getSegmentPolyline(seg.id).map((p) => this.toScreen(p));
      if (pts.length < 2) continue;

      const isSelectedRoute = selectedSegs.has(seg.id);

      // Outer neon bloom
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);

      ctx.strokeStyle = seg.color;
      ctx.globalAlpha = isSelectedRoute ? 0.34 : 0.16;
      ctx.lineWidth = isSelectedRoute ? 14 : 10;
      ctx.stroke();

      // Core neon rail
      ctx.globalAlpha = isSelectedRoute ? 0.95 : 0.62;
      ctx.lineWidth = isSelectedRoute ? 4.5 : 3.2;
      ctx.stroke();

      // Inner bright core
      ctx.strokeStyle = '#e8fbff';
      ctx.globalAlpha = isSelectedRoute ? 0.75 : 0.28;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // Segment distance label (e.g. "80 km")
      const midSample = sim.sampleSegment(seg.id, 0.5);
      const midScreen = this.toScreen(midSample.pos);
      this.drawDistancePill(ctx, midScreen.x, midScreen.y - 14, `${seg.distanceKm} km`, seg.color);
    }

    // 4. Active Maintenance Work Zones (animated hazard stripes + MAX speed badge)
    for (const wz of sim.shift.workZones) {
      const steps = 10;
      const pts: Vec2[] = [];
      for (let i = 0; i <= steps; i++) {
        const r = wz.startRatio + (wz.endRatio - wz.startRatio) * (i / steps);
        pts.push(this.toScreen(sim.sampleSegment(wz.segmentId, r).pos));
      }
      ctx.save();
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);

      // Dark backing
      ctx.strokeStyle = '#1d1500';
      ctx.lineWidth = 11;
      ctx.stroke();

      // Animated yellow caution dashes
      ctx.strokeStyle = '#ffca28';
      ctx.lineWidth = 6;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -t * 28;
      ctx.stroke();
      ctx.restore();

      const midR = (wz.startRatio + wz.endRatio) * 0.5;
      const midPt = this.toScreen(sim.sampleSegment(wz.segmentId, midR).pos);
      this.drawWorkZoneBadge(ctx, midPt.x, midPt.y + 18, `WORK MAX ${wz.speedLimitKmh}`);
    }

    // 5. Neon Track Boost Waves (flawless timing reward)
    for (const wave of sim.boostWaves) {
      const totalKm = sim.getRouteDistanceKm(wave.routeSegmentIds);
      const headKm = Math.min(1, wave.progress) * totalKm;
      const pt = this.toScreen(sim.sampleRoute(wave.routeSegmentIds, headKm).pos);
      ctx.save();
      ctx.globalAlpha = Math.max(0, wave.life / 1.4);
      const rad = 18 + (1.4 - wave.life) * 26;
      const g = ctx.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, rad);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.4, '#10ff98');
      g.addColorStop(1, 'rgba(16, 255, 152, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Stations & Harbor Terminal Ferry Dock
    for (const st of sim.shift.stations) {
      const p = this.toScreen(st);
      this.drawStation(ctx, st.name, st.shortName, p, st.color, Boolean(st.isTerminal), Boolean(st.isJunction), t);

      if (st.isTerminal) {
        this.drawFerryDock(ctx, p, sim, t);
      }
    }

    // 7. Live demo pips on Title screen, or real trains during play
    if (sim.screen === 'title') {
      this.drawTitleDemoTrains(ctx, sim, t);
    } else {
      // Draw Freight Trains
      for (const f of sim.freights) {
        if (!f.active || f.finished) continue;
        const sample = sim.sampleRoute(f.spec.routeSegmentIds, f.distKm);
        const pos = this.toScreen(sample.pos);
        this.drawFreightPip(ctx, pos, sample.angle, f.spec.id, f.spec.speedKmh);
      }

      // Draw Commuter Trains
      for (const c of sim.commuters) {
        if (c.status === 'arrived') continue;

        // Luminous trail
        if (c.trail.length > 2) {
          ctx.save();
          ctx.beginPath();
          const first = this.toScreen(c.trail[0]);
          ctx.moveTo(first.x, first.y);
          for (let i = 1; i < c.trail.length; i++) {
            const tp = this.toScreen(c.trail[i]);
            ctx.lineTo(tp.x, tp.y);
          }
          ctx.strokeStyle = c.isBehindSchedule ? '#ffae00' : c.spec.color;
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.stroke();
          ctx.restore();
        }

        const sample = sim.sampleRoute(c.spec.routeSegmentIds, c.distKm);
        const pos = this.toScreen(sample.pos);
        const isSelected = c.spec.id === sim.selectedTrainId;
        const isBackedUp =
          (c.status === 'holding' && sim.clockMin > c.spec.backupGraceMin) ||
          c.status === 'holding_platform';

        this.drawCommuterPip(
          ctx,
          pos,
          sample.angle,
          c.spec.id,
          c.spec.color,
          c.status === 'holding' ? c.speedKmh : c.actualSpeedKmh,
          isSelected,
          c.isBehindSchedule,
          c.status === 'stopped_incident',
          isBackedUp,
          c.status === 'holding' && c.delayMin > 0
            ? Math.max(0, Math.ceil(c.scheduledDepMin - sim.clockMin))
            : null,
          t
        );
      }
    }

    // 8. Collision / Overspeed Spark Bursts
    for (const s of sim.sparks) {
      const p = this.toScreen(s);
      const frac = 1 - s.life / s.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 10 + frac * 34, 0, Math.PI * 2);
      ctx.stroke();
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2 + frac * 0.8;
        const r1 = 6 + frac * 12;
        const r2 = 16 + frac * 28;
        ctx.beginPath();
        ctx.moveTo(p.x + Math.cos(ang) * r1, p.y + Math.sin(ang) * r1);
        ctx.lineTo(p.x + Math.cos(ang) * r2, p.y + Math.sin(ang) * r2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 9. Floating Score / Event Popups
    for (const pop of sim.popups) {
      const p = this.toScreen(pop);
      ctx.save();
      ctx.globalAlpha = Math.min(1, pop.life / (pop.maxLife * 0.4));
      ctx.font = '700 13px SpaceMono, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#040812';
      ctx.fillText(pop.text, p.x + 1, p.y + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, p.x, p.y);
      ctx.restore();
    }

    // 10. Subtle bottom-left legend bar on canvas
    this.drawLegend(ctx);
  }

  private drawGrid(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.055)';
    ctx.lineWidth = 1;
    const step = 44;
    for (let x = 0; x < this.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.height);
      ctx.stroke();
    }
    for (let y = 0; y < this.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.width, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawDistancePill(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    text: string,
    color: string
  ): void {
    ctx.save();
    ctx.font = '700 11px SpaceMono, monospace';
    const w = ctx.measureText(text).width + 12;
    const h = 18;
    ctx.fillStyle = 'rgba(5, 10, 20, 0.88)';
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.88;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, 4);
    ctx.fill();
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.fillStyle = '#d7f3ff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  private drawWorkZoneBadge(ctx: CanvasRenderingContext2D, x: number, y: number, text: string): void {
    ctx.save();
    ctx.font = '700 10px SpaceMono, monospace';
    const w = ctx.measureText(text).width + 12;
    const h = 17;
    ctx.fillStyle = 'rgba(35, 24, 0, 0.94)';
    ctx.strokeStyle = '#ffca28';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h / 2, w, h, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd54f';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  private drawStation(
    ctx: CanvasRenderingContext2D,
    fullName: string,
    shortName: string,
    pos: Vec2,
    color: string,
    isTerminal: boolean,
    isJunction: boolean,
    t: number
  ): void {
    ctx.save();
    const r = isTerminal ? 12 : isJunction ? 9.5 : 8;

    if (isTerminal) {
      const pulse = 1 + Math.sin(t * 3.2) * 0.16;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r * 1.85 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(16, 255, 152, 0.32)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Outer neon ring
    ctx.fillStyle = '#060c18';
    ctx.strokeStyle = color;
    ctx.lineWidth = isTerminal ? 3.5 : 2.6;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner dot
    ctx.fillStyle = isTerminal ? '#10ff98' : '#ffffff';
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, isTerminal ? 4.5 : 3, 0, Math.PI * 2);
    ctx.fill();

    // Label
    const label = this.width < 580 ? shortName : fullName.toUpperCase();
    ctx.font = isTerminal ? '700 12px ChakraPetch, sans-serif' : '700 11px ChakraPetch, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const labelY = pos.y + r + 13;
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(5, 10, 20, 0.78)';
    ctx.fillRect(pos.x - tw / 2 - 4, labelY - 2, tw + 8, 15);
    ctx.fillStyle = isTerminal ? '#10ff98' : '#dbeeff';
    ctx.fillText(label, pos.x, labelY);
    ctx.restore();
  }

  private drawFerryDock(ctx: CanvasRenderingContext2D, pos: Vec2, sim: RailSimulation, t: number): void {
    // Show next upcoming ferry departure time cleanly above Harbor Terminal
    const pendingFerries = sim.commuters
      .filter((c) => c.status !== 'arrived' && c.spec.ferryDepMin !== undefined)
      .map((c) => ({ id: c.spec.id, dep: c.spec.ferryDepMin! }))
      .sort((a, b) => a.dep - b.dep);

    const next = pendingFerries[0];
    if (!next) return;

    const remaining = Math.ceil(next.dep - sim.clockMin);
    const urgent = remaining <= 12;

    ctx.save();
    const boxX = pos.x;
    const boxY = pos.y - 34;
    const text = `FERRY ${formatClock(next.dep)}`;
    ctx.font = '700 11px SpaceMono, monospace';
    const w = ctx.measureText(text).width + 16;
    const h = 22;

    ctx.fillStyle = urgent ? 'rgba(55, 18, 6, 0.92)' : 'rgba(4, 26, 22, 0.92)';
    ctx.strokeStyle = urgent
      ? `rgba(255, 174, 0, ${0.65 + 0.35 * Math.sin(t * 7)})`
      : '#10ff98';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(boxX - w / 2, boxY - h / 2, w, h, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = urgent ? '#ffca28' : '#10ff98';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, boxX, boxY + 0.5);
    ctx.restore();
  }

  private drawCommuterPip(
    ctx: CanvasRenderingContext2D,
    pos: Vec2,
    angle: number,
    id: string,
    color: string,
    speedKmh: number,
    isSelected: boolean,
    isBehind: boolean,
    isIncident: boolean,
    isBackedUp: boolean,
    countdownMin: number | null,
    t: number
  ): void {
    ctx.save();

    // Amber behind-schedule pulse halo (explicitly required by spec)
    if (isBehind || isIncident || isBackedUp) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 7.5);
      const haloColor = isIncident ? '#ff3b5c' : '#ffae00';
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 14 + pulse * 8, 0, Math.PI * 2);
      ctx.fillStyle = isIncident
        ? `rgba(255, 59, 92, ${0.18 + pulse * 0.28})`
        : `rgba(255, 174, 0, ${0.18 + pulse * 0.32})`;
      ctx.fill();
      ctx.strokeStyle = haloColor;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Selected reticle ring
    if (isSelected) {
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 17, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.lineDashOffset = -t * 16;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Oriented sleek neon train capsule
    ctx.translate(pos.x, pos.y);
    ctx.rotate(angle);

    const pipColor = isIncident ? '#ff3b5c' : isBehind ? '#ffae00' : color;
    ctx.shadowColor = pipColor;
    ctx.shadowBlur = 14;
    ctx.fillStyle = pipColor;
    ctx.beginPath();
    ctx.roundRect(-12, -6, 24, 12, 6);
    ctx.fill();

    // Bright nose chevron
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.lineTo(3, -3.5);
    ctx.lineTo(3, 3.5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Crisp ID & speed/countdown tag above pip
    ctx.save();
    const tag =
      countdownMin !== null && countdownMin > 0
        ? `${id} T-${countdownMin}m`
        : `${id} ${Math.round(speedKmh)}`;
    ctx.font = '700 11px SpaceMono, monospace';
    const tw = ctx.measureText(tag).width + 10;
    const th = 17;
    const ty = pos.y - 21;

    ctx.fillStyle = 'rgba(5, 10, 20, 0.92)';
    ctx.strokeStyle = isBehind ? '#ffae00' : color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(pos.x - tw / 2, ty - th / 2, tw, th, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isBehind ? '#ffd54f' : '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, pos.x, ty + 0.5);
    ctx.restore();
  }

  private drawFreightPip(
    ctx: CanvasRenderingContext2D,
    pos: Vec2,
    angle: number,
    id: string,
    speedKmh: number
  ): void {
    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(angle);

    ctx.shadowColor = '#ffae00';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#ff9100';
    ctx.strokeStyle = '#2b1900';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.rect(-15, -5.5, 30, 11);
    ctx.fill();
    ctx.stroke();

    // Industrial stripes
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#2b1900';
    ctx.fillRect(-8, -4.5, 3, 9);
    ctx.fillRect(2, -4.5, 3, 9);
    ctx.restore();

    ctx.save();
    const tag = `${id} ${speedKmh}km/h`;
    ctx.font = '700 10px SpaceMono, monospace';
    const tw = ctx.measureText(tag).width + 8;
    const ty = pos.y + 18;
    ctx.fillStyle = 'rgba(28, 16, 0, 0.9)';
    ctx.strokeStyle = '#ff9100';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(pos.x - tw / 2, ty - 8, tw, 16, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffcc80';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, pos.x, ty + 0.5);
    ctx.restore();
  }

  private drawTitleDemoTrains(ctx: CanvasRenderingContext2D, sim: RailSimulation, t: number): void {
    const specs = sim.shift.commuters;
    specs.forEach((spec, idx) => {
      const total = sim.getRouteDistanceKm(spec.routeSegmentIds);
      const frac = ((t * 0.12 + idx * 0.45) % 1);
      const sample = sim.sampleRoute(spec.routeSegmentIds, frac * total);
      const pos = this.toScreen(sample.pos);
      this.drawCommuterPip(
        ctx,
        pos,
        sample.angle,
        spec.id,
        spec.color,
        120,
        false,
        false,
        false,
        false,
        null,
        t
      );
    });
  }

  private drawLegend(ctx: CanvasRenderingContext2D): void {
    if (this.height < 300) return;
    ctx.save();
    const y = this.height - 18;
    ctx.font = '700 11px ChakraPetch, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const items = [
      { color: '#00f0ff', label: 'COMMUTER' },
      { color: '#ff9100', label: 'FREIGHT' },
      { color: '#ffae00', label: 'AMBER = BEHIND' },
      { color: '#ffca28', label: 'WORK ZONE' },
    ];
    let x = 14;
    for (const item of items) {
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(x + 4, y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(200, 224, 248, 0.72)';
      ctx.fillText(item.label, x + 13, y + 0.5);
      x += ctx.measureText(item.label).width + 28;
      if (x > this.width - 100) break;
    }
    ctx.restore();
  }
}
