import type {
  ChemicalBand,
  DebrisObject,
  ExoplanetSpec,
  InputState,
  PhysicsState,
  UpgradeLevels,
} from './types.js';

export const I_WHEEL = 0.45; // kg*m^2 internal reaction wheel inertia
export const I_HULL_MIN = 1.15; // kg*m^2 when wings fully retracted
export const I_HULL_MAX = 5.40; // kg*m^2 when wings fully extended
export const ORBIT_RADIUS = 11.2; // world units for exoplanets (fits full 360° ring in frame)
export const LOCK_ANGLE_TOLERANCE = 0.115; // ~6.6 degrees
export const LOCK_DURATION = 1.65; // seconds of steady alignment to lock

const EXOPLANET_CATALOG = [
  { name: 'KEPLER-442b', classification: 'SUPER-EARTH', colorA: '#1d7aa8', colorB: '#6be3c8', atmo: '#4be8ff', ring: false },
  { name: 'TRAPPIST-1e', classification: 'TEMPERATE ROCKY', colorA: '#3b6a9c', colorB: '#c8a978', atmo: '#7ad8ff', ring: false },
  { name: 'HD 189733b', classification: 'COBALT GAS GIANT', colorA: '#103582', colorB: '#48a4ff', atmo: '#38b6ff', ring: true },
  { name: 'PROXIMA CEN b', classification: 'ARID TERRESTRIAL', colorA: '#a84d2c', colorB: '#e8a45c', atmo: '#ffae66', ring: false },
  { name: 'K2-18b', classification: 'HYCEAN WORLD', colorA: '#14586e', colorB: '#4cd8d0', atmo: '#56f5e8', ring: true },
  { name: 'GLIESE 667Cc', classification: 'CRIMSON SUPER-EARTH', colorA: '#8e2b38', colorB: '#e07a5f', atmo: '#ff857a', ring: false },
  { name: '55 CANCRI e', classification: 'LAVA CARBON WORLD', colorA: '#4a1b16', colorB: '#ff6e26', atmo: '#ff8a3d', ring: false },
  { name: 'WASP-39b', classification: 'RINGED HOT SATURN', colorA: '#7d5a3b', colorB: '#e6c385', atmo: '#ffd68a', ring: true },
];

const CHEMICAL_POOL = [
  { formula: 'H2O', label: 'Water Vapor' },
  { formula: 'CH4', label: 'Methane' },
  { formula: 'O2', label: 'Molecular Oxygen' },
  { formula: 'CO2', label: 'Carbon Dioxide' },
  { formula: 'Na', label: 'Sodium D-Line' },
  { formula: 'SO2', label: 'Sulfur Dioxide' },
];

export function wrapAngle(a: number): number {
  let r = (a + Math.PI) % (Math.PI * 2);
  if (r < 0) r += Math.PI * 2;
  return r - Math.PI;
}

export function computeHullInertia(wingExtension: number): number {
  const w = Math.max(0, Math.min(1, wingExtension));
  // Moment of inertia scales quadratically with radial mass extension (I = I0 + 2*m*r^2)
  return I_HULL_MIN + (I_HULL_MAX - I_HULL_MIN) * w * w;
}

export function createInitialPhysics(): PhysicsState {
  const wingExtension = 0.5;
  return {
    hullAngle: 0,
    hullOmega: 0,
    wheelAngle: 0,
    wheelOmega: 0,
    wingExtension,
    momentOfInertia: computeHullInertia(wingExtension),
    totalAngularMomentum: 0,
    externalMomentum: 0,
    glareIntensity: 0,
    sunAngle: Math.PI * 0.78,
    sunConeHalfAngle: 0.42,
    lockProgress: 0,
    isAligned: false,
  };
}

export function generateSectorExoplanets(sector: number, sunAngle: number): ExoplanetSpec[] {
  const count = Math.min(4, 1 + Math.floor((sector + 1) / 2));
  const specs: ExoplanetSpec[] = [];
  const usedAngles: number[] = [];

  for (let i = 0; i < count; i++) {
    const template = EXOPLANET_CATALOG[(sector * 3 + i) % EXOPLANET_CATALOG.length];
    // Pick an angle well clear of the sun glare cone and other planets
    let angle = wrapAngle(sunAngle + Math.PI + (i - (count - 1) / 2) * 1.15 + ((sector * 0.47) % 0.6) - 0.3);
    for (let tries = 0; tries < 12; tries++) {
      const sunDiff = Math.abs(wrapAngle(angle - sunAngle));
      const tooClose = usedAngles.some((a) => Math.abs(wrapAngle(angle - a)) < 0.72);
      if (sunDiff > 0.78 && !tooClose) break;
      angle = wrapAngle(angle + 0.55);
    }
    usedAngles.push(angle);

    // 3 distinct absorption bands spaced along 0.14..0.86
    const bands: ChemicalBand[] = [];
    const baseOffsets = [0.22, 0.51, 0.79];
    for (let b = 0; b < 3; b++) {
      const chem = CHEMICAL_POOL[(sector + i * 2 + b) % CHEMICAL_POOL.length];
      const jitter = (((sector * 17 + i * 11 + b * 23) % 13) - 6) * 0.012;
      bands.push({
        formula: chem.formula,
        label: chem.label,
        position: Math.max(0.12, Math.min(0.88, baseOffsets[b] + jitter)),
        captured: false,
      });
    }

    specs.push({
      id: `s${sector}_p${i}`,
      name: template.name,
      classification: template.classification,
      angle,
      orbitRadius: ORBIT_RADIUS,
      radius: 1.05 + (i % 2) * 0.22,
      colorA: template.colorA,
      colorB: template.colorB,
      atmosphereColor: template.atmo,
      hasRing: template.ring,
      chemicals: bands,
      scanned: false,
    });
  }
  return specs;
}

