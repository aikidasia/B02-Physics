import Phaser from 'phaser';
import type { FreqBand } from './types';

export interface IsoConfig {
  originX: number;
  originY: number;
  halfW: number;
  halfH: number;
  wallH: number;
}

/**
 * Projects logical room coordinates (u, v, z) to 2D screen coordinates.
 * Increasing u moves SE (Studio -> Shared Wall -> Library).
 * Increasing v moves NE (Front-Left -> Back-Right).
 */
export function isoToScreen(
  u: number,
  v: number,
  z: number,
  cfg: IsoConfig
): Phaser.Math.Vector2 {
  return new Phaser.Math.Vector2(
    cfg.originX + (u + v) * cfg.halfW,
    cfg.originY + (u - v) * cfg.halfH - z
  );
}

/**
 * Inverse projection from 2D screen coordinates (at z = 0 floor plane) to (u, v).
 */
export function screenToIso(
  x: number,
  y: number,
  cfg: IsoConfig
): { u: number; v: number } {
  const dx = (x - cfg.originX) / cfg.halfW;
  const dy = (y - cfg.originY) / cfg.halfH;
  return {
    u: (dx + dy) * 0.5,
    v: (dx - dy) * 0.5,
  };
}

export function bandColorHex(band: FreqBand): number {
  switch (band) {
    case 'low':
      return 0xff4fd8; // Deep magenta bass
    case 'mid':
      return 0xffaa33; // Warm amber mids
    case 'high':
      return 0x38f2ff; // Electric cyan highs
  }
}

export function bandColorCss(band: FreqBand): string {
  switch (band) {
    case 'low':
      return '#ff4fd8';
    case 'mid':
      return '#ffaa33';
    case 'high':
      return '#38f2ff';
  }
}

/**
 * Maps a decibel value (18..85 dB) to a clean acoustic heatmap RGB hex color.
 * < 30 dB: cool blueprint cyan-blue
 * 30..35 dB: safe emerald green
 * 35..48 dB: caution golden yellow
 * 48..62 dB: loud amber-orange
 * > 62 dB: hot crimson-magenta
 */
export function dbToHeatmapColor(db: number): number {
  if (db < 28) return 0x1d8cf8;
  if (db < 35) return 0x22c997;
  if (db < 44) return 0xe9c438;
  if (db < 56) return 0xf27d2e;
  return 0xe6396b;
}

export function dbToCssColor(db: number): string {
  if (db < 28) return '#42c6ff';
  if (db < 35) return '#38e8a8';
  if (db < 44) return '#ffd24d';
  if (db < 56) return '#ff8838';
  return '#ff4b72';
}

export function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}
