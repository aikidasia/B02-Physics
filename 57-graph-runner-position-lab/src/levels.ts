import { LevelConfig } from './types';

export const TRACK_MIN_M = 0;
export const TRACK_MAX_M = 20;

export const THROTTLE_SPEEDS: Record<-2 | -1 | 0 | 1 | 2, number> = {
  [-2]: -4.0,
  [-1]: -2.0,
  [0]: 0.0,
  [1]: 2.0,
  [2]: 4.0,
};

export const BOOST_MULTIPLIER = 1.5; // 4.0 * 1.5 = 6.0 m/s for steep climbs!
export const BOOST_DURATION = 2.6; // seconds

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    code: 'CLR-01',
    title: 'CALIBRATION RUN',
    subtitle: 'Match constant velocity & full stops',
    duration: 12,
    tolerance: 1.7,
    startBoostCharges: 0,
    showSlopeHints: true,
    waypoints: [
      { t: 0, x: 2, hint: 'FWD SLOW (+2 m/s)' },
      { t: 4, x: 10, hint: 'HOLD STILL (0 m/s)' },
      { t: 7, x: 10, hint: 'FWD SLOW (+2 m/s)' },
      { t: 10, x: 16, hint: 'HOLD STILL (0 m/s)' },
      { t: 12, x: 16 },
    ],
    boostSpawns: [],
  },
  {
    id: 2,
    code: 'CLR-02',
    title: 'RETURN VECTOR',
    subtitle: 'Fast climb, hold steady, then reverse',
    duration: 14,
    tolerance: 1.6,
    startBoostCharges: 0,
    showSlopeHints: true,
    waypoints: [
      { t: 0, x: 2, hint: 'FWD FAST (+4 m/s)' },
      { t: 3, x: 14, hint: 'HOLD STILL (0 m/s)' },
      { t: 6, x: 14, hint: 'REV SLOW (-2 m/s)' },
      { t: 11, x: 4, hint: 'HOLD STILL (0 m/s)' },
      { t: 14, x: 4 },
    ],
    boostSpawns: [],
  },
  {
    id: 3,
    code: 'CLR-03',
    title: 'DUAL-SPEED ASCENT',
    subtitle: 'Sharp gear shifts & fast reversal',
    duration: 14,
    tolerance: 1.55,
    startBoostCharges: 1,
    showSlopeHints: true,
    waypoints: [
      { t: 0, x: 2, hint: 'FWD SLOW (+2)' },
      { t: 4, x: 10, hint: 'FWD FAST (+4)' },
      { t: 6, x: 18, hint: 'HOLD (0)' },
      { t: 8, x: 18, hint: 'REV FAST (-4)' },
      { t: 11, x: 6, hint: 'FWD SLOW (+2)' },
      { t: 14, x: 12 },
    ],
    boostSpawns: [
      { id: 'b3_1', x: 8, tStart: 1.0, tEnd: 6.0 },
    ],
  },
  {
    id: 4,
    code: 'CLR-04',
    title: 'OVERDRIVE SURGE',
    subtitle: 'Use Throttle Boost for steep +6 m/s slope',
    duration: 15,
    tolerance: 1.55,
    startBoostCharges: 1,
    showSlopeHints: true,
    waypoints: [
      { t: 0, x: 2, hint: 'FWD SLOW (+2)' },
      { t: 2, x: 6, hint: 'BOOST + FAST (+6)' },
      { t: 4, x: 18, hint: 'HOLD (0)' },
      { t: 6, x: 18, hint: 'REV SLOW (-2)' },
      { t: 10, x: 10, hint: 'REV FAST (-4)' },
      { t: 12, x: 2, hint: 'FWD SLOW (+2)' },
      { t: 15, x: 8 },
    ],
    boostSpawns: [
      { id: 'b4_1', x: 5, tStart: 0.2, tEnd: 3.5 },
    ],
  },
  {
    id: 5,
    code: 'CLR-05',
    title: 'SAWTOOTH SCANNER',
    subtitle: 'Abrupt reversals & boosted climbs',
    duration: 16,
    tolerance: 1.5,
    startBoostCharges: 1,
    showSlopeHints: false,
    waypoints: [
      { t: 0, x: 2 },
      { t: 2, x: 10 },
      { t: 4, x: 2 },
      { t: 6, x: 2 },
      { t: 8.5, x: 17 },
      { t: 10.5, x: 17 },
      { t: 13.5, x: 5 },
      { t: 16, x: 10 },
    ],
    boostSpawns: [
      { id: 'b5_1', x: 6, tStart: 0.5, tEnd: 4.5 },
      { id: 'b5_2', x: 4, tStart: 4.0, tEnd: 8.0 },
    ],
  },
  {
    id: 6,
    code: 'CLR-06',
    title: 'OMEGA PROTOCOL',
    subtitle: 'Master security clearance gauntlet',
    duration: 18,
    tolerance: 1.45,
    startBoostCharges: 1,
    showSlopeHints: false,
    waypoints: [
      { t: 0, x: 10 },
      { t: 2, x: 2 },
      { t: 4, x: 2 },
      { t: 6.5, x: 17 },
      { t: 8.5, x: 13 },
      { t: 10.5, x: 13 },
      { t: 13, x: 3 },
      { t: 15.5, x: 18 },
      { t: 18, x: 10 },
    ],
    boostSpawns: [
      { id: 'b6_1', x: 4, tStart: 0.8, tEnd: 5.0 },
      { id: 'b6_2', x: 6, tStart: 10.5, tEnd: 14.5 },
    ],
  },
];

export function evaluateTargetPosition(level: LevelConfig, t: number): number {
  const pts = level.waypoints;
  if (t <= pts[0].t) return pts[0].x;
  const last = pts[pts.length - 1];
  if (t >= last.t) return last.x;

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (t >= a.t && t <= b.t) {
      const span = b.t - a.t;
      if (span <= 0) return b.x;
      const frac = (t - a.t) / span;
      return a.x + (b.x - a.x) * frac;
    }
  }
  return last.x;
}

export function evaluateTargetVelocity(level: LevelConfig, t: number): number {
  const pts = level.waypoints;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (t >= a.t && t < b.t) {
      const span = b.t - a.t;
      return span > 0 ? (b.x - a.x) / span : 0;
    }
  }
  return 0;
}

export function getSegmentIndex(level: LevelConfig, t: number): number {
  const pts = level.waypoints;
  for (let i = 0; i < pts.length - 1; i++) {
    if (t >= pts[i].t && t < pts[i + 1].t) return i;
  }
  return Math.max(0, pts.length - 2);
}

export function getRankForAccuracy(accuracy: number): { rank: string; color: string } {
  if (accuracy >= 94) return { rank: 'S', color: '#00f5ff' };
  if (accuracy >= 85) return { rank: 'A', color: '#4ade80' };
  if (accuracy >= 72) return { rank: 'B', color: '#facc15' };
  if (accuracy >= 60) return { rank: 'C', color: '#fb923c' };
  return { rank: 'F', color: '#f43f5e' };
}
