export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LabLayout {
  width: number;
  height: number;
  compact: boolean;
  isCoarse: boolean;
  hud: Rect;
  hallway: Rect;
  trackLeft: number;
  trackRight: number;
  trackY: number;
  graphOuter: Rect;
  graphPlot: Rect;
  controls: Rect;
  buttonRects: Rect[];
}

export function computeLayout(width: number, height: number): LabLayout {
  const compact = height < 500 || width < 860;
  const isCoarse =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  const padX = compact ? 10 : 18;
  const padTop = compact ? 6 : 10;
  const padBottom = compact ? 6 : 10;
  const gap = compact ? 6 : 10;

  // Top HUD bar (leave extra left clearance on mobile/compact for host play menu)
  const hudH = compact ? 38 : 48;
  const hudLeft = compact ? Math.max(padX, 12) : padX;
  const hud: Rect = {
    x: hudLeft,
    y: padTop,
    w: width - hudLeft - padX,
    h: hudH,
  };

  // Bottom throttle control deck (keep >= 48px tall on mobile for thumb comfort)
  const controlsH = compact ? Math.max(54, Math.min(68, Math.round(height * 0.165))) : Math.max(76, Math.min(92, Math.round(height * 0.13)));
  const controls: Rect = {
    x: padX,
    y: height - padBottom - controlsH,
    w: width - padX * 2,
    h: controlsH,
  };

  // Remaining vertical space split between 1D Laser Hallway (top) and Oscilloscope Graph (main)
  const midTop = hud.y + hud.h + gap;
  const midBottom = controls.y - gap;
  const midAvail = Math.max(160, midBottom - midTop);

  const hallwayH = Math.max(compact ? 84 : 128, Math.min(compact ? 116 : 184, Math.round(midAvail * 0.31)));
  const hallway: Rect = {
    x: padX,
    y: midTop,
    w: width - padX * 2,
    h: hallwayH,
  };

  const trackInset = compact ? 42 : 68;
  const trackLeft = hallway.x + trackInset;
  const trackRight = hallway.x + hallway.w - trackInset;
  const trackY = hallway.y + hallway.h - (compact ? 24 : 34);

  const graphOuterY = hallway.y + hallway.h + gap;
  const graphOuterH = Math.max(100, midBottom - graphOuterY);
  const graphOuter: Rect = {
    x: padX,
    y: graphOuterY,
    w: width - padX * 2,
    h: graphOuterH,
  };

  // Inner oscilloscope plot area (room for Y-axis labels on left and X-axis labels at bottom)
  const plotPadL = compact ? 48 : 66;
  const plotPadR = compact ? 18 : 28;
  const plotPadT = compact ? 22 : 30;
  const plotPadB = compact ? 28 : 38;
  const graphPlot: Rect = {
    x: graphOuter.x + plotPadL,
    y: graphOuter.y + plotPadT,
    w: Math.max(120, graphOuter.w - plotPadL - plotPadR),
    h: Math.max(60, graphOuter.h - plotPadT - plotPadB),
  };

  // 6 interactive throttle buttons across the control deck
  const btnCount = 6;
  const btnGap = compact ? 6 : 10;
  const totalGap = btnGap * (btnCount - 1);
  const btnW = (controls.w - totalGap) / btnCount;
  const buttonRects: Rect[] = [];
  for (let i = 0; i < btnCount; i++) {
    buttonRects.push({
      x: controls.x + i * (btnW + btnGap),
      y: controls.y,
      w: btnW,
      h: controls.h,
    });
  }

  return {
    width,
    height,
    compact,
    isCoarse,
    hud,
    hallway,
    trackLeft,
    trackRight,
    trackY,
    graphOuter,
    graphPlot,
    controls,
    buttonRects,
  };
}
