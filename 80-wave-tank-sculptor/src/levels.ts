import { LevelDef } from './types';

export const TANK_LENGTH = 720;
export const TANK_HALF_HEIGHT = 110;
export const FREQ_MIN = 0.5;
export const FREQ_MAX = 3.0;
export const AMP_MIN = 10;
export const AMP_MAX = 100;

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    title: 'Amplitude Calibration',
    subtitle: 'Control wave height (A) without changing speed',
    medium: 'water',
    waveSpeed: 240,
    rimLimit: 88,
    initialFrequency: 1.2,
    initialAmplitude: 20,
    phaseToleranceRad: 0.36,
    hint: 'Raise Amplitude (A) so crests vault the hurdle, hit the buoy gate, and duck under the beam.',
    takeaway: 'Amplitude (A) controls wave height and energy (E ∝ A²) without changing wave speed.',
    gates: [
      { id: 'g1', x: 340, kind: 'crest', minA: 42, maxA: 64 },
    ],
    hurdles: [
      { x: 340, topY: 32, width: 34 },
    ],
    beams: [
      { x: 540, bottomY: 70, width: 36 },
    ],
  },
  {
    id: 2,
    title: 'Wavelength Spacing',
    subtitle: 'Tune frequency (f) to match λ = v / f',
    medium: 'water',
    waveSpeed: 240,
    rimLimit: 88,
    initialFrequency: 0.7,
    initialAmplitude: 52,
    phaseToleranceRad: 0.34,
    hint: 'Gate spacing is 200 px. Increase Frequency (f) to shorten wavelength λ = v/f until both gates lock.',
    takeaway: 'At constant wave speed v, increasing frequency f shortens wavelength λ = v / f.',
    gates: [
      { id: 'g1', x: 200, kind: 'crest', minA: 40, maxA: 68 },
      { id: 'g2', x: 400, kind: 'crest', minA: 40, maxA: 68 },
    ],
    hurdles: [
      { x: 200, topY: 30, width: 32 },
    ],
    beams: [
      { x: 580, bottomY: 74, width: 36 },
    ],
  },
  {
    id: 3,
    title: 'Crest & Trough Weave',
    subtitle: 'Sync crests over hurdles and troughs under beams',
    medium: 'water',
    waveSpeed: 240,
    rimLimit: 88,
    initialFrequency: 1.65,
    initialAmplitude: 28,
    phaseToleranceRad: 0.34,
    hint: 'Gates alternate CREST ▲ and TROUGH ▼ every 120 px (λ/2 = 120 px → λ = 240 px). Tune f and A!',
    takeaway: 'Crests and troughs are separated by half a wavelength (λ/2), reversing phase by 180°.',
    gates: [
      { id: 'g1', x: 180, kind: 'crest', minA: 42, maxA: 62 },
      { id: 'g2', x: 300, kind: 'trough', minA: 42, maxA: 62 },
      { id: 'g3', x: 420, kind: 'crest', minA: 42, maxA: 62 },
    ],
    hurdles: [
      { x: 180, topY: 34, width: 32 },
    ],
    beams: [
      { x: 300, bottomY: 66, width: 36 },
    ],
  },
  {
    id: 4,
    title: 'Narrow Corridor',
    subtitle: 'Manage energy (E ∝ A²) and prevent overflow',
    medium: 'water',
    waveSpeed: 240,
    rimLimit: 84,
    initialFrequency: 0.85,
    initialAmplitude: 74,
    phaseToleranceRad: 0.32,
    hint: 'Lower A to stop beam splashes, then raise f so λ = 160 px (80 px half-wave gate spacing).',
    takeaway: 'Doubling amplitude quadruples wave energy (E ∝ A²), risking collisions and tank overflow.',
    gates: [
      { id: 'g1', x: 180, kind: 'crest', minA: 42, maxA: 55 },
      { id: 'g2', x: 260, kind: 'trough', minA: 42, maxA: 55 },
      { id: 'g3', x: 340, kind: 'crest', minA: 42, maxA: 55 },
    ],
    hurdles: [
      { x: 180, topY: 38, width: 32 },
    ],
    beams: [
      { x: 500, bottomY: 59, width: 38 },
    ],
  },
  {
    id: 5,
    title: 'Tension Rope Lab',
    subtitle: 'Faster medium (v = 300 px/s) shifts wavelength',
    medium: 'rope',
    waveSpeed: 300,
    rimLimit: 88,
    initialFrequency: 1.2,
    initialAmplitude: 32,
    phaseToleranceRad: 0.32,
    hint: 'Wave speed is now v = 300 px/s! Match 150 px crest spacing using f = v / λ = 300 / 150.',
    takeaway: 'Wave speed v depends on the medium; a faster medium stretches λ longer at the same frequency.',
    gates: [
      { id: 'g1', x: 160, kind: 'crest', minA: 46, maxA: 64 },
      { id: 'g2', x: 310, kind: 'crest', minA: 46, maxA: 64 },
      { id: 'g3', x: 460, kind: 'crest', minA: 46, maxA: 64 },
    ],
    hurdles: [
      { x: 310, topY: 40, width: 32 },
    ],
    beams: [
      { x: 600, bottomY: 68, width: 36 },
    ],
  },
  {
    id: 6,
    title: 'Harmonic Gauntlet',
    subtitle: 'Full-tank multi-gate resonance calibration',
    medium: 'water',
    waveSpeed: 240,
    rimLimit: 86,
    initialFrequency: 0.9,
    initialAmplitude: 30,
    phaseToleranceRad: 0.30,
    hint: 'Alternating gates every 60 px (λ = 120 px → f = 2.00 Hz) with tight 44–56 px vertical clearance.',
    takeaway: 'Mastering both f (wavelength) and A (energy/height) unlocks precision wave engineering!',
    gates: [
      { id: 'g1', x: 150, kind: 'crest', minA: 44, maxA: 56 },
      { id: 'g2', x: 210, kind: 'trough', minA: 44, maxA: 56 },
      { id: 'g3', x: 270, kind: 'crest', minA: 44, maxA: 56 },
      { id: 'g4', x: 330, kind: 'trough', minA: 44, maxA: 56 },
      { id: 'g5', x: 390, kind: 'crest', minA: 44, maxA: 56 },
    ],
    hurdles: [
      { x: 150, topY: 40, width: 30 },
      { x: 390, topY: 40, width: 30 },
    ],
    beams: [
      { x: 210, bottomY: 60, width: 34 },
      { x: 540, bottomY: 60, width: 36 },
    ],
  },
];
