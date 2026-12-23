import { AeroState, ChallengeConfig, ChallengeId } from '../types';

export const CHALLENGES: ChallengeConfig[] = [
  {
    id: 'glider',
    name: 'Glider Lift Test',
    shortName: 'GLIDER LIFT',
    tag: 'LIFT +2.0 kN',
    description: 'Curve upper camber and trim AoA to sustain upward Bernoulli lift across 800 m.',
    mode: 'lift',
    targetDistanceM: 800,
    baseWindSpeed: 48,
    targetForceKN: 2.0,
    initialCamber: 3.0,
    initialAoa: 4.5,
    pocketIntervalSec: 7.2,
    pocketStrength: 0.45,
    allowWindSlider: false,
  },
  {
    id: 'spoiler',
    name: 'Spoiler Downforce',
    shortName: 'SPOILER GRIP',
    tag: 'DOWN -2.6 kN',
    description: 'Invert camber into a race-car spoiler! Hold downward grip at 68 m/s over 1000 m.',
    mode: 'downforce',
    targetDistanceM: 1000,
    baseWindSpeed: 68,
    targetForceKN: -2.6,
    initialCamber: -4.0,
    initialAoa: -4.5,
    pocketIntervalSec: 6.4,
    pocketStrength: 0.55,
    allowWindSlider: false,
  },
  {
    id: 'gauntlet',
    name: 'Pressure Pocket Run',
    shortName: 'POCKET RUN',
    tag: '1200 m HAZARD',
    description: 'Counteract sudden low-pressure drop zones in real time without entering turbulent stall.',
    mode: 'lift',
    targetDistanceM: 1200,
    baseWindSpeed: 56,
    targetForceKN: 2.4,
    initialCamber: 4.5,
    initialAoa: 4.0,
    pocketIntervalSec: 4.4,
    pocketStrength: 0.78,
    allowWindSlider: false,
  },
  {
    id: 'sandbox',
    name: 'Free Wind Tunnel',
    shortName: 'SANDBOX LAB',
    tag: 'FREE TEST',
    description: 'Experiment freely with camber, AoA, airspeed, and low-pressure pockets.',
    mode: 'sandbox',
    targetDistanceM: 0,
    baseWindSpeed: 52,
    targetForceKN: 0,
    initialCamber: 5.0,
    initialAoa: 6.0,
    pocketIntervalSec: 0,
    pocketStrength: 0.65,
    allowWindSlider: true,
  },
];

export function getChallengeById(id: ChallengeId): ChallengeConfig {
  return CHALLENGES.find((c) => c.id === id) ?? CHALLENGES[0];
}

export interface AirfoilPoint {
  x: number; // -0.5 (leading edge) to +0.5 (trailing edge)
  y: number; // normalized chord units (positive = up in physics, invert for screen Y)
}

export interface AirfoilContour {
  upper: AirfoilPoint[];
  lower: AirfoilPoint[];
  camberLine: AirfoilPoint[];
}

/**
 * Generates a smooth NACA 4-digit parametric airfoil contour.
 * camberPct: -10 to +12 (% of chord)
 * thickness: e.g. 0.14 (14% chord thickness)
 */
export function generateAirfoilContour(
  camberPct: number,
  thickness = 0.14,
  samples = 28,
): AirfoilContour {
  const m = camberPct / 100; // max camber
  const p = 0.4; // location of max camber (40% chord)
  const upper: AirfoilPoint[] = [];
  const lower: AirfoilPoint[] = [];
  const camberLine: AirfoilPoint[] = [];

  for (let i = 0; i <= samples; i++) {
    // Cosine spacing for smooth leading edge curvature
    const beta = (i / samples) * Math.PI;
    const xc = 0.5 * (1 - Math.cos(beta)); // 0 to 1

    // Half thickness distribution
    const yt =
      5 *
      thickness *
      (0.2969 * Math.sqrt(xc) -
        0.126 * xc -
        0.3516 * xc * xc +
        0.2843 * xc * xc * xc -
        0.1015 * xc * xc * xc * xc);

    // Mean camber line yc and slope dyc/dx
    let yc = 0;
    let dycDx = 0;
    if (Math.abs(m) > 1e-5) {
      if (xc < p) {
        yc = (m / (p * p)) * (2 * p * xc - xc * xc);
        dycDx = ((2 * m) / (p * p)) * (p - xc);
      } else {
        const omP = 1 - p;
        yc = (m / (omP * omP)) * (1 - 2 * p + 2 * p * xc - xc * xc);
        dycDx = ((2 * m) / (omP * omP)) * (p - xc);
      }
    }

    const theta = Math.atan(dycDx);
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    const xu = xc - yt * sinT - 0.5;
    const yu = yc + yt * cosT;
    const xl = xc + yt * sinT - 0.5;
    const yl = yc - yt * cosT;

    upper.push({ x: xu, y: yu });
    lower.push({ x: xl, y: yl });
    camberLine.push({ x: xc - 0.5, y: yc });
  }

  return { upper, lower, camberLine };
}

