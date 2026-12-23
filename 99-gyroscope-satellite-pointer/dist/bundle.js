// src/main.ts
import * as THREE3 from "three";

// src/audio.ts
var SFX_FILES = {
  ui_click: "assets/audio/ui_click.wav",
  lock_chime: "assets/audio/lock_chime.wav",
  slowmo_snap: "assets/audio/slowmo_snap.wav",
  scan_hit: "assets/audio/scan_hit.wav",
  scan_miss: "assets/audio/scan_miss.wav",
  scan_complete: "assets/audio/scan_complete.wav",
  debris_hit: "assets/audio/debris_hit.wav",
  glare_alert: "assets/audio/glare_alert.wav",
  upgrade_buy: "assets/audio/upgrade_buy.wav"
};
var AudioEngine = class {
  ctx = null;
  buffers = /* @__PURE__ */ new Map();
  bgmEl = null;
  muted = false;
  unlocked = false;
  // Continuous synthesized mechanical audio nodes
  wheelOsc = null;
  wheelGain = null;
  wingOsc = null;
  wingGain = null;
  lastGlareAlertTime = 0;
  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }
  isMuted() {
    return this.muted;
  }
  setMuted(mute) {
    this.muted = mute;
    if (this.bgmEl) {
      this.bgmEl.muted = mute;
    }
    if (this.wheelGain && this.ctx) {
      this.wheelGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
    if (this.wingGain && this.ctx) {
      this.wingGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
  }
  unlock() {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (this.bgmEl && this.bgmEl.paused && !this.muted) {
        this.bgmEl.play().catch(() => {
        });
      }
      return;
    }
    this.unlocked = true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      this.ctx = new AudioCtx();
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      this.setupContinuousMotors();
      this.preloadSfx();
    }
    const bgm = new Audio("assets/audio/ambient_space.mp3");
    bgm.loop = true;
    bgm.volume = 0.28;
    bgm.muted = this.muted;
    this.bgmEl = bgm;
    if (!this.muted) {
      bgm.play().catch(() => {
      });
    }
  }
  setupContinuousMotors() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const wFilter = this.ctx.createBiquadFilter();
    wFilter.type = "lowpass";
    wFilter.frequency.setValueAtTime(420, now);
    const wGain = this.ctx.createGain();
    wGain.gain.setValueAtTime(0, now);
    const wOsc = this.ctx.createOscillator();
    wOsc.type = "triangle";
    wOsc.frequency.setValueAtTime(95, now);
    wOsc.connect(wFilter);
    wFilter.connect(wGain);
    wGain.connect(this.ctx.destination);
    wOsc.start(now);
    this.wheelOsc = wOsc;
    this.wheelGain = wGain;
    const aFilter = this.ctx.createBiquadFilter();
    aFilter.type = "bandpass";
    aFilter.frequency.setValueAtTime(340, now);
    aFilter.Q.setValueAtTime(2.5, now);
    const aGain = this.ctx.createGain();
    aGain.gain.setValueAtTime(0, now);
    const aOsc = this.ctx.createOscillator();
    aOsc.type = "sawtooth";
    aOsc.frequency.setValueAtTime(160, now);
    aOsc.connect(aFilter);
    aFilter.connect(aGain);
    aGain.connect(this.ctx.destination);
    aOsc.start(now);
    this.wingOsc = aOsc;
    this.wingGain = aGain;
  }
  preloadSfx() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    for (const [name, url] of Object.entries(SFX_FILES)) {
      fetch(url).then((r) => r.ok ? r.arrayBuffer() : null).then((ab) => ab ? ctx.decodeAudioData(ab) : null).then((buf) => {
        if (buf) this.buffers.set(name, buf);
      }).catch(() => {
      });
    }
  }
  play(name, volume = 0.65) {
    if (this.muted || !this.ctx) return;
    if (name === "glare_alert") {
      const now = performance.now();
      if (now - this.lastGlareAlertTime < 1100) return;
      this.lastGlareAlertTime = now;
    }
    const buf = this.buffers.get(name);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    } catch {
    }
  }
  updateMotors(wheelNormSpeed, wingMoving, activeGameplay) {
    if (!this.ctx || !this.wheelOsc || !this.wheelGain || !this.wingOsc || !this.wingGain) return;
    const now = this.ctx.currentTime;
    if (this.muted || !activeGameplay) {
      this.wheelGain.gain.setTargetAtTime(0, now, 0.06);
      this.wingGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }
    const clamped = Math.min(1, Math.abs(wheelNormSpeed));
    const targetFreq = 85 + clamped * 240;
    const targetVol = clamped > 0.03 ? 0.015 + clamped * 0.045 : 0;
    this.wheelOsc.frequency.setTargetAtTime(targetFreq, now, 0.05);
    this.wheelGain.gain.setTargetAtTime(targetVol, now, 0.06);
    this.wingOsc.frequency.setTargetAtTime(wingMoving ? 210 : 140, now, 0.05);
    this.wingGain.gain.setTargetAtTime(wingMoving ? 0.035 : 0, now, 0.05);
  }
};

// src/physics.ts
var I_WHEEL = 0.45;
var I_HULL_MIN = 1.15;
var I_HULL_MAX = 5.4;
var ORBIT_RADIUS = 11.2;
var LOCK_ANGLE_TOLERANCE = 0.115;
var LOCK_DURATION = 1.65;
var EXOPLANET_CATALOG = [
  { name: "KEPLER-442b", classification: "SUPER-EARTH", colorA: "#1d7aa8", colorB: "#6be3c8", atmo: "#4be8ff", ring: false },
  { name: "TRAPPIST-1e", classification: "TEMPERATE ROCKY", colorA: "#3b6a9c", colorB: "#c8a978", atmo: "#7ad8ff", ring: false },
  { name: "HD 189733b", classification: "COBALT GAS GIANT", colorA: "#103582", colorB: "#48a4ff", atmo: "#38b6ff", ring: true },
  { name: "PROXIMA CEN b", classification: "ARID TERRESTRIAL", colorA: "#a84d2c", colorB: "#e8a45c", atmo: "#ffae66", ring: false },
  { name: "K2-18b", classification: "HYCEAN WORLD", colorA: "#14586e", colorB: "#4cd8d0", atmo: "#56f5e8", ring: true },
  { name: "GLIESE 667Cc", classification: "CRIMSON SUPER-EARTH", colorA: "#8e2b38", colorB: "#e07a5f", atmo: "#ff857a", ring: false },
  { name: "55 CANCRI e", classification: "LAVA CARBON WORLD", colorA: "#4a1b16", colorB: "#ff6e26", atmo: "#ff8a3d", ring: false },
  { name: "WASP-39b", classification: "RINGED HOT SATURN", colorA: "#7d5a3b", colorB: "#e6c385", atmo: "#ffd68a", ring: true }
];
var CHEMICAL_POOL = [
  { formula: "H2O", label: "Water Vapor" },
  { formula: "CH4", label: "Methane" },
  { formula: "O2", label: "Molecular Oxygen" },
  { formula: "CO2", label: "Carbon Dioxide" },
  { formula: "Na", label: "Sodium D-Line" },
  { formula: "SO2", label: "Sulfur Dioxide" }
];
function wrapAngle(a) {
  let r = (a + Math.PI) % (Math.PI * 2);
  if (r < 0) r += Math.PI * 2;
  return r - Math.PI;
}
function computeHullInertia(wingExtension) {
  const w = Math.max(0, Math.min(1, wingExtension));
  return I_HULL_MIN + (I_HULL_MAX - I_HULL_MIN) * w * w;
}
function createInitialPhysics() {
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
    isAligned: false
  };
}
function generateSectorExoplanets(sector, sunAngle) {
  const count = Math.min(4, 1 + Math.floor((sector + 1) / 2));
  const specs = [];
  const usedAngles = [];
  for (let i = 0; i < count; i++) {
    const template = EXOPLANET_CATALOG[(sector * 3 + i) % EXOPLANET_CATALOG.length];
    let angle = wrapAngle(sunAngle + Math.PI + (i - (count - 1) / 2) * 1.15 + sector * 0.47 % 0.6 - 0.3);
    for (let tries = 0; tries < 12; tries++) {
      const sunDiff = Math.abs(wrapAngle(angle - sunAngle));
      const tooClose = usedAngles.some((a) => Math.abs(wrapAngle(angle - a)) < 0.72);
      if (sunDiff > 0.78 && !tooClose) break;
      angle = wrapAngle(angle + 0.55);
    }
    usedAngles.push(angle);
    const bands = [];
    const baseOffsets = [0.22, 0.51, 0.79];
    for (let b = 0; b < 3; b++) {
      const chem = CHEMICAL_POOL[(sector + i * 2 + b) % CHEMICAL_POOL.length];
      const jitter = ((sector * 17 + i * 11 + b * 23) % 13 - 6) * 0.012;
      bands.push({
        formula: chem.formula,
        label: chem.label,
        position: Math.max(0.12, Math.min(0.88, baseOffsets[b] + jitter)),
        captured: false
      });
    }
    specs.push({
      id: `s${sector}_p${i}`,
      name: template.name,
      classification: template.classification,
      angle,
      orbitRadius: ORBIT_RADIUS,
      radius: 1.05 + i % 2 * 0.22,
      colorA: template.colorA,
      colorB: template.colorB,
      atmosphereColor: template.atmo,
      hasRing: template.ring,
      chemicals: bands,
      scanned: false
    });
  }
  return specs;
}
function stepPhysics(phys, input, upgrades, activeTarget, debrisList, dt) {
  const wheelTorque = 8.5 + (upgrades.gyro - 1) * 3.2;
  const maxWheelOmega = 24 + (upgrades.gyro - 1) * 7.5;
  const wingSpeed = 0.72 + (upgrades.actuators - 1) * 0.26;
  const sunHalfAngle = Math.max(0.2, 0.42 - (upgrades.shield - 1) * 0.065);
  phys.sunConeHalfAngle = sunHalfAngle;
  let wingDelta = 0;
  if (input.wingRetract) wingDelta -= wingSpeed * dt;
  if (input.wingExtend) wingDelta += wingSpeed * dt;
  const prevWing = phys.wingExtension;
  phys.wingExtension = Math.max(0, Math.min(1, phys.wingExtension + wingDelta));
  const wingMoving = Math.abs(phys.wingExtension - prevWing) > 1e-4;
  phys.momentOfInertia = computeHullInertia(phys.wingExtension);
  let wheelAccel = 0;
  if (input.wheelCW) wheelAccel += wheelTorque;
  if (input.wheelCCW) wheelAccel -= wheelTorque;
  if (input.brake) {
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
  phys.wheelOmega = Math.max(-maxWheelOmega, Math.min(maxWheelOmega, phys.wheelOmega));
  if (Math.abs(phys.externalMomentum) > 1e-4) {
    phys.externalMomentum *= Math.exp(-0.45 * dt);
  } else {
    phys.externalMomentum = 0;
  }
  phys.totalAngularMomentum = phys.externalMomentum;
  phys.hullOmega = (phys.externalMomentum - I_WHEEL * phys.wheelOmega) / phys.momentOfInertia;
  phys.hullAngle = wrapAngle(phys.hullAngle + phys.hullOmega * dt);
  phys.wheelAngle += phys.wheelOmega * dt;
  const angleToSun = Math.abs(wrapAngle(phys.hullAngle - phys.sunAngle));
  const inGlare = angleToSun < sunHalfAngle;
  const recoveryRate = 1.4 + (upgrades.shield - 1) * 0.45;
  if (inGlare) {
    const depth = 1 - angleToSun / sunHalfAngle;
    phys.glareIntensity = Math.min(1, phys.glareIntensity + (1.25 + depth * 1.4) * dt);
  } else {
    phys.glareIntensity = Math.max(0, phys.glareIntensity - recoveryRate * dt);
  }
  let lockJustCompleted = false;
  if (activeTarget && !activeTarget.scanned) {
    const err = Math.abs(wrapAngle(phys.hullAngle - activeTarget.angle));
    const blinded = phys.glareIntensity > 0.55;
    phys.isAligned = err <= LOCK_ANGLE_TOLERANCE && !blinded;
    if (phys.isAligned) {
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
  let debrisHit = false;
  const wingHalfSpan = 1.35 + phys.wingExtension * 2.15;
  const cosH = Math.cos(phys.hullAngle);
  const sinH = Math.sin(phys.hullAngle);
  for (const d of debrisList) {
    if (!d.active) continue;
    d.x += d.vx * dt;
    d.z += d.vz * dt;
    if (d.hitCooldown > 0) d.hitCooldown = Math.max(0, d.hitCooldown - dt);
    const lx = d.x * cosH - d.z * sinH;
    const lz = d.x * sinH + d.z * cosH;
    const hitCore = Math.hypot(lx / 1.15, lz / 1.85) < 1 + d.radius * 0.5;
    const hitWing = Math.abs(lx) < wingHalfSpan + d.radius * 0.6 && Math.abs(lz - 0.35) < 0.72 + d.radius * 0.5;
    if ((hitCore || hitWing) && d.hitCooldown <= 0) {
      debrisHit = true;
      d.hitCooldown = 2;
      d.active = false;
      const impulse = (lx >= 0 ? 1 : -1) * (1.8 + Math.min(2.2, Math.abs(lx) * 0.65));
      phys.externalMomentum = Math.max(-5.5, Math.min(5.5, phys.externalMomentum + impulse));
      phys.lockProgress = Math.max(0, phys.lockProgress - 0.45);
    }
    if (Math.hypot(d.x, d.z) > 26) {
      d.active = false;
    }
  }
  return {
    lockJustCompleted,
    debrisHit,
    glareWarning: inGlare && phys.glareIntensity > 0.28,
    wingMoving,
    wheelNormSpeed: phys.wheelOmega / maxWheelOmega
  };
}
var nextDebrisId = 1;
function spawnDebris(sector, rng) {
  const spawnAngle = rng() * Math.PI * 2;
  const dist = 21;
  const sx = Math.cos(spawnAngle) * dist;
  const sz = Math.sin(spawnAngle) * dist;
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
    vx: dx / len * speed,
    vz: dz / len * speed,
    radius: 0.42 + rng() * 0.22,
    variant: Math.floor(rng() * 3),
    rotSpeedX: (rng() - 0.5) * 3,
    rotSpeedY: (rng() - 0.5) * 3,
    active: true,
    hitCooldown: 0
  };
}

// src/platform.ts
var memStore = /* @__PURE__ */ new Map();
var STORAGE_KEY = "gsp_save_v1";
async function loadProgress() {
  const fallback = { bestScore: 0, bestSector: 1, muted: false };
  try {
    let parsed = null;
    if (window.pillowfort?.storage) {
      parsed = await Promise.race([
        window.pillowfort.storage.get(STORAGE_KEY, fallback),
        new Promise((resolve) => setTimeout(() => resolve(null), 600))
      ]);
    } else {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        parsed = raw ? JSON.parse(raw) : null;
      } catch {
        parsed = memStore.get(STORAGE_KEY) ?? null;
      }
    }
    if (!parsed) return fallback;
    return {
      bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
      bestSector: typeof parsed.bestSector === "number" ? parsed.bestSector : 1,
      muted: Boolean(parsed.muted)
    };
  } catch {
    return fallback;
  }
}
function saveProgress(data) {
  memStore.set(STORAGE_KEY, data);
  if (window.pillowfort?.storage) {
    window.pillowfort.storage.set(STORAGE_KEY, data).catch(() => {
    });
  } else {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
    }
  }
}

// src/ui.ts
var GameUI = class {
  titleScreen = document.getElementById("title-screen");
  btnStart = document.getElementById("btn-start");
  uiRoot = document.getElementById("ui-root");
  glareVignette = document.getElementById("glare-vignette");
  hudSector = document.getElementById("hud-sector");
  hudCataloged = document.getElementById("hud-cataloged");
  hudRp = document.getElementById("hud-rp");
  hudHullBars = document.getElementById("hud-hull-bars");
  targetName = document.getElementById("target-name");
  targetSub = document.getElementById("target-sub");
  lockFill = document.getElementById("lock-fill");
  alertPill = document.getElementById("alert-pill");
  teleL = document.getElementById("tele-l");
  teleI = document.getElementById("tele-i");
  teleW = document.getElementById("tele-w");
  teleRpm = document.getElementById("tele-rpm");
  wingBar = document.getElementById("wing-bar");
  teleWingPct = document.getElementById("tele-wing-pct");
  btnMute = document.getElementById("btn-mute");
  // Spectra mini-game elements
  spectraModal = document.getElementById("spectra-modal");
  spectraPlanetTitle = document.getElementById("spectra-planet-title");
  spectraPrompt = document.getElementById("spectra-prompt");
  spectraCanvas = document.getElementById("spectra-canvas");
  spectraCtx = this.spectraCanvas.getContext("2d");
  spectraSlider = document.getElementById("spectra-slider");
  btnSpectraCapture = document.getElementById("btn-spectra-capture");
  spectraChems = document.getElementById("spectra-chems");
  // Upgrade & Game Over modals
  upgradeModal = document.getElementById("upgrade-modal");
  upgradeTitle = document.getElementById("upgrade-title");
  upgradeRp = document.getElementById("upgrade-rp");
  upgradeGrid = document.getElementById("upgrade-grid");
  btnNextSector = document.getElementById("btn-next-sector");
  gameoverModal = document.getElementById("gameover-modal");
  gameoverScore = document.getElementById("gameover-score");
  gameoverSummary = document.getElementById("gameover-summary");
  btnRestart = document.getElementById("btn-restart");
  spectraTuner = 0.5;
  spectraFlash = 0;
  // >0 green hit, <0 red miss
  callbacks;
  constructor(callbacks, input) {
    this.callbacks = callbacks;
    const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
    if (isCoarse) {
      const legend = document.getElementById("title-controls-legend");
      if (legend) {
        legend.innerHTML = "<span><b>HOLD WHEEL</b> Spin Flywheel</span><span><em>RETRACT / EXTEND</em> Shift Inertia</span><span><b>BRAKE</b> Stabilize</span>";
      }
      this.btnSpectraCapture.textContent = "CAPTURE BAND";
    }
    this.btnStart.addEventListener("click", () => {
      if (this.btnStart.dataset.gate === "ready") {
        callbacks.onStart();
      }
    });
    this.titleScreen.addEventListener("click", (e) => {
      if (e.target === this.titleScreen && this.btnStart.dataset.gate === "ready") {
        callbacks.onStart();
      }
    });
    this.btnMute.addEventListener("click", () => callbacks.onToggleMute());
    this.btnNextSector.addEventListener("click", () => callbacks.onNextSector());
    this.btnRestart.addEventListener("click", () => callbacks.onRestart());
    this.bindHoldButton("btn-wheel-ccw", (v) => input.wheelCCW = v);
    this.bindHoldButton("btn-wheel-cw", (v) => input.wheelCW = v);
    this.bindHoldButton("btn-wing-in", (v) => input.wingRetract = v);
    this.bindHoldButton("btn-wing-out", (v) => input.wingExtend = v);
    this.bindHoldButton("btn-brake", (v) => input.brake = v);
    this.spectraSlider.addEventListener("input", () => {
      this.spectraTuner = Number(this.spectraSlider.value) / 1e3;
    });
    const setFromPointer = (clientX) => {
      const rect = this.spectraCanvas.getBoundingClientRect();
      const norm = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      this.spectraTuner = norm;
      this.spectraSlider.value = String(Math.round(norm * 1e3));
    };
    let draggingSpectra = false;
    this.spectraCanvas.addEventListener("pointerdown", (e) => {
      draggingSpectra = true;
      this.spectraCanvas.setPointerCapture(e.pointerId);
      setFromPointer(e.clientX);
    });
    this.spectraCanvas.addEventListener("pointermove", (e) => {
      if (draggingSpectra) setFromPointer(e.clientX);
    });
    this.spectraCanvas.addEventListener("pointerup", () => {
      draggingSpectra = false;
    });
    this.btnSpectraCapture.addEventListener("click", () => {
      callbacks.onSpectraCapture(this.spectraTuner);
    });
  }
  bindHoldButton(id, setter) {
    const el = document.getElementById(id);
    if (!el) return;
    const down = (e) => {
      e.preventDefault();
      el.classList.add("pressed");
      setter(true);
    };
    const up = (e) => {
      e.preventDefault();
      el.classList.remove("pressed");
      setter(false);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointerleave", up);
    el.addEventListener("pointercancel", up);
  }
  setReady() {
    this.btnStart.dataset.gate = "ready";
    this.btnStart.textContent = "LAUNCH MISSION";
  }
  setMuteLabel(muted) {
    this.btnMute.textContent = muted ? "MUTE" : "SFX";
  }
  setScreen(screen) {
    this.titleScreen.classList.toggle("hidden", screen !== "title");
    this.uiRoot.classList.toggle("hud-hidden", screen === "title" || screen === "gameover");
    const hudBottom = document.getElementById("hud-bottom");
    if (hudBottom) {
      hudBottom.classList.toggle("bottom-hidden", screen !== "playing");
    }
    this.spectraModal.classList.toggle("active", screen === "spectra");
    this.upgradeModal.classList.toggle("active", screen === "upgrade");
    this.gameoverModal.classList.toggle("active", screen === "gameover");
    if (screen === "spectra") {
      this.spectraTuner = 0.5;
      this.spectraSlider.value = "500";
      this.spectraFlash = 0;
    }
  }
  nudgeSpectraTuner(delta) {
    this.spectraTuner = Math.max(0.02, Math.min(0.98, this.spectraTuner + delta));
    this.spectraSlider.value = String(Math.round(this.spectraTuner * 1e3));
  }
  getSpectraTuner() {
    return this.spectraTuner;
  }
  flashSpectraFeedback(hit) {
    this.spectraFlash = hit ? 0.35 : -0.35;
  }
  updateHud(phys, activeTarget, sector, sectorCataloged, sectorTotal, rp, lives, maxLives, alertText, alertDanger) {
    this.hudSector.textContent = String(sector).padStart(2, "0");
    this.hudCataloged.textContent = `${sectorCataloged} / ${sectorTotal}`;
    this.hudRp.textContent = `${rp} RP`;
    if (this.hudHullBars.children.length !== maxLives) {
      this.hudHullBars.innerHTML = "";
      for (let i = 0; i < maxLives; i++) {
        const pip = document.createElement("div");
        pip.className = "hull-pip";
        this.hudHullBars.appendChild(pip);
      }
    }
    for (let i = 0; i < maxLives; i++) {
      const pip = this.hudHullBars.children[i];
      pip.className = "hull-pip" + (i < lives ? lives === 1 ? " warn" : " active" : "");
    }
    if (activeTarget) {
      const deg = Math.round((-activeTarget.angle * 180 / Math.PI % 360 + 360) % 360);
      this.targetName.textContent = `${activeTarget.name} (${activeTarget.classification})`;
      this.targetSub.textContent = phys.glareIntensity > 0.55 ? "SENSORS BLINDED BY SOLAR GLARE" : phys.isAligned ? `OPTICAL LOCK ${Math.round(phys.lockProgress * 100)}% \u2014 HOLD STEADY` : `BEARING ${String(deg).padStart(3, "0")}\xB0 \xB7 ALIGN BORESIGHT`;
      this.lockFill.style.width = `${Math.round(phys.lockProgress * 100)}%`;
    } else {
      this.targetName.textContent = "SECTOR CLEAR";
      this.targetSub.textContent = "ALL EXOPLANETS CATALOGED";
      this.lockFill.style.width = "100%";
    }
    if (alertText) {
      this.alertPill.textContent = alertText;
      this.alertPill.classList.add("visible");
      this.alertPill.classList.toggle("danger", alertDanger);
    } else {
      this.alertPill.classList.remove("visible");
    }
    const wheelRPM = Math.round(phys.wheelOmega * 60 / (Math.PI * 2));
    this.teleL.textContent = `L = ${phys.totalAngularMomentum.toFixed(2)}`;
    this.teleI.textContent = `${phys.momentOfInertia.toFixed(2)} kg\xB7m\xB2`;
    this.teleW.textContent = `${phys.hullOmega >= 0 ? "+" : ""}${phys.hullOmega.toFixed(2)} rad/s`;
    this.teleRpm.textContent = `${wheelRPM >= 0 ? "+" : ""}${wheelRPM} RPM`;
    const wingPct = Math.round(phys.wingExtension * 100);
    this.wingBar.style.width = `${wingPct}%`;
    this.teleWingPct.textContent = `${wingPct}%`;
    this.glareVignette.style.opacity = String(Math.min(0.85, phys.glareIntensity * 0.85));
  }
  renderSpectra(target, dt) {
    if (!target) return;
    const ctx = this.spectraCtx;
    const w = this.spectraCanvas.width;
    const h = this.spectraCanvas.height;
    this.spectraPlanetTitle.textContent = `SPECTRA SCAN // ${target.name}`;
    const nextBand = target.chemicals.find((c) => !c.captured);
    this.spectraPrompt.textContent = nextBand ? `TUNE TO ${nextBand.formula} (${nextBand.label.toUpperCase()})` : "ANALYSIS COMPLETE";
    this.spectraChems.innerHTML = target.chemicals.map((c) => {
      const cls = c.captured ? "done" : c === nextBand ? "current" : "";
      return `<span class="chem-chip ${cls}">${c.captured ? "\u2713 " : ""}${c.formula} \xB7 ${c.label}</span>`;
    }).join("");
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, "#2a1659");
    grad.addColorStop(0.16, "#1c42a8");
    grad.addColorStop(0.34, "#1ba8c4");
    grad.addColorStop(0.52, "#2bc468");
    grad.addColorStop(0.7, "#e3c83b");
    grad.addColorStop(0.86, "#e06924");
    grad.addColorStop(1, "#781420");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 22, w, h - 40);
    ctx.fillStyle = "#071122";
    ctx.fillRect(0, 0, w, 22);
    ctx.fillRect(0, h - 18, w, 18);
    for (const band of target.chemicals) {
      const x = band.position * w;
      const isCurrent = band === nextBand;
      ctx.fillStyle = band.captured ? "rgba(70, 240, 165, 0.45)" : "rgba(4, 8, 16, 0.92)";
      ctx.fillRect(x - 7, 22, 14, h - 40);
      if (isCurrent) {
        ctx.strokeStyle = "#f5c04a";
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 14, 22, 28, h - 40);
      }
      ctx.fillStyle = band.captured ? "#46f0a5" : isCurrent ? "#f5c04a" : "#8ea9c8";
      ctx.font = "bold 11px SpaceMono, monospace";
      ctx.textAlign = "center";
      ctx.fillText(band.formula, x, 15);
    }
    ctx.fillStyle = "#6c89a8";
    ctx.font = "10px SpaceMono, monospace";
    ctx.textAlign = "center";
    for (let nm = 400; nm <= 700; nm += 50) {
      const x = (nm - 380) / 340 * w;
      ctx.fillText(`${nm}nm`, x, h - 5);
    }
    const tx = this.spectraTuner * w;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(tx, 18);
    ctx.lineTo(tx, h - 16);
    ctx.stroke();
    ctx.fillStyle = "#38e8ff";
    ctx.beginPath();
    ctx.moveTo(tx, 22);
    ctx.lineTo(tx - 7, 11);
    ctx.lineTo(tx + 7, 11);
    ctx.closePath();
    ctx.fill();
    if (Math.abs(this.spectraFlash) > 0.01) {
      ctx.fillStyle = this.spectraFlash > 0 ? `rgba(70, 240, 165, ${this.spectraFlash})` : `rgba(255, 86, 102, ${-this.spectraFlash})`;
      ctx.fillRect(0, 0, w, h);
      this.spectraFlash *= Math.exp(-6 * dt);
    }
  }
  showUpgradeBay(sector, rp, upgrades, lives, maxLives) {
    this.upgradeTitle.textContent = `SECTOR ${String(sector).padStart(2, "0")} COMPLETE // ATTITUDE UPGRADES`;
    this.upgradeRp.textContent = `${rp} RP AVAILABLE`;
    const choices = [
      {
        key: "gyro",
        name: "PRECISION GYROS",
        desc: "Increases internal reaction wheel torque and max RPM for faster propellantless slewing.",
        cost: 80 + (upgrades.gyro - 1) * 70,
        levelLabel: `LVL ${upgrades.gyro} / 4`,
        canAfford: rp >= 80 + (upgrades.gyro - 1) * 70,
        maxed: upgrades.gyro >= 4
      },
      {
        key: "actuators",
        name: "WING ACTUATORS",
        desc: "Accelerates solar wing retraction & extension for rapid Moment of Inertia (I) shifts.",
        cost: 70 + (upgrades.actuators - 1) * 65,
        levelLabel: `LVL ${upgrades.actuators} / 4`,
        canAfford: rp >= 70 + (upgrades.actuators - 1) * 65,
        maxed: upgrades.actuators >= 4
      },
      {
        key: "shield",
        name: "GLARE SHIELDING",
        desc: "Narrows the solar glare blind cone and boosts optical sensor recovery speed.",
        cost: 75 + (upgrades.shield - 1) * 65,
        levelLabel: `LVL ${upgrades.shield} / 4`,
        canAfford: rp >= 75 + (upgrades.shield - 1) * 65,
        maxed: upgrades.shield >= 4
      },
      {
        key: "repair",
        name: "HULL REPAIR",
        desc: "Restores +1 optical hull integrity bar against orbital micro-meteorites.",
        cost: 60,
        levelLabel: `HULL ${lives} / ${maxLives}`,
        canAfford: rp >= 60 && lives < maxLives,
        maxed: lives >= maxLives
      }
    ];
    this.upgradeGrid.innerHTML = "";
    for (const c of choices) {
      const card = document.createElement("div");
      card.className = "upg-card";
      card.innerHTML = `
        <div>
          <div class="upg-name">${c.name}</div>
          <div class="upg-lv">${c.levelLabel}</div>
          <p class="upg-desc">${c.desc}</p>
        </div>
      `;
      const btn = document.createElement("button");
      btn.className = "upg-btn";
      btn.disabled = c.maxed || !c.canAfford;
      btn.textContent = c.maxed ? "MAXED" : `INSTALL (${c.cost} RP)`;
      btn.addEventListener("click", () => this.callbacks.onBuyUpgrade(c.key));
      card.appendChild(btn);
      this.upgradeGrid.appendChild(card);
    }
  }
  showGameOver(score, catalogedTotal, sector) {
    this.gameoverScore.textContent = `SCORE: ${score}`;
    this.gameoverSummary.textContent = `Cataloged ${catalogedTotal} exoplanets across ${sector} orbital sector${sector === 1 ? "" : "s"} using zero propellant.`;
  }
};

// src/world.ts
import * as THREE2 from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

// src/shaderWarmup.ts
import * as THREE from "three";
async function warmupShaders({
  renderer,
  scene,
  camera,
  composer,
  deferredObjects = [],
  textures = []
}) {
  const savedState = [];
  const liveVisibleLights = /* @__PURE__ */ new Set();
  scene.traverseVisible((obj) => {
    if (obj instanceof THREE.Light) liveVisibleLights.add(obj);
  });
  const stagingGroup = new THREE.Group();
  stagingGroup.name = "_ShaderWarmupStaging";
  for (const obj of deferredObjects) {
    if (!obj.parent) stagingGroup.add(obj);
  }
  if (stagingGroup.children.length > 0) scene.add(stagingGroup);
  const prevTarget = renderer.getRenderTarget();
  const usesOffscreenPass = composer !== void 0 && composer.passes.filter((pass) => pass.enabled).length > 1;
  try {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Light) {
        if (obj.visible && !liveVisibleLights.has(obj)) {
          savedState.push({
            obj,
            visible: obj.visible,
            frustumCulled: obj.frustumCulled
          });
          obj.visible = false;
        }
        return;
      }
      if (obj instanceof THREE.Camera) return;
      if (!obj.visible || obj.frustumCulled) {
        savedState.push({
          obj,
          visible: obj.visible,
          frustumCulled: obj.frustumCulled
        });
        obj.visible = true;
        obj.frustumCulled = false;
      }
    });
    for (const tex of textures) renderer.initTexture(tex);
    if (usesOffscreenPass && composer) {
      renderer.setRenderTarget(composer.readBuffer);
    }
    await renderer.compileAsync(scene, camera);
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    if (composer) composer.render();
    else renderer.render(scene, camera);
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  } finally {
    if (usesOffscreenPass) renderer.setRenderTarget(prevTarget);
    for (const entry of savedState) {
      entry.obj.visible = entry.visible;
      entry.obj.frustumCulled = entry.frustumCulled;
    }
    if (stagingGroup.parent) {
      for (const child of [...stagingGroup.children]) stagingGroup.remove(child);
      scene.remove(stagingGroup);
    }
  }
}

