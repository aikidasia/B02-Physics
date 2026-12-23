import { MetalId, MetalSpec } from './types';

export const HC_EV_NM = 1240;
export const MIN_WAVELENGTH_NM = 150;
export const MAX_WAVELENGTH_NM = 700;

export const METALS: readonly MetalSpec[] = [
  {
    id: 'Na',
    name: 'Sodium',
    workFunctionEv: 2.28,
    thresholdNm: Math.round(HC_EV_NM / 2.28), // 544 nm
    plateColor: 0xc8d4e0,
    plateAccent: 0xecf4ff,
    chargeMultiplier: 1.0,
    heatRate: 1.25,
  },
  {
    id: 'Zn',
    name: 'Zinc',
    workFunctionEv: 4.30,
    thresholdNm: Math.round(HC_EV_NM / 4.30), // 288 nm
    plateColor: 0x7e96ad,
    plateAccent: 0xb6cde3,
    chargeMultiplier: 1.25,
    heatRate: 1.05,
  },
  {
    id: 'Cu',
    name: 'Copper',
    workFunctionEv: 4.70,
    thresholdNm: Math.round(HC_EV_NM / 4.70), // 264 nm
    plateColor: 0xc97343,
    plateAccent: 0xf7a875,
    chargeMultiplier: 1.45,
    heatRate: 0.88,
  },
  {
    id: 'Pt',
    name: 'Platinum',
    workFunctionEv: 6.35,
    thresholdNm: Math.round(HC_EV_NM / 6.35), // 195 nm
    plateColor: 0xa6b2bf,
    plateAccent: 0xe6f2ff,
    chargeMultiplier: 1.75,
    heatRate: 0.72,
  },
];

export const METAL_MAP: Record<MetalId, MetalSpec> = {
  Na: METALS[0],
  Zn: METALS[1],
  Cu: METALS[2],
  Pt: METALS[3],
};

export function photonEnergyEv(wavelengthNm: number): number {
  const clamped = Math.max(MIN_WAVELENGTH_NM, Math.min(MAX_WAVELENGTH_NM, wavelengthNm));
  return HC_EV_NM / clamped;
}

export function frequencyPhz(wavelengthNm: number): number {
  // c = 3e8 m/s = 3e17 nm/s -> in PHz (10^15 Hz): 300 / wavelength_nm
  return 300 / Math.max(MIN_WAVELENGTH_NM, wavelengthNm);
}

export function kineticEnergyEv(wavelengthNm: number, workFunctionEv: number): number {
  return Math.max(0, photonEnergyEv(wavelengthNm) - workFunctionEv);
}

export function isAboveThreshold(wavelengthNm: number, workFunctionEv: number): boolean {
  return photonEnergyEv(wavelengthNm) >= workFunctionEv;
}

export interface SpectralColor {
  r: number;
  g: number;
  b: number;
  hex: number;
  css: string;
  band: string;
}

/**
 * Maps wavelength (150 nm deep UV -> 700 nm red) to a vivid high-contrast spectral RGB color.
 */
export function wavelengthToColor(nm: number): SpectralColor {
  let r = 0;
  let g = 0;
  let b = 0;
  let band = 'VISIBLE';

  if (nm < 220) {
    // Deep UV: luminous white-lavender / electric magenta
    const t = (nm - 150) / 70;
    r = 0.92 - t * 0.14;
    g = 0.78 - t * 0.48;
    b = 1.0;
    band = 'DEEP UV';
  } else if (nm < 380) {
    // Near/Mid UV: glowing electric ultraviolet violet-magenta
    const t = (nm - 220) / 160;
    r = 0.78 - t * 0.28;
    g = 0.30 - t * 0.22;
    b = 1.0;
    band = 'ULTRAVIOLET';
  } else if (nm < 440) {
    r = (440 - nm) / (440 - 380);
    g = 0.08;
    b = 1.0;
    band = 'VIOLET';
  } else if (nm < 490) {
    r = 0.0;
    g = (nm - 440) / (490 - 440);
    b = 1.0;
    band = nm < 470 ? 'BLUE' : 'CYAN';
  } else if (nm < 510) {
    r = 0.0;
    g = 1.0;
    b = (510 - nm) / (510 - 490);
    band = 'CYAN-GREEN';
  } else if (nm < 580) {
    r = (nm - 510) / (580 - 510);
    g = 1.0;
    b = 0.0;
    band = nm < 560 ? 'GREEN' : 'YELLOW-GREEN';
  } else if (nm < 645) {
    r = 1.0;
    g = (645 - nm) / (645 - 580);
    b = 0.0;
    band = nm < 605 ? 'YELLOW' : 'ORANGE';
  } else {
    r = 1.0;
    g = 0.08;
    b = 0.06;
    band = 'RED';
  }

  const ri = Math.round(Math.max(0, Math.min(1, r)) * 255);
  const gi = Math.round(Math.max(0, Math.min(1, g)) * 255);
  const bi = Math.round(Math.max(0, Math.min(1, b)) * 255);
  const hex = (ri << 16) | (gi << 8) | bi;
  const css = `rgb(${ri}, ${gi}, ${bi})`;

  return { r: ri, g: gi, b: bi, hex, css, band };
}