/**
 * Computes physically grounded Bernoulli aerodynamics for the airfoil.
 * P + 0.5 * rho * v^2 = P_total
 */
export function computeAeroState(
  camberPct: number,
  aoaDeg: number,
  windSpeed: number,
  densityFactor = 1.0,
  timeSec = 0,
): AeroState {
  const rho0 = 1.225; // kg/m^3 standard sea-level air
  const rho = rho0 * Math.max(0.35, Math.min(1.15, densityFactor));
  const wingArea = 1.9; // m^2 reference planform area
  const pAtmKpa = 101.325;

  const m = camberPct / 100;
  // Thin airfoil zero-lift angle of attack (deg): positive camber shifts zero-lift negative
  const zeroLiftDeg = -78 * m;
  const effAoaDeg = aoaDeg - zeroLiftDeg;
  const effAoaRad = (effAoaDeg * Math.PI) / 180;

  // Stall threshold: around 13.5 deg of geometric AoA, slightly eased when camber aligns with AoA
  const camberAlign = Math.sign(aoaDeg) === Math.sign(camberPct) ? Math.abs(camberPct) * 0.12 : -Math.abs(camberPct) * 0.12;
  const stallOnsetDeg = 13.0 + camberAlign;
  const absAoa = Math.abs(aoaDeg);

  let stallFactor = 0;
  if (absAoa > stallOnsetDeg) {
    stallFactor = Math.min(1, (absAoa - stallOnsetDeg) / 5.5);
  }
  const isStalling = stallFactor > 0.25;

  // Attached-flow lift coefficient (clamped realistically near +/-1.65)
  const rawCl = 2 * Math.PI * effAoaRad * 0.82;
  const clAttached = Math.max(-1.65, Math.min(1.65, rawCl));

  // Flow separation causes sharp lift collapse + turbulent buffet
  const buffet = stallFactor > 0.15 ? Math.sin(timeSec * 29) * 0.08 * stallFactor : 0;
  const cl = clAttached * (1 - 0.80 * Math.pow(stallFactor, 1.05)) + buffet;

  // Drag coefficient: parasitic + induced + steep separation wake drag
  const cd = 0.028 + 0.055 * cl * cl + 0.98 * stallFactor * stallFactor;

  const q = 0.5 * rho * windSpeed * windSpeed; // Dynamic pressure (Pa)
  const liftN = q * wingArea * cl;
  const dragN = q * wingArea * cd;

  // Bernoulli surface velocities: faster over the low-pressure side
  const clForVel = cl * (1 - 0.25 * stallFactor);
  const vTop = Math.max(5, windSpeed * (1 + 0.26 * clForVel));
  const vBot = Math.max(5, windSpeed * (1 - 0.21 * clForVel));

  // Local static pressures via Bernoulli's Principle (kPa)
  const pTopKpa = pAtmKpa - (0.5 * rho * (vTop * vTop - windSpeed * windSpeed)) / 1000;
  const pBotKpa = pAtmKpa - (0.5 * rho * (vBot * vBot - windSpeed * windSpeed)) / 1000;
  const deltaPKpa = pBotKpa - pTopKpa;

  // Chordwise Cp distribution (18 stations along chord) for smooth continuous CFD pressure gradient
  const stations = 18;
  const upperCp: number[] = [];
  const lowerCp: number[] = [];
  for (let i = 0; i < stations; i++) {
    const s = i / (stations - 1); // 0 leading edge -> 1 trailing edge
    const envelope = Math.sin(Math.pow(s, 0.72) * Math.PI);
    const sepAtten = s > 0.35 ? 1 - 0.72 * stallFactor * ((s - 0.35) / 0.65) : 1;
    const cpU = -clForVel * 0.95 * envelope * sepAtten + (s < 0.08 ? 0.35 : 0);
    const cpL = clForVel * 0.78 * envelope + (s < 0.08 ? 0.35 : 0);
    upperCp.push(Math.max(-1.6, Math.min(1.4, cpU)));
    lowerCp.push(Math.max(-1.6, Math.min(1.4, cpL)));
  }

  return {
    camber: camberPct,
    aoaDeg,
    windSpeed,
    densityFactor,
    cl,
    cd,
    liftN,
    dragN,
    stallFactor,
    isStalling,
    vTop,
    vBot,
    pTopKpa,
    pBotKpa,
    deltaPKpa,
    upperCp,
    lowerCp,
  };
}
