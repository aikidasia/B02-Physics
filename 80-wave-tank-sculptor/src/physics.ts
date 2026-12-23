import { GateEval, Grade, LevelDef, TankEvaluation } from './types';

export function computeWavelength(waveSpeed: number, frequency: number): number {
  return waveSpeed / Math.max(0.1, frequency);
}

/** Relative wave energy E proportional to A^2 (normalized so A=10 => E=1.0) */
export function computeWaveEnergy(amplitude: number): number {
  const norm = amplitude / 10;
  return norm * norm;
}

/** Wrap angle into [-PI, PI] */
export function wrapAngle(rad: number): number {
  let a = (rad + Math.PI) % (2 * Math.PI);
  if (a < 0) a += 2 * Math.PI;
  return a - Math.PI;
}

/**
 * Compute wave displacement y(x, phase) in tank coordinates (+y is UP).
 * Includes a smooth ramp-in near the paddle wheel (x = 0..28) and optional
 * wavefront propagation envelope when a level starts.
 */
export function evaluateWaveY(
  x: number,
  amplitude: number,
  wavelength: number,
  phase: number,
  frontX: number
): number {
  if (x > frontX + 24) return 0;
  const paddleRamp = Math.min(1, Math.max(0, x / 28));
  const frontEnv =
    x <= frontX - 24
      ? 1
      : Math.max(0, Math.min(1, (frontX + 24 - x) / 48));
  return amplitude * paddleRamp * frontEnv * Math.sin((2 * Math.PI * x) / wavelength - phase);
}

/**
 * Evaluate the slope dy/dx at x for tilting bobbing buoys realistically.
 */
export function evaluateWaveSlope(
  x: number,
  amplitude: number,
  wavelength: number,
  phase: number,
  frontX: number
): number {
  if (x > frontX) return 0;
  const k = (2 * Math.PI) / wavelength;
  return amplitude * k * Math.cos(k * x - phase);
}

/**
 * Evaluate all gates, hurdles, overhead beams, and overflow conditions for a level.
 */
export function evaluateTankState(
  level: LevelDef,
  frequency: number,
  amplitude: number
): TankEvaluation {
  const wavelength = computeWavelength(level.waveSpeed, frequency);
  const energy = computeWaveEnergy(amplitude);
  const overflowing = amplitude > level.rimLimit;

  const collidingHurdleIndices: number[] = [];
  level.hurdles.forEach((h, idx) => {
    if (amplitude <= h.topY + 1) {
      collidingHurdleIndices.push(idx);
    }
  });
  const hurdleColliding = collidingHurdleIndices.length > 0;

  const collidingBeamIndices: number[] = [];
  level.beams.forEach((b, idx) => {
    if (amplitude >= b.bottomY - 1) {
      collidingBeamIndices.push(idx);
    }
  });
  const beamColliding = collidingBeamIndices.length > 0;

  // Phase reference is Gate 0
  const refGate = level.gates[0];
  const refTargetPhase = refGate ? (refGate.kind === 'crest' ? Math.PI / 2 : -Math.PI / 2) : Math.PI / 2;

  const gateResults: GateEval[] = level.gates.map((gate, index) => {
    const ampOk = amplitude >= gate.minA && amplitude <= gate.maxA;
    if (index === 0 || level.gates.length <= 1) {
      return {
        id: gate.id,
        ampOk,
        phaseOk: true,
        satisfied: ampOk && !overflowing && !hurdleColliding && !beamColliding,
        phaseErrorRad: 0,
        wavelengthHint: 0,
      };
    }

    const dx = gate.x - refGate.x;
    const expectedPhaseDelta =
      (gate.kind === 'crest' ? Math.PI / 2 : -Math.PI / 2) - refTargetPhase;
    // As wave travels right, spatial phase increases by 2*PI*dx/lambda.
    // We want 2*PI*dx/lambda ≡ expectedPhaseDelta (mod 2*PI)
    const actualPhaseDelta = (2 * Math.PI * dx) / wavelength;
    const err = wrapAngle(actualPhaseDelta - expectedPhaseDelta);
    const phaseOk = Math.abs(err) <= level.phaseToleranceRad;

    // Determine helpful direction hint:
    // If err < 0, actualPhaseDelta is slightly below target => lambda is too long => increase f!
    // If err > 0, actualPhaseDelta is slightly above target => lambda is too short => decrease f!
    const wavelengthHint: -1 | 0 | 1 = phaseOk ? 0 : err < 0 ? 1 : -1;

    return {
      id: gate.id,
      ampOk,
      phaseOk,
      satisfied: ampOk && phaseOk && !overflowing && !hurdleColliding && !beamColliding,
      phaseErrorRad: err,
      wavelengthHint,
    };
  });

  const gatesSatisfied = gateResults.filter((g) => g.satisfied).length;
  const totalGates = gateResults.length;
  const allSatisfied =
    gatesSatisfied === totalGates &&
    !overflowing &&
    !hurdleColliding &&
    !beamColliding;

  // Build concise, actionable lab status message
  let statusMessage = 'Tune f and A to align all buoy gates';
  let statusSeverity: 'ok' | 'warn' | 'error' | 'info' = 'info';

  if (overflowing) {
    statusMessage = 'OVERFLOW! Lower Amplitude (A) to save energy';
    statusSeverity = 'error';
  } else if (beamColliding) {
    statusMessage = 'BEAM STRIKE! Lower Amplitude (A) to duck under';
    statusSeverity = 'error';
  } else if (hurdleColliding) {
    statusMessage = 'HURDLE BLOCK! Raise Amplitude (A) to vault over';
    statusSeverity = 'warn';
  } else if (allSatisfied) {
    statusMessage = 'RESONANCE ALIGNED — Hold steady to lock!';
    statusSeverity = 'ok';
  } else {
    const ampFailed = gateResults.find((g) => !g.ampOk);
    const phaseFailed = gateResults.find((g) => !g.phaseOk);
    if (ampFailed) {
      const gateDef = level.gates.find((g) => g.id === ampFailed.id)!;
      if (amplitude < gateDef.minA) {
        statusMessage = `Crests too low — raise Amplitude above ${gateDef.minA} px`;
      } else {
        statusMessage = `Crests too high — lower Amplitude below ${gateDef.maxA} px`;
      }
      statusSeverity = 'warn';
    } else if (phaseFailed) {
      if (phaseFailed.wavelengthHint === 1) {
        statusMessage = 'Wavelength λ too long — increase Frequency (f)';
      } else {
        statusMessage = 'Wavelength λ too short — decrease Frequency (f)';
      }
      statusSeverity = 'info';
    }
  }

  return {
    wavelength,
    energy,
    gateResults,
    gatesSatisfied,
    totalGates,
    hurdleColliding,
    collidingHurdleIndices,
    beamColliding,
    collidingBeamIndices,
    overflowing,
    allSatisfied,
    statusMessage,
    statusSeverity,
  };
}

export function computeGrade(energyIntegrity: number): Grade {
  if (energyIntegrity >= 90) return 'S';
  if (energyIntegrity >= 75) return 'A';
  if (energyIntegrity >= 55) return 'B';
  return 'C';
}

export function gradeToScore(grade: Grade, energyIntegrity: number): number {
  const base = grade === 'S' ? 1000 : grade === 'A' ? 800 : grade === 'B' ? 600 : 400;
  return Math.round(base + energyIntegrity * 5);
}
