import Phaser from 'phaser';

export const PALETTE = {
  parchmentLight: 0xf6e8c8,
  parchmentMid: 0xe9d3a3,
  parchmentDark: 0xd2b37c,
  inkDark: 0x321f12,
  inkMid: 0x5c3c24,
  inkHex: '#321f12',
  inkMidHex: '#5c3c24',
  gold: 0xd49b2a,
  goldBright: 0xf4c44e,
  goldHex: '#b37b16',
  crimson: 0xa92e28,
  crimsonBright: 0xc93b33,
  crimsonHex: '#9e241e',
  cobalt: 0x2a5182,
  cobaltBright: 0x3b6ea8,
  cobaltHex: '#254a78',
  emerald: 0x2b6e3f,
  emeraldHex: '#236636',
  timber: 0x7b4c28,
  rope: 0xb98d52,
};

export const FONT_DISPLAY = 'MedievalSharp, Georgia, serif';
export const FONT_BODY = 'Spectral, Georgia, serif';

export function drawParchmentPanel(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 10,
  fillColor = PALETTE.parchmentLight,
  borderColor = PALETTE.inkDark
): void {
  // Drop shadow
  g.fillStyle(0x1e1108, 0.28);
  g.fillRoundedRect(x + 3, y + 4, w, h, radius);

  // Main aged parchment fill
  g.fillStyle(fillColor, 0.96);
  g.fillRoundedRect(x, y, w, h, radius);

  // Subtle top highlight
  g.fillStyle(0xfff9ea, 0.45);
  g.fillRoundedRect(x + 3, y + 3, w - 6, Math.min(18, h * 0.25), Math.max(4, radius - 3));

  // Outer sepia ink border
  g.lineStyle(2.5, borderColor, 1);
  g.strokeRoundedRect(x, y, w, h, radius);

  // Inner manuscript rule line
  g.lineStyle(1, PALETTE.gold, 0.65);
  g.strokeRoundedRect(x + 4, y + 4, w - 8, h - 8, Math.max(3, radius - 3));
}

export interface ParchmentButton {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  setEnabled: (enabled: boolean) => void;
  setText: (text: string) => void;
  setFill: (fill: number) => void;
}

export function createParchmentButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  onClick: () => void,
  options?: {
    fill?: number;
    hoverFill?: number;
    textColor?: string;
    fontSize?: string;
    fontFamily?: string;
    radius?: number;
  }
): ParchmentButton {
  const baseFill = options?.fill ?? PALETTE.parchmentMid;
  let currentFill = baseFill;
  const hoverFill = options?.hoverFill ?? PALETTE.goldBright;
  const textColor = options?.textColor ?? PALETTE.inkHex;
  const fontSize = options?.fontSize ?? '18px';
  const fontFamily = options?.fontFamily ?? FONT_DISPLAY;
  const radius = options?.radius ?? 8;

  const container = scene.add.container(x, y);
  const bg = scene.add.graphics();
  let isEnabled = true;

  const redraw = (fill: number, pressed = false) => {
    bg.clear();
    const ox = -w / 2;
    const oy = -h / 2 + (pressed ? 2 : 0);
    bg.fillStyle(0x1e1108, pressed ? 0.15 : 0.3);
    bg.fillRoundedRect(ox + 2, oy + (pressed ? 1 : 3), w, h, radius);
    bg.fillStyle(fill, isEnabled ? 1 : 0.55);
    bg.fillRoundedRect(ox, oy, w, h, radius);
    bg.lineStyle(2, PALETTE.inkDark, isEnabled ? 1 : 0.5);
    bg.strokeRoundedRect(ox, oy, w, h, radius);
    bg.lineStyle(1, 0xfff4d4, 0.45);
    bg.strokeRoundedRect(ox + 3, oy + 3, w - 6, h - 6, Math.max(2, radius - 2));
  };

  redraw(currentFill);

  const label = scene.add
    .text(0, 0, text, {
      fontFamily,
      fontSize,
      color: textColor,
      fontStyle: 'bold',
      align: 'center',
    })
    .setOrigin(0.5);

  container.add([bg, label]);
  container.setSize(w, h);
  container.setInteractive({ useHandCursor: true });

  container.on('pointerover', () => {
    if (!isEnabled) return;
    redraw(hoverFill, false);
  });

  container.on('pointerout', () => {
    redraw(currentFill, false);
  });

  container.on('pointerdown', () => {
    if (!isEnabled) return;
    redraw(hoverFill, true);
    label.setY(2);
  });

  container.on('pointerup', () => {
    if (!isEnabled) return;
    redraw(currentFill, false);
    label.setY(0);
    onClick();
  });

  return {
    container,
    bg,
    label,
    setEnabled(enabled: boolean) {
      isEnabled = enabled;
      label.setAlpha(enabled ? 1 : 0.55);
      redraw(currentFill, false);
    },
    setText(nextText: string) {
      label.setText(nextText);
    },
    setFill(fill: number) {
      currentFill = fill;
      redraw(currentFill, false);
    },
  };
}