export interface StepResult {
  lockJustCompleted: boolean;
  debrisHit: boolean;
  glareWarning: boolean;
  wingMoving: boolean;
  wheelNormSpeed: number;
}

export function stepPhysics(
  phys: PhysicsState,
  input: InputState,
  upgrades: UpgradeLevels,
  activeTarget: ExoplanetSpec | null,
  debrisList: DebrisObject[],
  dt: number
): StepResult {
  // Upgrade multipliers
  const wheelTorque = 8.5 + (upgrades.gyro - 1) * 3.2; // rad/s^2 on wheel
  const maxWheelOmega = 24.0 + (upgrades.gyro - 1) * 7.5; // rad/s
  const wingSpeed = 0.72 + (upgrades.actuators - 1) * 0.26; // units/s
  const sunHalfAngle = Math.max(0.20, 0.42 - (upgrades.shield - 1) * 0.065);
  phys.sunConeHalfAngle = sunHalfAngle;

  // 1. Update solar wing extension -> changes Moment of Inertia I
  let wingDelta = 0;
  if (input.wingRetract) wingDelta -= wingSpeed * dt;
  if (input.wingExtend) wingDelta += wingSpeed * dt;
  const prevWing = phys.wingExtension;
  phys.wingExtension = Math.max(0, Math.min(1, phys.wingExtension + wingDelta));
  const wingMoving = Math.abs(phys.wingExtension - prevWing) > 1e-4;
  phys.momentOfInertia = computeHullInertia(phys.wingExtension);

  // 2. Reaction wheel motor torque (internal torque conserves L_total!)
  // Spinning wheel CW (+wheelOmega) rotates hull CCW (-hullOmega)
  let wheelAccel = 0;
  if (input.wheelCW) wheelAccel += wheelTorque;
  if (input.wheelCCW) wheelAccel -= wheelTorque;

  if (input.brake) {
    // Active attitude stabilization drives hullOmega -> 0 using reaction wheel counter-torque
    const desiredWheelOmega = phys.externalMomentum / I_WHEEL;
    const diff = desiredWheelOmega - phys.wheelOmega;
    const brakeTorque = wheelTorque * 1.45;
    if (Math.abs(diff) <= brakeTorque * dt) {
      phys.wheelOmega = desiredWheelOmega;
    } else {
      phys.wheelOmega += Math.sign(diff) * brakeTorque * dt;
    }
  } else {
    phys.wheelOmega += wheelAccel * dt;
  }

  // Clamp reaction wheel RPM
  phys.wheelOmega = Math.max(-maxWheelOmega, Math.min(maxWheelOmega, phys.wheelOmega));

  // Gentle magnetorquer bleed of any external debris impulse so craft remains controllable
  if (Math.abs(phys.externalMomentum) > 1e-4) {
    phys.externalMomentum *= Math.exp(-0.45 * dt);
  } else {
    phys.externalMomentum = 0;
  }

  // 3. Conservation of Angular Momentum:
  // L_total = I_hull * omega_hull + I_wheel * omega_wheel = externalMomentum
  // => omega_hull = (externalMomentum - I_wheel * omega_wheel) / I_hull
  // Notice: when wings retract, I_hull drops -> |omega_hull| immediately rises (I1*w1 = I2*w2)!
  phys.totalAngularMomentum = phys.externalMomentum;
  phys.hullOmega = (phys.externalMomentum - I_WHEEL * phys.wheelOmega) / phys.momentOfInertia;

  // Integrate angles
  phys.hullAngle = wrapAngle(phys.hullAngle + phys.hullOmega * dt);
  phys.wheelAngle += phys.wheelOmega * dt;

  // 4. Solar Glare check
  const angleToSun = Math.abs(wrapAngle(phys.hullAngle - phys.sunAngle));
  const inGlare = angleToSun < sunHalfAngle;
  const recoveryRate = 1.4 + (upgrades.shield - 1) * 0.45;
  if (inGlare) {
    const depth = 1 - angleToSun / sunHalfAngle;
    phys.glareIntensity = Math.min(1, phys.glareIntensity + (1.25 + depth * 1.4) * dt);
  } else {
    phys.glareIntensity = Math.max(0, phys.glareIntensity - recoveryRate * dt);
  }

  // 5. Target Alignment & Lock-On Ring
  let lockJustCompleted = false;
  if (activeTarget && !activeTarget.scanned) {
    const err = Math.abs(wrapAngle(phys.hullAngle - activeTarget.angle));
    const blinded = phys.glareIntensity > 0.55;
    phys.isAligned = err <= LOCK_ANGLE_TOLERANCE && !blinded;
    if (phys.isAligned) {
      // Gentle magnetic micro-damping only when very close & slow to make final lock feel crisp
      phys.lockProgress = Math.min(1, phys.lockProgress + dt / LOCK_DURATION);
      if (phys.lockProgress >= 1) {
        lockJustCompleted = true;
      }
    } else {
      phys.lockProgress = Math.max(0, phys.lockProgress - dt * 0.65);
    }
  } else {
    phys.isAligned = false;
    phys.lockProgress = 0;
  }

  // 6. Orbital Debris motion & wing-span collision check
  let debrisHit = false;
  // Physical wing half-span shrinks when retracted!
  // Hull core radius = 1.25; full extended wing tip reaches ~3.45 along local X axis.
  const wingHalfSpan = 1.35 + phys.wingExtension * 2.15;
  const cosH = Math.cos(phys.hullAngle);
  const sinH = Math.sin(phys.hullAngle);

  for (const d of debrisList) {
    if (!d.active) continue;
    d.x += d.vx * dt;
    d.z += d.vz * dt;
    if (d.hitCooldown > 0) d.hitCooldown = Math.max(0, d.hitCooldown - dt);

    // Transform debris position into telescope local space
    // In Three.js, rotation.y = hullAngle maps local (lx, lz) to world:
    // wx = lx*cos(a) + lz*sin(a), wz = -lx*sin(a) + lz*cos(a)
    // Inverse transform:
    const lx = d.x * cosH - d.z * sinH;
    const lz = d.x * sinH + d.z * cosH;

    // Check against core hull ellipse AND extending wing bar
    const hitCore = Math.hypot(lx / 1.15, lz / 1.85) < 1.0 + d.radius * 0.5;
    const hitWing =
      Math.abs(lx) < wingHalfSpan + d.radius * 0.6 &&
      Math.abs(lz - 0.35) < 0.72 + d.radius * 0.5;

    if ((hitCore || hitWing) && d.hitCooldown <= 0) {
      debrisHit = true;
      d.hitCooldown = 2.0;
      d.active = false;
      // Impart external angular impulse from off-center impact!
      const impulse = (lx >= 0 ? 1 : -1) * (1.8 + Math.min(2.2, Math.abs(lx) * 0.65));
      phys.externalMomentum = Math.max(-5.5, Math.min(5.5, phys.externalMomentum + impulse));
      phys.lockProgress = Math.max(0, phys.lockProgress - 0.45);
    }

    // Despawn once far out of sector
    if (Math.hypot(d.x, d.z) > 26) {
      d.active = false;
    }
  }

  return {
    lockJustCompleted,
    debrisHit,
    glareWarning: inGlare && phys.glareIntensity > 0.28,
    wingMoving,
    wheelNormSpeed: phys.wheelOmega / maxWheelOmega,
  };
}