// src/world.ts
var SpaceWorld = class {
  renderer;
  scene;
  camera;
  composer;
  bloomPass;
  // Telescope rig references
  telescopePivot = new THREE2.Group();
  reactionWheel = null;
  wingLeft = null;
  wingRight = null;
  gyroRingOuter = null;
  gyroRingMid = null;
  wingLeftBaseX = -1.12;
  wingRightBaseX = 1.12;
  // Schematic & vector visuals
  boresightBeam;
  boresightMat;
  hullVecGroup = new THREE2.Group();
  hullVecShaft;
  hullVecHead;
  wheelVecGroup = new THREE2.Group();
  wheelVecShaft;
  wheelVecHead;
  inertiaRingMesh;
  // Solar glare visuals
  glareGroup = new THREE2.Group();
  glareConeMesh;
  glareConeMat;
  // Exoplanets & debris
  exoplanetVisuals = [];
  debrisTemplates = [];
  debrisPool = /* @__PURE__ */ new Map();
  debrisGroup = new THREE2.Group();
  exoplanetGroup = new THREE2.Group();
  // Camera state (top-down schematic vs smooth slow-mo focus snap)
  camPos = new THREE2.Vector3(0, 27, 10.5);
  camLook = new THREE2.Vector3(0, 0, 0);
  targetCamPos = new THREE2.Vector3(0, 27, 10.5);
  targetCamLook = new THREE2.Vector3(0, 0, 0);
  shakeTime = 0;
  elapsed = 0;
  resizeHandler;
  constructor(canvas) {
    this.renderer = new THREE2.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE2.SRGBColorSpace;
    this.renderer.toneMapping = THREE2.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE2.PCFShadowMap;
    this.scene = new THREE2.Scene();
    this.scene.background = new THREE2.Color("#050a14");
    this.scene.fog = new THREE2.FogExp2("#050a14", 45e-4);
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    this.camera = new THREE2.PerspectiveCamera(44, w / h, 0.2, 220);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
    this.renderer.setSize(w, h, false);
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE2.Vector2(w, h), 0.34, 0.45, 0.86);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());
    this.setupLighting();
    this.setupSchematicGrid();
    this.setupVectorsAndBeam();
    this.setupSolarGlare();
    this.scene.add(this.telescopePivot);
    this.scene.add(this.exoplanetGroup);
    this.scene.add(this.debrisGroup);
    this.resizeHandler = () => this.onResize();
    window.addEventListener("resize", this.resizeHandler);
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
  }
  setupLighting() {
    const hemi = new THREE2.HemisphereLight("#a8d8ff", "#1b2b4a", 1.35);
    this.scene.add(hemi);
    const key = new THREE2.DirectionalLight("#fff2d6", 2.8);
    key.position.set(14, 22, 12);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 55;
    key.shadow.camera.left = -16;
    key.shadow.camera.right = 16;
    key.shadow.camera.top = 16;
    key.shadow.camera.bottom = -16;
    key.shadow.bias = -6e-4;
    this.scene.add(key);
    const rim = new THREE2.DirectionalLight("#38d8ff", 1.15);
    rim.position.set(-16, 10, -14);
    this.scene.add(rim);
  }
  setupSchematicGrid() {
    const gridGroup = new THREE2.Group();
    gridGroup.position.y = -1.25;
    const radii = [4, 8.5, ORBIT_RADIUS, 17.5];
    for (const r of radii) {
      const isOrbit = Math.abs(r - ORBIT_RADIUS) < 0.1;
      const geo = new THREE2.RingGeometry(r - (isOrbit ? 0.055 : 0.025), r + (isOrbit ? 0.055 : 0.025), 128);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE2.MeshBasicMaterial({
        color: isOrbit ? "#38e8ff" : "#1e4268",
        transparent: true,
        opacity: isOrbit ? 0.34 : 0.22,
        side: THREE2.DoubleSide,
        depthWrite: false
      });
      gridGroup.add(new THREE2.Mesh(geo, mat));
    }
    const tickPts = [];
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = deg * Math.PI / 180;
      const major = deg % 30 === 0;
      const inner = ORBIT_RADIUS - (major ? 0.55 : 0.22);
      const outer = ORBIT_RADIUS + (major ? 0.45 : 0.18);
      tickPts.push(
        Math.sin(rad) * inner,
        0,
        -Math.cos(rad) * inner,
        Math.sin(rad) * outer,
        0,
        -Math.cos(rad) * outer
      );
      if (deg % 45 === 0) {
        tickPts.push(
          Math.sin(rad) * 4,
          0,
          -Math.cos(rad) * 4,
          Math.sin(rad) * (ORBIT_RADIUS - 0.6),
          0,
          -Math.cos(rad) * (ORBIT_RADIUS - 0.6)
        );
      }
    }
    const tickGeo = new THREE2.BufferGeometry();
    tickGeo.setAttribute("position", new THREE2.Float32BufferAttribute(tickPts, 3));
    const tickMat = new THREE2.LineBasicMaterial({ color: "#3b82b8", transparent: true, opacity: 0.32 });
    gridGroup.add(new THREE2.LineSegments(tickGeo, tickMat));
    this.scene.add(gridGroup);
    const iRingGeo = new THREE2.RingGeometry(0.95, 1, 64);
    iRingGeo.rotateX(-Math.PI / 2);
    const iRingMat = new THREE2.MeshBasicMaterial({
      color: "#f5c04a",
      transparent: true,
      opacity: 0.32,
      side: THREE2.DoubleSide,
      depthWrite: false
    });
    this.inertiaRingMesh = new THREE2.Mesh(iRingGeo, iRingMat);
    this.inertiaRingMesh.position.y = -0.95;
    this.scene.add(this.inertiaRingMesh);
  }
  setupVectorsAndBeam() {
    const beamLen = ORBIT_RADIUS - 1.8;
    const beamGeo = new THREE2.PlaneGeometry(0.18, beamLen);
    beamGeo.rotateX(-Math.PI / 2);
    beamGeo.translate(0, 0.05, -(2 + beamLen / 2));
    this.boresightMat = new THREE2.MeshBasicMaterial({
      color: "#38e8ff",
      transparent: true,
      opacity: 0.62,
      side: THREE2.DoubleSide,
      depthWrite: false,
      blending: THREE2.AdditiveBlending
    });
    this.boresightBeam = new THREE2.Mesh(beamGeo, this.boresightMat);
    this.telescopePivot.add(this.boresightBeam);
    const shaftGeo = new THREE2.CylinderGeometry(0.065, 0.065, 1, 12);
    shaftGeo.rotateZ(Math.PI / 2);
    shaftGeo.translate(0.5, 0, 0);
    const headGeo = new THREE2.ConeGeometry(0.19, 0.45, 14);
    headGeo.rotateZ(-Math.PI / 2);
    const cyanMat = new THREE2.MeshBasicMaterial({ color: "#38e8ff", transparent: true, opacity: 0.92 });
    this.hullVecShaft = new THREE2.Mesh(shaftGeo, cyanMat);
    this.hullVecHead = new THREE2.Mesh(headGeo, cyanMat);
    this.hullVecGroup.position.set(0, 0.35, -2.55);
    this.hullVecGroup.add(this.hullVecShaft, this.hullVecHead);
    this.telescopePivot.add(this.hullVecGroup);
    const goldMat = new THREE2.MeshBasicMaterial({ color: "#ffbe44", transparent: true, opacity: 0.95 });
    this.wheelVecShaft = new THREE2.Mesh(shaftGeo, goldMat);
    this.wheelVecHead = new THREE2.Mesh(headGeo, goldMat);
    this.wheelVecGroup.position.set(0, 1.15, 0.35);
    this.wheelVecGroup.add(this.wheelVecShaft, this.wheelVecHead);
    this.telescopePivot.add(this.wheelVecGroup);
  }
  setupSolarGlare() {
    const sunGeo = new THREE2.SphereGeometry(2.1, 24, 24);
    const sunMat = new THREE2.MeshBasicMaterial({ color: "#fff3c4" });
    const sunMesh = new THREE2.Mesh(sunGeo, sunMat);
    sunMesh.position.set(0, 0, -24);
    this.glareGroup.add(sunMesh);
    const haloGeo = new THREE2.CircleGeometry(5.8, 32);
    haloGeo.rotateX(-Math.PI / 2);
    const haloMat = new THREE2.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE2.AdditiveBlending,
      uniforms: {},
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec2 vUv;
        void main() {
          float d = length(vUv - 0.5) * 2.0;
          float a = pow(max(0.0, 1.0 - d), 2.2) * 0.72;
          gl_FragColor = vec4(1.0, 0.78, 0.32, a);
        }
      `
    });
    const halo = new THREE2.Mesh(haloGeo, haloMat);
    halo.position.set(0, -0.4, -24);
    this.glareGroup.add(halo);
    const coneGeo = new THREE2.CircleGeometry(ORBIT_RADIUS + 2.5, 32, Math.PI / 2 - 0.42, 0.84);
    coneGeo.rotateX(-Math.PI / 2);
    this.glareConeMat = new THREE2.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE2.DoubleSide,
      blending: THREE2.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0.26 }
      },
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uIntensity;
        varying vec3 vPos;
        void main() {
          float dist = length(vPos.xz) / 16.5;
          float pulse = 0.86 + 0.14 * sin(uTime * 3.0 - dist * 8.0);
          float alpha = smoothstep(0.05, 0.9, dist) * uIntensity * pulse;
          gl_FragColor = vec4(1.0, 0.74, 0.24, alpha);
        }
      `
    });
    this.glareConeMesh = new THREE2.Mesh(coneGeo, this.glareConeMat);
    this.glareConeMesh.position.y = -1.12;
    this.glareGroup.add(this.glareConeMesh);
    this.scene.add(this.glareGroup);
  }
  async loadAssets() {
    const texLoader = new THREE2.TextureLoader();
    const gltfLoader = new GLTFLoader();
    const [skyTex, teleGltf, debrisGltf] = await Promise.all([
      texLoader.loadAsync("assets/textures/space_skybox.jpg"),
      gltfLoader.loadAsync("assets/models/telescope.glb"),
      gltfLoader.loadAsync("assets/models/debris.glb")
    ]);
    skyTex.mapping = THREE2.EquirectangularReflectionMapping;
    skyTex.colorSpace = THREE2.SRGBColorSpace;
    this.scene.background = skyTex;
    this.scene.backgroundIntensity = 0.65;
    const pmrem = new THREE2.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromEquirectangular(skyTex).texture;
    this.scene.environmentIntensity = 0.85;
    pmrem.dispose();
    const teleScene = teleGltf.scene;
    teleScene.traverse((obj) => {
      if (obj instanceof THREE2.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
      if (obj.name === "ReactionWheel") this.reactionWheel = obj;
      if (obj.name === "WingLeft") {
        this.wingLeft = obj;
        this.wingLeftBaseX = obj.position.x;
      }
      if (obj.name === "WingRight") {
        this.wingRight = obj;
        this.wingRightBaseX = obj.position.x;
      }
      if (obj.name === "GyroRingOuter") this.gyroRingOuter = obj;
      if (obj.name === "GyroRingMid") this.gyroRingMid = obj;
    });
    this.telescopePivot.add(teleScene);
    debrisGltf.scene.children.forEach((child) => {
      const clone = child.clone(true);
      clone.position.set(0, 0, 0);
      this.debrisTemplates.push(clone);
    });
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      composer: this.composer,
      deferredObjects: this.debrisTemplates,
      textures: [skyTex]
    });
  }
  setExoplanets(specs) {
    while (this.exoplanetGroup.children.length > 0) {
      this.exoplanetGroup.remove(this.exoplanetGroup.children[0]);
    }
    this.exoplanetVisuals = [];
    for (const spec of specs) {
      const group = new THREE2.Group();
      const px = -Math.sin(spec.angle) * spec.orbitRadius;
      const pz = -Math.cos(spec.angle) * spec.orbitRadius;
      group.position.set(px, 0, pz);
      const planetGeo = new THREE2.SphereGeometry(spec.radius, 36, 28);
      const planetMat = new THREE2.ShaderMaterial({
        uniforms: {
          uColorA: { value: new THREE2.Color(spec.colorA) },
          uColorB: { value: new THREE2.Color(spec.colorB) },
          uAtmo: { value: new THREE2.Color(spec.atmosphereColor) },
          uTime: { value: 0 }
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vLocalPos;
          varying vec3 vWorldPos;
          void main() {
            vLocalPos = position;
            vNormal = normalize(normalMatrix * normal);
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          uniform vec3 uAtmo;
          uniform float uTime;
          varying vec3 vNormal;
          varying vec3 vLocalPos;
          varying vec3 vWorldPos;
          void main() {
            vec3 n = normalize(vNormal);
            vec3 lightDir = normalize(vec3(0.55, 0.72, 0.42));
            float diff = max(dot(n, lightDir), 0.16);
            float bands = 0.5 + 0.5 * sin(vLocalPos.y * 6.5 + sin(vLocalPos.x * 3.5 + uTime * 0.25) * 1.1);
            vec3 base = mix(uColorA, uColorB, bands);
            vec3 viewDir = normalize(cameraPosition - vWorldPos);
            float fresnel = pow(max(1.0 - max(dot(n, viewDir), 0.0), 0.0), 2.8);
            vec3 col = base * (0.20 + diff * 0.62) + uAtmo * fresnel * 0.52;
            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
      const planetMesh = new THREE2.Mesh(planetGeo, planetMat);
      group.add(planetMesh);
      if (spec.hasRing) {
        const ringGeo = new THREE2.RingGeometry(spec.radius * 1.32, spec.radius * 1.88, 48);
        ringGeo.rotateX(Math.PI * 0.42);
        const ringMat = new THREE2.MeshBasicMaterial({
          color: spec.colorB,
          transparent: true,
          opacity: 0.45,
          side: THREE2.DoubleSide,
          depthWrite: false
        });
        group.add(new THREE2.Mesh(ringGeo, ringMat));
      }
      const bracketGroup = new THREE2.Group();
      const outerGeo = new THREE2.RingGeometry(spec.radius + 0.52, spec.radius + 0.62, 48);
      outerGeo.rotateX(-Math.PI / 2);
      const outerMat = new THREE2.MeshBasicMaterial({
        color: "#38e8ff",
        transparent: true,
        opacity: 0.55,
        side: THREE2.DoubleSide,
        depthWrite: false
      });
      bracketGroup.add(new THREE2.Mesh(outerGeo, outerMat));
      const lockRingGeo = new THREE2.RingGeometry(spec.radius + 0.72, spec.radius + 0.92, 48);
      lockRingGeo.rotateX(-Math.PI / 2);
      const lockRingMat = new THREE2.MeshBasicMaterial({
        color: "#f5c04a",
        transparent: true,
        opacity: 0,
        side: THREE2.DoubleSide,
        depthWrite: false
      });
      const lockRingMesh = new THREE2.Mesh(lockRingGeo, lockRingMat);
      bracketGroup.add(lockRingMesh);
      group.add(bracketGroup);
      this.exoplanetGroup.add(group);
      this.exoplanetVisuals.push({
        spec,
        group,
        planetMesh,
        bracketGroup,
        lockRingMat,
        lockRingMesh
      });
    }
  }
  triggerDamageShake() {
    this.shakeTime = 0.32;
  }
  syncDebris(debrisList, dt) {
    const activeIds = /* @__PURE__ */ new Set();
    for (const d of debrisList) {
      if (!d.active) continue;
      activeIds.add(d.id);
      let entry = this.debrisPool.get(d.id);
      if (!entry && this.debrisTemplates.length > 0) {
        const tmpl = this.debrisTemplates[d.variant % this.debrisTemplates.length];
        const mesh = tmpl.clone(true);
        mesh.scale.setScalar(d.radius * 1.25);
        this.debrisGroup.add(mesh);
        const lineGeo = new THREE2.BufferGeometry().setFromPoints([
          new THREE2.Vector3(0, 0, 0),
          new THREE2.Vector3(d.vx * 2.2, 0, d.vz * 2.2)
        ]);
        const lineMat = new THREE2.LineBasicMaterial({
          color: "#ff5666",
          transparent: true,
          opacity: 0.35
        });
        const trail = new THREE2.Line(lineGeo, lineMat);
        this.debrisGroup.add(trail);
        entry = { mesh, trail };
        this.debrisPool.set(d.id, entry);
      }
      if (entry) {
        entry.mesh.position.set(d.x, 0, d.z);
        entry.mesh.rotation.x += d.rotSpeedX * dt;
        entry.mesh.rotation.y += d.rotSpeedY * dt;
        entry.trail.position.set(d.x, -0.35, d.z);
      }
    }
    for (const [id, entry] of this.debrisPool.entries()) {
      if (!activeIds.has(id)) {
        this.debrisGroup.remove(entry.mesh);
        this.debrisGroup.remove(entry.trail);
        entry.trail.geometry.dispose();
        entry.trail.material.dispose();
        this.debrisPool.delete(id);
      }
    }
  }
  update(phys, activeTarget, mode, dt) {
    this.elapsed += dt;
    this.telescopePivot.rotation.y = phys.hullAngle;
    if (this.reactionWheel) {
      this.reactionWheel.rotation.y = phys.wheelAngle;
    }
    if (this.wingLeft && this.wingRight) {
      const retractOffset = (1 - phys.wingExtension) * 1.18;
      this.wingLeft.position.x = this.wingLeftBaseX + retractOffset;
      this.wingRight.position.x = this.wingRightBaseX - retractOffset;
      const sx = 0.55 + phys.wingExtension * 0.45;
      this.wingLeft.scale.x = sx;
      this.wingRight.scale.x = sx;
    }
    if (this.gyroRingOuter && this.gyroRingMid) {
      this.gyroRingOuter.rotation.x = Math.sin(this.elapsed * 0.9) * 0.22 + phys.hullOmega * 0.14;
      this.gyroRingMid.rotation.z = Math.cos(this.elapsed * 1.2) * 0.25 - phys.wheelOmega * 0.015;
    }
    const iRadius = 1.45 + phys.wingExtension * 2.15;
    this.inertiaRingMesh.scale.setScalar(iRadius);
    const hullMag = Math.min(3.2, Math.abs(phys.hullOmega) * 1.45);
    if (hullMag > 0.08) {
      this.hullVecGroup.visible = true;
      const dir = phys.hullOmega > 0 ? -1 : 1;
      this.hullVecShaft.scale.set(hullMag, 1, 1);
      this.hullVecShaft.rotation.y = dir > 0 ? 0 : Math.PI;
      this.hullVecHead.position.x = dir * (hullMag + 0.18);
      this.hullVecHead.rotation.y = dir > 0 ? 0 : Math.PI;
    } else {
      this.hullVecGroup.visible = false;
    }
    const wheelMag = Math.min(3, Math.abs(phys.wheelOmega) * 0.12);
    if (wheelMag > 0.08) {
      this.wheelVecGroup.visible = true;
      const dir = phys.wheelOmega > 0 ? 1 : -1;
      this.wheelVecShaft.scale.set(wheelMag, 1, 1);
      this.wheelVecShaft.rotation.y = dir > 0 ? 0 : Math.PI;
      this.wheelVecHead.position.x = dir * (wheelMag + 0.18);
      this.wheelVecHead.rotation.y = dir > 0 ? 0 : Math.PI;
    } else {
      this.wheelVecGroup.visible = false;
    }
    if (phys.glareIntensity > 0.45) {
      this.boresightMat.color.set("#ffae42");
      this.boresightMat.opacity = 0.22 + Math.sin(this.elapsed * 32) * 0.15;
    } else if (phys.isAligned) {
      this.boresightMat.color.set("#f5c04a");
      this.boresightMat.opacity = 0.88;
    } else {
      this.boresightMat.color.set("#38e8ff");
      this.boresightMat.opacity = 0.52;
    }
    this.glareGroup.rotation.y = phys.sunAngle;
    this.glareConeMat.uniforms.uTime.value = this.elapsed;
    this.glareConeMesh.scale.x = phys.sunConeHalfAngle / 0.42;
    for (const ev of this.exoplanetVisuals) {
      ev.planetMesh.rotation.y += dt * 0.18;
      ev.planetMesh.material.uniforms.uTime.value = this.elapsed;
      const isCurrent = activeTarget !== null && ev.spec.id === activeTarget.id;
      ev.bracketGroup.visible = !ev.spec.scanned;
      if (isCurrent && !ev.spec.scanned) {
        ev.bracketGroup.rotation.y = this.elapsed * 0.55;
        ev.lockRingMat.opacity = phys.lockProgress > 0.02 ? 0.35 + phys.lockProgress * 0.65 : 0.16;
        const pulse = 1 + (1 - phys.lockProgress) * 0.18;
        ev.lockRingMesh.scale.setScalar(pulse);
      } else {
        ev.lockRingMat.opacity = 0;
      }
    }
    const aspect = this.camera.aspect;
    const topHeight = aspect < 1 ? 39.5 : 30.8;
    const topZ = aspect < 1 ? 6.5 : 6.4;
    if (mode === "title") {
      this.targetCamPos.set(Math.sin(this.elapsed * 0.18) * 3.5, topHeight * 0.72, topZ * 1.15);
      this.targetCamLook.set(0, 0, -1.2);
    } else if ((mode === "focus" || mode === "spectra") && activeTarget) {
      const px = -Math.sin(activeTarget.angle) * activeTarget.orbitRadius;
      const pz = -Math.cos(activeTarget.angle) * activeTarget.orbitRadius;
      const inX = Math.sin(activeTarget.angle);
      const inZ = Math.cos(activeTarget.angle);
      this.targetCamPos.set(px + inX * 4.4, 1.55, pz + inZ * 4.4);
      this.targetCamLook.set(px, -0.55, pz);
    } else {
      this.targetCamPos.set(0, topHeight, topZ);
      this.targetCamLook.set(0, 0, -0.6);
    }
    const lerpRate = mode === "focus" || mode === "spectra" ? 3.8 : 4.5;
    const alpha = 1 - Math.exp(-lerpRate * dt);
    this.camPos.lerp(this.targetCamPos, alpha);
    this.camLook.lerp(this.targetCamLook, alpha);
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const mag = this.shakeTime / 0.32 * 0.45;
      this.camera.position.set(
        this.camPos.x + (Math.random() - 0.5) * mag,
        this.camPos.y + (Math.random() - 0.5) * mag,
        this.camPos.z + (Math.random() - 0.5) * mag
      );
    } else {
      this.camera.position.copy(this.camPos);
    }
    this.camera.lookAt(this.camLook);
  }
  render() {
    this.composer.render();
  }
  onResize() {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  }
  dispose() {
    window.removeEventListener("resize", this.resizeHandler);
  }
};

// src/main.ts
function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = s * 1664525 + 1013904223 >>> 0;
    return s / 4294967295;
  };
}
var GyroscopeGame = class {
  world;
  audio;
  ui;
  screen = "title";
  paused = false;
  ready = false;
  phys = createInitialPhysics();
  input = {
    wheelCCW: false,
    wheelCW: false,
    wingRetract: false,
    wingExtend: false,
    brake: false
  };
  keyInput = {
    wheelCCW: false,
    wheelCW: false,
    wingRetract: false,
    wingExtend: false,
    brake: false
  };
  score = 0;
  bestScore = 0;
  researchPoints = 0;
  lives = 4;
  maxLives = 4;
  sector = 1;
  catalogedTotal = 0;
  upgrades = { gyro: 1, actuators: 1, shield: 1 };
  exoplanets = [];
  currentTargetIdx = 0;
  debris = [];
  debrisSpawnTimer = 3.2;
  rng = makeRng(2026);
  // Slow-motion snap timer before opening spectra scan
  focusTimer = 0;
  alertTimer = 0;
  alertMsg = null;
  alertDanger = false;
  timer = new THREE3.Timer();
  rafId = 0;
  constructor() {
    const canvas = document.getElementById("game-canvas");
    this.world = new SpaceWorld(canvas);
    this.audio = new AudioEngine(false);
    this.ui = new GameUI(
      {
        onStart: () => this.startNewGame(),
        onToggleMute: () => this.toggleMute(),
        onSpectraCapture: (val) => this.handleSpectraCapture(val),
        onBuyUpgrade: (key) => this.buyUpgrade(key),
        onNextSector: () => this.startNextSector(),
        onRestart: () => this.startNewGame()
      },
      this.input
    );
    this.setupKeyboard();
    this.registerWindowHandle();
    this.boot();
  }
  async boot() {
    loadProgress().then((saved) => {
      this.bestScore = saved.bestScore;
      this.audio.setMuted(saved.muted);
      this.ui.setMuteLabel(saved.muted);
    });
    this.exoplanets = generateSectorExoplanets(1, this.phys.sunAngle);
    this.world.setExoplanets(this.exoplanets);
    await this.world.loadAssets();
    this.ready = true;
    this.ui.setReady();
    this.syncWindowState();
    this.timer.reset();
    this.loop(performance.now());
  }
  setupKeyboard() {
    const unlockOnce = () => this.audio.unlock();
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    window.addEventListener("keydown", (e) => {
      if (this.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
        if (this.ready) {
          e.preventDefault();
          this.startNewGame();
        }
        return;
      }
      if (this.screen === "spectra") {
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          this.handleSpectraCapture(this.ui.getSpectraTuner());
        } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
          e.preventDefault();
          this.keyInput.wheelCCW = true;
        } else if (e.code === "ArrowRight" || e.code === "KeyD") {
          e.preventDefault();
          this.keyInput.wheelCW = true;
        }
        return;
      }
      if (this.screen === "upgrade" && e.code === "Enter") {
        e.preventDefault();
        this.startNextSector();
        return;
      }
      if (this.screen === "gameover" && (e.code === "Space" || e.code === "Enter")) {
        e.preventDefault();
        this.startNewGame();
        return;
      }
      if (e.code === "KeyA" || e.code === "ArrowLeft") {
        e.preventDefault();
        this.keyInput.wheelCCW = true;
      } else if (e.code === "KeyD" || e.code === "ArrowRight") {
        e.preventDefault();
        this.keyInput.wheelCW = true;
      } else if (e.code === "KeyW" || e.code === "ArrowUp") {
        e.preventDefault();
        this.keyInput.wingRetract = true;
      } else if (e.code === "KeyS" || e.code === "ArrowDown") {
        e.preventDefault();
        this.keyInput.wingExtend = true;
      } else if (e.code === "Space") {
        e.preventDefault();
        this.keyInput.brake = true;
      }
    });
    window.addEventListener("keyup", (e) => {
      if (e.code === "KeyA" || e.code === "ArrowLeft") this.keyInput.wheelCCW = false;
      else if (e.code === "KeyD" || e.code === "ArrowRight") this.keyInput.wheelCW = false;
      else if (e.code === "KeyW" || e.code === "ArrowUp") this.keyInput.wingRetract = false;
      else if (e.code === "KeyS" || e.code === "ArrowDown") this.keyInput.wingExtend = false;
      else if (e.code === "Space") this.keyInput.brake = false;
    });
  }
  pollGamepad() {
    const merged = {
      wheelCCW: this.input.wheelCCW || this.keyInput.wheelCCW,
      wheelCW: this.input.wheelCW || this.keyInput.wheelCW,
      wingRetract: this.input.wingRetract || this.keyInput.wingRetract,
      wingExtend: this.input.wingExtend || this.keyInput.wingExtend,
      brake: this.input.brake || this.keyInput.brake
    };
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const pad of pads) {
        if (!pad) continue;
        const ax = pad.axes[0] ?? 0;
        const ay = pad.axes[1] ?? 0;
        if (ax < -0.25 || pad.buttons[14]?.pressed) merged.wheelCCW = true;
        if (ax > 0.25 || pad.buttons[15]?.pressed) merged.wheelCW = true;
        if (ay < -0.25 || pad.buttons[12]?.pressed) merged.wingRetract = true;
        if (ay > 0.25 || pad.buttons[13]?.pressed) merged.wingExtend = true;
        if (pad.buttons[0]?.pressed || pad.buttons[1]?.pressed) merged.brake = true;
      }
    } catch {
    }
    return merged;
  }
  toggleMute() {
    this.audio.unlock();
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    this.ui.setMuteLabel(next);
    saveProgress({ bestScore: this.bestScore, bestSector: this.sector, muted: next });
  }
  getCurrentTarget() {
    if (this.currentTargetIdx < this.exoplanets.length) {
      return this.exoplanets[this.currentTargetIdx];
    }
    return null;
  }
  startNewGame() {
    this.audio.unlock();
    this.audio.play("ui_click");
    this.score = 0;
    this.researchPoints = 0;
    this.lives = this.maxLives;
    this.sector = 1;
    this.catalogedTotal = 0;
    this.upgrades = { gyro: 1, actuators: 1, shield: 1 };
    this.rng = makeRng(2026);
    this.setupSector(1);
    this.setScreen("playing");
  }
  setupSector(sectorNum) {
    this.sector = sectorNum;
    this.phys = createInitialPhysics();
    this.phys.sunAngle = sectorNum === 1 ? 1.05 : (sectorNum * 1.45 + 0.95) % (Math.PI * 1.4) + 0.75;
    this.exoplanets = generateSectorExoplanets(sectorNum, this.phys.sunAngle);
    this.currentTargetIdx = 0;
    this.debris = [];
    this.debrisSpawnTimer = 3;
    this.world.setExoplanets(this.exoplanets);
    this.world.syncDebris(this.debris, 0);
  }
  startNextSector() {
    this.audio.play("ui_click");
    this.setupSector(this.sector + 1);
    this.setScreen("playing");
  }
  setScreen(next) {
    this.screen = next;
    this.ui.setScreen(next);
    this.syncWindowState();
  }
  showAlert(msg, danger, duration = 1.6) {
    this.alertMsg = msg;
    this.alertDanger = danger;
    this.alertTimer = duration;
  }
  handleSpectraCapture(tunerVal) {
    if (this.screen !== "spectra") return;
    const target = this.getCurrentTarget();
    if (!target) return;
    const nextBand = target.chemicals.find((c) => !c.captured);
    if (!nextBand) return;
    const err = Math.abs(tunerVal - nextBand.position);
    if (err <= 0.055) {
      nextBand.captured = true;
      this.ui.flashSpectraFeedback(true);
      this.score += 75;
      this.researchPoints += 35;
      const remaining = target.chemicals.some((c) => !c.captured);
      if (!remaining) {
        this.audio.play("scan_complete", 0.72);
        target.scanned = true;
        this.catalogedTotal += 1;
        this.score += 150 + this.sector * 25;
        this.researchPoints += 50;
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          saveProgress({
            bestScore: this.bestScore,
            bestSector: this.sector,
            muted: this.audio.isMuted()
          });
        }
        this.currentTargetIdx += 1;
        this.phys.lockProgress = 0;
        if (this.currentTargetIdx >= this.exoplanets.length) {
          this.ui.showUpgradeBay(
            this.sector,
            this.researchPoints,
            this.upgrades,
            this.lives,
            this.maxLives
          );
          this.setScreen("upgrade");
        } else {
          this.showAlert(`${target.name} CATALOGED \xB7 NEXT TARGET ACQUIRED`, false, 2.2);
          this.setScreen("playing");
        }
      } else {
        this.audio.play("scan_hit", 0.68);
      }
    } else {
      this.audio.play("scan_miss", 0.55);
      this.ui.flashSpectraFeedback(false);
    }
    this.syncWindowState();
  }
  buyUpgrade(key) {
    if (key === "repair") {
      if (this.researchPoints >= 60 && this.lives < this.maxLives) {
        this.researchPoints -= 60;
        this.lives += 1;
        this.audio.play("upgrade_buy", 0.65);
      }
    } else {
      const lv = this.upgrades[key];
      const cost = key === "gyro" ? 80 + (lv - 1) * 70 : key === "actuators" ? 70 + (lv - 1) * 65 : 75 + (lv - 1) * 65;
      if (lv < 4 && this.researchPoints >= cost) {
        this.researchPoints -= cost;
        this.upgrades[key] = lv + 1;
        this.audio.play("upgrade_buy", 0.65);
      }
    }
    this.ui.showUpgradeBay(
      this.sector,
      this.researchPoints,
      this.upgrades,
      this.lives,
      this.maxLives
    );
    this.syncWindowState();
  }
  stepSimulation(dt) {
    if (this.alertTimer > 0) {
      this.alertTimer = Math.max(0, this.alertTimer - dt);
      if (this.alertTimer === 0) this.alertMsg = null;
    }
    const activeTarget = this.getCurrentTarget();
    if (this.screen === "title") {
      this.phys.wheelOmega = 5.5;
      this.phys.hullOmega = -0.22;
      this.phys.hullAngle += this.phys.hullOmega * dt;
      this.phys.wheelAngle += this.phys.wheelOmega * dt;
      this.phys.wingExtension = 0.55 + Math.sin(performance.now() * 8e-4) * 0.35;
      this.world.update(this.phys, activeTarget, "title", dt);
      this.audio.updateMotors(0, false, false);
      return;
    }
    if (this.screen === "playing") {
      const mergedInput = this.pollGamepad();
      this.debrisSpawnTimer -= dt;
      if (this.debrisSpawnTimer <= 0) {
        this.debris.push(spawnDebris(this.sector, this.rng));
        const baseInterval = Math.max(2.1, 4.8 - this.sector * 0.35);
        this.debrisSpawnTimer = baseInterval + this.rng() * 1.4;
      }
      const res = stepPhysics(
        this.phys,
        mergedInput,
        this.upgrades,
        activeTarget,
        this.debris,
        dt
      );
      if (this.debris.length > 16) {
        this.debris = this.debris.filter((d) => d.active);
      }
      this.world.syncDebris(this.debris, dt);
      this.audio.updateMotors(res.wheelNormSpeed, res.wingMoving, true);
      if (res.glareWarning) {
        this.audio.play("glare_alert", 0.45);
        this.showAlert("SOLAR GLARE \u2014 SLEW AWAY FROM STAR", false, 0.45);
      }
      if (res.debrisHit) {
        this.audio.play("debris_hit", 0.78);
        this.world.triggerDamageShake();
        this.lives = Math.max(0, this.lives - 1);
        this.showAlert("DEBRIS IMPACT \u2014 RETRACT WINGS TO DODGE", true, 2);
        if (this.lives <= 0) {
          this.ui.showGameOver(this.score, this.catalogedTotal, this.sector);
          this.setScreen("gameover");
          return;
        }
      }
      if (res.lockJustCompleted && activeTarget) {
        this.audio.play("lock_chime", 0.65);
        this.audio.play("slowmo_snap", 0.75);
        this.focusTimer = 1.15;
        this.phys.hullOmega = 0;
        this.phys.wheelOmega = 0;
        this.phys.externalMomentum = 0;
        this.showAlert(`TARGET LOCKED // ${activeTarget.name}`, false, 1.2);
        this.setScreen("focus");
      }
      this.world.update(this.phys, activeTarget, "playing", dt);
    } else if (this.screen === "focus") {
      const slowDt = dt * 0.18;
      this.world.syncDebris(this.debris, slowDt);
      this.world.update(this.phys, activeTarget, "focus", dt);
      this.audio.updateMotors(0, false, false);
      this.focusTimer -= dt;
      if (this.focusTimer <= 0) {
        this.setScreen("spectra");
      }
    } else if (this.screen === "spectra") {
      const merged = this.pollGamepad();
      if (merged.wheelCCW) this.ui.nudgeSpectraTuner(-0.55 * dt);
      if (merged.wheelCW) this.ui.nudgeSpectraTuner(0.55 * dt);
      this.world.update(this.phys, activeTarget, "spectra", dt);
      this.ui.renderSpectra(activeTarget, dt);
      this.audio.updateMotors(0, false, false);
    } else {
      this.world.update(this.phys, activeTarget, "playing", dt * 0.25);
      this.audio.updateMotors(0, false, false);
    }
    const sectorCataloged = this.exoplanets.filter((e) => e.scanned).length;
    this.ui.updateHud(
      this.phys,
      activeTarget,
      this.sector,
      sectorCataloged,
      this.exoplanets.length,
      this.researchPoints,
      this.lives,
      this.maxLives,
      this.alertMsg,
      this.alertDanger
    );
    this.syncWindowState();
  }
  loop = (now) => {
    this.rafId = requestAnimationFrame(this.loop);
    this.timer.update(now);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    if (!this.paused) {
      this.stepSimulation(dt);
    }
    this.world.render();
  };
  syncWindowState() {
    if (!window.game) return;
    const wheelRPM = Math.round(this.phys.wheelOmega * 60 / (Math.PI * 2));
    window.game.state = {
      screen: this.screen,
      score: this.score,
      researchPoints: this.researchPoints,
      lives: this.lives,
      maxLives: this.maxLives,
      sector: this.sector,
      catalogedTotal: this.catalogedTotal,
      sectorCataloged: this.exoplanets.filter((e) => e.scanned).length,
      sectorTargetCount: this.exoplanets.length,
      player: {
        hullAngle: Number(this.phys.hullAngle.toFixed(4)),
        hullOmega: Number(this.phys.hullOmega.toFixed(4)),
        wheelRPM,
        momentOfInertia: Number(this.phys.momentOfInertia.toFixed(3)),
        wingExtension: Number(this.phys.wingExtension.toFixed(3)),
        lockProgress: Number(this.phys.lockProgress.toFixed(3)),
        glareIntensity: Number(this.phys.glareIntensity.toFixed(3))
      },
      upgrades: { ...this.upgrades }
    };
  }
  registerWindowHandle() {
    const handle = {
      state: {
        screen: "title",
        score: 0,
        researchPoints: 0,
        lives: this.lives,
        maxLives: this.maxLives,
        sector: 1,
        catalogedTotal: 0,
        sectorCataloged: 0,
        sectorTargetCount: 1,
        player: {
          hullAngle: 0,
          hullOmega: 0,
          wheelRPM: 0,
          momentOfInertia: this.phys.momentOfInertia,
          wingExtension: this.phys.wingExtension,
          lockProgress: 0,
          glareIntensity: 0
        },
        upgrades: { ...this.upgrades }
      },
      sim: (seconds) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(stepDt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      aimAtCurrentTarget: () => {
        const t = this.getCurrentTarget();
        if (!t) return;
        this.phys.hullAngle = t.angle;
        this.phys.hullOmega = 0;
        this.phys.wheelOmega = 0;
        this.phys.externalMomentum = 0;
        this.phys.glareIntensity = 0;
        this.syncWindowState();
      },
      completeCurrentSpectra: () => {
        const t = this.getCurrentTarget();
        if (!t || this.screen !== "spectra") return;
        for (const band of t.chemicals) {
          if (!band.captured) {
            this.handleSpectraCapture(band.position);
          }
        }
      }
    };
    window.game = handle;
  }
  dispose() {
    cancelAnimationFrame(this.rafId);
    this.world.dispose();
  }
};
new GyroscopeGame();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL21haW4udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9waHlzaWNzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL3dvcmxkLnRzIiwgIi4uL3NyYy9zaGFkZXJXYXJtdXAudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB7IEF1ZGlvRW5naW5lIH0gZnJvbSAnLi9hdWRpby5qcyc7XG5pbXBvcnQge1xuICBjcmVhdGVJbml0aWFsUGh5c2ljcyxcbiAgZ2VuZXJhdGVTZWN0b3JFeG9wbGFuZXRzLFxuICBzcGF3bkRlYnJpcyxcbiAgc3RlcFBoeXNpY3MsXG59IGZyb20gJy4vcGh5c2ljcy5qcyc7XG5pbXBvcnQgeyBsb2FkUHJvZ3Jlc3MsIHNhdmVQcm9ncmVzcyB9IGZyb20gJy4vcGxhdGZvcm0uanMnO1xuaW1wb3J0IHR5cGUge1xuICBEZWJyaXNPYmplY3QsXG4gIEV4b3BsYW5ldFNwZWMsXG4gIEdhbWVIYW5kbGUsXG4gIEdhbWVTY3JlZW4sXG4gIElucHV0U3RhdGUsXG4gIFBoeXNpY3NTdGF0ZSxcbiAgVXBncmFkZUxldmVscyxcbn0gZnJvbSAnLi90eXBlcy5qcyc7XG5pbXBvcnQgeyBHYW1lVUkgfSBmcm9tICcuL3VpLmpzJztcbmltcG9ydCB7IFNwYWNlV29ybGQgfSBmcm9tICcuL3dvcmxkLmpzJztcblxuLy8gU2VlZGVkIFBSTkcgZm9yIGRldGVybWluaXN0aWMgZGVicmlzIHNpbXVsYXRpb25cbmZ1bmN0aW9uIG1ha2VSbmcoc2VlZDogbnVtYmVyKTogKCkgPT4gbnVtYmVyIHtcbiAgbGV0IHMgPSBzZWVkID4+PiAwO1xuICByZXR1cm4gKCkgPT4ge1xuICAgIHMgPSAocyAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICByZXR1cm4gcyAvIDB4ZmZmZmZmZmY7XG4gIH07XG59XG5cbmNsYXNzIEd5cm9zY29wZUdhbWUge1xuICBwcml2YXRlIHdvcmxkOiBTcGFjZVdvcmxkO1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb0VuZ2luZTtcbiAgcHJpdmF0ZSB1aTogR2FtZVVJO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByZWFkeSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgcGh5czogUGh5c2ljc1N0YXRlID0gY3JlYXRlSW5pdGlhbFBoeXNpY3MoKTtcbiAgcHJpdmF0ZSBpbnB1dDogSW5wdXRTdGF0ZSA9IHtcbiAgICB3aGVlbENDVzogZmFsc2UsXG4gICAgd2hlZWxDVzogZmFsc2UsXG4gICAgd2luZ1JldHJhY3Q6IGZhbHNlLFxuICAgIHdpbmdFeHRlbmQ6IGZhbHNlLFxuICAgIGJyYWtlOiBmYWxzZSxcbiAgfTtcbiAgcHJpdmF0ZSBrZXlJbnB1dDogSW5wdXRTdGF0ZSA9IHtcbiAgICB3aGVlbENDVzogZmFsc2UsXG4gICAgd2hlZWxDVzogZmFsc2UsXG4gICAgd2luZ1JldHJhY3Q6IGZhbHNlLFxuICAgIHdpbmdFeHRlbmQ6IGZhbHNlLFxuICAgIGJyYWtlOiBmYWxzZSxcbiAgfTtcblxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIHJlc2VhcmNoUG9pbnRzID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDQ7XG4gIHByaXZhdGUgbWF4TGl2ZXMgPSA0O1xuICBwcml2YXRlIHNlY3RvciA9IDE7XG4gIHByaXZhdGUgY2F0YWxvZ2VkVG90YWwgPSAwO1xuICBwcml2YXRlIHVwZ3JhZGVzOiBVcGdyYWRlTGV2ZWxzID0geyBneXJvOiAxLCBhY3R1YXRvcnM6IDEsIHNoaWVsZDogMSB9O1xuXG4gIHByaXZhdGUgZXhvcGxhbmV0czogRXhvcGxhbmV0U3BlY1tdID0gW107XG4gIHByaXZhdGUgY3VycmVudFRhcmdldElkeCA9IDA7XG4gIHByaXZhdGUgZGVicmlzOiBEZWJyaXNPYmplY3RbXSA9IFtdO1xuICBwcml2YXRlIGRlYnJpc1NwYXduVGltZXIgPSAzLjI7XG4gIHByaXZhdGUgcm5nID0gbWFrZVJuZygyMDI2KTtcblxuICAvLyBTbG93LW1vdGlvbiBzbmFwIHRpbWVyIGJlZm9yZSBvcGVuaW5nIHNwZWN0cmEgc2NhblxuICBwcml2YXRlIGZvY3VzVGltZXIgPSAwO1xuICBwcml2YXRlIGFsZXJ0VGltZXIgPSAwO1xuICBwcml2YXRlIGFsZXJ0TXNnOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhbGVydERhbmdlciA9IGZhbHNlO1xuXG4gIHByaXZhdGUgdGltZXIgPSBuZXcgVEhSRUUuVGltZXIoKTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy53b3JsZCA9IG5ldyBTcGFjZVdvcmxkKGNhbnZhcyk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBBdWRpb0VuZ2luZShmYWxzZSk7XG5cbiAgICB0aGlzLnVpID0gbmV3IEdhbWVVSShcbiAgICAgIHtcbiAgICAgICAgb25TdGFydDogKCkgPT4gdGhpcy5zdGFydE5ld0dhbWUoKSxcbiAgICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSxcbiAgICAgICAgb25TcGVjdHJhQ2FwdHVyZTogKHZhbCkgPT4gdGhpcy5oYW5kbGVTcGVjdHJhQ2FwdHVyZSh2YWwpLFxuICAgICAgICBvbkJ1eVVwZ3JhZGU6IChrZXkpID0+IHRoaXMuYnV5VXBncmFkZShrZXkpLFxuICAgICAgICBvbk5leHRTZWN0b3I6ICgpID0+IHRoaXMuc3RhcnROZXh0U2VjdG9yKCksXG4gICAgICAgIG9uUmVzdGFydDogKCkgPT4gdGhpcy5zdGFydE5ld0dhbWUoKSxcbiAgICAgIH0sXG4gICAgICB0aGlzLmlucHV0XG4gICAgKTtcblxuICAgIHRoaXMuc2V0dXBLZXlib2FyZCgpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLmJvb3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAvLyBMb2FkIHNhdmVkIG11dGUvYmVzdCBzY29yZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICBsb2FkUHJvZ3Jlc3MoKS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgdGhpcy5iZXN0U2NvcmUgPSBzYXZlZC5iZXN0U2NvcmU7XG4gICAgICB0aGlzLmF1ZGlvLnNldE11dGVkKHNhdmVkLm11dGVkKTtcbiAgICAgIHRoaXMudWkuc2V0TXV0ZUxhYmVsKHNhdmVkLm11dGVkKTtcbiAgICB9KTtcblxuICAgIC8vIEdlbmVyYXRlIHByZXZpZXcgZXhvcGxhbmV0cyBmb3IgdGhlIGxpdmUgdGl0bGUgYmFja2Ryb3BcbiAgICB0aGlzLmV4b3BsYW5ldHMgPSBnZW5lcmF0ZVNlY3RvckV4b3BsYW5ldHMoMSwgdGhpcy5waHlzLnN1bkFuZ2xlKTtcbiAgICB0aGlzLndvcmxkLnNldEV4b3BsYW5ldHModGhpcy5leG9wbGFuZXRzKTtcblxuICAgIGF3YWl0IHRoaXMud29ybGQubG9hZEFzc2V0cygpO1xuICAgIHRoaXMucmVhZHkgPSB0cnVlO1xuICAgIHRoaXMudWkuc2V0UmVhZHkoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuXG4gICAgdGhpcy50aW1lci5yZXNldCgpO1xuICAgIHRoaXMubG9vcChwZXJmb3JtYW5jZS5ub3coKSk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwS2V5Ym9hcmQoKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrT25jZSA9ICgpID0+IHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrT25jZSwgeyBwYXNzaXZlOiB0cnVlIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICBpZiAodGhpcy5yZWFkeSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnc3BlY3RyYScpIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5oYW5kbGVTcGVjdHJhQ2FwdHVyZSh0aGlzLnVpLmdldFNwZWN0cmFUdW5lcigpKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd0xlZnQnIHx8IGUuY29kZSA9PT0gJ0tleUEnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMua2V5SW5wdXQud2hlZWxDQ1cgPSB0cnVlO1xuICAgICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUuY29kZSA9PT0gJ0tleUQnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMua2V5SW5wdXQud2hlZWxDVyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd1cGdyYWRlJyAmJiBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0TmV4dFNlY3RvcigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChlLmNvZGUgPT09ICdLZXlBJyB8fCBlLmNvZGUgPT09ICdBcnJvd0xlZnQnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5rZXlJbnB1dC53aGVlbENDVyA9IHRydWU7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleUQnIHx8IGUuY29kZSA9PT0gJ0Fycm93UmlnaHQnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5rZXlJbnB1dC53aGVlbENXID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5VycgfHwgZS5jb2RlID09PSAnQXJyb3dVcCcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmtleUlucHV0LndpbmdSZXRyYWN0ID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5UycgfHwgZS5jb2RlID09PSAnQXJyb3dEb3duJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMua2V5SW5wdXQud2luZ0V4dGVuZCA9IHRydWU7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMua2V5SW5wdXQuYnJha2UgPSB0cnVlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleXVwJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmNvZGUgPT09ICdLZXlBJyB8fCBlLmNvZGUgPT09ICdBcnJvd0xlZnQnKSB0aGlzLmtleUlucHV0LndoZWVsQ0NXID0gZmFsc2U7XG4gICAgICBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlEJyB8fCBlLmNvZGUgPT09ICdBcnJvd1JpZ2h0JykgdGhpcy5rZXlJbnB1dC53aGVlbENXID0gZmFsc2U7XG4gICAgICBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlXJyB8fCBlLmNvZGUgPT09ICdBcnJvd1VwJykgdGhpcy5rZXlJbnB1dC53aW5nUmV0cmFjdCA9IGZhbHNlO1xuICAgICAgZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5UycgfHwgZS5jb2RlID09PSAnQXJyb3dEb3duJykgdGhpcy5rZXlJbnB1dC53aW5nRXh0ZW5kID0gZmFsc2U7XG4gICAgICBlbHNlIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHRoaXMua2V5SW5wdXQuYnJha2UgPSBmYWxzZTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogSW5wdXRTdGF0ZSB7XG4gICAgY29uc3QgbWVyZ2VkOiBJbnB1dFN0YXRlID0ge1xuICAgICAgd2hlZWxDQ1c6IHRoaXMuaW5wdXQud2hlZWxDQ1cgfHwgdGhpcy5rZXlJbnB1dC53aGVlbENDVyxcbiAgICAgIHdoZWVsQ1c6IHRoaXMuaW5wdXQud2hlZWxDVyB8fCB0aGlzLmtleUlucHV0LndoZWVsQ1csXG4gICAgICB3aW5nUmV0cmFjdDogdGhpcy5pbnB1dC53aW5nUmV0cmFjdCB8fCB0aGlzLmtleUlucHV0LndpbmdSZXRyYWN0LFxuICAgICAgd2luZ0V4dGVuZDogdGhpcy5pbnB1dC53aW5nRXh0ZW5kIHx8IHRoaXMua2V5SW5wdXQud2luZ0V4dGVuZCxcbiAgICAgIGJyYWtlOiB0aGlzLmlucHV0LmJyYWtlIHx8IHRoaXMua2V5SW5wdXQuYnJha2UsXG4gICAgfTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgYXggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgICBjb25zdCBheSA9IHBhZC5heGVzWzFdID8/IDA7XG4gICAgICAgIGlmIChheCA8IC0wLjI1IHx8IHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCkgbWVyZ2VkLndoZWVsQ0NXID0gdHJ1ZTtcbiAgICAgICAgaWYgKGF4ID4gMC4yNSB8fCBwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQpIG1lcmdlZC53aGVlbENXID0gdHJ1ZTtcbiAgICAgICAgaWYgKGF5IDwgLTAuMjUgfHwgcGFkLmJ1dHRvbnNbMTJdPy5wcmVzc2VkKSBtZXJnZWQud2luZ1JldHJhY3QgPSB0cnVlO1xuICAgICAgICBpZiAoYXkgPiAwLjI1IHx8IHBhZC5idXR0b25zWzEzXT8ucHJlc3NlZCkgbWVyZ2VkLndpbmdFeHRlbmQgPSB0cnVlO1xuICAgICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQpIG1lcmdlZC5icmFrZSA9IHRydWU7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgZ2FtZXBhZCBBUEkgcmVzdHJpY3Rpb25zXG4gICAgfVxuICAgIHJldHVybiBtZXJnZWQ7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBuZXh0ID0gIXRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQobmV4dCk7XG4gICAgdGhpcy51aS5zZXRNdXRlTGFiZWwobmV4dCk7XG4gICAgc2F2ZVByb2dyZXNzKHsgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSwgYmVzdFNlY3RvcjogdGhpcy5zZWN0b3IsIG11dGVkOiBuZXh0IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50VGFyZ2V0KCk6IEV4b3BsYW5ldFNwZWMgfCBudWxsIHtcbiAgICBpZiAodGhpcy5jdXJyZW50VGFyZ2V0SWR4IDwgdGhpcy5leG9wbGFuZXRzLmxlbmd0aCkge1xuICAgICAgcmV0dXJuIHRoaXMuZXhvcGxhbmV0c1t0aGlzLmN1cnJlbnRUYXJnZXRJZHhdO1xuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXdHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMucmVzZWFyY2hQb2ludHMgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSB0aGlzLm1heExpdmVzO1xuICAgIHRoaXMuc2VjdG9yID0gMTtcbiAgICB0aGlzLmNhdGFsb2dlZFRvdGFsID0gMDtcbiAgICB0aGlzLnVwZ3JhZGVzID0geyBneXJvOiAxLCBhY3R1YXRvcnM6IDEsIHNoaWVsZDogMSB9O1xuICAgIHRoaXMucm5nID0gbWFrZVJuZygyMDI2KTtcbiAgICB0aGlzLnNldHVwU2VjdG9yKDEpO1xuICAgIHRoaXMuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwU2VjdG9yKHNlY3Rvck51bTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zZWN0b3IgPSBzZWN0b3JOdW07XG4gICAgdGhpcy5waHlzID0gY3JlYXRlSW5pdGlhbFBoeXNpY3MoKTtcbiAgICAvLyBLZWVwIHN1biB3ZWxsIGNsZWFyIG9mIHN0YXJ0aW5nIGh1bGxBbmdsZSAoMCkgc28gcGxheWVyIG5ldmVyIHNwYXducyBibGluZGVkXG4gICAgdGhpcy5waHlzLnN1bkFuZ2xlID0gc2VjdG9yTnVtID09PSAxID8gMS4wNSA6ICgoKHNlY3Rvck51bSAqIDEuNDUgKyAwLjk1KSAlIChNYXRoLlBJICogMS40KSkgKyAwLjc1KTtcbiAgICB0aGlzLmV4b3BsYW5ldHMgPSBnZW5lcmF0ZVNlY3RvckV4b3BsYW5ldHMoc2VjdG9yTnVtLCB0aGlzLnBoeXMuc3VuQW5nbGUpO1xuICAgIHRoaXMuY3VycmVudFRhcmdldElkeCA9IDA7XG4gICAgdGhpcy5kZWJyaXMgPSBbXTtcbiAgICB0aGlzLmRlYnJpc1NwYXduVGltZXIgPSAzLjA7XG4gICAgdGhpcy53b3JsZC5zZXRFeG9wbGFuZXRzKHRoaXMuZXhvcGxhbmV0cyk7XG4gICAgdGhpcy53b3JsZC5zeW5jRGVicmlzKHRoaXMuZGVicmlzLCAwKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXh0U2VjdG9yKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snKTtcbiAgICB0aGlzLnNldHVwU2VjdG9yKHRoaXMuc2VjdG9yICsgMSk7XG4gICAgdGhpcy5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0U2NyZWVuKG5leHQ6IEdhbWVTY3JlZW4pOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IG5leHQ7XG4gICAgdGhpcy51aS5zZXRTY3JlZW4obmV4dCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0FsZXJ0KG1zZzogc3RyaW5nLCBkYW5nZXI6IGJvb2xlYW4sIGR1cmF0aW9uID0gMS42KTogdm9pZCB7XG4gICAgdGhpcy5hbGVydE1zZyA9IG1zZztcbiAgICB0aGlzLmFsZXJ0RGFuZ2VyID0gZGFuZ2VyO1xuICAgIHRoaXMuYWxlcnRUaW1lciA9IGR1cmF0aW9uO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTcGVjdHJhQ2FwdHVyZSh0dW5lclZhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAnc3BlY3RyYScpIHJldHVybjtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmdldEN1cnJlbnRUYXJnZXQoKTtcbiAgICBpZiAoIXRhcmdldCkgcmV0dXJuO1xuICAgIGNvbnN0IG5leHRCYW5kID0gdGFyZ2V0LmNoZW1pY2Fscy5maW5kKChjKSA9PiAhYy5jYXB0dXJlZCk7XG4gICAgaWYgKCFuZXh0QmFuZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgZXJyID0gTWF0aC5hYnModHVuZXJWYWwgLSBuZXh0QmFuZC5wb3NpdGlvbik7XG4gICAgaWYgKGVyciA8PSAwLjA1NSkge1xuICAgICAgbmV4dEJhbmQuY2FwdHVyZWQgPSB0cnVlO1xuICAgICAgdGhpcy51aS5mbGFzaFNwZWN0cmFGZWVkYmFjayh0cnVlKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gNzU7XG4gICAgICB0aGlzLnJlc2VhcmNoUG9pbnRzICs9IDM1O1xuXG4gICAgICBjb25zdCByZW1haW5pbmcgPSB0YXJnZXQuY2hlbWljYWxzLnNvbWUoKGMpID0+ICFjLmNhcHR1cmVkKTtcbiAgICAgIGlmICghcmVtYWluaW5nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Nhbl9jb21wbGV0ZScsIDAuNzIpO1xuICAgICAgICB0YXJnZXQuc2Nhbm5lZCA9IHRydWU7XG4gICAgICAgIHRoaXMuY2F0YWxvZ2VkVG90YWwgKz0gMTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAxNTAgKyB0aGlzLnNlY3RvciAqIDI1O1xuICAgICAgICB0aGlzLnJlc2VhcmNoUG9pbnRzICs9IDUwO1xuICAgICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgICAgIHNhdmVQcm9ncmVzcyh7XG4gICAgICAgICAgICBiZXN0U2NvcmU6IHRoaXMuYmVzdFNjb3JlLFxuICAgICAgICAgICAgYmVzdFNlY3RvcjogdGhpcy5zZWN0b3IsXG4gICAgICAgICAgICBtdXRlZDogdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBBZHZhbmNlIHRvIG5leHQgZXhvcGxhbmV0IG9yIG9wZW4gdXBncmFkZSBiYXlcbiAgICAgICAgdGhpcy5jdXJyZW50VGFyZ2V0SWR4ICs9IDE7XG4gICAgICAgIHRoaXMucGh5cy5sb2NrUHJvZ3Jlc3MgPSAwO1xuICAgICAgICBpZiAodGhpcy5jdXJyZW50VGFyZ2V0SWR4ID49IHRoaXMuZXhvcGxhbmV0cy5sZW5ndGgpIHtcbiAgICAgICAgICB0aGlzLnVpLnNob3dVcGdyYWRlQmF5KFxuICAgICAgICAgICAgdGhpcy5zZWN0b3IsXG4gICAgICAgICAgICB0aGlzLnJlc2VhcmNoUG9pbnRzLFxuICAgICAgICAgICAgdGhpcy51cGdyYWRlcyxcbiAgICAgICAgICAgIHRoaXMubGl2ZXMsXG4gICAgICAgICAgICB0aGlzLm1heExpdmVzXG4gICAgICAgICAgKTtcbiAgICAgICAgICB0aGlzLnNldFNjcmVlbigndXBncmFkZScpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2hvd0FsZXJ0KGAke3RhcmdldC5uYW1lfSBDQVRBTE9HRUQgXHUwMEI3IE5FWFQgVEFSR0VUIEFDUVVJUkVEYCwgZmFsc2UsIDIuMik7XG4gICAgICAgICAgdGhpcy5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzY2FuX2hpdCcsIDAuNjgpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NjYW5fbWlzcycsIDAuNTUpO1xuICAgICAgdGhpcy51aS5mbGFzaFNwZWN0cmFGZWVkYmFjayhmYWxzZSk7XG4gICAgfVxuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1eVVwZ3JhZGUoa2V5OiAnZ3lybycgfCAnYWN0dWF0b3JzJyB8ICdzaGllbGQnIHwgJ3JlcGFpcicpOiB2b2lkIHtcbiAgICBpZiAoa2V5ID09PSAncmVwYWlyJykge1xuICAgICAgaWYgKHRoaXMucmVzZWFyY2hQb2ludHMgPj0gNjAgJiYgdGhpcy5saXZlcyA8IHRoaXMubWF4TGl2ZXMpIHtcbiAgICAgICAgdGhpcy5yZXNlYXJjaFBvaW50cyAtPSA2MDtcbiAgICAgICAgdGhpcy5saXZlcyArPSAxO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VwZ3JhZGVfYnV5JywgMC42NSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGx2ID0gdGhpcy51cGdyYWRlc1trZXldO1xuICAgICAgY29uc3QgY29zdCA9XG4gICAgICAgIGtleSA9PT0gJ2d5cm8nXG4gICAgICAgICAgPyA4MCArIChsdiAtIDEpICogNzBcbiAgICAgICAgICA6IGtleSA9PT0gJ2FjdHVhdG9ycydcbiAgICAgICAgICA/IDcwICsgKGx2IC0gMSkgKiA2NVxuICAgICAgICAgIDogNzUgKyAobHYgLSAxKSAqIDY1O1xuICAgICAgaWYgKGx2IDwgNCAmJiB0aGlzLnJlc2VhcmNoUG9pbnRzID49IGNvc3QpIHtcbiAgICAgICAgdGhpcy5yZXNlYXJjaFBvaW50cyAtPSBjb3N0O1xuICAgICAgICB0aGlzLnVwZ3JhZGVzW2tleV0gPSBsdiArIDE7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndXBncmFkZV9idXknLCAwLjY1KTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy51aS5zaG93VXBncmFkZUJheShcbiAgICAgIHRoaXMuc2VjdG9yLFxuICAgICAgdGhpcy5yZXNlYXJjaFBvaW50cyxcbiAgICAgIHRoaXMudXBncmFkZXMsXG4gICAgICB0aGlzLmxpdmVzLFxuICAgICAgdGhpcy5tYXhMaXZlc1xuICAgICk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmFsZXJ0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmFsZXJ0VGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmFsZXJ0VGltZXIgLSBkdCk7XG4gICAgICBpZiAodGhpcy5hbGVydFRpbWVyID09PSAwKSB0aGlzLmFsZXJ0TXNnID0gbnVsbDtcbiAgICB9XG5cbiAgICBjb25zdCBhY3RpdmVUYXJnZXQgPSB0aGlzLmdldEN1cnJlbnRUYXJnZXQoKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgLy8gR2VudGxlIHNob3djYXNlIHJvdGF0aW9uIG9uIHRpdGxlIHNjcmVlblxuICAgICAgdGhpcy5waHlzLndoZWVsT21lZ2EgPSA1LjU7XG4gICAgICB0aGlzLnBoeXMuaHVsbE9tZWdhID0gLTAuMjI7XG4gICAgICB0aGlzLnBoeXMuaHVsbEFuZ2xlICs9IHRoaXMucGh5cy5odWxsT21lZ2EgKiBkdDtcbiAgICAgIHRoaXMucGh5cy53aGVlbEFuZ2xlICs9IHRoaXMucGh5cy53aGVlbE9tZWdhICogZHQ7XG4gICAgICB0aGlzLnBoeXMud2luZ0V4dGVuc2lvbiA9IDAuNTUgKyBNYXRoLnNpbihwZXJmb3JtYW5jZS5ub3coKSAqIDAuMDAwOCkgKiAwLjM1O1xuICAgICAgdGhpcy53b3JsZC51cGRhdGUodGhpcy5waHlzLCBhY3RpdmVUYXJnZXQsICd0aXRsZScsIGR0KTtcbiAgICAgIHRoaXMuYXVkaW8udXBkYXRlTW90b3JzKDAsIGZhbHNlLCBmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IG1lcmdlZElucHV0ID0gdGhpcy5wb2xsR2FtZXBhZCgpO1xuXG4gICAgICAvLyBTcGF3biBvcmJpdGFsIG1pY3JvLW1ldGVvcml0ZSBkZWJyaXNcbiAgICAgIHRoaXMuZGVicmlzU3Bhd25UaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmRlYnJpc1NwYXduVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmRlYnJpcy5wdXNoKHNwYXduRGVicmlzKHRoaXMuc2VjdG9yLCB0aGlzLnJuZykpO1xuICAgICAgICBjb25zdCBiYXNlSW50ZXJ2YWwgPSBNYXRoLm1heCgyLjEsIDQuOCAtIHRoaXMuc2VjdG9yICogMC4zNSk7XG4gICAgICAgIHRoaXMuZGVicmlzU3Bhd25UaW1lciA9IGJhc2VJbnRlcnZhbCArIHRoaXMucm5nKCkgKiAxLjQ7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHJlcyA9IHN0ZXBQaHlzaWNzKFxuICAgICAgICB0aGlzLnBoeXMsXG4gICAgICAgIG1lcmdlZElucHV0LFxuICAgICAgICB0aGlzLnVwZ3JhZGVzLFxuICAgICAgICBhY3RpdmVUYXJnZXQsXG4gICAgICAgIHRoaXMuZGVicmlzLFxuICAgICAgICBkdFxuICAgICAgKTtcblxuICAgICAgLy8gQ29tcGFjdCBpbmFjdGl2ZSBkZWJyaXNcbiAgICAgIGlmICh0aGlzLmRlYnJpcy5sZW5ndGggPiAxNikge1xuICAgICAgICB0aGlzLmRlYnJpcyA9IHRoaXMuZGVicmlzLmZpbHRlcigoZCkgPT4gZC5hY3RpdmUpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLndvcmxkLnN5bmNEZWJyaXModGhpcy5kZWJyaXMsIGR0KTtcbiAgICAgIHRoaXMuYXVkaW8udXBkYXRlTW90b3JzKHJlcy53aGVlbE5vcm1TcGVlZCwgcmVzLndpbmdNb3ZpbmcsIHRydWUpO1xuXG4gICAgICBpZiAocmVzLmdsYXJlV2FybmluZykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2dsYXJlX2FsZXJ0JywgMC40NSk7XG4gICAgICAgIHRoaXMuc2hvd0FsZXJ0KCdTT0xBUiBHTEFSRSBcdTIwMTQgU0xFVyBBV0FZIEZST00gU1RBUicsIGZhbHNlLCAwLjQ1KTtcbiAgICAgIH1cblxuICAgICAgaWYgKHJlcy5kZWJyaXNIaXQpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdkZWJyaXNfaGl0JywgMC43OCk7XG4gICAgICAgIHRoaXMud29ybGQudHJpZ2dlckRhbWFnZVNoYWtlKCk7XG4gICAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICAgIHRoaXMuc2hvd0FsZXJ0KCdERUJSSVMgSU1QQUNUIFx1MjAxNCBSRVRSQUNUIFdJTkdTIFRPIERPREdFJywgdHJ1ZSwgMi4wKTtcbiAgICAgICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgICAgIHRoaXMudWkuc2hvd0dhbWVPdmVyKHRoaXMuc2NvcmUsIHRoaXMuY2F0YWxvZ2VkVG90YWwsIHRoaXMuc2VjdG9yKTtcbiAgICAgICAgICB0aGlzLnNldFNjcmVlbignZ2FtZW92ZXInKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHJlcy5sb2NrSnVzdENvbXBsZXRlZCAmJiBhY3RpdmVUYXJnZXQpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdsb2NrX2NoaW1lJywgMC42NSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2xvd21vX3NuYXAnLCAwLjc1KTtcbiAgICAgICAgdGhpcy5mb2N1c1RpbWVyID0gMS4xNTtcbiAgICAgICAgLy8gU3RvcCBodWxsIHJvdGF0aW9uIGNsZWFubHkgZHVyaW5nIHNsb3ctbW8gZm9jdXMgc25hcFxuICAgICAgICB0aGlzLnBoeXMuaHVsbE9tZWdhID0gMDtcbiAgICAgICAgdGhpcy5waHlzLndoZWVsT21lZ2EgPSAwO1xuICAgICAgICB0aGlzLnBoeXMuZXh0ZXJuYWxNb21lbnR1bSA9IDA7XG4gICAgICAgIHRoaXMuc2hvd0FsZXJ0KGBUQVJHRVQgTE9DS0VEIC8vICR7YWN0aXZlVGFyZ2V0Lm5hbWV9YCwgZmFsc2UsIDEuMik7XG4gICAgICAgIHRoaXMuc2V0U2NyZWVuKCdmb2N1cycpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLndvcmxkLnVwZGF0ZSh0aGlzLnBoeXMsIGFjdGl2ZVRhcmdldCwgJ3BsYXlpbmcnLCBkdCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2ZvY3VzJykge1xuICAgICAgLy8gU2xvdy1tb3Rpb24gc25hcCB3aGlsZSBjYW1lcmEgc21vb3RobHkgZ2xpZGVzIGludG8gY2xvc2UtdXAgZXhvcGxhbmV0IGZvY3VzIHNob3QhXG4gICAgICBjb25zdCBzbG93RHQgPSBkdCAqIDAuMTg7XG4gICAgICB0aGlzLndvcmxkLnN5bmNEZWJyaXModGhpcy5kZWJyaXMsIHNsb3dEdCk7XG4gICAgICB0aGlzLndvcmxkLnVwZGF0ZSh0aGlzLnBoeXMsIGFjdGl2ZVRhcmdldCwgJ2ZvY3VzJywgZHQpO1xuICAgICAgdGhpcy5hdWRpby51cGRhdGVNb3RvcnMoMCwgZmFsc2UsIGZhbHNlKTtcbiAgICAgIHRoaXMuZm9jdXNUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmZvY3VzVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnNldFNjcmVlbignc3BlY3RyYScpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdzcGVjdHJhJykge1xuICAgICAgLy8gQWxsb3cga2V5Ym9hcmQgQS9EIG9yIExlZnQvUmlnaHQgdG8gdHVuZSB0aGUgc3BlY3Ryb21ldGVyIHNtb290aGx5XG4gICAgICBjb25zdCBtZXJnZWQgPSB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gICAgICBpZiAobWVyZ2VkLndoZWVsQ0NXKSB0aGlzLnVpLm51ZGdlU3BlY3RyYVR1bmVyKC0wLjU1ICogZHQpO1xuICAgICAgaWYgKG1lcmdlZC53aGVlbENXKSB0aGlzLnVpLm51ZGdlU3BlY3RyYVR1bmVyKDAuNTUgKiBkdCk7XG4gICAgICB0aGlzLndvcmxkLnVwZGF0ZSh0aGlzLnBoeXMsIGFjdGl2ZVRhcmdldCwgJ3NwZWN0cmEnLCBkdCk7XG4gICAgICB0aGlzLnVpLnJlbmRlclNwZWN0cmEoYWN0aXZlVGFyZ2V0LCBkdCk7XG4gICAgICB0aGlzLmF1ZGlvLnVwZGF0ZU1vdG9ycygwLCBmYWxzZSwgZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBVcGdyYWRlIG9yIEdhbWUgT3ZlciBzY3JlZW5cbiAgICAgIHRoaXMud29ybGQudXBkYXRlKHRoaXMucGh5cywgYWN0aXZlVGFyZ2V0LCAncGxheWluZycsIGR0ICogMC4yNSk7XG4gICAgICB0aGlzLmF1ZGlvLnVwZGF0ZU1vdG9ycygwLCBmYWxzZSwgZmFsc2UpO1xuICAgIH1cblxuICAgIGNvbnN0IHNlY3RvckNhdGFsb2dlZCA9IHRoaXMuZXhvcGxhbmV0cy5maWx0ZXIoKGUpID0+IGUuc2Nhbm5lZCkubGVuZ3RoO1xuICAgIHRoaXMudWkudXBkYXRlSHVkKFxuICAgICAgdGhpcy5waHlzLFxuICAgICAgYWN0aXZlVGFyZ2V0LFxuICAgICAgdGhpcy5zZWN0b3IsXG4gICAgICBzZWN0b3JDYXRhbG9nZWQsXG4gICAgICB0aGlzLmV4b3BsYW5ldHMubGVuZ3RoLFxuICAgICAgdGhpcy5yZXNlYXJjaFBvaW50cyxcbiAgICAgIHRoaXMubGl2ZXMsXG4gICAgICB0aGlzLm1heExpdmVzLFxuICAgICAgdGhpcy5hbGVydE1zZyxcbiAgICAgIHRoaXMuYWxlcnREYW5nZXJcbiAgICApO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGxvb3AgPSAobm93OiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gICAgdGhpcy50aW1lci51cGRhdGUobm93KTtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKHRoaXMudGltZXIuZ2V0RGVsdGEoKSwgMC4wNSk7XG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgfVxuICAgIHRoaXMud29ybGQucmVuZGVyKCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHdoZWVsUlBNID0gTWF0aC5yb3VuZCgodGhpcy5waHlzLndoZWVsT21lZ2EgKiA2MCkgLyAoTWF0aC5QSSAqIDIpKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHJlc2VhcmNoUG9pbnRzOiB0aGlzLnJlc2VhcmNoUG9pbnRzLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtYXhMaXZlczogdGhpcy5tYXhMaXZlcyxcbiAgICAgIHNlY3RvcjogdGhpcy5zZWN0b3IsXG4gICAgICBjYXRhbG9nZWRUb3RhbDogdGhpcy5jYXRhbG9nZWRUb3RhbCxcbiAgICAgIHNlY3RvckNhdGFsb2dlZDogdGhpcy5leG9wbGFuZXRzLmZpbHRlcigoZSkgPT4gZS5zY2FubmVkKS5sZW5ndGgsXG4gICAgICBzZWN0b3JUYXJnZXRDb3VudDogdGhpcy5leG9wbGFuZXRzLmxlbmd0aCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBodWxsQW5nbGU6IE51bWJlcih0aGlzLnBoeXMuaHVsbEFuZ2xlLnRvRml4ZWQoNCkpLFxuICAgICAgICBodWxsT21lZ2E6IE51bWJlcih0aGlzLnBoeXMuaHVsbE9tZWdhLnRvRml4ZWQoNCkpLFxuICAgICAgICB3aGVlbFJQTSxcbiAgICAgICAgbW9tZW50T2ZJbmVydGlhOiBOdW1iZXIodGhpcy5waHlzLm1vbWVudE9mSW5lcnRpYS50b0ZpeGVkKDMpKSxcbiAgICAgICAgd2luZ0V4dGVuc2lvbjogTnVtYmVyKHRoaXMucGh5cy53aW5nRXh0ZW5zaW9uLnRvRml4ZWQoMykpLFxuICAgICAgICBsb2NrUHJvZ3Jlc3M6IE51bWJlcih0aGlzLnBoeXMubG9ja1Byb2dyZXNzLnRvRml4ZWQoMykpLFxuICAgICAgICBnbGFyZUludGVuc2l0eTogTnVtYmVyKHRoaXMucGh5cy5nbGFyZUludGVuc2l0eS50b0ZpeGVkKDMpKSxcbiAgICAgIH0sXG4gICAgICB1cGdyYWRlczogeyAuLi50aGlzLnVwZ3JhZGVzIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgICBzY29yZTogMCxcbiAgICAgICAgcmVzZWFyY2hQb2ludHM6IDAsXG4gICAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgICBtYXhMaXZlczogdGhpcy5tYXhMaXZlcyxcbiAgICAgICAgc2VjdG9yOiAxLFxuICAgICAgICBjYXRhbG9nZWRUb3RhbDogMCxcbiAgICAgICAgc2VjdG9yQ2F0YWxvZ2VkOiAwLFxuICAgICAgICBzZWN0b3JUYXJnZXRDb3VudDogMSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgaHVsbEFuZ2xlOiAwLFxuICAgICAgICAgIGh1bGxPbWVnYTogMCxcbiAgICAgICAgICB3aGVlbFJQTTogMCxcbiAgICAgICAgICBtb21lbnRPZkluZXJ0aWE6IHRoaXMucGh5cy5tb21lbnRPZkluZXJ0aWEsXG4gICAgICAgICAgd2luZ0V4dGVuc2lvbjogdGhpcy5waHlzLndpbmdFeHRlbnNpb24sXG4gICAgICAgICAgbG9ja1Byb2dyZXNzOiAwLFxuICAgICAgICAgIGdsYXJlSW50ZW5zaXR5OiAwLFxuICAgICAgICB9LFxuICAgICAgICB1cGdyYWRlczogeyAuLi50aGlzLnVwZ3JhZGVzIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgYWltQXRDdXJyZW50VGFyZ2V0OiAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLmdldEN1cnJlbnRUYXJnZXQoKTtcbiAgICAgICAgaWYgKCF0KSByZXR1cm47XG4gICAgICAgIHRoaXMucGh5cy5odWxsQW5nbGUgPSB0LmFuZ2xlO1xuICAgICAgICB0aGlzLnBoeXMuaHVsbE9tZWdhID0gMDtcbiAgICAgICAgdGhpcy5waHlzLndoZWVsT21lZ2EgPSAwO1xuICAgICAgICB0aGlzLnBoeXMuZXh0ZXJuYWxNb21lbnR1bSA9IDA7XG4gICAgICAgIHRoaXMucGh5cy5nbGFyZUludGVuc2l0eSA9IDA7XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgY29tcGxldGVDdXJyZW50U3BlY3RyYTogKCkgPT4ge1xuICAgICAgICBjb25zdCB0ID0gdGhpcy5nZXRDdXJyZW50VGFyZ2V0KCk7XG4gICAgICAgIGlmICghdCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3NwZWN0cmEnKSByZXR1cm47XG4gICAgICAgIGZvciAoY29uc3QgYmFuZCBvZiB0LmNoZW1pY2Fscykge1xuICAgICAgICAgIGlmICghYmFuZC5jYXB0dXJlZCkge1xuICAgICAgICAgICAgdGhpcy5oYW5kbGVTcGVjdHJhQ2FwdHVyZShiYW5kLnBvc2l0aW9uKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGNhbmNlbEFuaW1hdGlvbkZyYW1lKHRoaXMucmFmSWQpO1xuICAgIHRoaXMud29ybGQuZGlzcG9zZSgpO1xuICB9XG59XG5cbm5ldyBHeXJvc2NvcGVHYW1lKCk7XG4iLCAidHlwZSBTZnhOYW1lID1cbiAgfCAndWlfY2xpY2snXG4gIHwgJ2xvY2tfY2hpbWUnXG4gIHwgJ3Nsb3dtb19zbmFwJ1xuICB8ICdzY2FuX2hpdCdcbiAgfCAnc2Nhbl9taXNzJ1xuICB8ICdzY2FuX2NvbXBsZXRlJ1xuICB8ICdkZWJyaXNfaGl0J1xuICB8ICdnbGFyZV9hbGVydCdcbiAgfCAndXBncmFkZV9idXknO1xuXG5jb25zdCBTRlhfRklMRVM6IFJlY29yZDxTZnhOYW1lLCBzdHJpbmc+ID0ge1xuICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICBsb2NrX2NoaW1lOiAnYXNzZXRzL2F1ZGlvL2xvY2tfY2hpbWUud2F2JyxcbiAgc2xvd21vX3NuYXA6ICdhc3NldHMvYXVkaW8vc2xvd21vX3NuYXAud2F2JyxcbiAgc2Nhbl9oaXQ6ICdhc3NldHMvYXVkaW8vc2Nhbl9oaXQud2F2JyxcbiAgc2Nhbl9taXNzOiAnYXNzZXRzL2F1ZGlvL3NjYW5fbWlzcy53YXYnLFxuICBzY2FuX2NvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL3NjYW5fY29tcGxldGUud2F2JyxcbiAgZGVicmlzX2hpdDogJ2Fzc2V0cy9hdWRpby9kZWJyaXNfaGl0LndhdicsXG4gIGdsYXJlX2FsZXJ0OiAnYXNzZXRzL2F1ZGlvL2dsYXJlX2FsZXJ0LndhdicsXG4gIHVwZ3JhZGVfYnV5OiAnYXNzZXRzL2F1ZGlvL3VwZ3JhZGVfYnV5LndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9FbmdpbmUge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4TmFtZSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgLy8gQ29udGludW91cyBzeW50aGVzaXplZCBtZWNoYW5pY2FsIGF1ZGlvIG5vZGVzXG4gIHByaXZhdGUgd2hlZWxPc2M6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgd2hlZWxHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdpbmdPc2M6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgd2luZ0dhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdEdsYXJlQWxlcnRUaW1lID0gMDtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGU7XG4gICAgaWYgKHRoaXMuYmdtRWwpIHtcbiAgICAgIHRoaXMuYmdtRWwubXV0ZWQgPSBtdXRlO1xuICAgIH1cbiAgICBpZiAodGhpcy53aGVlbEdhaW4gJiYgdGhpcy5jdHgpIHtcbiAgICAgIHRoaXMud2hlZWxHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAsIHRoaXMuY3R4LmN1cnJlbnRUaW1lLCAwLjA0KTtcbiAgICB9XG4gICAgaWYgKHRoaXMud2luZ0dhaW4gJiYgdGhpcy5jdHgpIHtcbiAgICAgIHRoaXMud2luZ0dhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMCwgdGhpcy5jdHguY3VycmVudFRpbWUsIDAuMDQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYmdtRWwgJiYgdGhpcy5iZ21FbC5wYXVzZWQgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgdGhpcy5zZXR1cENvbnRpbnVvdXNNb3RvcnMoKTtcbiAgICAgIHRoaXMucHJlbG9hZFNmeCgpO1xuICAgIH1cblxuICAgIGNvbnN0IGJnbSA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2FtYmllbnRfc3BhY2UubXAzJyk7XG4gICAgYmdtLmxvb3AgPSB0cnVlO1xuICAgIGJnbS52b2x1bWUgPSAwLjI4O1xuICAgIGJnbS5tdXRlZCA9IHRoaXMubXV0ZWQ7XG4gICAgdGhpcy5iZ21FbCA9IGJnbTtcbiAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgIGJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBDb250aW51b3VzTW90b3JzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIFJlYWN0aW9uIHdoZWVsIGh1bSAoc21vb3RoIHNpbmUgKyBzdWJ0bGUgdHJpYW5nbGUgdGhyb3VnaCBsb3dwYXNzKVxuICAgIGNvbnN0IHdGaWx0ZXIgPSB0aGlzLmN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICB3RmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgd0ZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDIwLCBub3cpO1xuXG4gICAgY29uc3Qgd0dhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgd0dhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLCBub3cpO1xuXG4gICAgY29uc3Qgd09zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICB3T3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIHdPc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDk1LCBub3cpO1xuXG4gICAgd09zYy5jb25uZWN0KHdGaWx0ZXIpO1xuICAgIHdGaWx0ZXIuY29ubmVjdCh3R2Fpbik7XG4gICAgd0dhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgd09zYy5zdGFydChub3cpO1xuXG4gICAgdGhpcy53aGVlbE9zYyA9IHdPc2M7XG4gICAgdGhpcy53aGVlbEdhaW4gPSB3R2FpbjtcblxuICAgIC8vIFdpbmcgYWN0dWF0b3Igc2Vydm8gd2hpclxuICAgIGNvbnN0IGFGaWx0ZXIgPSB0aGlzLmN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBhRmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGFGaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDM0MCwgbm93KTtcbiAgICBhRmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMi41LCBub3cpO1xuXG4gICAgY29uc3QgYUdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgYUdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLCBub3cpO1xuXG4gICAgY29uc3QgYU9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBhT3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIGFPc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE2MCwgbm93KTtcblxuICAgIGFPc2MuY29ubmVjdChhRmlsdGVyKTtcbiAgICBhRmlsdGVyLmNvbm5lY3QoYUdhaW4pO1xuICAgIGFHYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgIGFPc2Muc3RhcnQobm93KTtcblxuICAgIHRoaXMud2luZ09zYyA9IGFPc2M7XG4gICAgdGhpcy53aW5nR2FpbiA9IGFHYWluO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkU2Z4KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBmb3IgKGNvbnN0IFtuYW1lLCB1cmxdIG9mIE9iamVjdC5lbnRyaWVzKFNGWF9GSUxFUykgYXMgW1NmeE5hbWUsIHN0cmluZ11bXSkge1xuICAgICAgZmV0Y2godXJsKVxuICAgICAgICAudGhlbigocikgPT4gKHIub2sgPyByLmFycmF5QnVmZmVyKCkgOiBudWxsKSlcbiAgICAgICAgLnRoZW4oKGFiKSA9PiAoYWIgPyBjdHguZGVjb2RlQXVkaW9EYXRhKGFiKSA6IG51bGwpKVxuICAgICAgICAudGhlbigoYnVmKSA9PiB7XG4gICAgICAgICAgaWYgKGJ1ZikgdGhpcy5idWZmZXJzLnNldChuYW1lLCBidWYpO1xuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KG5hbWU6IFNmeE5hbWUsIHZvbHVtZSA9IDAuNjUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBpZiAobmFtZSA9PT0gJ2dsYXJlX2FsZXJ0Jykge1xuICAgICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICBpZiAobm93IC0gdGhpcy5sYXN0R2xhcmVBbGVydFRpbWUgPCAxMTAwKSByZXR1cm47XG4gICAgICB0aGlzLmxhc3RHbGFyZUFsZXJ0VGltZSA9IG5vdztcbiAgICB9XG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldChuYW1lKTtcbiAgICBpZiAoIWJ1ZikgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzcmMgPSB0aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNyYy5idWZmZXIgPSBidWY7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdm9sdW1lO1xuICAgICAgc3JjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgc3JjLnN0YXJ0KCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gc2NoZWR1bGluZyBlcnJvcnMgd2hlbiB0YWIgaXMgYmFja2dyb3VuZGVkXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZU1vdG9ycyh3aGVlbE5vcm1TcGVlZDogbnVtYmVyLCB3aW5nTW92aW5nOiBib29sZWFuLCBhY3RpdmVHYW1lcGxheTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHggfHwgIXRoaXMud2hlZWxPc2MgfHwgIXRoaXMud2hlZWxHYWluIHx8ICF0aGlzLndpbmdPc2MgfHwgIXRoaXMud2luZ0dhaW4pIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhYWN0aXZlR2FtZXBsYXkpIHtcbiAgICAgIHRoaXMud2hlZWxHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAsIG5vdywgMC4wNik7XG4gICAgICB0aGlzLndpbmdHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAsIG5vdywgMC4wNik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWluKDEsIE1hdGguYWJzKHdoZWVsTm9ybVNwZWVkKSk7XG4gICAgY29uc3QgdGFyZ2V0RnJlcSA9IDg1ICsgY2xhbXBlZCAqIDI0MDtcbiAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcGVkID4gMC4wMyA/IDAuMDE1ICsgY2xhbXBlZCAqIDAuMDQ1IDogMDtcbiAgICB0aGlzLndoZWVsT3NjLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUodGFyZ2V0RnJlcSwgbm93LCAwLjA1KTtcbiAgICB0aGlzLndoZWVsR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXRWb2wsIG5vdywgMC4wNik7XG5cbiAgICB0aGlzLndpbmdPc2MuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSh3aW5nTW92aW5nID8gMjEwIDogMTQwLCBub3csIDAuMDUpO1xuICAgIHRoaXMud2luZ0dhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUod2luZ01vdmluZyA/IDAuMDM1IDogMCwgbm93LCAwLjA1KTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQ2hlbWljYWxCYW5kLFxuICBEZWJyaXNPYmplY3QsXG4gIEV4b3BsYW5ldFNwZWMsXG4gIElucHV0U3RhdGUsXG4gIFBoeXNpY3NTdGF0ZSxcbiAgVXBncmFkZUxldmVscyxcbn0gZnJvbSAnLi90eXBlcy5qcyc7XG5cbmV4cG9ydCBjb25zdCBJX1dIRUVMID0gMC40NTsgLy8ga2cqbV4yIGludGVybmFsIHJlYWN0aW9uIHdoZWVsIGluZXJ0aWFcbmV4cG9ydCBjb25zdCBJX0hVTExfTUlOID0gMS4xNTsgLy8ga2cqbV4yIHdoZW4gd2luZ3MgZnVsbHkgcmV0cmFjdGVkXG5leHBvcnQgY29uc3QgSV9IVUxMX01BWCA9IDUuNDA7IC8vIGtnKm1eMiB3aGVuIHdpbmdzIGZ1bGx5IGV4dGVuZGVkXG5leHBvcnQgY29uc3QgT1JCSVRfUkFESVVTID0gMTEuMjsgLy8gd29ybGQgdW5pdHMgZm9yIGV4b3BsYW5ldHMgKGZpdHMgZnVsbCAzNjBcdTAwQjAgcmluZyBpbiBmcmFtZSlcbmV4cG9ydCBjb25zdCBMT0NLX0FOR0xFX1RPTEVSQU5DRSA9IDAuMTE1OyAvLyB+Ni42IGRlZ3JlZXNcbmV4cG9ydCBjb25zdCBMT0NLX0RVUkFUSU9OID0gMS42NTsgLy8gc2Vjb25kcyBvZiBzdGVhZHkgYWxpZ25tZW50IHRvIGxvY2tcblxuY29uc3QgRVhPUExBTkVUX0NBVEFMT0cgPSBbXG4gIHsgbmFtZTogJ0tFUExFUi00NDJiJywgY2xhc3NpZmljYXRpb246ICdTVVBFUi1FQVJUSCcsIGNvbG9yQTogJyMxZDdhYTgnLCBjb2xvckI6ICcjNmJlM2M4JywgYXRtbzogJyM0YmU4ZmYnLCByaW5nOiBmYWxzZSB9LFxuICB7IG5hbWU6ICdUUkFQUElTVC0xZScsIGNsYXNzaWZpY2F0aW9uOiAnVEVNUEVSQVRFIFJPQ0tZJywgY29sb3JBOiAnIzNiNmE5YycsIGNvbG9yQjogJyNjOGE5NzgnLCBhdG1vOiAnIzdhZDhmZicsIHJpbmc6IGZhbHNlIH0sXG4gIHsgbmFtZTogJ0hEIDE4OTczM2InLCBjbGFzc2lmaWNhdGlvbjogJ0NPQkFMVCBHQVMgR0lBTlQnLCBjb2xvckE6ICcjMTAzNTgyJywgY29sb3JCOiAnIzQ4YTRmZicsIGF0bW86ICcjMzhiNmZmJywgcmluZzogdHJ1ZSB9LFxuICB7IG5hbWU6ICdQUk9YSU1BIENFTiBiJywgY2xhc3NpZmljYXRpb246ICdBUklEIFRFUlJFU1RSSUFMJywgY29sb3JBOiAnI2E4NGQyYycsIGNvbG9yQjogJyNlOGE0NWMnLCBhdG1vOiAnI2ZmYWU2NicsIHJpbmc6IGZhbHNlIH0sXG4gIHsgbmFtZTogJ0syLTE4YicsIGNsYXNzaWZpY2F0aW9uOiAnSFlDRUFOIFdPUkxEJywgY29sb3JBOiAnIzE0NTg2ZScsIGNvbG9yQjogJyM0Y2Q4ZDAnLCBhdG1vOiAnIzU2ZjVlOCcsIHJpbmc6IHRydWUgfSxcbiAgeyBuYW1lOiAnR0xJRVNFIDY2N0NjJywgY2xhc3NpZmljYXRpb246ICdDUklNU09OIFNVUEVSLUVBUlRIJywgY29sb3JBOiAnIzhlMmIzOCcsIGNvbG9yQjogJyNlMDdhNWYnLCBhdG1vOiAnI2ZmODU3YScsIHJpbmc6IGZhbHNlIH0sXG4gIHsgbmFtZTogJzU1IENBTkNSSSBlJywgY2xhc3NpZmljYXRpb246ICdMQVZBIENBUkJPTiBXT1JMRCcsIGNvbG9yQTogJyM0YTFiMTYnLCBjb2xvckI6ICcjZmY2ZTI2JywgYXRtbzogJyNmZjhhM2QnLCByaW5nOiBmYWxzZSB9LFxuICB7IG5hbWU6ICdXQVNQLTM5YicsIGNsYXNzaWZpY2F0aW9uOiAnUklOR0VEIEhPVCBTQVRVUk4nLCBjb2xvckE6ICcjN2Q1YTNiJywgY29sb3JCOiAnI2U2YzM4NScsIGF0bW86ICcjZmZkNjhhJywgcmluZzogdHJ1ZSB9LFxuXTtcblxuY29uc3QgQ0hFTUlDQUxfUE9PTCA9IFtcbiAgeyBmb3JtdWxhOiAnSDJPJywgbGFiZWw6ICdXYXRlciBWYXBvcicgfSxcbiAgeyBmb3JtdWxhOiAnQ0g0JywgbGFiZWw6ICdNZXRoYW5lJyB9LFxuICB7IGZvcm11bGE6ICdPMicsIGxhYmVsOiAnTW9sZWN1bGFyIE94eWdlbicgfSxcbiAgeyBmb3JtdWxhOiAnQ08yJywgbGFiZWw6ICdDYXJib24gRGlveGlkZScgfSxcbiAgeyBmb3JtdWxhOiAnTmEnLCBsYWJlbDogJ1NvZGl1bSBELUxpbmUnIH0sXG4gIHsgZm9ybXVsYTogJ1NPMicsIGxhYmVsOiAnU3VsZnVyIERpb3hpZGUnIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gd3JhcEFuZ2xlKGE6IG51bWJlcik6IG51bWJlciB7XG4gIGxldCByID0gKGEgKyBNYXRoLlBJKSAlIChNYXRoLlBJICogMik7XG4gIGlmIChyIDwgMCkgciArPSBNYXRoLlBJICogMjtcbiAgcmV0dXJuIHIgLSBNYXRoLlBJO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUh1bGxJbmVydGlhKHdpbmdFeHRlbnNpb246IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHcgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB3aW5nRXh0ZW5zaW9uKSk7XG4gIC8vIE1vbWVudCBvZiBpbmVydGlhIHNjYWxlcyBxdWFkcmF0aWNhbGx5IHdpdGggcmFkaWFsIG1hc3MgZXh0ZW5zaW9uIChJID0gSTAgKyAyKm0qcl4yKVxuICByZXR1cm4gSV9IVUxMX01JTiArIChJX0hVTExfTUFYIC0gSV9IVUxMX01JTikgKiB3ICogdztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUluaXRpYWxQaHlzaWNzKCk6IFBoeXNpY3NTdGF0ZSB7XG4gIGNvbnN0IHdpbmdFeHRlbnNpb24gPSAwLjU7XG4gIHJldHVybiB7XG4gICAgaHVsbEFuZ2xlOiAwLFxuICAgIGh1bGxPbWVnYTogMCxcbiAgICB3aGVlbEFuZ2xlOiAwLFxuICAgIHdoZWVsT21lZ2E6IDAsXG4gICAgd2luZ0V4dGVuc2lvbixcbiAgICBtb21lbnRPZkluZXJ0aWE6IGNvbXB1dGVIdWxsSW5lcnRpYSh3aW5nRXh0ZW5zaW9uKSxcbiAgICB0b3RhbEFuZ3VsYXJNb21lbnR1bTogMCxcbiAgICBleHRlcm5hbE1vbWVudHVtOiAwLFxuICAgIGdsYXJlSW50ZW5zaXR5OiAwLFxuICAgIHN1bkFuZ2xlOiBNYXRoLlBJICogMC43OCxcbiAgICBzdW5Db25lSGFsZkFuZ2xlOiAwLjQyLFxuICAgIGxvY2tQcm9ncmVzczogMCxcbiAgICBpc0FsaWduZWQ6IGZhbHNlLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVTZWN0b3JFeG9wbGFuZXRzKHNlY3RvcjogbnVtYmVyLCBzdW5BbmdsZTogbnVtYmVyKTogRXhvcGxhbmV0U3BlY1tdIHtcbiAgY29uc3QgY291bnQgPSBNYXRoLm1pbig0LCAxICsgTWF0aC5mbG9vcigoc2VjdG9yICsgMSkgLyAyKSk7XG4gIGNvbnN0IHNwZWNzOiBFeG9wbGFuZXRTcGVjW10gPSBbXTtcbiAgY29uc3QgdXNlZEFuZ2xlczogbnVtYmVyW10gPSBbXTtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICBjb25zdCB0ZW1wbGF0ZSA9IEVYT1BMQU5FVF9DQVRBTE9HWyhzZWN0b3IgKiAzICsgaSkgJSBFWE9QTEFORVRfQ0FUQUxPRy5sZW5ndGhdO1xuICAgIC8vIFBpY2sgYW4gYW5nbGUgd2VsbCBjbGVhciBvZiB0aGUgc3VuIGdsYXJlIGNvbmUgYW5kIG90aGVyIHBsYW5ldHNcbiAgICBsZXQgYW5nbGUgPSB3cmFwQW5nbGUoc3VuQW5nbGUgKyBNYXRoLlBJICsgKGkgLSAoY291bnQgLSAxKSAvIDIpICogMS4xNSArICgoc2VjdG9yICogMC40NykgJSAwLjYpIC0gMC4zKTtcbiAgICBmb3IgKGxldCB0cmllcyA9IDA7IHRyaWVzIDwgMTI7IHRyaWVzKyspIHtcbiAgICAgIGNvbnN0IHN1bkRpZmYgPSBNYXRoLmFicyh3cmFwQW5nbGUoYW5nbGUgLSBzdW5BbmdsZSkpO1xuICAgICAgY29uc3QgdG9vQ2xvc2UgPSB1c2VkQW5nbGVzLnNvbWUoKGEpID0+IE1hdGguYWJzKHdyYXBBbmdsZShhbmdsZSAtIGEpKSA8IDAuNzIpO1xuICAgICAgaWYgKHN1bkRpZmYgPiAwLjc4ICYmICF0b29DbG9zZSkgYnJlYWs7XG4gICAgICBhbmdsZSA9IHdyYXBBbmdsZShhbmdsZSArIDAuNTUpO1xuICAgIH1cbiAgICB1c2VkQW5nbGVzLnB1c2goYW5nbGUpO1xuXG4gICAgLy8gMyBkaXN0aW5jdCBhYnNvcnB0aW9uIGJhbmRzIHNwYWNlZCBhbG9uZyAwLjE0Li4wLjg2XG4gICAgY29uc3QgYmFuZHM6IENoZW1pY2FsQmFuZFtdID0gW107XG4gICAgY29uc3QgYmFzZU9mZnNldHMgPSBbMC4yMiwgMC41MSwgMC43OV07XG4gICAgZm9yIChsZXQgYiA9IDA7IGIgPCAzOyBiKyspIHtcbiAgICAgIGNvbnN0IGNoZW0gPSBDSEVNSUNBTF9QT09MWyhzZWN0b3IgKyBpICogMiArIGIpICUgQ0hFTUlDQUxfUE9PTC5sZW5ndGhdO1xuICAgICAgY29uc3Qgaml0dGVyID0gKCgoc2VjdG9yICogMTcgKyBpICogMTEgKyBiICogMjMpICUgMTMpIC0gNikgKiAwLjAxMjtcbiAgICAgIGJhbmRzLnB1c2goe1xuICAgICAgICBmb3JtdWxhOiBjaGVtLmZvcm11bGEsXG4gICAgICAgIGxhYmVsOiBjaGVtLmxhYmVsLFxuICAgICAgICBwb3NpdGlvbjogTWF0aC5tYXgoMC4xMiwgTWF0aC5taW4oMC44OCwgYmFzZU9mZnNldHNbYl0gKyBqaXR0ZXIpKSxcbiAgICAgICAgY2FwdHVyZWQ6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgc3BlY3MucHVzaCh7XG4gICAgICBpZDogYHMke3NlY3Rvcn1fcCR7aX1gLFxuICAgICAgbmFtZTogdGVtcGxhdGUubmFtZSxcbiAgICAgIGNsYXNzaWZpY2F0aW9uOiB0ZW1wbGF0ZS5jbGFzc2lmaWNhdGlvbixcbiAgICAgIGFuZ2xlLFxuICAgICAgb3JiaXRSYWRpdXM6IE9SQklUX1JBRElVUyxcbiAgICAgIHJhZGl1czogMS4wNSArIChpICUgMikgKiAwLjIyLFxuICAgICAgY29sb3JBOiB0ZW1wbGF0ZS5jb2xvckEsXG4gICAgICBjb2xvckI6IHRlbXBsYXRlLmNvbG9yQixcbiAgICAgIGF0bW9zcGhlcmVDb2xvcjogdGVtcGxhdGUuYXRtbyxcbiAgICAgIGhhc1Jpbmc6IHRlbXBsYXRlLnJpbmcsXG4gICAgICBjaGVtaWNhbHM6IGJhbmRzLFxuICAgICAgc2Nhbm5lZDogZmFsc2UsXG4gICAgfSk7XG4gIH1cbiAgcmV0dXJuIHNwZWNzO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFN0ZXBSZXN1bHQge1xuICBsb2NrSnVzdENvbXBsZXRlZDogYm9vbGVhbjtcbiAgZGVicmlzSGl0OiBib29sZWFuO1xuICBnbGFyZVdhcm5pbmc6IGJvb2xlYW47XG4gIHdpbmdNb3Zpbmc6IGJvb2xlYW47XG4gIHdoZWVsTm9ybVNwZWVkOiBudW1iZXI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzdGVwUGh5c2ljcyhcbiAgcGh5czogUGh5c2ljc1N0YXRlLFxuICBpbnB1dDogSW5wdXRTdGF0ZSxcbiAgdXBncmFkZXM6IFVwZ3JhZGVMZXZlbHMsXG4gIGFjdGl2ZVRhcmdldDogRXhvcGxhbmV0U3BlYyB8IG51bGwsXG4gIGRlYnJpc0xpc3Q6IERlYnJpc09iamVjdFtdLFxuICBkdDogbnVtYmVyXG4pOiBTdGVwUmVzdWx0IHtcbiAgLy8gVXBncmFkZSBtdWx0aXBsaWVyc1xuICBjb25zdCB3aGVlbFRvcnF1ZSA9IDguNSArICh1cGdyYWRlcy5neXJvIC0gMSkgKiAzLjI7IC8vIHJhZC9zXjIgb24gd2hlZWxcbiAgY29uc3QgbWF4V2hlZWxPbWVnYSA9IDI0LjAgKyAodXBncmFkZXMuZ3lybyAtIDEpICogNy41OyAvLyByYWQvc1xuICBjb25zdCB3aW5nU3BlZWQgPSAwLjcyICsgKHVwZ3JhZGVzLmFjdHVhdG9ycyAtIDEpICogMC4yNjsgLy8gdW5pdHMvc1xuICBjb25zdCBzdW5IYWxmQW5nbGUgPSBNYXRoLm1heCgwLjIwLCAwLjQyIC0gKHVwZ3JhZGVzLnNoaWVsZCAtIDEpICogMC4wNjUpO1xuICBwaHlzLnN1bkNvbmVIYWxmQW5nbGUgPSBzdW5IYWxmQW5nbGU7XG5cbiAgLy8gMS4gVXBkYXRlIHNvbGFyIHdpbmcgZXh0ZW5zaW9uIC0+IGNoYW5nZXMgTW9tZW50IG9mIEluZXJ0aWEgSVxuICBsZXQgd2luZ0RlbHRhID0gMDtcbiAgaWYgKGlucHV0LndpbmdSZXRyYWN0KSB3aW5nRGVsdGEgLT0gd2luZ1NwZWVkICogZHQ7XG4gIGlmIChpbnB1dC53aW5nRXh0ZW5kKSB3aW5nRGVsdGEgKz0gd2luZ1NwZWVkICogZHQ7XG4gIGNvbnN0IHByZXZXaW5nID0gcGh5cy53aW5nRXh0ZW5zaW9uO1xuICBwaHlzLndpbmdFeHRlbnNpb24gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBwaHlzLndpbmdFeHRlbnNpb24gKyB3aW5nRGVsdGEpKTtcbiAgY29uc3Qgd2luZ01vdmluZyA9IE1hdGguYWJzKHBoeXMud2luZ0V4dGVuc2lvbiAtIHByZXZXaW5nKSA+IDFlLTQ7XG4gIHBoeXMubW9tZW50T2ZJbmVydGlhID0gY29tcHV0ZUh1bGxJbmVydGlhKHBoeXMud2luZ0V4dGVuc2lvbik7XG5cbiAgLy8gMi4gUmVhY3Rpb24gd2hlZWwgbW90b3IgdG9ycXVlIChpbnRlcm5hbCB0b3JxdWUgY29uc2VydmVzIExfdG90YWwhKVxuICAvLyBTcGlubmluZyB3aGVlbCBDVyAoK3doZWVsT21lZ2EpIHJvdGF0ZXMgaHVsbCBDQ1cgKC1odWxsT21lZ2EpXG4gIGxldCB3aGVlbEFjY2VsID0gMDtcbiAgaWYgKGlucHV0LndoZWVsQ1cpIHdoZWVsQWNjZWwgKz0gd2hlZWxUb3JxdWU7XG4gIGlmIChpbnB1dC53aGVlbENDVykgd2hlZWxBY2NlbCAtPSB3aGVlbFRvcnF1ZTtcblxuICBpZiAoaW5wdXQuYnJha2UpIHtcbiAgICAvLyBBY3RpdmUgYXR0aXR1ZGUgc3RhYmlsaXphdGlvbiBkcml2ZXMgaHVsbE9tZWdhIC0+IDAgdXNpbmcgcmVhY3Rpb24gd2hlZWwgY291bnRlci10b3JxdWVcbiAgICBjb25zdCBkZXNpcmVkV2hlZWxPbWVnYSA9IHBoeXMuZXh0ZXJuYWxNb21lbnR1bSAvIElfV0hFRUw7XG4gICAgY29uc3QgZGlmZiA9IGRlc2lyZWRXaGVlbE9tZWdhIC0gcGh5cy53aGVlbE9tZWdhO1xuICAgIGNvbnN0IGJyYWtlVG9ycXVlID0gd2hlZWxUb3JxdWUgKiAxLjQ1O1xuICAgIGlmIChNYXRoLmFicyhkaWZmKSA8PSBicmFrZVRvcnF1ZSAqIGR0KSB7XG4gICAgICBwaHlzLndoZWVsT21lZ2EgPSBkZXNpcmVkV2hlZWxPbWVnYTtcbiAgICB9IGVsc2Uge1xuICAgICAgcGh5cy53aGVlbE9tZWdhICs9IE1hdGguc2lnbihkaWZmKSAqIGJyYWtlVG9ycXVlICogZHQ7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIHBoeXMud2hlZWxPbWVnYSArPSB3aGVlbEFjY2VsICogZHQ7XG4gIH1cblxuICAvLyBDbGFtcCByZWFjdGlvbiB3aGVlbCBSUE1cbiAgcGh5cy53aGVlbE9tZWdhID0gTWF0aC5tYXgoLW1heFdoZWVsT21lZ2EsIE1hdGgubWluKG1heFdoZWVsT21lZ2EsIHBoeXMud2hlZWxPbWVnYSkpO1xuXG4gIC8vIEdlbnRsZSBtYWduZXRvcnF1ZXIgYmxlZWQgb2YgYW55IGV4dGVybmFsIGRlYnJpcyBpbXB1bHNlIHNvIGNyYWZ0IHJlbWFpbnMgY29udHJvbGxhYmxlXG4gIGlmIChNYXRoLmFicyhwaHlzLmV4dGVybmFsTW9tZW50dW0pID4gMWUtNCkge1xuICAgIHBoeXMuZXh0ZXJuYWxNb21lbnR1bSAqPSBNYXRoLmV4cCgtMC40NSAqIGR0KTtcbiAgfSBlbHNlIHtcbiAgICBwaHlzLmV4dGVybmFsTW9tZW50dW0gPSAwO1xuICB9XG5cbiAgLy8gMy4gQ29uc2VydmF0aW9uIG9mIEFuZ3VsYXIgTW9tZW50dW06XG4gIC8vIExfdG90YWwgPSBJX2h1bGwgKiBvbWVnYV9odWxsICsgSV93aGVlbCAqIG9tZWdhX3doZWVsID0gZXh0ZXJuYWxNb21lbnR1bVxuICAvLyA9PiBvbWVnYV9odWxsID0gKGV4dGVybmFsTW9tZW50dW0gLSBJX3doZWVsICogb21lZ2Ffd2hlZWwpIC8gSV9odWxsXG4gIC8vIE5vdGljZTogd2hlbiB3aW5ncyByZXRyYWN0LCBJX2h1bGwgZHJvcHMgLT4gfG9tZWdhX2h1bGx8IGltbWVkaWF0ZWx5IHJpc2VzIChJMSp3MSA9IEkyKncyKSFcbiAgcGh5cy50b3RhbEFuZ3VsYXJNb21lbnR1bSA9IHBoeXMuZXh0ZXJuYWxNb21lbnR1bTtcbiAgcGh5cy5odWxsT21lZ2EgPSAocGh5cy5leHRlcm5hbE1vbWVudHVtIC0gSV9XSEVFTCAqIHBoeXMud2hlZWxPbWVnYSkgLyBwaHlzLm1vbWVudE9mSW5lcnRpYTtcblxuICAvLyBJbnRlZ3JhdGUgYW5nbGVzXG4gIHBoeXMuaHVsbEFuZ2xlID0gd3JhcEFuZ2xlKHBoeXMuaHVsbEFuZ2xlICsgcGh5cy5odWxsT21lZ2EgKiBkdCk7XG4gIHBoeXMud2hlZWxBbmdsZSArPSBwaHlzLndoZWVsT21lZ2EgKiBkdDtcblxuICAvLyA0LiBTb2xhciBHbGFyZSBjaGVja1xuICBjb25zdCBhbmdsZVRvU3VuID0gTWF0aC5hYnMod3JhcEFuZ2xlKHBoeXMuaHVsbEFuZ2xlIC0gcGh5cy5zdW5BbmdsZSkpO1xuICBjb25zdCBpbkdsYXJlID0gYW5nbGVUb1N1biA8IHN1bkhhbGZBbmdsZTtcbiAgY29uc3QgcmVjb3ZlcnlSYXRlID0gMS40ICsgKHVwZ3JhZGVzLnNoaWVsZCAtIDEpICogMC40NTtcbiAgaWYgKGluR2xhcmUpIHtcbiAgICBjb25zdCBkZXB0aCA9IDEgLSBhbmdsZVRvU3VuIC8gc3VuSGFsZkFuZ2xlO1xuICAgIHBoeXMuZ2xhcmVJbnRlbnNpdHkgPSBNYXRoLm1pbigxLCBwaHlzLmdsYXJlSW50ZW5zaXR5ICsgKDEuMjUgKyBkZXB0aCAqIDEuNCkgKiBkdCk7XG4gIH0gZWxzZSB7XG4gICAgcGh5cy5nbGFyZUludGVuc2l0eSA9IE1hdGgubWF4KDAsIHBoeXMuZ2xhcmVJbnRlbnNpdHkgLSByZWNvdmVyeVJhdGUgKiBkdCk7XG4gIH1cblxuICAvLyA1LiBUYXJnZXQgQWxpZ25tZW50ICYgTG9jay1PbiBSaW5nXG4gIGxldCBsb2NrSnVzdENvbXBsZXRlZCA9IGZhbHNlO1xuICBpZiAoYWN0aXZlVGFyZ2V0ICYmICFhY3RpdmVUYXJnZXQuc2Nhbm5lZCkge1xuICAgIGNvbnN0IGVyciA9IE1hdGguYWJzKHdyYXBBbmdsZShwaHlzLmh1bGxBbmdsZSAtIGFjdGl2ZVRhcmdldC5hbmdsZSkpO1xuICAgIGNvbnN0IGJsaW5kZWQgPSBwaHlzLmdsYXJlSW50ZW5zaXR5ID4gMC41NTtcbiAgICBwaHlzLmlzQWxpZ25lZCA9IGVyciA8PSBMT0NLX0FOR0xFX1RPTEVSQU5DRSAmJiAhYmxpbmRlZDtcbiAgICBpZiAocGh5cy5pc0FsaWduZWQpIHtcbiAgICAgIC8vIEdlbnRsZSBtYWduZXRpYyBtaWNyby1kYW1waW5nIG9ubHkgd2hlbiB2ZXJ5IGNsb3NlICYgc2xvdyB0byBtYWtlIGZpbmFsIGxvY2sgZmVlbCBjcmlzcFxuICAgICAgcGh5cy5sb2NrUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCBwaHlzLmxvY2tQcm9ncmVzcyArIGR0IC8gTE9DS19EVVJBVElPTik7XG4gICAgICBpZiAocGh5cy5sb2NrUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICBsb2NrSnVzdENvbXBsZXRlZCA9IHRydWU7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHBoeXMubG9ja1Byb2dyZXNzID0gTWF0aC5tYXgoMCwgcGh5cy5sb2NrUHJvZ3Jlc3MgLSBkdCAqIDAuNjUpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBwaHlzLmlzQWxpZ25lZCA9IGZhbHNlO1xuICAgIHBoeXMubG9ja1Byb2dyZXNzID0gMDtcbiAgfVxuXG4gIC8vIDYuIE9yYml0YWwgRGVicmlzIG1vdGlvbiAmIHdpbmctc3BhbiBjb2xsaXNpb24gY2hlY2tcbiAgbGV0IGRlYnJpc0hpdCA9IGZhbHNlO1xuICAvLyBQaHlzaWNhbCB3aW5nIGhhbGYtc3BhbiBzaHJpbmtzIHdoZW4gcmV0cmFjdGVkIVxuICAvLyBIdWxsIGNvcmUgcmFkaXVzID0gMS4yNTsgZnVsbCBleHRlbmRlZCB3aW5nIHRpcCByZWFjaGVzIH4zLjQ1IGFsb25nIGxvY2FsIFggYXhpcy5cbiAgY29uc3Qgd2luZ0hhbGZTcGFuID0gMS4zNSArIHBoeXMud2luZ0V4dGVuc2lvbiAqIDIuMTU7XG4gIGNvbnN0IGNvc0ggPSBNYXRoLmNvcyhwaHlzLmh1bGxBbmdsZSk7XG4gIGNvbnN0IHNpbkggPSBNYXRoLnNpbihwaHlzLmh1bGxBbmdsZSk7XG5cbiAgZm9yIChjb25zdCBkIG9mIGRlYnJpc0xpc3QpIHtcbiAgICBpZiAoIWQuYWN0aXZlKSBjb250aW51ZTtcbiAgICBkLnggKz0gZC52eCAqIGR0O1xuICAgIGQueiArPSBkLnZ6ICogZHQ7XG4gICAgaWYgKGQuaGl0Q29vbGRvd24gPiAwKSBkLmhpdENvb2xkb3duID0gTWF0aC5tYXgoMCwgZC5oaXRDb29sZG93biAtIGR0KTtcblxuICAgIC8vIFRyYW5zZm9ybSBkZWJyaXMgcG9zaXRpb24gaW50byB0ZWxlc2NvcGUgbG9jYWwgc3BhY2VcbiAgICAvLyBJbiBUaHJlZS5qcywgcm90YXRpb24ueSA9IGh1bGxBbmdsZSBtYXBzIGxvY2FsIChseCwgbHopIHRvIHdvcmxkOlxuICAgIC8vIHd4ID0gbHgqY29zKGEpICsgbHoqc2luKGEpLCB3eiA9IC1seCpzaW4oYSkgKyBseipjb3MoYSlcbiAgICAvLyBJbnZlcnNlIHRyYW5zZm9ybTpcbiAgICBjb25zdCBseCA9IGQueCAqIGNvc0ggLSBkLnogKiBzaW5IO1xuICAgIGNvbnN0IGx6ID0gZC54ICogc2luSCArIGQueiAqIGNvc0g7XG5cbiAgICAvLyBDaGVjayBhZ2FpbnN0IGNvcmUgaHVsbCBlbGxpcHNlIEFORCBleHRlbmRpbmcgd2luZyBiYXJcbiAgICBjb25zdCBoaXRDb3JlID0gTWF0aC5oeXBvdChseCAvIDEuMTUsIGx6IC8gMS44NSkgPCAxLjAgKyBkLnJhZGl1cyAqIDAuNTtcbiAgICBjb25zdCBoaXRXaW5nID1cbiAgICAgIE1hdGguYWJzKGx4KSA8IHdpbmdIYWxmU3BhbiArIGQucmFkaXVzICogMC42ICYmXG4gICAgICBNYXRoLmFicyhseiAtIDAuMzUpIDwgMC43MiArIGQucmFkaXVzICogMC41O1xuXG4gICAgaWYgKChoaXRDb3JlIHx8IGhpdFdpbmcpICYmIGQuaGl0Q29vbGRvd24gPD0gMCkge1xuICAgICAgZGVicmlzSGl0ID0gdHJ1ZTtcbiAgICAgIGQuaGl0Q29vbGRvd24gPSAyLjA7XG4gICAgICBkLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgLy8gSW1wYXJ0IGV4dGVybmFsIGFuZ3VsYXIgaW1wdWxzZSBmcm9tIG9mZi1jZW50ZXIgaW1wYWN0IVxuICAgICAgY29uc3QgaW1wdWxzZSA9IChseCA+PSAwID8gMSA6IC0xKSAqICgxLjggKyBNYXRoLm1pbigyLjIsIE1hdGguYWJzKGx4KSAqIDAuNjUpKTtcbiAgICAgIHBoeXMuZXh0ZXJuYWxNb21lbnR1bSA9IE1hdGgubWF4KC01LjUsIE1hdGgubWluKDUuNSwgcGh5cy5leHRlcm5hbE1vbWVudHVtICsgaW1wdWxzZSkpO1xuICAgICAgcGh5cy5sb2NrUHJvZ3Jlc3MgPSBNYXRoLm1heCgwLCBwaHlzLmxvY2tQcm9ncmVzcyAtIDAuNDUpO1xuICAgIH1cblxuICAgIC8vIERlc3Bhd24gb25jZSBmYXIgb3V0IG9mIHNlY3RvclxuICAgIGlmIChNYXRoLmh5cG90KGQueCwgZC56KSA+IDI2KSB7XG4gICAgICBkLmFjdGl2ZSA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7XG4gICAgbG9ja0p1c3RDb21wbGV0ZWQsXG4gICAgZGVicmlzSGl0LFxuICAgIGdsYXJlV2FybmluZzogaW5HbGFyZSAmJiBwaHlzLmdsYXJlSW50ZW5zaXR5ID4gMC4yOCxcbiAgICB3aW5nTW92aW5nLFxuICAgIHdoZWVsTm9ybVNwZWVkOiBwaHlzLndoZWVsT21lZ2EgLyBtYXhXaGVlbE9tZWdhLFxuICB9O1xufVxuXG5sZXQgbmV4dERlYnJpc0lkID0gMTtcblxuZXhwb3J0IGZ1bmN0aW9uIHNwYXduRGVicmlzKHNlY3RvcjogbnVtYmVyLCBybmc6ICgpID0+IG51bWJlcik6IERlYnJpc09iamVjdCB7XG4gIC8vIFNwYXduIGF0IG91dGVyIHJpbSAociA9IDIxKSBoZWFkaW5nIG9uIGEgbmVhci1wYXNzIG9yIGdyYXppbmcgdHJhamVjdG9yeSBhY3Jvc3MgdGhlIGNyYWZ0J3Mgd2luZyBzcGFuXG4gIGNvbnN0IHNwYXduQW5nbGUgPSBybmcoKSAqIE1hdGguUEkgKiAyO1xuICBjb25zdCBkaXN0ID0gMjE7XG4gIGNvbnN0IHN4ID0gTWF0aC5jb3Moc3Bhd25BbmdsZSkgKiBkaXN0O1xuICBjb25zdCBzeiA9IE1hdGguc2luKHNwYXduQW5nbGUpICogZGlzdDtcblxuICAvLyBBaW0gYXQgYW4gb2Zmc2V0ICgxLjUuLjMuMyB1bml0cyBmcm9tIGNlbnRlcikgc28gcmV0cmFjdGluZyB3aW5ncyBjYW4gbGl0ZXJhbGx5IGRvZGdlIGl0IVxuICBjb25zdCBtaXNzT2Zmc2V0ID0gKHJuZygpIDwgMC41ID8gLTEgOiAxKSAqICgxLjU1ICsgcm5nKCkgKiAxLjkpO1xuICBjb25zdCBwZXJwWCA9IC1NYXRoLnNpbihzcGF3bkFuZ2xlKTtcbiAgY29uc3QgcGVycFogPSBNYXRoLmNvcyhzcGF3bkFuZ2xlKTtcbiAgY29uc3QgdHggPSBwZXJwWCAqIG1pc3NPZmZzZXQ7XG4gIGNvbnN0IHR6ID0gcGVycFogKiBtaXNzT2Zmc2V0O1xuXG4gIGNvbnN0IGR4ID0gdHggLSBzeDtcbiAgY29uc3QgZHogPSB0eiAtIHN6O1xuICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KGR4LCBkeikgfHwgMTtcbiAgY29uc3Qgc3BlZWQgPSAzLjIgKyBNYXRoLm1pbigzLjUsIHNlY3RvciAqIDAuNDUpICsgcm5nKCkgKiAxLjI7XG5cbiAgcmV0dXJuIHtcbiAgICBpZDogbmV4dERlYnJpc0lkKyssXG4gICAgeDogc3gsXG4gICAgejogc3osXG4gICAgdng6IChkeCAvIGxlbikgKiBzcGVlZCxcbiAgICB2ejogKGR6IC8gbGVuKSAqIHNwZWVkLFxuICAgIHJhZGl1czogMC40MiArIHJuZygpICogMC4yMixcbiAgICB2YXJpYW50OiBNYXRoLmZsb29yKHJuZygpICogMyksXG4gICAgcm90U3BlZWRYOiAocm5nKCkgLSAwLjUpICogMy4wLFxuICAgIHJvdFNwZWVkWTogKHJuZygpIC0gMC41KSAqIDMuMCxcbiAgICBhY3RpdmU6IHRydWUsXG4gICAgaGl0Q29vbGRvd246IDAsXG4gIH07XG59XG4iLCAiY29uc3QgbWVtU3RvcmUgPSBuZXcgTWFwPHN0cmluZywgU2F2ZWRQcm9ncmVzcz4oKTtcbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2dzcF9zYXZlX3YxJztcblxuZXhwb3J0IGludGVyZmFjZSBTYXZlZFByb2dyZXNzIHtcbiAgYmVzdFNjb3JlOiBudW1iZXI7XG4gIGJlc3RTZWN0b3I6IG51bWJlcjtcbiAgbXV0ZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlZFByb2dyZXNzPiB7XG4gIGNvbnN0IGZhbGxiYWNrOiBTYXZlZFByb2dyZXNzID0geyBiZXN0U2NvcmU6IDAsIGJlc3RTZWN0b3I6IDEsIG11dGVkOiBmYWxzZSB9O1xuICB0cnkge1xuICAgIGxldCBwYXJzZWQ6IFBhcnRpYWw8U2F2ZWRQcm9ncmVzcz4gfCBudWxsID0gbnVsbDtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2UpIHtcbiAgICAgIHBhcnNlZCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0PFBhcnRpYWw8U2F2ZWRQcm9ncmVzcz4+KFNUT1JBR0VfS0VZLCBmYWxsYmFjayksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgICAgIHBhcnNlZCA9IHJhdyA/IChKU09OLnBhcnNlKHJhdykgYXMgUGFydGlhbDxTYXZlZFByb2dyZXNzPikgOiBudWxsO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHBhcnNlZCA9IG1lbVN0b3JlLmdldChTVE9SQUdFX0tFWSkgPz8gbnVsbDtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCFwYXJzZWQpIHJldHVybiBmYWxsYmFjaztcbiAgICByZXR1cm4ge1xuICAgICAgYmVzdFNjb3JlOiB0eXBlb2YgcGFyc2VkLmJlc3RTY29yZSA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdFNjb3JlIDogMCxcbiAgICAgIGJlc3RTZWN0b3I6IHR5cGVvZiBwYXJzZWQuYmVzdFNlY3RvciA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdFNlY3RvciA6IDEsXG4gICAgICBtdXRlZDogQm9vbGVhbihwYXJzZWQubXV0ZWQpLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBmYWxsYmFjaztcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gc2F2ZVByb2dyZXNzKGRhdGE6IFNhdmVkUHJvZ3Jlc3MpOiB2b2lkIHtcbiAgbWVtU3RvcmUuc2V0KFNUT1JBR0VfS0VZLCBkYXRhKTtcbiAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIGRhdGEpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSBlbHNlIHtcbiAgICB0cnkge1xuICAgICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNUT1JBR0VfS0VZLCBKU09OLnN0cmluZ2lmeShkYXRhKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIHdpdGhvdXQgbG9jYWxTdG9yYWdlIGFjY2VzczsgbWVtb3J5IGZhbGxiYWNrIGFscmVhZHkgdXBkYXRlZFxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgRXhvcGxhbmV0U3BlYywgR2FtZVNjcmVlbiwgSW5wdXRTdGF0ZSwgUGh5c2ljc1N0YXRlLCBVcGdyYWRlTGV2ZWxzIH0gZnJvbSAnLi90eXBlcy5qcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVXBncmFkZUNob2ljZSB7XG4gIGtleTogJ2d5cm8nIHwgJ2FjdHVhdG9ycycgfCAnc2hpZWxkJyB8ICdyZXBhaXInO1xuICBuYW1lOiBzdHJpbmc7XG4gIGRlc2M6IHN0cmluZztcbiAgY29zdDogbnVtYmVyO1xuICBsZXZlbExhYmVsOiBzdHJpbmc7XG4gIGNhbkFmZm9yZDogYm9vbGVhbjtcbiAgbWF4ZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVWlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uU3BlY3RyYUNhcHR1cmU6ICh0dW5lclZhbHVlOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQnV5VXBncmFkZTogKGtleTogJ2d5cm8nIHwgJ2FjdHVhdG9ycycgfCAnc2hpZWxkJyB8ICdyZXBhaXInKSA9PiB2b2lkO1xuICBvbk5leHRTZWN0b3I6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVVSSB7XG4gIHByaXZhdGUgdGl0bGVTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHVpUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1aS1yb290JykhO1xuICBwcml2YXRlIGdsYXJlVmlnbmV0dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2xhcmUtdmlnbmV0dGUnKSE7XG5cbiAgcHJpdmF0ZSBodWRTZWN0b3IgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNlY3RvcicpITtcbiAgcHJpdmF0ZSBodWRDYXRhbG9nZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNhdGFsb2dlZCcpITtcbiAgcHJpdmF0ZSBodWRScCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcnAnKSE7XG4gIHByaXZhdGUgaHVkSHVsbEJhcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWh1bGwtYmFycycpITtcbiAgcHJpdmF0ZSB0YXJnZXROYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RhcmdldC1uYW1lJykhO1xuICBwcml2YXRlIHRhcmdldFN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YXJnZXQtc3ViJykhO1xuICBwcml2YXRlIGxvY2tGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xvY2stZmlsbCcpITtcbiAgcHJpdmF0ZSBhbGVydFBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxlcnQtcGlsbCcpITtcblxuICBwcml2YXRlIHRlbGVMID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RlbGUtbCcpITtcbiAgcHJpdmF0ZSB0ZWxlSSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlLWknKSE7XG4gIHByaXZhdGUgdGVsZVcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZS13JykhO1xuICBwcml2YXRlIHRlbGVScG0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVsZS1ycG0nKSE7XG4gIHByaXZhdGUgd2luZ0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3aW5nLWJhcicpITtcbiAgcHJpdmF0ZSB0ZWxlV2luZ1BjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlLXdpbmctcGN0JykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBTcGVjdHJhIG1pbmktZ2FtZSBlbGVtZW50c1xuICBwcml2YXRlIHNwZWN0cmFNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjdHJhLW1vZGFsJykhO1xuICBwcml2YXRlIHNwZWN0cmFQbGFuZXRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzcGVjdHJhLXBsYW5ldC10aXRsZScpITtcbiAgcHJpdmF0ZSBzcGVjdHJhUHJvbXB0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NwZWN0cmEtcHJvbXB0JykhO1xuICBwcml2YXRlIHNwZWN0cmFDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlY3RyYS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGVjdHJhQ3R4ID0gdGhpcy5zcGVjdHJhQ2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuICBwcml2YXRlIHNwZWN0cmFTbGlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlY3RyYS1zbGlkZXInKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGJ0blNwZWN0cmFDYXB0dXJlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zcGVjdHJhLWNhcHR1cmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGVjdHJhQ2hlbXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlY3RyYS1jaGVtcycpITtcblxuICAvLyBVcGdyYWRlICYgR2FtZSBPdmVyIG1vZGFsc1xuICBwcml2YXRlIHVwZ3JhZGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLW1vZGFsJykhO1xuICBwcml2YXRlIHVwZ3JhZGVUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLXRpdGxlJykhO1xuICBwcml2YXRlIHVwZ3JhZGVScCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLXJwJykhO1xuICBwcml2YXRlIHVwZ3JhZGVHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtZ3JpZCcpITtcbiAgcHJpdmF0ZSBidG5OZXh0U2VjdG9yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LXNlY3RvcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ2FtZW92ZXJNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1tb2RhbCcpITtcbiAgcHJpdmF0ZSBnYW1lb3ZlclNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXNjb3JlJykhO1xuICBwcml2YXRlIGdhbWVvdmVyU3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1zdW1tYXJ5JykhO1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHNwZWN0cmFUdW5lciA9IDAuNTtcbiAgcHJpdmF0ZSBzcGVjdHJhRmxhc2ggPSAwOyAvLyA+MCBncmVlbiBoaXQsIDwwIHJlZCBtaXNzXG4gIHByaXZhdGUgY2FsbGJhY2tzOiBVaUNhbGxiYWNrcztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFVpQ2FsbGJhY2tzLCBpbnB1dDogSW5wdXRTdGF0ZSkge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuXG4gICAgLy8gRGV2aWNlLWF3YXJlIGxlZ2VuZCB0ZXh0XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgaWYgKGlzQ29hcnNlKSB7XG4gICAgICBjb25zdCBsZWdlbmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtbGVnZW5kJyk7XG4gICAgICBpZiAobGVnZW5kKSB7XG4gICAgICAgIGxlZ2VuZC5pbm5lckhUTUwgPSAnPHNwYW4+PGI+SE9MRCBXSEVFTDwvYj4gU3BpbiBGbHl3aGVlbDwvc3Bhbj48c3Bhbj48ZW0+UkVUUkFDVCAvIEVYVEVORDwvZW0+IFNoaWZ0IEluZXJ0aWE8L3NwYW4+PHNwYW4+PGI+QlJBS0U8L2I+IFN0YWJpbGl6ZTwvc3Bhbj4nO1xuICAgICAgfVxuICAgICAgdGhpcy5idG5TcGVjdHJhQ2FwdHVyZS50ZXh0Q29udGVudCA9ICdDQVBUVVJFIEJBTkQnO1xuICAgIH1cblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5idG5TdGFydC5kYXRhc2V0LmdhdGUgPT09ICdyZWFkeScpIHtcbiAgICAgICAgY2FsbGJhY2tzLm9uU3RhcnQoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZVNjcmVlbiAmJiB0aGlzLmJ0blN0YXJ0LmRhdGFzZXQuZ2F0ZSA9PT0gJ3JlYWR5Jykge1xuICAgICAgICBjYWxsYmFja3Mub25TdGFydCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpKTtcbiAgICB0aGlzLmJ0bk5leHRTZWN0b3IuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYWxsYmFja3Mub25OZXh0U2VjdG9yKCkpO1xuICAgIHRoaXMuYnRuUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGNhbGxiYWNrcy5vblJlc3RhcnQoKSk7XG5cbiAgICAvLyBUb3VjaC9tb3VzZSBob2xkIGJpbmRpbmdzIGZvciBib3R0b20gY29udHJvbHNcbiAgICB0aGlzLmJpbmRIb2xkQnV0dG9uKCdidG4td2hlZWwtY2N3JywgKHYpID0+IChpbnB1dC53aGVlbENDVyA9IHYpKTtcbiAgICB0aGlzLmJpbmRIb2xkQnV0dG9uKCdidG4td2hlZWwtY3cnLCAodikgPT4gKGlucHV0LndoZWVsQ1cgPSB2KSk7XG4gICAgdGhpcy5iaW5kSG9sZEJ1dHRvbignYnRuLXdpbmctaW4nLCAodikgPT4gKGlucHV0LndpbmdSZXRyYWN0ID0gdikpO1xuICAgIHRoaXMuYmluZEhvbGRCdXR0b24oJ2J0bi13aW5nLW91dCcsICh2KSA9PiAoaW5wdXQud2luZ0V4dGVuZCA9IHYpKTtcbiAgICB0aGlzLmJpbmRIb2xkQnV0dG9uKCdidG4tYnJha2UnLCAodikgPT4gKGlucHV0LmJyYWtlID0gdikpO1xuXG4gICAgLy8gU3BlY3RyYSB0dW5lciBzbGlkZXIgKyBkaXJlY3QgY2FudmFzIGRyYWcvdGFwXG4gICAgdGhpcy5zcGVjdHJhU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zcGVjdHJhVHVuZXIgPSBOdW1iZXIodGhpcy5zcGVjdHJhU2xpZGVyLnZhbHVlKSAvIDEwMDA7XG4gICAgfSk7XG4gICAgY29uc3Qgc2V0RnJvbVBvaW50ZXIgPSAoY2xpZW50WDogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5zcGVjdHJhQ2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3Qgbm9ybSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChjbGllbnRYIC0gcmVjdC5sZWZ0KSAvIE1hdGgubWF4KDEsIHJlY3Qud2lkdGgpKSk7XG4gICAgICB0aGlzLnNwZWN0cmFUdW5lciA9IG5vcm07XG4gICAgICB0aGlzLnNwZWN0cmFTbGlkZXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZChub3JtICogMTAwMCkpO1xuICAgIH07XG4gICAgbGV0IGRyYWdnaW5nU3BlY3RyYSA9IGZhbHNlO1xuICAgIHRoaXMuc3BlY3RyYUNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBkcmFnZ2luZ1NwZWN0cmEgPSB0cnVlO1xuICAgICAgdGhpcy5zcGVjdHJhQ2FudmFzLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICAgIHNldEZyb21Qb2ludGVyKGUuY2xpZW50WCk7XG4gICAgfSk7XG4gICAgdGhpcy5zcGVjdHJhQ2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmIChkcmFnZ2luZ1NwZWN0cmEpIHNldEZyb21Qb2ludGVyKGUuY2xpZW50WCk7XG4gICAgfSk7XG4gICAgdGhpcy5zcGVjdHJhQ2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIGRyYWdnaW5nU3BlY3RyYSA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TcGVjdHJhQ2FwdHVyZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNhbGxiYWNrcy5vblNwZWN0cmFDYXB0dXJlKHRoaXMuc3BlY3RyYVR1bmVyKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEhvbGRCdXR0b24oaWQ6IHN0cmluZywgc2V0dGVyOiAoZG93bjogYm9vbGVhbikgPT4gdm9pZCk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgIGlmICghZWwpIHJldHVybjtcbiAgICBjb25zdCBkb3duID0gKGU6IEV2ZW50KSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBlbC5jbGFzc0xpc3QuYWRkKCdwcmVzc2VkJyk7XG4gICAgICBzZXR0ZXIodHJ1ZSk7XG4gICAgfTtcbiAgICBjb25zdCB1cCA9IChlOiBFdmVudCkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgZWwuY2xhc3NMaXN0LnJlbW92ZSgncHJlc3NlZCcpO1xuICAgICAgc2V0dGVyKGZhbHNlKTtcbiAgICB9O1xuICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgZG93bik7XG4gICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdXApO1xuICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsIHVwKTtcbiAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgdXApO1xuICB9XG5cbiAgcHVibGljIHNldFJlYWR5KCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuZGF0YXNldC5nYXRlID0gJ3JlYWR5JztcbiAgICB0aGlzLmJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ0xBVU5DSCBNSVNTSU9OJztcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFJyA6ICdTRlgnO1xuICB9XG5cbiAgcHVibGljIHNldFNjcmVlbihzY3JlZW46IEdhbWVTY3JlZW4pOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgnaHVkLWhpZGRlbicsIHNjcmVlbiA9PT0gJ3RpdGxlJyB8fCBzY3JlZW4gPT09ICdnYW1lb3ZlcicpO1xuICAgIGNvbnN0IGh1ZEJvdHRvbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm90dG9tJyk7XG4gICAgaWYgKGh1ZEJvdHRvbSkge1xuICAgICAgaHVkQm90dG9tLmNsYXNzTGlzdC50b2dnbGUoJ2JvdHRvbS1oaWRkZW4nLCBzY3JlZW4gIT09ICdwbGF5aW5nJyk7XG4gICAgfVxuICAgIHRoaXMuc3BlY3RyYU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNjcmVlbiA9PT0gJ3NwZWN0cmEnKTtcbiAgICB0aGlzLnVwZ3JhZGVNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBzY3JlZW4gPT09ICd1cGdyYWRlJyk7XG4gICAgdGhpcy5nYW1lb3Zlck1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNjcmVlbiA9PT0gJ2dhbWVvdmVyJyk7XG5cbiAgICBpZiAoc2NyZWVuID09PSAnc3BlY3RyYScpIHtcbiAgICAgIHRoaXMuc3BlY3RyYVR1bmVyID0gMC41O1xuICAgICAgdGhpcy5zcGVjdHJhU2xpZGVyLnZhbHVlID0gJzUwMCc7XG4gICAgICB0aGlzLnNwZWN0cmFGbGFzaCA9IDA7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG51ZGdlU3BlY3RyYVR1bmVyKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNwZWN0cmFUdW5lciA9IE1hdGgubWF4KDAuMDIsIE1hdGgubWluKDAuOTgsIHRoaXMuc3BlY3RyYVR1bmVyICsgZGVsdGEpKTtcbiAgICB0aGlzLnNwZWN0cmFTbGlkZXIudmFsdWUgPSBTdHJpbmcoTWF0aC5yb3VuZCh0aGlzLnNwZWN0cmFUdW5lciAqIDEwMDApKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTcGVjdHJhVHVuZXIoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5zcGVjdHJhVHVuZXI7XG4gIH1cblxuICBwdWJsaWMgZmxhc2hTcGVjdHJhRmVlZGJhY2soaGl0OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zcGVjdHJhRmxhc2ggPSBoaXQgPyAwLjM1IDogLTAuMzU7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlSHVkKFxuICAgIHBoeXM6IFBoeXNpY3NTdGF0ZSxcbiAgICBhY3RpdmVUYXJnZXQ6IEV4b3BsYW5ldFNwZWMgfCBudWxsLFxuICAgIHNlY3RvcjogbnVtYmVyLFxuICAgIHNlY3RvckNhdGFsb2dlZDogbnVtYmVyLFxuICAgIHNlY3RvclRvdGFsOiBudW1iZXIsXG4gICAgcnA6IG51bWJlcixcbiAgICBsaXZlczogbnVtYmVyLFxuICAgIG1heExpdmVzOiBudW1iZXIsXG4gICAgYWxlcnRUZXh0OiBzdHJpbmcgfCBudWxsLFxuICAgIGFsZXJ0RGFuZ2VyOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIHRoaXMuaHVkU2VjdG9yLnRleHRDb250ZW50ID0gU3RyaW5nKHNlY3RvcikucGFkU3RhcnQoMiwgJzAnKTtcbiAgICB0aGlzLmh1ZENhdGFsb2dlZC50ZXh0Q29udGVudCA9IGAke3NlY3RvckNhdGFsb2dlZH0gLyAke3NlY3RvclRvdGFsfWA7XG4gICAgdGhpcy5odWRScC50ZXh0Q29udGVudCA9IGAke3JwfSBSUGA7XG5cbiAgICAvLyBIdWxsIHBpcHNcbiAgICBpZiAodGhpcy5odWRIdWxsQmFycy5jaGlsZHJlbi5sZW5ndGggIT09IG1heExpdmVzKSB7XG4gICAgICB0aGlzLmh1ZEh1bGxCYXJzLmlubmVySFRNTCA9ICcnO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBtYXhMaXZlczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHBpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBwaXAuY2xhc3NOYW1lID0gJ2h1bGwtcGlwJztcbiAgICAgICAgdGhpcy5odWRIdWxsQmFycy5hcHBlbmRDaGlsZChwaXApO1xuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG1heExpdmVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHBpcCA9IHRoaXMuaHVkSHVsbEJhcnMuY2hpbGRyZW5baV0gYXMgSFRNTEVsZW1lbnQ7XG4gICAgICBwaXAuY2xhc3NOYW1lID0gJ2h1bGwtcGlwJyArIChpIDwgbGl2ZXMgPyAobGl2ZXMgPT09IDEgPyAnIHdhcm4nIDogJyBhY3RpdmUnKSA6ICcnKTtcbiAgICB9XG5cbiAgICAvLyBUYXJnZXQgYmFubmVyXG4gICAgaWYgKGFjdGl2ZVRhcmdldCkge1xuICAgICAgY29uc3QgZGVnID0gTWF0aC5yb3VuZCgoKCgtYWN0aXZlVGFyZ2V0LmFuZ2xlICogMTgwKSAvIE1hdGguUEkpICUgMzYwICsgMzYwKSAlIDM2MCk7XG4gICAgICB0aGlzLnRhcmdldE5hbWUudGV4dENvbnRlbnQgPSBgJHthY3RpdmVUYXJnZXQubmFtZX0gKCR7YWN0aXZlVGFyZ2V0LmNsYXNzaWZpY2F0aW9ufSlgO1xuICAgICAgdGhpcy50YXJnZXRTdWIudGV4dENvbnRlbnQgPVxuICAgICAgICBwaHlzLmdsYXJlSW50ZW5zaXR5ID4gMC41NVxuICAgICAgICAgID8gJ1NFTlNPUlMgQkxJTkRFRCBCWSBTT0xBUiBHTEFSRSdcbiAgICAgICAgICA6IHBoeXMuaXNBbGlnbmVkXG4gICAgICAgICAgPyBgT1BUSUNBTCBMT0NLICR7TWF0aC5yb3VuZChwaHlzLmxvY2tQcm9ncmVzcyAqIDEwMCl9JSBcdTIwMTQgSE9MRCBTVEVBRFlgXG4gICAgICAgICAgOiBgQkVBUklORyAke1N0cmluZyhkZWcpLnBhZFN0YXJ0KDMsICcwJyl9XHUwMEIwIFx1MDBCNyBBTElHTiBCT1JFU0lHSFRgO1xuICAgICAgdGhpcy5sb2NrRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgucm91bmQocGh5cy5sb2NrUHJvZ3Jlc3MgKiAxMDApfSVgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRhcmdldE5hbWUudGV4dENvbnRlbnQgPSAnU0VDVE9SIENMRUFSJztcbiAgICAgIHRoaXMudGFyZ2V0U3ViLnRleHRDb250ZW50ID0gJ0FMTCBFWE9QTEFORVRTIENBVEFMT0dFRCc7XG4gICAgICB0aGlzLmxvY2tGaWxsLnN0eWxlLndpZHRoID0gJzEwMCUnO1xuICAgIH1cblxuICAgIC8vIEFsZXJ0IHBpbGxcbiAgICBpZiAoYWxlcnRUZXh0KSB7XG4gICAgICB0aGlzLmFsZXJ0UGlsbC50ZXh0Q29udGVudCA9IGFsZXJ0VGV4dDtcbiAgICAgIHRoaXMuYWxlcnRQaWxsLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuYWxlcnRQaWxsLmNsYXNzTGlzdC50b2dnbGUoJ2RhbmdlcicsIGFsZXJ0RGFuZ2VyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hbGVydFBpbGwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIH1cblxuICAgIC8vIFBoeXNpY3MgVGVsZW1ldHJ5IChMID0gSSAqIHcpXG4gICAgY29uc3Qgd2hlZWxSUE0gPSBNYXRoLnJvdW5kKChwaHlzLndoZWVsT21lZ2EgKiA2MCkgLyAoTWF0aC5QSSAqIDIpKTtcbiAgICB0aGlzLnRlbGVMLnRleHRDb250ZW50ID0gYEwgPSAke3BoeXMudG90YWxBbmd1bGFyTW9tZW50dW0udG9GaXhlZCgyKX1gO1xuICAgIHRoaXMudGVsZUkudGV4dENvbnRlbnQgPSBgJHtwaHlzLm1vbWVudE9mSW5lcnRpYS50b0ZpeGVkKDIpfSBrZ1x1MDBCN21cdTAwQjJgO1xuICAgIHRoaXMudGVsZVcudGV4dENvbnRlbnQgPSBgJHtwaHlzLmh1bGxPbWVnYSA+PSAwID8gJysnIDogJyd9JHtwaHlzLmh1bGxPbWVnYS50b0ZpeGVkKDIpfSByYWQvc2A7XG4gICAgdGhpcy50ZWxlUnBtLnRleHRDb250ZW50ID0gYCR7d2hlZWxSUE0gPj0gMCA/ICcrJyA6ICcnfSR7d2hlZWxSUE19IFJQTWA7XG4gICAgY29uc3Qgd2luZ1BjdCA9IE1hdGgucm91bmQocGh5cy53aW5nRXh0ZW5zaW9uICogMTAwKTtcbiAgICB0aGlzLndpbmdCYXIuc3R5bGUud2lkdGggPSBgJHt3aW5nUGN0fSVgO1xuICAgIHRoaXMudGVsZVdpbmdQY3QudGV4dENvbnRlbnQgPSBgJHt3aW5nUGN0fSVgO1xuXG4gICAgLy8gR2xhcmUgdmlnbmV0dGUgb3BhY2l0eVxuICAgIHRoaXMuZ2xhcmVWaWduZXR0ZS5zdHlsZS5vcGFjaXR5ID0gU3RyaW5nKE1hdGgubWluKDAuODUsIHBoeXMuZ2xhcmVJbnRlbnNpdHkgKiAwLjg1KSk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyU3BlY3RyYSh0YXJnZXQ6IEV4b3BsYW5ldFNwZWMgfCBudWxsLCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLnNwZWN0cmFDdHg7XG4gICAgY29uc3QgdyA9IHRoaXMuc3BlY3RyYUNhbnZhcy53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zcGVjdHJhQ2FudmFzLmhlaWdodDtcblxuICAgIHRoaXMuc3BlY3RyYVBsYW5ldFRpdGxlLnRleHRDb250ZW50ID0gYFNQRUNUUkEgU0NBTiAvLyAke3RhcmdldC5uYW1lfWA7XG4gICAgY29uc3QgbmV4dEJhbmQgPSB0YXJnZXQuY2hlbWljYWxzLmZpbmQoKGMpID0+ICFjLmNhcHR1cmVkKTtcbiAgICB0aGlzLnNwZWN0cmFQcm9tcHQudGV4dENvbnRlbnQgPSBuZXh0QmFuZFxuICAgICAgPyBgVFVORSBUTyAke25leHRCYW5kLmZvcm11bGF9ICgke25leHRCYW5kLmxhYmVsLnRvVXBwZXJDYXNlKCl9KWBcbiAgICAgIDogJ0FOQUxZU0lTIENPTVBMRVRFJztcblxuICAgIC8vIFJlbmRlciBjaGVtaWNhbCBzdGF0dXMgY2hpcHNcbiAgICB0aGlzLnNwZWN0cmFDaGVtcy5pbm5lckhUTUwgPSB0YXJnZXQuY2hlbWljYWxzXG4gICAgICAubWFwKChjKSA9PiB7XG4gICAgICAgIGNvbnN0IGNscyA9IGMuY2FwdHVyZWQgPyAnZG9uZScgOiBjID09PSBuZXh0QmFuZCA/ICdjdXJyZW50JyA6ICcnO1xuICAgICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwiY2hlbS1jaGlwICR7Y2xzfVwiPiR7Yy5jYXB0dXJlZCA/ICdcdTI3MTMgJyA6ICcnfSR7Yy5mb3JtdWxhfSBcdTAwQjcgJHtjLmxhYmVsfTwvc3Bhbj5gO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIC8vIERyYXcgY29udGludW91cyByYWluYm93IG9wdGljYWwgYWJzb3JwdGlvbiBzcGVjdHJ1bVxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgdywgMCk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4wLCAnIzJhMTY1OScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuMTYsICcjMWM0MmE4Jyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4zNCwgJyMxYmE4YzQnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUyLCAnIzJiYzQ2OCcpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNzAsICcjZTNjODNiJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC44NiwgJyNlMDY5MjQnKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLjAsICcjNzgxNDIwJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDIyLCB3LCBoIC0gNDApO1xuXG4gICAgLy8gVG9wIGFuZCBib3R0b20gZGFyayBzY2hlbWF0aWMgYmFuZHNcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNzExMjInO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCAyMik7XG4gICAgY3R4LmZpbGxSZWN0KDAsIGggLSAxOCwgdywgMTgpO1xuXG4gICAgLy8gRHJhdyBhYnNvcnB0aW9uIGxpbmVzXG4gICAgZm9yIChjb25zdCBiYW5kIG9mIHRhcmdldC5jaGVtaWNhbHMpIHtcbiAgICAgIGNvbnN0IHggPSBiYW5kLnBvc2l0aW9uICogdztcbiAgICAgIGNvbnN0IGlzQ3VycmVudCA9IGJhbmQgPT09IG5leHRCYW5kO1xuICAgICAgLy8gRGFyayBGcmF1bmhvZmVyIGFic29ycHRpb24gbGluZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGJhbmQuY2FwdHVyZWQgPyAncmdiYSg3MCwgMjQwLCAxNjUsIDAuNDUpJyA6ICdyZ2JhKDQsIDgsIDE2LCAwLjkyKSc7XG4gICAgICBjdHguZmlsbFJlY3QoeCAtIDcsIDIyLCAxNCwgaCAtIDQwKTtcblxuICAgICAgLy8gU3VidGxlIGd1aWRlIGJyYWNrZXRzIG9uIHRoZSBjdXJyZW50IHRhcmdldCBiYW5kXG4gICAgICBpZiAoaXNDdXJyZW50KSB7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjVjMDRhJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgIGN0eC5zdHJva2VSZWN0KHggLSAxNCwgMjIsIDI4LCBoIC0gNDApO1xuICAgICAgfVxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGJhbmQuY2FwdHVyZWQgPyAnIzQ2ZjBhNScgOiBpc0N1cnJlbnQgPyAnI2Y1YzA0YScgOiAnIzhlYTljOCc7XG4gICAgICBjdHguZm9udCA9ICdib2xkIDExcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LmZpbGxUZXh0KGJhbmQuZm9ybXVsYSwgeCwgMTUpO1xuICAgIH1cblxuICAgIC8vIFdhdmVsZW5ndGggc2NhbGUgdGlja3NcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2Yzg5YTgnO1xuICAgIGN0eC5mb250ID0gJzEwcHggU3BhY2VNb25vLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBmb3IgKGxldCBubSA9IDQwMDsgbm0gPD0gNzAwOyBubSArPSA1MCkge1xuICAgICAgY29uc3QgeCA9ICgobm0gLSAzODApIC8gMzQwKSAqIHc7XG4gICAgICBjdHguZmlsbFRleHQoYCR7bm19bm1gLCB4LCBoIC0gNSk7XG4gICAgfVxuXG4gICAgLy8gUGxheWVyIHR1bmluZyByZXRpY2xlIGN1cnNvclxuICAgIGNvbnN0IHR4ID0gdGhpcy5zcGVjdHJhVHVuZXIgKiB3O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZmZmZmJztcbiAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHR4LCAxOCk7XG4gICAgY3R4LmxpbmVUbyh0eCwgaCAtIDE2KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBHbG93aW5nIHRyaWFuZ2xlIGluZGljYXRvciBhdCB0b3Agb2YgY3Vyc29yXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMzhlOGZmJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh0eCwgMjIpO1xuICAgIGN0eC5saW5lVG8odHggLSA3LCAxMSk7XG4gICAgY3R4LmxpbmVUbyh0eCArIDcsIDExKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEZsYXNoIGZlZWRiYWNrIG92ZXJsYXlcbiAgICBpZiAoTWF0aC5hYnModGhpcy5zcGVjdHJhRmxhc2gpID4gMC4wMSkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9XG4gICAgICAgIHRoaXMuc3BlY3RyYUZsYXNoID4gMFxuICAgICAgICAgID8gYHJnYmEoNzAsIDI0MCwgMTY1LCAke3RoaXMuc3BlY3RyYUZsYXNofSlgXG4gICAgICAgICAgOiBgcmdiYSgyNTUsIDg2LCAxMDIsICR7LXRoaXMuc3BlY3RyYUZsYXNofSlgO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuICAgICAgdGhpcy5zcGVjdHJhRmxhc2ggKj0gTWF0aC5leHAoLTYgKiBkdCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dVcGdyYWRlQmF5KHNlY3RvcjogbnVtYmVyLCBycDogbnVtYmVyLCB1cGdyYWRlczogVXBncmFkZUxldmVscywgbGl2ZXM6IG51bWJlciwgbWF4TGl2ZXM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudXBncmFkZVRpdGxlLnRleHRDb250ZW50ID0gYFNFQ1RPUiAke1N0cmluZyhzZWN0b3IpLnBhZFN0YXJ0KDIsICcwJyl9IENPTVBMRVRFIC8vIEFUVElUVURFIFVQR1JBREVTYDtcbiAgICB0aGlzLnVwZ3JhZGVScC50ZXh0Q29udGVudCA9IGAke3JwfSBSUCBBVkFJTEFCTEVgO1xuXG4gICAgY29uc3QgY2hvaWNlczogVXBncmFkZUNob2ljZVtdID0gW1xuICAgICAge1xuICAgICAgICBrZXk6ICdneXJvJyxcbiAgICAgICAgbmFtZTogJ1BSRUNJU0lPTiBHWVJPUycsXG4gICAgICAgIGRlc2M6ICdJbmNyZWFzZXMgaW50ZXJuYWwgcmVhY3Rpb24gd2hlZWwgdG9ycXVlIGFuZCBtYXggUlBNIGZvciBmYXN0ZXIgcHJvcGVsbGFudGxlc3Mgc2xld2luZy4nLFxuICAgICAgICBjb3N0OiA4MCArICh1cGdyYWRlcy5neXJvIC0gMSkgKiA3MCxcbiAgICAgICAgbGV2ZWxMYWJlbDogYExWTCAke3VwZ3JhZGVzLmd5cm99IC8gNGAsXG4gICAgICAgIGNhbkFmZm9yZDogcnAgPj0gODAgKyAodXBncmFkZXMuZ3lybyAtIDEpICogNzAsXG4gICAgICAgIG1heGVkOiB1cGdyYWRlcy5neXJvID49IDQsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBrZXk6ICdhY3R1YXRvcnMnLFxuICAgICAgICBuYW1lOiAnV0lORyBBQ1RVQVRPUlMnLFxuICAgICAgICBkZXNjOiAnQWNjZWxlcmF0ZXMgc29sYXIgd2luZyByZXRyYWN0aW9uICYgZXh0ZW5zaW9uIGZvciByYXBpZCBNb21lbnQgb2YgSW5lcnRpYSAoSSkgc2hpZnRzLicsXG4gICAgICAgIGNvc3Q6IDcwICsgKHVwZ3JhZGVzLmFjdHVhdG9ycyAtIDEpICogNjUsXG4gICAgICAgIGxldmVsTGFiZWw6IGBMVkwgJHt1cGdyYWRlcy5hY3R1YXRvcnN9IC8gNGAsXG4gICAgICAgIGNhbkFmZm9yZDogcnAgPj0gNzAgKyAodXBncmFkZXMuYWN0dWF0b3JzIC0gMSkgKiA2NSxcbiAgICAgICAgbWF4ZWQ6IHVwZ3JhZGVzLmFjdHVhdG9ycyA+PSA0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAga2V5OiAnc2hpZWxkJyxcbiAgICAgICAgbmFtZTogJ0dMQVJFIFNISUVMRElORycsXG4gICAgICAgIGRlc2M6ICdOYXJyb3dzIHRoZSBzb2xhciBnbGFyZSBibGluZCBjb25lIGFuZCBib29zdHMgb3B0aWNhbCBzZW5zb3IgcmVjb3Zlcnkgc3BlZWQuJyxcbiAgICAgICAgY29zdDogNzUgKyAodXBncmFkZXMuc2hpZWxkIC0gMSkgKiA2NSxcbiAgICAgICAgbGV2ZWxMYWJlbDogYExWTCAke3VwZ3JhZGVzLnNoaWVsZH0gLyA0YCxcbiAgICAgICAgY2FuQWZmb3JkOiBycCA+PSA3NSArICh1cGdyYWRlcy5zaGllbGQgLSAxKSAqIDY1LFxuICAgICAgICBtYXhlZDogdXBncmFkZXMuc2hpZWxkID49IDQsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBrZXk6ICdyZXBhaXInLFxuICAgICAgICBuYW1lOiAnSFVMTCBSRVBBSVInLFxuICAgICAgICBkZXNjOiAnUmVzdG9yZXMgKzEgb3B0aWNhbCBodWxsIGludGVncml0eSBiYXIgYWdhaW5zdCBvcmJpdGFsIG1pY3JvLW1ldGVvcml0ZXMuJyxcbiAgICAgICAgY29zdDogNjAsXG4gICAgICAgIGxldmVsTGFiZWw6IGBIVUxMICR7bGl2ZXN9IC8gJHttYXhMaXZlc31gLFxuICAgICAgICBjYW5BZmZvcmQ6IHJwID49IDYwICYmIGxpdmVzIDwgbWF4TGl2ZXMsXG4gICAgICAgIG1heGVkOiBsaXZlcyA+PSBtYXhMaXZlcyxcbiAgICAgIH0sXG4gICAgXTtcblxuICAgIHRoaXMudXBncmFkZUdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjIG9mIGNob2ljZXMpIHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ3VwZy1jYXJkJztcbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGctbmFtZVwiPiR7Yy5uYW1lfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGctbHZcIj4ke2MubGV2ZWxMYWJlbH08L2Rpdj5cbiAgICAgICAgICA8cCBjbGFzcz1cInVwZy1kZXNjXCI+JHtjLmRlc2N9PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAndXBnLWJ0bic7XG4gICAgICBidG4uZGlzYWJsZWQgPSBjLm1heGVkIHx8ICFjLmNhbkFmZm9yZDtcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IGMubWF4ZWQgPyAnTUFYRUQnIDogYElOU1RBTEwgKCR7Yy5jb3N0fSBSUClgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25CdXlVcGdyYWRlKGMua2V5KSk7XG4gICAgICBjYXJkLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnVwZ3JhZGVHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93R2FtZU92ZXIoc2NvcmU6IG51bWJlciwgY2F0YWxvZ2VkVG90YWw6IG51bWJlciwgc2VjdG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmdhbWVvdmVyU2NvcmUudGV4dENvbnRlbnQgPSBgU0NPUkU6ICR7c2NvcmV9YDtcbiAgICB0aGlzLmdhbWVvdmVyU3VtbWFyeS50ZXh0Q29udGVudCA9IGBDYXRhbG9nZWQgJHtjYXRhbG9nZWRUb3RhbH0gZXhvcGxhbmV0cyBhY3Jvc3MgJHtzZWN0b3J9IG9yYml0YWwgc2VjdG9yJHtzZWN0b3IgPT09IDEgPyAnJyA6ICdzJ30gdXNpbmcgemVybyBwcm9wZWxsYW50LmA7XG4gIH1cbn1cbiIsICJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBHTFRGTG9hZGVyIH0gZnJvbSAndGhyZWUvYWRkb25zL2xvYWRlcnMvR0xURkxvYWRlci5qcyc7XG5pbXBvcnQgeyBFZmZlY3RDb21wb3NlciB9IGZyb20gJ3RocmVlL2FkZG9ucy9wb3N0cHJvY2Vzc2luZy9FZmZlY3RDb21wb3Nlci5qcyc7XG5pbXBvcnQgeyBSZW5kZXJQYXNzIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL1JlbmRlclBhc3MuanMnO1xuaW1wb3J0IHsgVW5yZWFsQmxvb21QYXNzIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL1VucmVhbEJsb29tUGFzcy5qcyc7XG5pbXBvcnQgeyBPdXRwdXRQYXNzIH0gZnJvbSAndGhyZWUvYWRkb25zL3Bvc3Rwcm9jZXNzaW5nL091dHB1dFBhc3MuanMnO1xuaW1wb3J0IHsgT1JCSVRfUkFESVVTIH0gZnJvbSAnLi9waHlzaWNzLmpzJztcbmltcG9ydCB0eXBlIHsgRGVicmlzT2JqZWN0LCBFeG9wbGFuZXRTcGVjLCBQaHlzaWNzU3RhdGUgfSBmcm9tICcuL3R5cGVzLmpzJztcbmltcG9ydCB7IHdhcm11cFNoYWRlcnMgfSBmcm9tICcuL3NoYWRlcldhcm11cC5qcyc7XG5cbmludGVyZmFjZSBFeG9wbGFuZXRWaXN1YWwge1xuICBzcGVjOiBFeG9wbGFuZXRTcGVjO1xuICBncm91cDogVEhSRUUuR3JvdXA7XG4gIHBsYW5ldE1lc2g6IFRIUkVFLk1lc2g7XG4gIGJyYWNrZXRHcm91cDogVEhSRUUuR3JvdXA7XG4gIGxvY2tSaW5nTWF0OiBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcbiAgbG9ja1JpbmdNZXNoOiBUSFJFRS5NZXNoO1xufVxuXG5leHBvcnQgY2xhc3MgU3BhY2VXb3JsZCB7XG4gIHB1YmxpYyByZWFkb25seSByZW5kZXJlcjogVEhSRUUuV2ViR0xSZW5kZXJlcjtcbiAgcHVibGljIHJlYWRvbmx5IHNjZW5lOiBUSFJFRS5TY2VuZTtcbiAgcHVibGljIHJlYWRvbmx5IGNhbWVyYTogVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmE7XG4gIHB1YmxpYyByZWFkb25seSBjb21wb3NlcjogRWZmZWN0Q29tcG9zZXI7XG4gIHByaXZhdGUgcmVhZG9ubHkgYmxvb21QYXNzOiBVbnJlYWxCbG9vbVBhc3M7XG5cbiAgLy8gVGVsZXNjb3BlIHJpZyByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGVsZXNjb3BlUGl2b3QgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgcHJpdmF0ZSByZWFjdGlvbldoZWVsOiBUSFJFRS5PYmplY3QzRCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdpbmdMZWZ0OiBUSFJFRS5PYmplY3QzRCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdpbmdSaWdodDogVEhSRUUuT2JqZWN0M0QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBneXJvUmluZ091dGVyOiBUSFJFRS5PYmplY3QzRCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGd5cm9SaW5nTWlkOiBUSFJFRS5PYmplY3QzRCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdpbmdMZWZ0QmFzZVggPSAtMS4xMjtcbiAgcHJpdmF0ZSB3aW5nUmlnaHRCYXNlWCA9IDEuMTI7XG5cbiAgLy8gU2NoZW1hdGljICYgdmVjdG9yIHZpc3VhbHNcbiAgcHJpdmF0ZSBib3Jlc2lnaHRCZWFtITogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSBib3Jlc2lnaHRNYXQhOiBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcbiAgcHJpdmF0ZSBodWxsVmVjR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgcHJpdmF0ZSBodWxsVmVjU2hhZnQhOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGh1bGxWZWNIZWFkITogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSB3aGVlbFZlY0dyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgd2hlZWxWZWNTaGFmdCE6IFRIUkVFLk1lc2g7XG4gIHByaXZhdGUgd2hlZWxWZWNIZWFkITogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSBpbmVydGlhUmluZ01lc2ghOiBUSFJFRS5NZXNoO1xuXG4gIC8vIFNvbGFyIGdsYXJlIHZpc3VhbHNcbiAgcHJpdmF0ZSBnbGFyZUdyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgZ2xhcmVDb25lTWVzaCE6IFRIUkVFLk1lc2g7XG4gIHByaXZhdGUgZ2xhcmVDb25lTWF0ITogVEhSRUUuU2hhZGVyTWF0ZXJpYWw7XG5cbiAgLy8gRXhvcGxhbmV0cyAmIGRlYnJpc1xuICBwcml2YXRlIGV4b3BsYW5ldFZpc3VhbHM6IEV4b3BsYW5ldFZpc3VhbFtdID0gW107XG4gIHByaXZhdGUgZGVicmlzVGVtcGxhdGVzOiBUSFJFRS5PYmplY3QzRFtdID0gW107XG4gIHByaXZhdGUgZGVicmlzUG9vbCA9IG5ldyBNYXA8bnVtYmVyLCB7IG1lc2g6IFRIUkVFLk9iamVjdDNEOyB0cmFpbDogVEhSRUUuTGluZSB9PigpO1xuICBwcml2YXRlIGRlYnJpc0dyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgZXhvcGxhbmV0R3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcblxuICAvLyBDYW1lcmEgc3RhdGUgKHRvcC1kb3duIHNjaGVtYXRpYyB2cyBzbW9vdGggc2xvdy1tbyBmb2N1cyBzbmFwKVxuICBwcml2YXRlIGNhbVBvcyA9IG5ldyBUSFJFRS5WZWN0b3IzKDAsIDI3LCAxMC41KTtcbiAgcHJpdmF0ZSBjYW1Mb29rID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgMCwgMCk7XG4gIHByaXZhdGUgdGFyZ2V0Q2FtUG9zID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgMjcsIDEwLjUpO1xuICBwcml2YXRlIHRhcmdldENhbUxvb2sgPSBuZXcgVEhSRUUuVmVjdG9yMygwLCAwLCAwKTtcbiAgcHJpdmF0ZSBzaGFrZVRpbWUgPSAwO1xuXG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcjogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBUSFJFRS5XZWJHTFJlbmRlcmVyKHsgY2FudmFzLCBhbnRpYWxpYXM6IHRydWUsIHBvd2VyUHJlZmVyZW5jZTogJ2hpZ2gtcGVyZm9ybWFuY2UnIH0pO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0UGl4ZWxSYXRpbyhNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKSk7XG4gICAgdGhpcy5yZW5kZXJlci5vdXRwdXRDb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgdGhpcy5yZW5kZXJlci50b25lTWFwcGluZyA9IFRIUkVFLkFDRVNGaWxtaWNUb25lTWFwcGluZztcbiAgICB0aGlzLnJlbmRlcmVyLnRvbmVNYXBwaW5nRXhwb3N1cmUgPSAxLjA4O1xuICAgIHRoaXMucmVuZGVyZXIuc2hhZG93TWFwLmVuYWJsZWQgPSB0cnVlO1xuICAgIHRoaXMucmVuZGVyZXIuc2hhZG93TWFwLnR5cGUgPSBUSFJFRS5QQ0ZTaGFkb3dNYXA7XG5cbiAgICB0aGlzLnNjZW5lID0gbmV3IFRIUkVFLlNjZW5lKCk7XG4gICAgdGhpcy5zY2VuZS5iYWNrZ3JvdW5kID0gbmV3IFRIUkVFLkNvbG9yKCcjMDUwYTE0Jyk7XG4gICAgdGhpcy5zY2VuZS5mb2cgPSBuZXcgVEhSRUUuRm9nRXhwMignIzA1MGExNCcsIDAuMDA0NSk7XG5cbiAgICBjb25zdCB3ID0gd2luZG93LmlubmVyV2lkdGggfHwgMTI4MDtcbiAgICBjb25zdCBoID0gd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcbiAgICB0aGlzLmNhbWVyYSA9IG5ldyBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYSg0NCwgdyAvIGgsIDAuMiwgMjIwKTtcbiAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5jb3B5KHRoaXMuY2FtUG9zKTtcbiAgICB0aGlzLmNhbWVyYS5sb29rQXQodGhpcy5jYW1Mb29rKTtcblxuICAgIHRoaXMucmVuZGVyZXIuc2V0U2l6ZSh3LCBoLCBmYWxzZSk7XG5cbiAgICAvLyBQb3N0LXByb2Nlc3Npbmcgd2l0aCBkaXNjaXBsaW5lZCBzZWxlY3RpdmUgYmxvb21cbiAgICB0aGlzLmNvbXBvc2VyID0gbmV3IEVmZmVjdENvbXBvc2VyKHRoaXMucmVuZGVyZXIpO1xuICAgIHRoaXMuY29tcG9zZXIuYWRkUGFzcyhuZXcgUmVuZGVyUGFzcyh0aGlzLnNjZW5lLCB0aGlzLmNhbWVyYSkpO1xuICAgIHRoaXMuYmxvb21QYXNzID0gbmV3IFVucmVhbEJsb29tUGFzcyhuZXcgVEhSRUUuVmVjdG9yMih3LCBoKSwgMC4zNCwgMC40NSwgMC44Nik7XG4gICAgdGhpcy5jb21wb3Nlci5hZGRQYXNzKHRoaXMuYmxvb21QYXNzKTtcbiAgICB0aGlzLmNvbXBvc2VyLmFkZFBhc3MobmV3IE91dHB1dFBhc3MoKSk7XG5cbiAgICB0aGlzLnNldHVwTGlnaHRpbmcoKTtcbiAgICB0aGlzLnNldHVwU2NoZW1hdGljR3JpZCgpO1xuICAgIHRoaXMuc2V0dXBWZWN0b3JzQW5kQmVhbSgpO1xuICAgIHRoaXMuc2V0dXBTb2xhckdsYXJlKCk7XG5cbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLnRlbGVzY29wZVBpdm90KTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmV4b3BsYW5ldEdyb3VwKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmRlYnJpc0dyb3VwKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMub25SZXNpemUoKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwTGlnaHRpbmcoKTogdm9pZCB7XG4gICAgLy8gQmFsYW5jZWQgMy1wb2ludCBvcmJpdGFsIGxpZ2h0aW5nIHNvIGdvbGQgZm9pbCAmIHNvbGFyIGNlbGxzIGdsZWFtIGNsZWFubHlcbiAgICBjb25zdCBoZW1pID0gbmV3IFRIUkVFLkhlbWlzcGhlcmVMaWdodCgnI2E4ZDhmZicsICcjMWIyYjRhJywgMS4zNSk7XG4gICAgdGhpcy5zY2VuZS5hZGQoaGVtaSk7XG5cbiAgICBjb25zdCBrZXkgPSBuZXcgVEhSRUUuRGlyZWN0aW9uYWxMaWdodCgnI2ZmZjJkNicsIDIuOCk7XG4gICAga2V5LnBvc2l0aW9uLnNldCgxNCwgMjIsIDEyKTtcbiAgICBrZXkuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAga2V5LnNoYWRvdy5tYXBTaXplLnNldCgxMDI0LCAxMDI0KTtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5uZWFyID0gMjtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5mYXIgPSA1NTtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5sZWZ0ID0gLTE2O1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLnJpZ2h0ID0gMTY7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEudG9wID0gMTY7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEuYm90dG9tID0gLTE2O1xuICAgIGtleS5zaGFkb3cuYmlhcyA9IC0wLjAwMDY7XG4gICAgdGhpcy5zY2VuZS5hZGQoa2V5KTtcblxuICAgIGNvbnN0IHJpbSA9IG5ldyBUSFJFRS5EaXJlY3Rpb25hbExpZ2h0KCcjMzhkOGZmJywgMS4xNSk7XG4gICAgcmltLnBvc2l0aW9uLnNldCgtMTYsIDEwLCAtMTQpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHJpbSk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwU2NoZW1hdGljR3JpZCgpOiB2b2lkIHtcbiAgICBjb25zdCBncmlkR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICBncmlkR3JvdXAucG9zaXRpb24ueSA9IC0xLjI1O1xuXG4gICAgLy8gQ29uY2VudHJpYyBvcmJpdGFsIHJpbmdzXG4gICAgY29uc3QgcmFkaWkgPSBbNC4wLCA4LjUsIE9SQklUX1JBRElVUywgMTcuNV07XG4gICAgZm9yIChjb25zdCByIG9mIHJhZGlpKSB7XG4gICAgICBjb25zdCBpc09yYml0ID0gTWF0aC5hYnMociAtIE9SQklUX1JBRElVUykgPCAwLjE7XG4gICAgICBjb25zdCBnZW8gPSBuZXcgVEhSRUUuUmluZ0dlb21ldHJ5KHIgLSAoaXNPcmJpdCA/IDAuMDU1IDogMC4wMjUpLCByICsgKGlzT3JiaXQgPyAwLjA1NSA6IDAuMDI1KSwgMTI4KTtcbiAgICAgIGdlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgICBjb25zdCBtYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogaXNPcmJpdCA/ICcjMzhlOGZmJyA6ICcjMWU0MjY4JyxcbiAgICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICAgIG9wYWNpdHk6IGlzT3JiaXQgPyAwLjM0IDogMC4yMixcbiAgICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgICB9KTtcbiAgICAgIGdyaWRHcm91cC5hZGQobmV3IFRIUkVFLk1lc2goZ2VvLCBtYXQpKTtcbiAgICB9XG5cbiAgICAvLyBEZWdyZWUgdGljayBtYXJrcyBhcm91bmQgdGhlIGV4b3BsYW5ldCBvcmJpdCByaW5nICsgcmFkaWFsIGF6aW11dGggbGluZXNcbiAgICBjb25zdCB0aWNrUHRzOiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAobGV0IGRlZyA9IDA7IGRlZyA8IDM2MDsgZGVnICs9IDUpIHtcbiAgICAgIGNvbnN0IHJhZCA9IChkZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICAgIGNvbnN0IG1ham9yID0gZGVnICUgMzAgPT09IDA7XG4gICAgICBjb25zdCBpbm5lciA9IE9SQklUX1JBRElVUyAtIChtYWpvciA/IDAuNTUgOiAwLjIyKTtcbiAgICAgIGNvbnN0IG91dGVyID0gT1JCSVRfUkFESVVTICsgKG1ham9yID8gMC40NSA6IDAuMTgpO1xuICAgICAgdGlja1B0cy5wdXNoKFxuICAgICAgICBNYXRoLnNpbihyYWQpICogaW5uZXIsIDAsIC1NYXRoLmNvcyhyYWQpICogaW5uZXIsXG4gICAgICAgIE1hdGguc2luKHJhZCkgKiBvdXRlciwgMCwgLU1hdGguY29zKHJhZCkgKiBvdXRlclxuICAgICAgKTtcbiAgICAgIGlmIChkZWcgJSA0NSA9PT0gMCkge1xuICAgICAgICB0aWNrUHRzLnB1c2goXG4gICAgICAgICAgTWF0aC5zaW4ocmFkKSAqIDQuMCwgMCwgLU1hdGguY29zKHJhZCkgKiA0LjAsXG4gICAgICAgICAgTWF0aC5zaW4ocmFkKSAqIChPUkJJVF9SQURJVVMgLSAwLjYpLCAwLCAtTWF0aC5jb3MocmFkKSAqIChPUkJJVF9SQURJVVMgLSAwLjYpXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IHRpY2tHZW8gPSBuZXcgVEhSRUUuQnVmZmVyR2VvbWV0cnkoKTtcbiAgICB0aWNrR2VvLnNldEF0dHJpYnV0ZSgncG9zaXRpb24nLCBuZXcgVEhSRUUuRmxvYXQzMkJ1ZmZlckF0dHJpYnV0ZSh0aWNrUHRzLCAzKSk7XG4gICAgY29uc3QgdGlja01hdCA9IG5ldyBUSFJFRS5MaW5lQmFzaWNNYXRlcmlhbCh7IGNvbG9yOiAnIzNiODJiOCcsIHRyYW5zcGFyZW50OiB0cnVlLCBvcGFjaXR5OiAwLjMyIH0pO1xuICAgIGdyaWRHcm91cC5hZGQobmV3IFRIUkVFLkxpbmVTZWdtZW50cyh0aWNrR2VvLCB0aWNrTWF0KSk7XG5cbiAgICB0aGlzLnNjZW5lLmFkZChncmlkR3JvdXApO1xuXG4gICAgLy8gRHluYW1pYyBpbmVydGlhIHJhZGl1cyByaW5nIGJlbmVhdGggdGhlIHRlbGVzY29wZSAodmlzdWFsaXplcyBtb21lbnQgb2YgaW5lcnRpYSBJKVxuICAgIGNvbnN0IGlSaW5nR2VvID0gbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgwLjk1LCAxLjAsIDY0KTtcbiAgICBpUmluZ0dlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgY29uc3QgaVJpbmdNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6ICcjZjVjMDRhJyxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC4zMixcbiAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICB9KTtcbiAgICB0aGlzLmluZXJ0aWFSaW5nTWVzaCA9IG5ldyBUSFJFRS5NZXNoKGlSaW5nR2VvLCBpUmluZ01hdCk7XG4gICAgdGhpcy5pbmVydGlhUmluZ01lc2gucG9zaXRpb24ueSA9IC0wLjk1O1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuaW5lcnRpYVJpbmdNZXNoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBWZWN0b3JzQW5kQmVhbSgpOiB2b2lkIHtcbiAgICAvLyBPcHRpY2FsIGJvcmVzaWdodCB0YXJnZXRpbmcgbGFzZXIgYmVhbSBleHRlbmRpbmcgYWxvbmcgLVogZnJvbSB0ZWxlc2NvcGUgYXBlcnR1cmVcbiAgICBjb25zdCBiZWFtTGVuID0gT1JCSVRfUkFESVVTIC0gMS44O1xuICAgIGNvbnN0IGJlYW1HZW8gPSBuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeSgwLjE4LCBiZWFtTGVuKTtcbiAgICBiZWFtR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICBiZWFtR2VvLnRyYW5zbGF0ZSgwLCAwLjA1LCAtKDIuMCArIGJlYW1MZW4gLyAyKSk7XG4gICAgdGhpcy5ib3Jlc2lnaHRNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6ICcjMzhlOGZmJyxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC42MixcbiAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIGJsZW5kaW5nOiBUSFJFRS5BZGRpdGl2ZUJsZW5kaW5nLFxuICAgIH0pO1xuICAgIHRoaXMuYm9yZXNpZ2h0QmVhbSA9IG5ldyBUSFJFRS5NZXNoKGJlYW1HZW8sIHRoaXMuYm9yZXNpZ2h0TWF0KTtcbiAgICB0aGlzLnRlbGVzY29wZVBpdm90LmFkZCh0aGlzLmJvcmVzaWdodEJlYW0pO1xuXG4gICAgLy8gQW5ndWxhciB2ZWxvY2l0eSB2ZWN0b3IgYXJyb3cgZm9yIEh1bGwgKGN5YW4pIC0gY3VydmVkIHRhbmdlbnRpYWwgdmVjdG9yIGF0IG5vc2VcbiAgICBjb25zdCBzaGFmdEdlbyA9IG5ldyBUSFJFRS5DeWxpbmRlckdlb21ldHJ5KDAuMDY1LCAwLjA2NSwgMS4wLCAxMik7XG4gICAgc2hhZnRHZW8ucm90YXRlWihNYXRoLlBJIC8gMik7XG4gICAgc2hhZnRHZW8udHJhbnNsYXRlKDAuNSwgMCwgMCk7XG4gICAgY29uc3QgaGVhZEdlbyA9IG5ldyBUSFJFRS5Db25lR2VvbWV0cnkoMC4xOSwgMC40NSwgMTQpO1xuICAgIGhlYWRHZW8ucm90YXRlWigtTWF0aC5QSSAvIDIpO1xuXG4gICAgY29uc3QgY3lhbk1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7IGNvbG9yOiAnIzM4ZThmZicsIHRyYW5zcGFyZW50OiB0cnVlLCBvcGFjaXR5OiAwLjkyIH0pO1xuICAgIHRoaXMuaHVsbFZlY1NoYWZ0ID0gbmV3IFRIUkVFLk1lc2goc2hhZnRHZW8sIGN5YW5NYXQpO1xuICAgIHRoaXMuaHVsbFZlY0hlYWQgPSBuZXcgVEhSRUUuTWVzaChoZWFkR2VvLCBjeWFuTWF0KTtcbiAgICB0aGlzLmh1bGxWZWNHcm91cC5wb3NpdGlvbi5zZXQoMCwgMC4zNSwgLTIuNTUpO1xuICAgIHRoaXMuaHVsbFZlY0dyb3VwLmFkZCh0aGlzLmh1bGxWZWNTaGFmdCwgdGhpcy5odWxsVmVjSGVhZCk7XG4gICAgdGhpcy50ZWxlc2NvcGVQaXZvdC5hZGQodGhpcy5odWxsVmVjR3JvdXApO1xuXG4gICAgLy8gQW5ndWxhciBtb21lbnR1bSB2ZWN0b3IgYXJyb3cgZm9yIFJlYWN0aW9uIFdoZWVsIChnb2xkKSAtIG9wcG9zaW5nIGFib3ZlIGZseXdoZWVsXG4gICAgY29uc3QgZ29sZE1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7IGNvbG9yOiAnI2ZmYmU0NCcsIHRyYW5zcGFyZW50OiB0cnVlLCBvcGFjaXR5OiAwLjk1IH0pO1xuICAgIHRoaXMud2hlZWxWZWNTaGFmdCA9IG5ldyBUSFJFRS5NZXNoKHNoYWZ0R2VvLCBnb2xkTWF0KTtcbiAgICB0aGlzLndoZWVsVmVjSGVhZCA9IG5ldyBUSFJFRS5NZXNoKGhlYWRHZW8sIGdvbGRNYXQpO1xuICAgIHRoaXMud2hlZWxWZWNHcm91cC5wb3NpdGlvbi5zZXQoMCwgMS4xNSwgMC4zNSk7XG4gICAgdGhpcy53aGVlbFZlY0dyb3VwLmFkZCh0aGlzLndoZWVsVmVjU2hhZnQsIHRoaXMud2hlZWxWZWNIZWFkKTtcbiAgICB0aGlzLnRlbGVzY29wZVBpdm90LmFkZCh0aGlzLndoZWVsVmVjR3JvdXApO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cFNvbGFyR2xhcmUoKTogdm9pZCB7XG4gICAgLy8gRGlzdGFudCByYWRpYW50IHN0YXIgYmVhY29uICsgdHJhbnNsdWNlbnQgZ2xhcmUgaGF6YXJkIHdlZGdlXG4gICAgY29uc3Qgc3VuR2VvID0gbmV3IFRIUkVFLlNwaGVyZUdlb21ldHJ5KDIuMSwgMjQsIDI0KTtcbiAgICBjb25zdCBzdW5NYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoeyBjb2xvcjogJyNmZmYzYzQnIH0pO1xuICAgIGNvbnN0IHN1bk1lc2ggPSBuZXcgVEhSRUUuTWVzaChzdW5HZW8sIHN1bk1hdCk7XG4gICAgc3VuTWVzaC5wb3NpdGlvbi5zZXQoMCwgMCwgLTI0KTtcbiAgICB0aGlzLmdsYXJlR3JvdXAuYWRkKHN1bk1lc2gpO1xuXG4gICAgY29uc3QgaGFsb0dlbyA9IG5ldyBUSFJFRS5DaXJjbGVHZW9tZXRyeSg1LjgsIDMyKTtcbiAgICBoYWxvR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICBjb25zdCBoYWxvTWF0ID0gbmV3IFRIUkVFLlNoYWRlck1hdGVyaWFsKHtcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgICBibGVuZGluZzogVEhSRUUuQWRkaXRpdmVCbGVuZGluZyxcbiAgICAgIHVuaWZvcm1zOiB7fSxcbiAgICAgIHZlcnRleFNoYWRlcjogYHZhcnlpbmcgdmVjMiB2VXY7IHZvaWQgbWFpbigpeyB2VXYgPSB1djsgZ2xfUG9zaXRpb24gPSBwcm9qZWN0aW9uTWF0cml4ICogbW9kZWxWaWV3TWF0cml4ICogdmVjNChwb3NpdGlvbiwxLjApOyB9YCxcbiAgICAgIGZyYWdtZW50U2hhZGVyOiBgXG4gICAgICAgIHZhcnlpbmcgdmVjMiB2VXY7XG4gICAgICAgIHZvaWQgbWFpbigpIHtcbiAgICAgICAgICBmbG9hdCBkID0gbGVuZ3RoKHZVdiAtIDAuNSkgKiAyLjA7XG4gICAgICAgICAgZmxvYXQgYSA9IHBvdyhtYXgoMC4wLCAxLjAgLSBkKSwgMi4yKSAqIDAuNzI7XG4gICAgICAgICAgZ2xfRnJhZ0NvbG9yID0gdmVjNCgxLjAsIDAuNzgsIDAuMzIsIGEpO1xuICAgICAgICB9XG4gICAgICBgLFxuICAgIH0pO1xuICAgIGNvbnN0IGhhbG8gPSBuZXcgVEhSRUUuTWVzaChoYWxvR2VvLCBoYWxvTWF0KTtcbiAgICBoYWxvLnBvc2l0aW9uLnNldCgwLCAtMC40LCAtMjQpO1xuICAgIHRoaXMuZ2xhcmVHcm91cC5hZGQoaGFsbyk7XG5cbiAgICAvLyBHbGFyZSB3ZWRnZSBvbiB0aGUgb3JiaXRhbCBwbGFuZSBwb2ludGluZyBmcm9tIGNlbnRlciB0b3dhcmQgc3VuXG4gICAgY29uc3QgY29uZUdlbyA9IG5ldyBUSFJFRS5DaXJjbGVHZW9tZXRyeShPUkJJVF9SQURJVVMgKyAyLjUsIDMyLCBNYXRoLlBJIC8gMiAtIDAuNDIsIDAuODQpO1xuICAgIGNvbmVHZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgIHRoaXMuZ2xhcmVDb25lTWF0ID0gbmV3IFRIUkVFLlNoYWRlck1hdGVyaWFsKHtcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgICBzaWRlOiBUSFJFRS5Eb3VibGVTaWRlLFxuICAgICAgYmxlbmRpbmc6IFRIUkVFLkFkZGl0aXZlQmxlbmRpbmcsXG4gICAgICB1bmlmb3Jtczoge1xuICAgICAgICB1VGltZTogeyB2YWx1ZTogMCB9LFxuICAgICAgICB1SW50ZW5zaXR5OiB7IHZhbHVlOiAwLjI2IH0sXG4gICAgICB9LFxuICAgICAgdmVydGV4U2hhZGVyOiBgXG4gICAgICAgIHZhcnlpbmcgdmVjMyB2UG9zO1xuICAgICAgICB2b2lkIG1haW4oKSB7XG4gICAgICAgICAgdlBvcyA9IHBvc2l0aW9uO1xuICAgICAgICAgIGdsX1Bvc2l0aW9uID0gcHJvamVjdGlvbk1hdHJpeCAqIG1vZGVsVmlld01hdHJpeCAqIHZlYzQocG9zaXRpb24sIDEuMCk7XG4gICAgICAgIH1cbiAgICAgIGAsXG4gICAgICBmcmFnbWVudFNoYWRlcjogYFxuICAgICAgICB1bmlmb3JtIGZsb2F0IHVUaW1lO1xuICAgICAgICB1bmlmb3JtIGZsb2F0IHVJbnRlbnNpdHk7XG4gICAgICAgIHZhcnlpbmcgdmVjMyB2UG9zO1xuICAgICAgICB2b2lkIG1haW4oKSB7XG4gICAgICAgICAgZmxvYXQgZGlzdCA9IGxlbmd0aCh2UG9zLnh6KSAvIDE2LjU7XG4gICAgICAgICAgZmxvYXQgcHVsc2UgPSAwLjg2ICsgMC4xNCAqIHNpbih1VGltZSAqIDMuMCAtIGRpc3QgKiA4LjApO1xuICAgICAgICAgIGZsb2F0IGFscGhhID0gc21vb3Roc3RlcCgwLjA1LCAwLjksIGRpc3QpICogdUludGVuc2l0eSAqIHB1bHNlO1xuICAgICAgICAgIGdsX0ZyYWdDb2xvciA9IHZlYzQoMS4wLCAwLjc0LCAwLjI0LCBhbHBoYSk7XG4gICAgICAgIH1cbiAgICAgIGAsXG4gICAgfSk7XG4gICAgdGhpcy5nbGFyZUNvbmVNZXNoID0gbmV3IFRIUkVFLk1lc2goY29uZUdlbywgdGhpcy5nbGFyZUNvbmVNYXQpO1xuICAgIHRoaXMuZ2xhcmVDb25lTWVzaC5wb3NpdGlvbi55ID0gLTEuMTI7XG4gICAgdGhpcy5nbGFyZUdyb3VwLmFkZCh0aGlzLmdsYXJlQ29uZU1lc2gpO1xuXG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5nbGFyZUdyb3VwKTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBsb2FkQXNzZXRzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHRleExvYWRlciA9IG5ldyBUSFJFRS5UZXh0dXJlTG9hZGVyKCk7XG4gICAgY29uc3QgZ2x0ZkxvYWRlciA9IG5ldyBHTFRGTG9hZGVyKCk7XG5cbiAgICBjb25zdCBbc2t5VGV4LCB0ZWxlR2x0ZiwgZGVicmlzR2x0Zl0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICB0ZXhMb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvdGV4dHVyZXMvc3BhY2Vfc2t5Ym94LmpwZycpLFxuICAgICAgZ2x0ZkxvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy9tb2RlbHMvdGVsZXNjb3BlLmdsYicpLFxuICAgICAgZ2x0ZkxvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy9tb2RlbHMvZGVicmlzLmdsYicpLFxuICAgIF0pO1xuXG4gICAgLy8gRXF1aXJlY3Rhbmd1bGFyIHNreWJveCArIFBNUkVNIG1ldGFsbGljIHJlZmxlY3Rpb25zXG4gICAgc2t5VGV4Lm1hcHBpbmcgPSBUSFJFRS5FcXVpcmVjdGFuZ3VsYXJSZWZsZWN0aW9uTWFwcGluZztcbiAgICBza3lUZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRoaXMuc2NlbmUuYmFja2dyb3VuZCA9IHNreVRleDtcbiAgICB0aGlzLnNjZW5lLmJhY2tncm91bmRJbnRlbnNpdHkgPSAwLjY1O1xuXG4gICAgY29uc3QgcG1yZW0gPSBuZXcgVEhSRUUuUE1SRU1HZW5lcmF0b3IodGhpcy5yZW5kZXJlcik7XG4gICAgdGhpcy5zY2VuZS5lbnZpcm9ubWVudCA9IHBtcmVtLmZyb21FcXVpcmVjdGFuZ3VsYXIoc2t5VGV4KS50ZXh0dXJlO1xuICAgIHRoaXMuc2NlbmUuZW52aXJvbm1lbnRJbnRlbnNpdHkgPSAwLjg1O1xuICAgIHBtcmVtLmRpc3Bvc2UoKTtcblxuICAgIC8vIEF0dGFjaCBhcnRpY3VsYXRlZCB0ZWxlc2NvcGUgbW9kZWxcbiAgICBjb25zdCB0ZWxlU2NlbmUgPSB0ZWxlR2x0Zi5zY2VuZTtcbiAgICB0ZWxlU2NlbmUudHJhdmVyc2UoKG9iaikgPT4ge1xuICAgICAgaWYgKG9iaiBpbnN0YW5jZW9mIFRIUkVFLk1lc2gpIHtcbiAgICAgICAgb2JqLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgICBvYmoucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAob2JqLm5hbWUgPT09ICdSZWFjdGlvbldoZWVsJykgdGhpcy5yZWFjdGlvbldoZWVsID0gb2JqO1xuICAgICAgaWYgKG9iai5uYW1lID09PSAnV2luZ0xlZnQnKSB7XG4gICAgICAgIHRoaXMud2luZ0xlZnQgPSBvYmo7XG4gICAgICAgIHRoaXMud2luZ0xlZnRCYXNlWCA9IG9iai5wb3NpdGlvbi54O1xuICAgICAgfVxuICAgICAgaWYgKG9iai5uYW1lID09PSAnV2luZ1JpZ2h0Jykge1xuICAgICAgICB0aGlzLndpbmdSaWdodCA9IG9iajtcbiAgICAgICAgdGhpcy53aW5nUmlnaHRCYXNlWCA9IG9iai5wb3NpdGlvbi54O1xuICAgICAgfVxuICAgICAgaWYgKG9iai5uYW1lID09PSAnR3lyb1JpbmdPdXRlcicpIHRoaXMuZ3lyb1JpbmdPdXRlciA9IG9iajtcbiAgICAgIGlmIChvYmoubmFtZSA9PT0gJ0d5cm9SaW5nTWlkJykgdGhpcy5neXJvUmluZ01pZCA9IG9iajtcbiAgICB9KTtcbiAgICB0aGlzLnRlbGVzY29wZVBpdm90LmFkZCh0ZWxlU2NlbmUpO1xuXG4gICAgLy8gRXh0cmFjdCAzIGRlYnJpcyBtZXNoIHRlbXBsYXRlc1xuICAgIGRlYnJpc0dsdGYuc2NlbmUuY2hpbGRyZW4uZm9yRWFjaCgoY2hpbGQpID0+IHtcbiAgICAgIGNvbnN0IGNsb25lID0gY2hpbGQuY2xvbmUodHJ1ZSk7XG4gICAgICBjbG9uZS5wb3NpdGlvbi5zZXQoMCwgMCwgMCk7XG4gICAgICB0aGlzLmRlYnJpc1RlbXBsYXRlcy5wdXNoKGNsb25lKTtcbiAgICB9KTtcblxuICAgIC8vIFdhcm0gdXAgc2hhZGVycyBiZWZvcmUgdW5sb2NraW5nIHRoZSBTdGFydCBidXR0b25cbiAgICBhd2FpdCB3YXJtdXBTaGFkZXJzKHtcbiAgICAgIHJlbmRlcmVyOiB0aGlzLnJlbmRlcmVyLFxuICAgICAgc2NlbmU6IHRoaXMuc2NlbmUsXG4gICAgICBjYW1lcmE6IHRoaXMuY2FtZXJhLFxuICAgICAgY29tcG9zZXI6IHRoaXMuY29tcG9zZXIsXG4gICAgICBkZWZlcnJlZE9iamVjdHM6IHRoaXMuZGVicmlzVGVtcGxhdGVzLFxuICAgICAgdGV4dHVyZXM6IFtza3lUZXhdLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldEV4b3BsYW5ldHMoc3BlY3M6IEV4b3BsYW5ldFNwZWNbXSk6IHZvaWQge1xuICAgIC8vIERpc3Bvc2Ugb2xkIHZpc3VhbHNcbiAgICB3aGlsZSAodGhpcy5leG9wbGFuZXRHcm91cC5jaGlsZHJlbi5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLmV4b3BsYW5ldEdyb3VwLnJlbW92ZSh0aGlzLmV4b3BsYW5ldEdyb3VwLmNoaWxkcmVuWzBdKTtcbiAgICB9XG4gICAgdGhpcy5leG9wbGFuZXRWaXN1YWxzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IHNwZWMgb2Ygc3BlY3MpIHtcbiAgICAgIGNvbnN0IGdyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gICAgICAvLyBhbmdsZSA9IDAgLT4gKDAsIDAsIC1SKSwgYW5nbGUgaW5jcmVhc2VzIENDVyBhcm91bmQgK1k6XG4gICAgICAvLyBJbiBUaHJlZS5qcywgcm90YXRpbmcgbG9jYWwgKDAsMCwtMSkgYnkgWT1hbmdsZSBnaXZlcyAoLXNpbihhbmdsZSksIDAsIC1jb3MoYW5nbGUpKVxuICAgICAgY29uc3QgcHggPSAtTWF0aC5zaW4oc3BlYy5hbmdsZSkgKiBzcGVjLm9yYml0UmFkaXVzO1xuICAgICAgY29uc3QgcHogPSAtTWF0aC5jb3Moc3BlYy5hbmdsZSkgKiBzcGVjLm9yYml0UmFkaXVzO1xuICAgICAgZ3JvdXAucG9zaXRpb24uc2V0KHB4LCAwLCBweik7XG5cbiAgICAgIC8vIFByb2NlZHVyYWwgYmFuZGVkIGV4b3BsYW5ldCBzaGFkZXIgd2l0aCBGcmVzbmVsIGF0bW9zcGhlcmUgcmltXG4gICAgICBjb25zdCBwbGFuZXRHZW8gPSBuZXcgVEhSRUUuU3BoZXJlR2VvbWV0cnkoc3BlYy5yYWRpdXMsIDM2LCAyOCk7XG4gICAgICBjb25zdCBwbGFuZXRNYXQgPSBuZXcgVEhSRUUuU2hhZGVyTWF0ZXJpYWwoe1xuICAgICAgICB1bmlmb3Jtczoge1xuICAgICAgICAgIHVDb2xvckE6IHsgdmFsdWU6IG5ldyBUSFJFRS5Db2xvcihzcGVjLmNvbG9yQSkgfSxcbiAgICAgICAgICB1Q29sb3JCOiB7IHZhbHVlOiBuZXcgVEhSRUUuQ29sb3Ioc3BlYy5jb2xvckIpIH0sXG4gICAgICAgICAgdUF0bW86IHsgdmFsdWU6IG5ldyBUSFJFRS5Db2xvcihzcGVjLmF0bW9zcGhlcmVDb2xvcikgfSxcbiAgICAgICAgICB1VGltZTogeyB2YWx1ZTogMCB9LFxuICAgICAgICB9LFxuICAgICAgICB2ZXJ0ZXhTaGFkZXI6IGBcbiAgICAgICAgICB2YXJ5aW5nIHZlYzMgdk5vcm1hbDtcbiAgICAgICAgICB2YXJ5aW5nIHZlYzMgdkxvY2FsUG9zO1xuICAgICAgICAgIHZhcnlpbmcgdmVjMyB2V29ybGRQb3M7XG4gICAgICAgICAgdm9pZCBtYWluKCkge1xuICAgICAgICAgICAgdkxvY2FsUG9zID0gcG9zaXRpb247XG4gICAgICAgICAgICB2Tm9ybWFsID0gbm9ybWFsaXplKG5vcm1hbE1hdHJpeCAqIG5vcm1hbCk7XG4gICAgICAgICAgICB2ZWM0IHdwID0gbW9kZWxNYXRyaXggKiB2ZWM0KHBvc2l0aW9uLCAxLjApO1xuICAgICAgICAgICAgdldvcmxkUG9zID0gd3AueHl6O1xuICAgICAgICAgICAgZ2xfUG9zaXRpb24gPSBwcm9qZWN0aW9uTWF0cml4ICogdmlld01hdHJpeCAqIHdwO1xuICAgICAgICAgIH1cbiAgICAgICAgYCxcbiAgICAgICAgZnJhZ21lbnRTaGFkZXI6IGBcbiAgICAgICAgICB1bmlmb3JtIHZlYzMgdUNvbG9yQTtcbiAgICAgICAgICB1bmlmb3JtIHZlYzMgdUNvbG9yQjtcbiAgICAgICAgICB1bmlmb3JtIHZlYzMgdUF0bW87XG4gICAgICAgICAgdW5pZm9ybSBmbG9hdCB1VGltZTtcbiAgICAgICAgICB2YXJ5aW5nIHZlYzMgdk5vcm1hbDtcbiAgICAgICAgICB2YXJ5aW5nIHZlYzMgdkxvY2FsUG9zO1xuICAgICAgICAgIHZhcnlpbmcgdmVjMyB2V29ybGRQb3M7XG4gICAgICAgICAgdm9pZCBtYWluKCkge1xuICAgICAgICAgICAgdmVjMyBuID0gbm9ybWFsaXplKHZOb3JtYWwpO1xuICAgICAgICAgICAgdmVjMyBsaWdodERpciA9IG5vcm1hbGl6ZSh2ZWMzKDAuNTUsIDAuNzIsIDAuNDIpKTtcbiAgICAgICAgICAgIGZsb2F0IGRpZmYgPSBtYXgoZG90KG4sIGxpZ2h0RGlyKSwgMC4xNik7XG4gICAgICAgICAgICBmbG9hdCBiYW5kcyA9IDAuNSArIDAuNSAqIHNpbih2TG9jYWxQb3MueSAqIDYuNSArIHNpbih2TG9jYWxQb3MueCAqIDMuNSArIHVUaW1lICogMC4yNSkgKiAxLjEpO1xuICAgICAgICAgICAgdmVjMyBiYXNlID0gbWl4KHVDb2xvckEsIHVDb2xvckIsIGJhbmRzKTtcbiAgICAgICAgICAgIHZlYzMgdmlld0RpciA9IG5vcm1hbGl6ZShjYW1lcmFQb3NpdGlvbiAtIHZXb3JsZFBvcyk7XG4gICAgICAgICAgICBmbG9hdCBmcmVzbmVsID0gcG93KG1heCgxLjAgLSBtYXgoZG90KG4sIHZpZXdEaXIpLCAwLjApLCAwLjApLCAyLjgpO1xuICAgICAgICAgICAgdmVjMyBjb2wgPSBiYXNlICogKDAuMjAgKyBkaWZmICogMC42MikgKyB1QXRtbyAqIGZyZXNuZWwgKiAwLjUyO1xuICAgICAgICAgICAgZ2xfRnJhZ0NvbG9yID0gdmVjNChjb2wsIDEuMCk7XG4gICAgICAgICAgfVxuICAgICAgICBgLFxuICAgICAgfSk7XG4gICAgICBjb25zdCBwbGFuZXRNZXNoID0gbmV3IFRIUkVFLk1lc2gocGxhbmV0R2VvLCBwbGFuZXRNYXQpO1xuICAgICAgZ3JvdXAuYWRkKHBsYW5ldE1lc2gpO1xuXG4gICAgICBpZiAoc3BlYy5oYXNSaW5nKSB7XG4gICAgICAgIGNvbnN0IHJpbmdHZW8gPSBuZXcgVEhSRUUuUmluZ0dlb21ldHJ5KHNwZWMucmFkaXVzICogMS4zMiwgc3BlYy5yYWRpdXMgKiAxLjg4LCA0OCk7XG4gICAgICAgIHJpbmdHZW8ucm90YXRlWChNYXRoLlBJICogMC40Mik7XG4gICAgICAgIGNvbnN0IHJpbmdNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgICAgIGNvbG9yOiBzcGVjLmNvbG9yQixcbiAgICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgICBvcGFjaXR5OiAwLjQ1LFxuICAgICAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICAgICAgZGVwdGhXcml0ZTogZmFsc2UsXG4gICAgICAgIH0pO1xuICAgICAgICBncm91cC5hZGQobmV3IFRIUkVFLk1lc2gocmluZ0dlbywgcmluZ01hdCkpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY2hlbWF0aWMgdGFyZ2V0IGJyYWNrZXQgcmluZyAoaG9yaXpvbnRhbCBvbiBYWiBwbGFuZSlcbiAgICAgIGNvbnN0IGJyYWNrZXRHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgICAgY29uc3Qgb3V0ZXJHZW8gPSBuZXcgVEhSRUUuUmluZ0dlb21ldHJ5KHNwZWMucmFkaXVzICsgMC41Miwgc3BlYy5yYWRpdXMgKyAwLjYyLCA0OCk7XG4gICAgICBvdXRlckdlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgICBjb25zdCBvdXRlck1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAnIzM4ZThmZicsXG4gICAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgICBvcGFjaXR5OiAwLjU1LFxuICAgICAgICBzaWRlOiBUSFJFRS5Eb3VibGVTaWRlLFxuICAgICAgICBkZXB0aFdyaXRlOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgICAgYnJhY2tldEdyb3VwLmFkZChuZXcgVEhSRUUuTWVzaChvdXRlckdlbywgb3V0ZXJNYXQpKTtcblxuICAgICAgY29uc3QgbG9ja1JpbmdHZW8gPSBuZXcgVEhSRUUuUmluZ0dlb21ldHJ5KHNwZWMucmFkaXVzICsgMC43Miwgc3BlYy5yYWRpdXMgKyAwLjkyLCA0OCk7XG4gICAgICBsb2NrUmluZ0dlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgICBjb25zdCBsb2NrUmluZ01hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAnI2Y1YzA0YScsXG4gICAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgICBvcGFjaXR5OiAwLjAsXG4gICAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICAgIGRlcHRoV3JpdGU6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgICBjb25zdCBsb2NrUmluZ01lc2ggPSBuZXcgVEhSRUUuTWVzaChsb2NrUmluZ0dlbywgbG9ja1JpbmdNYXQpO1xuICAgICAgYnJhY2tldEdyb3VwLmFkZChsb2NrUmluZ01lc2gpO1xuXG4gICAgICBncm91cC5hZGQoYnJhY2tldEdyb3VwKTtcbiAgICAgIHRoaXMuZXhvcGxhbmV0R3JvdXAuYWRkKGdyb3VwKTtcbiAgICAgIHRoaXMuZXhvcGxhbmV0VmlzdWFscy5wdXNoKHtcbiAgICAgICAgc3BlYyxcbiAgICAgICAgZ3JvdXAsXG4gICAgICAgIHBsYW5ldE1lc2gsXG4gICAgICAgIGJyYWNrZXRHcm91cCxcbiAgICAgICAgbG9ja1JpbmdNYXQsXG4gICAgICAgIGxvY2tSaW5nTWVzaCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyRGFtYWdlU2hha2UoKTogdm9pZCB7XG4gICAgdGhpcy5zaGFrZVRpbWUgPSAwLjMyO1xuICB9XG5cbiAgcHVibGljIHN5bmNEZWJyaXMoZGVicmlzTGlzdDogRGVicmlzT2JqZWN0W10sIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVJZHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICBmb3IgKGNvbnN0IGQgb2YgZGVicmlzTGlzdCkge1xuICAgICAgaWYgKCFkLmFjdGl2ZSkgY29udGludWU7XG4gICAgICBhY3RpdmVJZHMuYWRkKGQuaWQpO1xuICAgICAgbGV0IGVudHJ5ID0gdGhpcy5kZWJyaXNQb29sLmdldChkLmlkKTtcbiAgICAgIGlmICghZW50cnkgJiYgdGhpcy5kZWJyaXNUZW1wbGF0ZXMubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCB0bXBsID0gdGhpcy5kZWJyaXNUZW1wbGF0ZXNbZC52YXJpYW50ICUgdGhpcy5kZWJyaXNUZW1wbGF0ZXMubGVuZ3RoXTtcbiAgICAgICAgY29uc3QgbWVzaCA9IHRtcGwuY2xvbmUodHJ1ZSk7XG4gICAgICAgIG1lc2guc2NhbGUuc2V0U2NhbGFyKGQucmFkaXVzICogMS4yNSk7XG4gICAgICAgIHRoaXMuZGVicmlzR3JvdXAuYWRkKG1lc2gpO1xuXG4gICAgICAgIC8vIEZhaW50IHJlZCB3YXJuaW5nIHRyYWplY3RvcnkgbGluZSBhaGVhZCBvZiBkZWJyaXNcbiAgICAgICAgY29uc3QgbGluZUdlbyA9IG5ldyBUSFJFRS5CdWZmZXJHZW9tZXRyeSgpLnNldEZyb21Qb2ludHMoW1xuICAgICAgICAgIG5ldyBUSFJFRS5WZWN0b3IzKDAsIDAsIDApLFxuICAgICAgICAgIG5ldyBUSFJFRS5WZWN0b3IzKGQudnggKiAyLjIsIDAsIGQudnogKiAyLjIpLFxuICAgICAgICBdKTtcbiAgICAgICAgY29uc3QgbGluZU1hdCA9IG5ldyBUSFJFRS5MaW5lQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgICAgY29sb3I6ICcjZmY1NjY2JyxcbiAgICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgICBvcGFjaXR5OiAwLjM1LFxuICAgICAgICB9KTtcbiAgICAgICAgY29uc3QgdHJhaWwgPSBuZXcgVEhSRUUuTGluZShsaW5lR2VvLCBsaW5lTWF0KTtcbiAgICAgICAgdGhpcy5kZWJyaXNHcm91cC5hZGQodHJhaWwpO1xuXG4gICAgICAgIGVudHJ5ID0geyBtZXNoLCB0cmFpbCB9O1xuICAgICAgICB0aGlzLmRlYnJpc1Bvb2wuc2V0KGQuaWQsIGVudHJ5KTtcbiAgICAgIH1cbiAgICAgIGlmIChlbnRyeSkge1xuICAgICAgICBlbnRyeS5tZXNoLnBvc2l0aW9uLnNldChkLngsIDAsIGQueik7XG4gICAgICAgIGVudHJ5Lm1lc2gucm90YXRpb24ueCArPSBkLnJvdFNwZWVkWCAqIGR0O1xuICAgICAgICBlbnRyeS5tZXNoLnJvdGF0aW9uLnkgKz0gZC5yb3RTcGVlZFkgKiBkdDtcbiAgICAgICAgZW50cnkudHJhaWwucG9zaXRpb24uc2V0KGQueCwgLTAuMzUsIGQueik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBbaWQsIGVudHJ5XSBvZiB0aGlzLmRlYnJpc1Bvb2wuZW50cmllcygpKSB7XG4gICAgICBpZiAoIWFjdGl2ZUlkcy5oYXMoaWQpKSB7XG4gICAgICAgIHRoaXMuZGVicmlzR3JvdXAucmVtb3ZlKGVudHJ5Lm1lc2gpO1xuICAgICAgICB0aGlzLmRlYnJpc0dyb3VwLnJlbW92ZShlbnRyeS50cmFpbCk7XG4gICAgICAgIGVudHJ5LnRyYWlsLmdlb21ldHJ5LmRpc3Bvc2UoKTtcbiAgICAgICAgKGVudHJ5LnRyYWlsLm1hdGVyaWFsIGFzIFRIUkVFLk1hdGVyaWFsKS5kaXNwb3NlKCk7XG4gICAgICAgIHRoaXMuZGVicmlzUG9vbC5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoXG4gICAgcGh5czogUGh5c2ljc1N0YXRlLFxuICAgIGFjdGl2ZVRhcmdldDogRXhvcGxhbmV0U3BlYyB8IG51bGwsXG4gICAgbW9kZTogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdmb2N1cycgfCAnc3BlY3RyYScsXG4gICAgZHQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyAxLiBVcGRhdGUgdGVsZXNjb3BlIGh1bGwsIHJlYWN0aW9uIHdoZWVsLCBneXJvIHJpbmdzLCBhbmQgdGVsZXNjb3Bpbmcgc29sYXIgd2luZ3NcbiAgICB0aGlzLnRlbGVzY29wZVBpdm90LnJvdGF0aW9uLnkgPSBwaHlzLmh1bGxBbmdsZTtcbiAgICBpZiAodGhpcy5yZWFjdGlvbldoZWVsKSB7XG4gICAgICB0aGlzLnJlYWN0aW9uV2hlZWwucm90YXRpb24ueSA9IHBoeXMud2hlZWxBbmdsZTtcbiAgICB9XG4gICAgaWYgKHRoaXMud2luZ0xlZnQgJiYgdGhpcy53aW5nUmlnaHQpIHtcbiAgICAgIC8vIFNsaWRlIHdpbmdzIGlud2FyZCB3aGVuIHdpbmdFeHRlbnNpb24gLT4gMCwgb3V0d2FyZCB3aGVuIC0+IDFcbiAgICAgIGNvbnN0IHJldHJhY3RPZmZzZXQgPSAoMSAtIHBoeXMud2luZ0V4dGVuc2lvbikgKiAxLjE4O1xuICAgICAgdGhpcy53aW5nTGVmdC5wb3NpdGlvbi54ID0gdGhpcy53aW5nTGVmdEJhc2VYICsgcmV0cmFjdE9mZnNldDtcbiAgICAgIHRoaXMud2luZ1JpZ2h0LnBvc2l0aW9uLnggPSB0aGlzLndpbmdSaWdodEJhc2VYIC0gcmV0cmFjdE9mZnNldDtcbiAgICAgIC8vIFNsaWdodCBzY2FsZSBjb21wcmVzc2lvbiBvbiBib29tIHNvIGl0IHR1Y2tzIHNsZWVrbHkgaW50byB0aGUgaHViXG4gICAgICBjb25zdCBzeCA9IDAuNTUgKyBwaHlzLndpbmdFeHRlbnNpb24gKiAwLjQ1O1xuICAgICAgdGhpcy53aW5nTGVmdC5zY2FsZS54ID0gc3g7XG4gICAgICB0aGlzLndpbmdSaWdodC5zY2FsZS54ID0gc3g7XG4gICAgfVxuICAgIGlmICh0aGlzLmd5cm9SaW5nT3V0ZXIgJiYgdGhpcy5neXJvUmluZ01pZCkge1xuICAgICAgdGhpcy5neXJvUmluZ091dGVyLnJvdGF0aW9uLnggPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjkpICogMC4yMiArIHBoeXMuaHVsbE9tZWdhICogMC4xNDtcbiAgICAgIHRoaXMuZ3lyb1JpbmdNaWQucm90YXRpb24ueiA9IE1hdGguY29zKHRoaXMuZWxhcHNlZCAqIDEuMikgKiAwLjI1IC0gcGh5cy53aGVlbE9tZWdhICogMC4wMTU7XG4gICAgfVxuXG4gICAgLy8gRHluYW1pYyBpbmVydGlhIHJpbmcgc2NhbGUgYmVuZWF0aCB0ZWxlc2NvcGVcbiAgICBjb25zdCBpUmFkaXVzID0gMS40NSArIHBoeXMud2luZ0V4dGVuc2lvbiAqIDIuMTU7XG4gICAgdGhpcy5pbmVydGlhUmluZ01lc2guc2NhbGUuc2V0U2NhbGFyKGlSYWRpdXMpO1xuXG4gICAgLy8gMi4gVXBkYXRlIDNEIGFuZ3VsYXItbW9tZW50dW0gdmVjdG9ycyAoY3Jpc3AgdmlzdWFsIGFycm93cyEpXG4gICAgY29uc3QgaHVsbE1hZyA9IE1hdGgubWluKDMuMiwgTWF0aC5hYnMocGh5cy5odWxsT21lZ2EpICogMS40NSk7XG4gICAgaWYgKGh1bGxNYWcgPiAwLjA4KSB7XG4gICAgICB0aGlzLmh1bGxWZWNHcm91cC52aXNpYmxlID0gdHJ1ZTtcbiAgICAgIC8vIFBvc2l0aXZlIGh1bGxPbWVnYSByb3RhdGVzIENDVyBhcm91bmQgK1ksIHNvIHRoZSBub3NlICgtWikgbW92ZXMgdG93YXJkIC1YXG4gICAgICBjb25zdCBkaXIgPSBwaHlzLmh1bGxPbWVnYSA+IDAgPyAtMSA6IDE7XG4gICAgICB0aGlzLmh1bGxWZWNTaGFmdC5zY2FsZS5zZXQoaHVsbE1hZywgMSwgMSk7XG4gICAgICB0aGlzLmh1bGxWZWNTaGFmdC5yb3RhdGlvbi55ID0gZGlyID4gMCA/IDAgOiBNYXRoLlBJO1xuICAgICAgdGhpcy5odWxsVmVjSGVhZC5wb3NpdGlvbi54ID0gZGlyICogKGh1bGxNYWcgKyAwLjE4KTtcbiAgICAgIHRoaXMuaHVsbFZlY0hlYWQucm90YXRpb24ueSA9IGRpciA+IDAgPyAwIDogTWF0aC5QSTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWxsVmVjR3JvdXAudmlzaWJsZSA9IGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IHdoZWVsTWFnID0gTWF0aC5taW4oMy4wLCBNYXRoLmFicyhwaHlzLndoZWVsT21lZ2EpICogMC4xMik7XG4gICAgaWYgKHdoZWVsTWFnID4gMC4wOCkge1xuICAgICAgdGhpcy53aGVlbFZlY0dyb3VwLnZpc2libGUgPSB0cnVlO1xuICAgICAgLy8gT3Bwb3NpbmcgZGlyZWN0aW9uIHRvIGh1bGwgdmVjdG9yIHNvIGNvbnNlcnZhdGlvbiBMX2h1bGwgKyBMX3doZWVsID0gMCBpcyB2aXN1YWxseSB1bm1pc3Rha2FibGUhXG4gICAgICBjb25zdCBkaXIgPSBwaHlzLndoZWVsT21lZ2EgPiAwID8gMSA6IC0xO1xuICAgICAgdGhpcy53aGVlbFZlY1NoYWZ0LnNjYWxlLnNldCh3aGVlbE1hZywgMSwgMSk7XG4gICAgICB0aGlzLndoZWVsVmVjU2hhZnQucm90YXRpb24ueSA9IGRpciA+IDAgPyAwIDogTWF0aC5QSTtcbiAgICAgIHRoaXMud2hlZWxWZWNIZWFkLnBvc2l0aW9uLnggPSBkaXIgKiAod2hlZWxNYWcgKyAwLjE4KTtcbiAgICAgIHRoaXMud2hlZWxWZWNIZWFkLnJvdGF0aW9uLnkgPSBkaXIgPiAwID8gMCA6IE1hdGguUEk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMud2hlZWxWZWNHcm91cC52aXNpYmxlID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gMy4gQm9yZXNpZ2h0IHRhcmdldGluZyBiZWFtIGNvbG9yICYgZ2xhcmUgZmxpY2tlclxuICAgIGlmIChwaHlzLmdsYXJlSW50ZW5zaXR5ID4gMC40NSkge1xuICAgICAgdGhpcy5ib3Jlc2lnaHRNYXQuY29sb3Iuc2V0KCcjZmZhZTQyJyk7XG4gICAgICB0aGlzLmJvcmVzaWdodE1hdC5vcGFjaXR5ID0gMC4yMiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMyKSAqIDAuMTU7XG4gICAgfSBlbHNlIGlmIChwaHlzLmlzQWxpZ25lZCkge1xuICAgICAgdGhpcy5ib3Jlc2lnaHRNYXQuY29sb3Iuc2V0KCcjZjVjMDRhJyk7XG4gICAgICB0aGlzLmJvcmVzaWdodE1hdC5vcGFjaXR5ID0gMC44ODtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ib3Jlc2lnaHRNYXQuY29sb3Iuc2V0KCcjMzhlOGZmJyk7XG4gICAgICB0aGlzLmJvcmVzaWdodE1hdC5vcGFjaXR5ID0gMC41MjtcbiAgICB9XG5cbiAgICAvLyA0LiBTb2xhciBnbGFyZSBvcmllbnRhdGlvbiAmIGNvbmUgd2lkdGhcbiAgICB0aGlzLmdsYXJlR3JvdXAucm90YXRpb24ueSA9IHBoeXMuc3VuQW5nbGU7XG4gICAgdGhpcy5nbGFyZUNvbmVNYXQudW5pZm9ybXMudVRpbWUudmFsdWUgPSB0aGlzLmVsYXBzZWQ7XG4gICAgdGhpcy5nbGFyZUNvbmVNZXNoLnNjYWxlLnggPSBwaHlzLnN1bkNvbmVIYWxmQW5nbGUgLyAwLjQyO1xuXG4gICAgLy8gNS4gRXhvcGxhbmV0cyByb3RhdGlvbiAmIGxvY2stb24gcmluZyBmZWVkYmFja1xuICAgIGZvciAoY29uc3QgZXYgb2YgdGhpcy5leG9wbGFuZXRWaXN1YWxzKSB7XG4gICAgICBldi5wbGFuZXRNZXNoLnJvdGF0aW9uLnkgKz0gZHQgKiAwLjE4O1xuICAgICAgKGV2LnBsYW5ldE1lc2gubWF0ZXJpYWwgYXMgVEhSRUUuU2hhZGVyTWF0ZXJpYWwpLnVuaWZvcm1zLnVUaW1lLnZhbHVlID0gdGhpcy5lbGFwc2VkO1xuXG4gICAgICBjb25zdCBpc0N1cnJlbnQgPSBhY3RpdmVUYXJnZXQgIT09IG51bGwgJiYgZXYuc3BlYy5pZCA9PT0gYWN0aXZlVGFyZ2V0LmlkO1xuICAgICAgZXYuYnJhY2tldEdyb3VwLnZpc2libGUgPSAhZXYuc3BlYy5zY2FubmVkO1xuICAgICAgaWYgKGlzQ3VycmVudCAmJiAhZXYuc3BlYy5zY2FubmVkKSB7XG4gICAgICAgIGV2LmJyYWNrZXRHcm91cC5yb3RhdGlvbi55ID0gdGhpcy5lbGFwc2VkICogMC41NTtcbiAgICAgICAgZXYubG9ja1JpbmdNYXQub3BhY2l0eSA9IHBoeXMubG9ja1Byb2dyZXNzID4gMC4wMiA/IDAuMzUgKyBwaHlzLmxvY2tQcm9ncmVzcyAqIDAuNjUgOiAwLjE2O1xuICAgICAgICBjb25zdCBwdWxzZSA9IDEuMCArICgxIC0gcGh5cy5sb2NrUHJvZ3Jlc3MpICogMC4xODtcbiAgICAgICAgZXYubG9ja1JpbmdNZXNoLnNjYWxlLnNldFNjYWxhcihwdWxzZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBldi5sb2NrUmluZ01hdC5vcGFjaXR5ID0gMDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBDYW1lcmEgZnJhbWluZyAmIHNtb290aCBzbG93LW1vdGlvbiBmb2N1cyBnbGlkZVxuICAgIGNvbnN0IGFzcGVjdCA9IHRoaXMuY2FtZXJhLmFzcGVjdDtcbiAgICBjb25zdCB0b3BIZWlnaHQgPSBhc3BlY3QgPCAxLjAgPyAzOS41IDogMzAuODtcbiAgICBjb25zdCB0b3BaID0gYXNwZWN0IDwgMS4wID8gNi41IDogNi40O1xuXG4gICAgaWYgKG1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudGFyZ2V0Q2FtUG9zLnNldChNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjE4KSAqIDMuNSwgdG9wSGVpZ2h0ICogMC43MiwgdG9wWiAqIDEuMTUpO1xuICAgICAgdGhpcy50YXJnZXRDYW1Mb29rLnNldCgwLCAwLCAtMS4yKTtcbiAgICB9IGVsc2UgaWYgKChtb2RlID09PSAnZm9jdXMnIHx8IG1vZGUgPT09ICdzcGVjdHJhJykgJiYgYWN0aXZlVGFyZ2V0KSB7XG4gICAgICAvLyBTbW9vdGhseSBnbGlkZSBpbnRvIGEgZHJhbWF0aWMgY2xvc2UtdXAgZm9jdXMgc2hvdCBvZiB0aGUgbG9ja2VkIGV4b3BsYW5ldCFcbiAgICAgIGNvbnN0IHB4ID0gLU1hdGguc2luKGFjdGl2ZVRhcmdldC5hbmdsZSkgKiBhY3RpdmVUYXJnZXQub3JiaXRSYWRpdXM7XG4gICAgICBjb25zdCBweiA9IC1NYXRoLmNvcyhhY3RpdmVUYXJnZXQuYW5nbGUpICogYWN0aXZlVGFyZ2V0Lm9yYml0UmFkaXVzO1xuICAgICAgY29uc3QgaW5YID0gTWF0aC5zaW4oYWN0aXZlVGFyZ2V0LmFuZ2xlKTtcbiAgICAgIGNvbnN0IGluWiA9IE1hdGguY29zKGFjdGl2ZVRhcmdldC5hbmdsZSk7XG4gICAgICAvLyBPZmZzZXQgc2xpZ2h0bHkgYWJvdmUgYW5kIHRvd2FyZCB0aGUgdGVsZXNjb3BlIHNvIHRoZSBwbGFuZXQgc2l0cyBjbGVhbmx5IGluIHVwcGVyLWNlbnRlciBhYm92ZSBzcGVjdHJhIHBhbmVsXG4gICAgICB0aGlzLnRhcmdldENhbVBvcy5zZXQocHggKyBpblggKiA0LjQsIDEuNTUsIHB6ICsgaW5aICogNC40KTtcbiAgICAgIHRoaXMudGFyZ2V0Q2FtTG9vay5zZXQocHgsIC0wLjU1LCBweik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGFyZ2V0Q2FtUG9zLnNldCgwLCB0b3BIZWlnaHQsIHRvcFopO1xuICAgICAgdGhpcy50YXJnZXRDYW1Mb29rLnNldCgwLCAwLCAtMC42KTtcbiAgICB9XG5cbiAgICBjb25zdCBsZXJwUmF0ZSA9IG1vZGUgPT09ICdmb2N1cycgfHwgbW9kZSA9PT0gJ3NwZWN0cmEnID8gMy44IDogNC41O1xuICAgIGNvbnN0IGFscGhhID0gMSAtIE1hdGguZXhwKC1sZXJwUmF0ZSAqIGR0KTtcbiAgICB0aGlzLmNhbVBvcy5sZXJwKHRoaXMudGFyZ2V0Q2FtUG9zLCBhbHBoYSk7XG4gICAgdGhpcy5jYW1Mb29rLmxlcnAodGhpcy50YXJnZXRDYW1Mb29rLCBhbHBoYSk7XG5cbiAgICAvLyBCcmllZiBjYW1lcmEgc2hha2Ugb24gZGVicmlzIGhpdFxuICAgIGlmICh0aGlzLnNoYWtlVGltZSA+IDApIHtcbiAgICAgIHRoaXMuc2hha2VUaW1lID0gTWF0aC5tYXgoMCwgdGhpcy5zaGFrZVRpbWUgLSBkdCk7XG4gICAgICBjb25zdCBtYWcgPSAodGhpcy5zaGFrZVRpbWUgLyAwLjMyKSAqIDAuNDU7XG4gICAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5zZXQoXG4gICAgICAgIHRoaXMuY2FtUG9zLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBtYWcsXG4gICAgICAgIHRoaXMuY2FtUG9zLnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBtYWcsXG4gICAgICAgIHRoaXMuY2FtUG9zLnogKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBtYWdcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLmNvcHkodGhpcy5jYW1Qb3MpO1xuICAgIH1cbiAgICB0aGlzLmNhbWVyYS5sb29rQXQodGhpcy5jYW1Mb29rKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgdGhpcy5jb21wb3Nlci5yZW5kZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBvblJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gd2luZG93LmlubmVyV2lkdGggfHwgMTI4MDtcbiAgICBjb25zdCBoID0gd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcbiAgICB0aGlzLmNhbWVyYS5hc3BlY3QgPSB3IC8gaDtcbiAgICB0aGlzLmNhbWVyYS51cGRhdGVQcm9qZWN0aW9uTWF0cml4KCk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRTaXplKHcsIGgsIGZhbHNlKTtcbiAgICB0aGlzLmNvbXBvc2VyLnNldFNpemUodywgaCk7XG4gICAgdGhpcy5ibG9vbVBhc3Muc2V0U2l6ZSh3LCBoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICB9XG59XG4iLCAiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHR5cGUgeyBFZmZlY3RDb21wb3NlciB9IGZyb20gJ3RocmVlL2FkZG9ucy9wb3N0cHJvY2Vzc2luZy9FZmZlY3RDb21wb3Nlci5qcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgV2FybXVwT3B0aW9ucyB7XG4gIHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBzY2VuZTogVEhSRUUuU2NlbmU7XG4gIGNhbWVyYTogVEhSRUUuQ2FtZXJhO1xuICBjb21wb3Nlcj86IEVmZmVjdENvbXBvc2VyO1xuICBkZWZlcnJlZE9iamVjdHM/OiBUSFJFRS5PYmplY3QzRFtdO1xuICB0ZXh0dXJlcz86IFRIUkVFLlRleHR1cmVbXTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHdhcm11cFNoYWRlcnMoe1xuICByZW5kZXJlcixcbiAgc2NlbmUsXG4gIGNhbWVyYSxcbiAgY29tcG9zZXIsXG4gIGRlZmVycmVkT2JqZWN0cyA9IFtdLFxuICB0ZXh0dXJlcyA9IFtdLFxufTogV2FybXVwT3B0aW9ucyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzYXZlZFN0YXRlOiBBcnJheTx7XG4gICAgb2JqOiBUSFJFRS5PYmplY3QzRDtcbiAgICB2aXNpYmxlOiBib29sZWFuO1xuICAgIGZydXN0dW1DdWxsZWQ6IGJvb2xlYW47XG4gIH0+ID0gW107XG5cbiAgY29uc3QgbGl2ZVZpc2libGVMaWdodHMgPSBuZXcgU2V0PFRIUkVFLkxpZ2h0PigpO1xuICBzY2VuZS50cmF2ZXJzZVZpc2libGUoKG9iaikgPT4ge1xuICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5MaWdodCkgbGl2ZVZpc2libGVMaWdodHMuYWRkKG9iaik7XG4gIH0pO1xuXG4gIGNvbnN0IHN0YWdpbmdHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICBzdGFnaW5nR3JvdXAubmFtZSA9ICdfU2hhZGVyV2FybXVwU3RhZ2luZyc7XG4gIGZvciAoY29uc3Qgb2JqIG9mIGRlZmVycmVkT2JqZWN0cykge1xuICAgIGlmICghb2JqLnBhcmVudCkgc3RhZ2luZ0dyb3VwLmFkZChvYmopO1xuICB9XG4gIGlmIChzdGFnaW5nR3JvdXAuY2hpbGRyZW4ubGVuZ3RoID4gMCkgc2NlbmUuYWRkKHN0YWdpbmdHcm91cCk7XG5cbiAgY29uc3QgcHJldlRhcmdldCA9IHJlbmRlcmVyLmdldFJlbmRlclRhcmdldCgpO1xuICBjb25zdCB1c2VzT2Zmc2NyZWVuUGFzcyA9XG4gICAgY29tcG9zZXIgIT09IHVuZGVmaW5lZCAmJlxuICAgIGNvbXBvc2VyLnBhc3Nlcy5maWx0ZXIoKHBhc3MpID0+IHBhc3MuZW5hYmxlZCkubGVuZ3RoID4gMTtcblxuICB0cnkge1xuICAgIHNjZW5lLnRyYXZlcnNlKChvYmopID0+IHtcbiAgICAgIGlmIChvYmogaW5zdGFuY2VvZiBUSFJFRS5MaWdodCkge1xuICAgICAgICBpZiAob2JqLnZpc2libGUgJiYgIWxpdmVWaXNpYmxlTGlnaHRzLmhhcyhvYmopKSB7XG4gICAgICAgICAgc2F2ZWRTdGF0ZS5wdXNoKHtcbiAgICAgICAgICAgIG9iaixcbiAgICAgICAgICAgIHZpc2libGU6IG9iai52aXNpYmxlLFxuICAgICAgICAgICAgZnJ1c3R1bUN1bGxlZDogb2JqLmZydXN0dW1DdWxsZWQsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgb2JqLnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAob2JqIGluc3RhbmNlb2YgVEhSRUUuQ2FtZXJhKSByZXR1cm47XG4gICAgICBpZiAoIW9iai52aXNpYmxlIHx8IG9iai5mcnVzdHVtQ3VsbGVkKSB7XG4gICAgICAgIHNhdmVkU3RhdGUucHVzaCh7XG4gICAgICAgICAgb2JqLFxuICAgICAgICAgIHZpc2libGU6IG9iai52aXNpYmxlLFxuICAgICAgICAgIGZydXN0dW1DdWxsZWQ6IG9iai5mcnVzdHVtQ3VsbGVkLFxuICAgICAgICB9KTtcbiAgICAgICAgb2JqLnZpc2libGUgPSB0cnVlO1xuICAgICAgICBvYmouZnJ1c3R1bUN1bGxlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZm9yIChjb25zdCB0ZXggb2YgdGV4dHVyZXMpIHJlbmRlcmVyLmluaXRUZXh0dXJlKHRleCk7XG5cbiAgICBpZiAodXNlc09mZnNjcmVlblBhc3MgJiYgY29tcG9zZXIpIHtcbiAgICAgIHJlbmRlcmVyLnNldFJlbmRlclRhcmdldChjb21wb3Nlci5yZWFkQnVmZmVyKTtcbiAgICB9XG4gICAgYXdhaXQgcmVuZGVyZXIuY29tcGlsZUFzeW5jKHNjZW5lLCBjYW1lcmEpO1xuICAgIGlmICh1c2VzT2Zmc2NyZWVuUGFzcykgcmVuZGVyZXIuc2V0UmVuZGVyVGFyZ2V0KHByZXZUYXJnZXQpO1xuXG4gICAgaWYgKGNvbXBvc2VyKSBjb21wb3Nlci5yZW5kZXIoKTtcbiAgICBlbHNlIHJlbmRlcmVyLnJlbmRlcihzY2VuZSwgY2FtZXJhKTtcblxuICAgIGF3YWl0IG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gcmVzb2x2ZSgpKSk7XG4gIH0gZmluYWxseSB7XG4gICAgaWYgKHVzZXNPZmZzY3JlZW5QYXNzKSByZW5kZXJlci5zZXRSZW5kZXJUYXJnZXQocHJldlRhcmdldCk7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBzYXZlZFN0YXRlKSB7XG4gICAgICBlbnRyeS5vYmoudmlzaWJsZSA9IGVudHJ5LnZpc2libGU7XG4gICAgICBlbnRyeS5vYmouZnJ1c3R1bUN1bGxlZCA9IGVudHJ5LmZydXN0dW1DdWxsZWQ7XG4gICAgfVxuICAgIGlmIChzdGFnaW5nR3JvdXAucGFyZW50KSB7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIFsuLi5zdGFnaW5nR3JvdXAuY2hpbGRyZW5dKSBzdGFnaW5nR3JvdXAucmVtb3ZlKGNoaWxkKTtcbiAgICAgIHNjZW5lLnJlbW92ZShzdGFnaW5nR3JvdXApO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUFBLFlBQVlBLFlBQVc7OztBQ1d2QixJQUFNLFlBQXFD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
