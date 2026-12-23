import type { DopplerReadout } from './types';

/**
 * Pure Doppler Effect & Wavefront Compression physics calculations (HS Physics G9-G12).
 *
 * Stationary observer, moving source at speed v_s in medium with wave speed c:
 *   Approaching (front): f_front = f_0 * c / (c - v_s)   for v_s < c
 *   Receding    (back):  f_back  = f_0 * c / (c + v_s)
 *   Mach number:         M = v_s / c
 *   Mach cone half-angle (for M > 1): sin(theta) = c / v_s = 1 / M
 */

export function computeDopplerReadout(
  trueSpeed: number,
  f0: number,
  c: number,
  smogLevel: number,
  timeSec: number,
  noiseSeed: number
): DopplerReadout {
  const mach = trueSpeed / c;
  const isSupersonic = trueSpeed >= c;

  // Deterministic time-varying static jitter when obscured by atmospheric smog
  const jitterFront =
    smogLevel > 0.05
      ? Math.sin(timeSec * 11.3 + noiseSeed) * smogLevel * 48 +
        Math.cos(timeSec * 19.7 + noiseSeed * 2.1) * smogLevel * 22
      : 0;
  const jitterBack =
    smogLevel > 0.05
      ? Math.cos(timeSec * 9.8 + noiseSeed * 1.4) * smogLevel * 34 +
        Math.sin(timeSec * 17.2 + noiseSeed * 0.7) * smogLevel * 16
      : 0;

  const exactFBack = f0 * (c / (c + trueSpeed));
  const fBack = Math.max(40, Math.round(exactFBack + jitterBack));

  let fFront: number | null = null;
  let machAngleDeg: number | null = null;
  let compressionRatio = Infinity;
  let displayFFront = 'MACH CONE';

  if (!isSupersonic) {
    const exactFFront = f0 * (c / (c - trueSpeed));
    fFront = Math.max(f0 + 5, Math.round(exactFFront + jitterFront));
    compressionRatio = fFront / Math.max(1, fBack);
    displayFFront = smogLevel > 0.65 ? `~${fFront} Hz` : `${fFront} Hz`;
  } else {
    const sinTheta = Math.min(1, c / Math.max(c + 1, trueSpeed));
    machAngleDeg = Math.round((Math.asin(sinTheta) * 180) / Math.PI);
    displayFFront = `SHOCK ${machAngleDeg}°`;
  }

  const displayFBack = smogLevel > 0.65 ? `~${fBack} Hz` : `${fBack} Hz`;

  return {
    f0,
    c,
    fFront,
    fBack,
    mach,
    isSupersonic,
    machAngleDeg,
    compressionRatio,
    smogLevel,
    displayFFront,
    displayFBack,
  };
}

/**
 * Predicts what f_front and f_back a dialed speed estimate would produce,
 * giving the player tactile visual/numerical feedback while preserving calculation skill.
 */
export function predictFrequenciesForSpeed(
  estSpeed: number,
  f0: number,
  c: number
): { fFrontLabel: string; fBackLabel: string; machLabel: string } {
  const mach = estSpeed / c;
  const fBack = Math.round(f0 * (c / (c + estSpeed)));
  if (estSpeed >= c) {
    const deg = Math.round((Math.asin(Math.min(1, c / Math.max(c + 1, estSpeed))) * 180) / Math.PI);
    return {
      fFrontLabel: `SHOCK ${deg}°`,
      fBackLabel: `${fBack} Hz`,
      machLabel: `M ${mach.toFixed(2)}`,
    };
  }
  const fFront = Math.round(f0 * (c / (c - estSpeed)));
  return {
    fFrontLabel: `${fFront} Hz`,
    fBackLabel: `${fBack} Hz`,
    machLabel: `M ${mach.toFixed(2)}`,
  };
}

export interface EvaluationResult {
  accurate: boolean;
  verdict: 'cited' | 'cleared' | 'wrong';
  errorPct: number;
  fine: number;
  feedback: string;
}

export function evaluateTargetAction(
  action: 'cite' | 'clear',
  estSpeed: number,
  trueSpeed: number,
  speedLimit: number,
  c: number,
  streak: number
): EvaluationResult {
  const isActuallySpeeder = trueSpeed > speedLimit;
  const errAbs = Math.abs(estSpeed - trueSpeed);
  const errorPct = Math.round((errAbs / Math.max(1, trueSpeed)) * 100);
  // Generous yet meaningful ±14% or ±24 m/s tolerance for fast arcade-physics play
  const withinTolerance = errorPct <= 14 || errAbs <= 24;

  if (action === 'clear') {
    if (!isActuallySpeeder) {
      const bonus = 110 + Math.min(streak, 8) * 15;
      return {
        accurate: true,
        verdict: 'cleared',
        errorPct,
        fine: bonus,
        feedback: `COMPLIANT VERIFIED (${trueSpeed} m/s ≤ ${speedLimit}) · +$${bonus}`,
      };
    }
    return {
      accurate: false,
      verdict: 'wrong',
      errorPct,
      fine: 0,
      feedback: `FALSE CLEAR! True speed was ${trueSpeed} m/s (Limit ${speedLimit})`,
    };
  }

  // Action === 'cite'
  if (!isActuallySpeeder) {
    return {
      accurate: false,
      verdict: 'wrong',
      errorPct,
      fine: 0,
      feedback: `FALSE CITATION! Legal at ${trueSpeed} m/s (Limit ${speedLimit})`,
    };
  }

  if (!withinTolerance) {
    return {
      accurate: false,
      verdict: 'wrong',
      errorPct,
      fine: 0,
      feedback: `CALC OFF BY ${errorPct}% · Est ${estSpeed} vs True ${trueSpeed} m/s`,
    };
  }

  const overSpeed = trueSpeed - speedLimit;
  const machBonus = trueSpeed >= c ? 140 : 0;
  const precisionBonus = errorPct <= 5 ? 80 : errorPct <= 10 ? 40 : 0;
  const streakBonus = Math.min(streak, 10) * 20;
  const fine = Math.round(160 + overSpeed * 1.1 + machBonus + precisionBonus + streakBonus);

  const accTag = errorPct <= 5 ? 'EXACT LOCK' : `±${errorPct}% ERR`;
  const machTag = trueSpeed >= c ? ' · MACH BREAKER' : '';
  return {
    accurate: true,
    verdict: 'cited',
    errorPct,
    fine,
    feedback: `TICKET ROUTED (${trueSpeed} m/s · ${accTag}${machTag}) · +$${fine}`,
  };
}
