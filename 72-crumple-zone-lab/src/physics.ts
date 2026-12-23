import { AIRBAGS, BARRIERS, BUMPERS } from './config';
import { ImpactSummary, LoadoutState, ScenarioConfig, TelemetrySample } from './types';

export interface SimulationInput {
  loadout: LoadoutState;
  speedMs: number;
  baseMassKg: number;
  fractureLimitN: number;
  barrierShifted: boolean;
  shiftType: ScenarioConfig['shiftType'];
  overrideSuccess: boolean;
}

/**
 * Deterministic real-time spring-damper / plastic-crush impact physics engine.
 * Enforces both the Work-Energy Theorem (W = ∫ F dx = ½ m v0²) and the
 * Impulse-Momentum Theorem (J = ∫ F dt = Δp = m * v0).
 */
export function computeImpactSimulation(input: SimulationInput): ImpactSummary {
  const bumper = BUMPERS[input.loadout.bumper];
  const airbag = AIRBAGS[input.loadout.airbag];
  const barrier = BARRIERS[input.loadout.barrier];

  const totalMassKg = input.baseMassKg + bumper.massKg + airbag.massKg;
  const v0 = Math.max(5, input.speedMs);
  const targetImpulse = totalMassKg * v0;
  const kineticEnergy = 0.5 * totalMassKg * v0 * v0;

  // Barrier shift penalty: if a mid-run shift stiffens/compresses the barrier, stroke drops
  const shiftStrokeFactor =
    input.barrierShifted && (input.shiftType === 'stiffen' || input.shiftType === 'both')
      ? 0.84
      : input.barrierShifted && input.shiftType === 'advance'
      ? 0.92
      : 1.0;

  // Effective crush strokes (meters)
  const barrierStroke = barrier.strokeM * shiftStrokeFactor;
  const bumperStroke = bumper.strokeM;
  // Airbag adds internal deceleration travel for the egg inside the cockpit
  const airbagStroke = (airbag.cushionMs / 1000) * v0 * 0.52;
  const baseStroke = Math.max(0.06, barrierStroke + bumperStroke + airbagStroke);

  // If the player nailed the mid-run override, retro-dampers + pre-inflated airbag
  // extend effective deceleration travel and smooth peaks.
  const effectiveStroke = baseStroke * (input.overrideSuccess ? 1 + airbag.overrideBonus : 1.0);

  // Ideal constant-force deceleration over effectiveStroke: F_ideal = E_k / d
  const idealAvgForce = kineticEnergy / effectiveStroke;

  // Progressive crush curve shape depends on whether we have soft crushable stages
  const hasSoftStage = bumper.strokeM > 0.2 || barrier.strokeM > 0.2;
  const plateauRatio = hasSoftStage ? 1.12 - airbag.peakReduction * 0.35 : 1.55;
  const targetPlateau = Math.max(idealAvgForce * plateauRatio, Math.min(bumper.plateauN, barrier.plateauN) * 0.72);

  // Fixed-timestep integration (dt = 0.00025s = 0.25ms)
  const dt = 0.00025;
  let t = 0;
  let x = 0;
  let v = v0;
  let bottomedOut = false;

  const rawSamples: Array<{ tMs: number; forceN: number; speedMs: number; x: number }> = [];
  rawSamples.push({ tMs: 0, forceN: 0, speedMs: v0, x: 0 });

  const maxSteps = 2600;
  for (let step = 1; step <= maxSteps && v > 0.02; step++) {
    t = step * dt;
    const u = x / effectiveStroke;

    let forceN: number;
    if (u <= 1.0) {
      // Smooth ramp-in -> progressive crush plateau
      const rampIn = Math.min(1, u / 0.12);
      const shape = hasSoftStage
        ? 0.88 + 0.22 * Math.sin(Math.min(1, u) * Math.PI)
        : 1.0 + 0.45 * u;
      forceN = targetPlateau * rampIn * shape;
    } else {
      // Bottomed out into rigid backing wall -> sharp force spike!
      bottomedOut = true;
      const overshoot = x - effectiveStroke;
      const kRigid = 180000 + totalMassKg * 4000;
      const cRigid = 1400;
      forceN = targetPlateau + kRigid * overshoot + cRigid * v;
    }

    const accel = forceN / totalMassKg;
    v = Math.max(0, v - accel * dt);
    x += v * dt;

    rawSamples.push({
      tMs: t * 1000,
      forceN,
      speedMs: v,
      x,
    });
  }

  const endTimeMs = rawSamples[rawSamples.length - 1].tMs;
  rawSamples.push({ tMs: endTimeMs + 2.5, forceN: 0, speedMs: 0, x });

  // Exact impulse conservation check J = ∫ F dt = m * v0
  let integratedImpulse = 0;
  for (let i = 1; i < rawSamples.length; i++) {
    const dtSec = (rawSamples[i].tMs - rawSamples[i - 1].tMs) / 1000;
    integratedImpulse += 0.5 * (rawSamples[i].forceN + rawSamples[i - 1].forceN) * dtSec;
  }
  const impulseCorrection = integratedImpulse > 1 ? targetImpulse / integratedImpulse : 1;

  const targetCount = 120;
  const samples: TelemetrySample[] = [];
  let peakForceN = 0;

  for (let i = 0; i < targetCount; i++) {
    const idx = Math.min(
      rawSamples.length - 1,
      Math.round((i / (targetCount - 1)) * (rawSamples.length - 1))
    );
    const s = rawSamples[idx];
    const correctedForce = s.forceN * impulseCorrection;
    if (correctedForce > peakForceN) peakForceN = correctedForce;
    samples.push({
      tMs: s.tMs,
      forceN: correctedForce,
      speedMs: s.speedMs,
      compressionRatio: Math.min(1, s.x / Math.max(0.05, effectiveStroke)),
    });
  }

  for (const s of rawSamples) {
    const f = s.forceN * impulseCorrection;
    if (f > peakForceN) peakForceN = f;
  }

  const durationMs = Math.max(6, endTimeMs);
  const avgForceN = targetImpulse / (durationMs / 1000);
  const passed = peakForceN <= input.fractureLimitN;

  let eggState: 0 | 1 | 2 = 0;
  if (!passed) {
    eggState = 2;
  } else if (peakForceN > input.fractureLimitN * 0.88) {
    eggState = 1;
  }

  let insight: string;
  if (passed) {
    const marginPct = Math.round(((input.fractureLimitN - peakForceN) / input.fractureLimitN) * 100);
    if (input.overrideSuccess) {
      insight = `Clutch override! Extended Δt to ${durationMs.toFixed(0)} ms, keeping peak force ${marginPct}% below limit.`;
    } else {
      insight = `Crumple zones stretched Δt to ${durationMs.toFixed(0)} ms — same impulse (${targetImpulse.toFixed(0)} N·s), safely ${marginPct}% under limit!`;
    }
  } else if (bottomedOut) {
    insight = `Crumple zone bottomed out at ${durationMs.toFixed(0)} ms! Add deeper foam or a longer bumper to extend Δt.`;
  } else {
    insight = `Impact lasted only ${durationMs.toFixed(0)} ms — too stiff! Peak force hit ${Math.round(peakForceN).toLocaleString()} N (limit ${input.fractureLimitN.toLocaleString()} N).`;
  }

  return {
    passed,
    peakForceN,
    fractureLimitN: input.fractureLimitN,
    durationMs,
    impulseNs: targetImpulse,
    avgForceN,
    launchSpeedMs: v0,
    totalMassKg,
    overrideSuccess: input.overrideSuccess,
    barrierShifted: input.barrierShifted,
    bottomedOut,
    eggState,
    insight,
    samples,
  };
}

export function getLoadoutCost(loadout: LoadoutState): number {
  return (
    BUMPERS[loadout.bumper].cost +
    AIRBAGS[loadout.airbag].cost +
    BARRIERS[loadout.barrier].cost
  );
}

export function getLoadoutTotalMass(baseMassKg: number, loadout: LoadoutState): number {
  return Number((baseMassKg + BUMPERS[loadout.bumper].massKg + AIRBAGS[loadout.airbag].massKg).toFixed(1));
}