let nextDebrisId = 1;

export function spawnDebris(sector: number, rng: () => number): DebrisObject {
  // Spawn at outer rim (r = 21) heading on a near-pass or grazing trajectory across the craft's wing span
  const spawnAngle = rng() * Math.PI * 2;
  const dist = 21;
  const sx = Math.cos(spawnAngle) * dist;
  const sz = Math.sin(spawnAngle) * dist;

  // Aim at an offset (1.5..3.3 units from center) so retracting wings can literally dodge it!
  const missOffset = (rng() < 0.5 ? -1 : 1) * (1.55 + rng() * 1.9);
  const perpX = -Math.sin(spawnAngle);
  const perpZ = Math.cos(spawnAngle);
  const tx = perpX * missOffset;
  const tz = perpZ * missOffset;

  const dx = tx - sx;
  const dz = tz - sz;
  const len = Math.hypot(dx, dz) || 1;
  const speed = 3.2 + Math.min(3.5, sector * 0.45) + rng() * 1.2;

  return {
    id: nextDebrisId++,
    x: sx,
    z: sz,
    vx: (dx / len) * speed,
    vz: (dz / len) * speed,
    radius: 0.42 + rng() * 0.22,
    variant: Math.floor(rng() * 3),
    rotSpeedX: (rng() - 0.5) * 3.0,
    rotSpeedY: (rng() - 0.5) * 3.0,
    active: true,
    hitCooldown: 0,
  };
}
