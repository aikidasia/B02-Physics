(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-dkMumz/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-dkMumz/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/StudioScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio/SoundEngine.ts
  var SoundEngine = class {
    ctx = null;
    masterGain = null;
    oscMain = null;
    oscHarm = null;
    harmGain = null;
    mediumFilter = null;
    playerGain = null;
    vinylGain = null;
    vinylSource = null;
    noiseBuffer = null;
    bgmAudio = null;
    bgmStarted = false;
    unlocked = false;
    muted = false;
    monitorOn = true;
    activePlaying = false;
    currentFreq = 330;
    currentAmp = 50;
    currentMedium = "air";
    freqProximity = 0;
    // 0..1 closeness to target frequency for analog vinyl hiss
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          try {
            this.ctx = new AudioCtx();
            this.buildGraph();
          } catch {
            this.ctx = null;
          }
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {
        });
      }
      this.unlocked = true;
      this.startBgm();
      this.syncLiveSynth();
    }
    buildGraph() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(ctx.destination);
      this.mediumFilter = ctx.createBiquadFilter();
      this.mediumFilter.type = "lowpass";
      this.mediumFilter.frequency.value = 3800;
      this.mediumFilter.Q.value = 0.8;
      this.playerGain = ctx.createGain();
      this.playerGain.gain.value = 1e-4;
      this.mediumFilter.connect(this.playerGain);
      this.playerGain.connect(this.masterGain);
      this.oscMain = ctx.createOscillator();
      this.oscMain.type = "triangle";
      this.oscMain.frequency.value = this.currentFreq;
      this.oscMain.connect(this.mediumFilter);
      this.oscMain.start();
      this.oscHarm = ctx.createOscillator();
      this.oscHarm.type = "sine";
      this.oscHarm.frequency.value = this.currentFreq * 2;
      this.harmGain = ctx.createGain();
      this.harmGain.gain.value = 0.22;
      this.oscHarm.connect(this.harmGain);
      this.harmGain.connect(this.mediumFilter);
      this.oscHarm.start();
      const sampleRate = ctx.sampleRate;
      const noiseLen = Math.floor(sampleRate * 1.5);
      this.noiseBuffer = ctx.createBuffer(1, noiseLen, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const vinylLen = Math.floor(sampleRate * 3);
      const vinylBuf = ctx.createBuffer(1, vinylLen, sampleRate);
      const vData = vinylBuf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < vinylLen; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        let sample = (b0 + b1 + b2 + white * 0.015) * 0.35;
        if (Math.random() < 55e-5) {
          sample += (Math.random() * 2 - 1) * 0.65;
        }
        vData[i] = sample;
      }
      const vinylFilter = ctx.createBiquadFilter();
      vinylFilter.type = "bandpass";
      vinylFilter.frequency.value = 1850;
      vinylFilter.Q.value = 0.7;
      this.vinylGain = ctx.createGain();
      this.vinylGain.gain.value = 1e-4;
      this.vinylSource = ctx.createBufferSource();
      this.vinylSource.buffer = vinylBuf;
      this.vinylSource.loop = true;
      this.vinylSource.connect(vinylFilter);
      vinylFilter.connect(this.vinylGain);
      this.vinylGain.connect(this.masterGain);
      this.vinylSource.start();
    }
    startBgm() {
      if (this.bgmStarted) return;
      this.bgmStarted = true;
      try {
        const audio = new Audio("assets/audio/studio_lofi_rain.mp3");
        audio.loop = true;
        audio.volume = this.muted ? 0 : 0.2;
        this.bgmAudio = audio;
        void audio.play().catch(() => {
          this.bgmStarted = false;
        });
      } catch {
        this.bgmStarted = false;
      }
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.03);
      }
      if (this.bgmAudio) {
        this.bgmAudio.volume = muted ? 0 : this.activePlaying && this.monitorOn ? 0.14 : 0.22;
      }
    }
    isMuted() {
      return this.muted;
    }
    setActivePlaying(active) {
      this.activePlaying = active;
      if (this.bgmAudio && !this.muted) {
        this.bgmAudio.volume = active && this.monitorOn ? 0.14 : 0.22;
      }
      this.syncLiveSynth();
    }
    setMonitorOn(on) {
      this.monitorOn = on;
      if (this.bgmAudio && !this.muted) {
        this.bgmAudio.volume = this.activePlaying && on ? 0.14 : 0.22;
      }
      this.syncLiveSynth();
    }
    updateSynth(freq, amp, medium, freqProximity) {
      this.currentFreq = freq;
      this.currentAmp = amp;
      this.currentMedium = medium;
      this.freqProximity = Math.max(0, Math.min(1, freqProximity));
      this.syncLiveSynth();
    }
    syncLiveSynth() {
      if (!this.ctx || !this.oscMain || !this.oscHarm || !this.harmGain || !this.mediumFilter || !this.playerGain || !this.vinylGain) {
        return;
      }
      const now = this.ctx.currentTime;
      const isAudible = this.unlocked && !this.muted && this.activePlaying && this.monitorOn && this.currentMedium !== "vacuum";
      this.oscMain.frequency.setTargetAtTime(this.currentFreq, now, 0.025);
      if (this.currentMedium === "steel") {
        this.oscMain.type = "sawtooth";
        this.oscHarm.frequency.setTargetAtTime(this.currentFreq * 2.76, now, 0.025);
        this.harmGain.gain.setTargetAtTime(0.28, now, 0.03);
        this.mediumFilter.type = "highshelf";
        this.mediumFilter.frequency.setTargetAtTime(1400, now, 0.04);
        this.mediumFilter.gain.setTargetAtTime(6, now, 0.04);
      } else if (this.currentMedium === "water") {
        this.oscMain.type = "sine";
        this.oscHarm.frequency.setTargetAtTime(this.currentFreq * 2, now, 0.025);
        this.harmGain.gain.setTargetAtTime(0.18, now, 0.03);
        this.mediumFilter.type = "lowpass";
        this.mediumFilter.frequency.setTargetAtTime(880, now, 0.04);
        this.mediumFilter.Q.setTargetAtTime(3, now, 0.04);
      } else {
        this.oscMain.type = "triangle";
        this.oscHarm.frequency.setTargetAtTime(this.currentFreq * 2, now, 0.025);
        this.harmGain.gain.setTargetAtTime(0.2, now, 0.03);
        this.mediumFilter.type = "lowpass";
        this.mediumFilter.frequency.setTargetAtTime(3600, now, 0.04);
        this.mediumFilter.Q.setTargetAtTime(0.8, now, 0.04);
      }
      const normAmp = Math.max(0.05, Math.min(1, this.currentAmp / 100));
      const targetGain = isAudible ? 0.025 + normAmp * 0.22 : 1e-4;
      this.playerGain.gain.setTargetAtTime(targetGain, now, 0.035);
      const hissLevel = isAudible ? this.freqProximity * 0.085 : 1e-4;
      this.vinylGain.gain.setTargetAtTime(hissLevel, now, 0.08);
    }
    playTargetSample(level) {
      this.unlock();
      if (!this.ctx || !this.masterGain || this.muted) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const dur = 1.25;
      const baseFreq = level.targetFreq;
      const normAmp = Math.max(0.12, Math.min(1, level.targetAmp / 100));
      const peakGain = 0.06 + normAmp * 0.24;
      if (this.playerGain) {
        this.playerGain.gain.cancelScheduledValues(now);
        this.playerGain.gain.setTargetAtTime(1e-4, now, 0.02);
        setTimeout(() => this.syncLiveSynth(), Math.floor(dur * 1e3) + 80);
      }
      const filter = ctx.createBiquadFilter();
      if (level.targetMedium === "water") {
        filter.type = "lowpass";
        filter.frequency.value = 950;
        filter.Q.value = 2.8;
      } else if (level.targetMedium === "steel") {
        filter.type = "highshelf";
        filter.frequency.value = 1500;
        filter.gain.value = 7;
      } else {
        filter.type = "lowpass";
        filter.frequency.value = 4200;
        filter.Q.value = 0.7;
      }
      const env = ctx.createGain();
      env.gain.setValueAtTime(1e-4, now);
      env.connect(filter);
      filter.connect(this.masterGain);
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      osc.connect(env);
      osc2.connect(g2);
      g2.connect(env);
      switch (level.timbre) {
        case "owl": {
          osc.type = "sine";
          osc2.type = "triangle";
          g2.gain.value = 0.14;
          osc.frequency.setValueAtTime(baseFreq * 1.05, now);
          osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.25);
          osc.frequency.setValueAtTime(baseFreq * 1.04, now + 0.55);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.94, now + 1.15);
          osc2.frequency.setValueAtTime(baseFreq * 2, now);
          env.gain.linearRampToValueAtTime(peakGain, now + 0.08);
          env.gain.exponentialRampToValueAtTime(0.01, now + 0.44);
          env.gain.linearRampToValueAtTime(peakGain * 0.92, now + 0.62);
          env.gain.exponentialRampToValueAtTime(1e-4, now + dur);
          break;
        }
        case "cello": {
          osc.type = "sawtooth";
          osc2.type = "triangle";
          g2.gain.value = 0.45;
          osc.frequency.setValueAtTime(baseFreq, now);
          osc2.frequency.setValueAtTime(baseFreq * 2, now);
          const lfo = ctx.createOscillator();
          const lfoG = ctx.createGain();
          lfo.frequency.value = 5.2;
          lfoG.gain.value = 3.5;
          lfo.connect(lfoG);
          lfoG.connect(osc.frequency);
          lfo.start(now);
          lfo.stop(now + dur);
          env.gain.linearRampToValueAtTime(peakGain, now + 0.18);
          env.gain.setValueAtTime(peakGain * 0.9, now + 0.9);
          env.gain.exponentialRampToValueAtTime(1e-4, now + dur);
          break;
        }
        case "whale": {
          osc.type = "sine";
          osc2.type = "sine";
          g2.gain.value = 0.25;
          osc.frequency.setValueAtTime(baseFreq * 0.82, now);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.55);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + dur);
          osc2.frequency.setValueAtTime(baseFreq * 1.64, now);
          osc2.frequency.exponentialRampToValueAtTime(baseFreq * 2.24, now + 0.55);
          env.gain.linearRampToValueAtTime(peakGain, now + 0.28);
          env.gain.exponentialRampToValueAtTime(1e-4, now + dur);
          break;
        }
        case "flute": {
          osc.type = "sine";
          osc2.type = "sine";
          g2.gain.value = 0.1;
          osc.frequency.setValueAtTime(baseFreq, now);
          osc2.frequency.setValueAtTime(baseFreq * 2, now);
          env.gain.linearRampToValueAtTime(peakGain, now + 0.1);
          env.gain.setValueAtTime(peakGain * 0.85, now + 0.85);
          env.gain.exponentialRampToValueAtTime(1e-4, now + dur);
          break;
        }
        case "glass_harp": {
          osc.type = "sine";
          osc2.type = "sine";
          g2.gain.value = 0.28;
          osc.frequency.setValueAtTime(baseFreq, now);
          osc2.frequency.setValueAtTime(baseFreq * 2.756, now);
          env.gain.linearRampToValueAtTime(peakGain, now + 0.22);
          env.gain.exponentialRampToValueAtTime(1e-4, now + dur);
          break;
        }
        case "frog": {
          osc.type = "triangle";
          osc2.type = "square";
          g2.gain.value = 0.14;
          for (let i = 0; i < 3; i++) {
            const t = now + i * 0.34;
            osc.frequency.setValueAtTime(baseFreq * 0.88, t);
            osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.08, t + 0.14);
            osc2.frequency.setValueAtTime(baseFreq * 1.76, t);
            env.gain.setValueAtTime(1e-3, t);
            env.gain.linearRampToValueAtTime(peakGain, t + 0.04);
            env.gain.exponentialRampToValueAtTime(1e-3, t + 0.22);
          }
          break;
        }
        case "synth_bass": {
          osc.type = "sawtooth";
          osc2.type = "square";
          g2.gain.value = 0.35;
          osc.frequency.setValueAtTime(baseFreq, now);
          osc2.frequency.setValueAtTime(baseFreq * 0.5, now);
          env.gain.linearRampToValueAtTime(peakGain, now + 0.03);
          env.gain.exponentialRampToValueAtTime(peakGain * 0.55, now + 0.35);
          env.gain.exponentialRampToValueAtTime(1e-4, now + dur);
          break;
        }
        case "wolf": {
          osc.type = "triangle";
          osc2.type = "sine";
          g2.gain.value = 0.28;
          osc.frequency.setValueAtTime(baseFreq * 0.68, now);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.06, now + 0.45);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.86, now + dur);
          osc2.frequency.setValueAtTime(baseFreq * 1.36, now);
          osc2.frequency.exponentialRampToValueAtTime(baseFreq * 2.12, now + 0.45);
          env.gain.linearRampToValueAtTime(peakGain, now + 0.22);
          env.gain.setValueAtTime(peakGain * 0.9, now + 0.78);
          env.gain.exponentialRampToValueAtTime(1e-4, now + dur);
          break;
        }
      }
      osc.start(now);
      osc2.start(now);
      osc.stop(now + dur + 0.05);
      osc2.stop(now + dur + 0.05);
    }
    playClick() {
      if (!this.ctx || !this.masterGain || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.025);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.03);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.035);
    }
    playMediumSwitch(medium) {
      if (!this.ctx || !this.masterGain || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.connect(g);
      g.connect(this.masterGain);
      if (medium === "steel") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(1480, now);
        osc.frequency.exponentialRampToValueAtTime(2200, now + 0.09);
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.17);
      } else if (medium === "water") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.13);
      } else if (medium === "vacuum") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.14);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(1e-3, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.16);
      } else {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(560, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.06);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
        osc.start(now);
        osc.stop(now + 0.08);
      }
    }
    playSuccessChime() {
      if (!this.ctx || !this.masterGain || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const t = now + idx * 0.075;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(1e-3, t);
        g.gain.linearRampToValueAtTime(0.18, t + 0.02);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.42);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.45);
      });
    }
    playWhiteNoiseBurst() {
      if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1600;
      filter.Q.value = 0.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.34);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.36);
    }
  };

  // src/data/levels.ts
  var MIN_FREQ = 110;
  var MAX_FREQ = 880;
  var MIN_AMP = 10;
  var MAX_AMP = 100;
  var MEDIUMS = {
    air: {
      id: "air",
      label: "AIR",
      shortLabel: "343 m/s",
      speedMs: 343,
      visualSpeedPx: 140,
      colorHex: 3729663,
      colorCss: "#38e8ff",
      description: "Gas \u2014 spaced molecules carry sound at baseline speed."
    },
    water: {
      id: "water",
      label: "WATER",
      shortLabel: "1,480 m/s",
      speedMs: 1480,
      visualSpeedPx: 380,
      colorHex: 5086975,
      colorCss: "#4d9eff",
      description: "Liquid \u2014 closer molecules carry sound ~4.3x faster than air."
    },
    steel: {
      id: "steel",
      label: "STEEL",
      shortLabel: "5,960 m/s",
      speedMs: 5960,
      visualSpeedPx: 860,
      colorHex: 16758861,
      colorCss: "#ffb84d",
      description: "Solid \u2014 tightly packed atoms carry sound ~17x faster than air!"
    },
    vacuum: {
      id: "vacuum",
      label: "VACUUM",
      shortLabel: "0 m/s",
      speedMs: 0,
      visualSpeedPx: 0,
      colorHex: 16731501,
      colorCss: "#ff4d6d",
      description: "Empty space \u2014 no particles to vibrate, so sound is silent!"
    }
  };
  var MEDIUM_ORDER = ["air", "water", "steel", "vacuum"];
  var LEVELS = [
    {
      id: 1,
      sampleKey: "barn_owl",
      name: "Barn Owl",
      category: "wildlife",
      iconFrame: 3,
      timbre: "owl",
      targetFreq: 280,
      targetAmp: 55,
      targetMedium: "air",
      freqTolerance: 24,
      ampTolerance: 9,
      hiddenMedium: false,
      harmonic2: 0.14,
      harmonic3: 0.05,
      startFreq: 480,
      startAmp: 30,
      startMedium: "air",
      brief: "Dial Frequency (pitch) & Amplitude (loudness) to match the Barn Owl in Air.",
      scienceFact: "Higher frequency makes a higher pitch; taller amplitude makes a louder sound!"
    },
    {
      id: 2,
      sampleKey: "cello",
      name: "Cello Note",
      category: "instrument",
      iconFrame: 4,
      timbre: "cello",
      targetFreq: 165,
      targetAmp: 78,
      targetMedium: "air",
      freqTolerance: 20,
      ampTolerance: 9,
      hiddenMedium: false,
      harmonic2: 0.35,
      harmonic3: 0.18,
      startFreq: 520,
      startAmp: 35,
      startMedium: "air",
      brief: "A deep, bold Cello note! Lower the Frequency and boost the Amplitude.",
      scienceFact: "Low-frequency waves stretch wider with fewer cycles per second, creating deep bass pitch."
    },
    {
      id: 3,
      sampleKey: "whale",
      name: "Whale Song",
      category: "wildlife",
      iconFrame: 1,
      timbre: "whale",
      targetFreq: 210,
      targetAmp: 82,
      targetMedium: "water",
      freqTolerance: 22,
      ampTolerance: 9,
      hiddenMedium: false,
      harmonic2: 0.22,
      harmonic3: 0.08,
      startFreq: 420,
      startAmp: 45,
      startMedium: "air",
      brief: "Route the signal through WATER (1,480 m/s) to match the deep ocean Whale Song!",
      scienceFact: "Sound travels over 4x faster in liquid water than in air, letting whale songs carry for miles."
    },
    {
      id: 4,
      sampleKey: "flute",
      name: "Silver Flute",
      category: "instrument",
      iconFrame: 5,
      timbre: "flute",
      targetFreq: 660,
      targetAmp: 46,
      targetMedium: "air",
      freqTolerance: 28,
      ampTolerance: 8,
      hiddenMedium: false,
      harmonic2: 0.1,
      harmonic3: 0.03,
      startFreq: 240,
      startAmp: 80,
      startMedium: "vacuum",
      brief: "Chamber is in VACUUM (silent)! Switch to AIR and tune a high, gentle Flute tone.",
      scienceFact: "Sound is a mechanical wave \u2014 it cannot travel through a vacuum where there are no particles."
    },
    {
      id: 5,
      sampleKey: "glass_harp",
      name: "Glass Harp",
      category: "instrument",
      iconFrame: 7,
      timbre: "glass_harp",
      targetFreq: 740,
      targetAmp: 62,
      targetMedium: "steel",
      freqTolerance: 28,
      ampTolerance: 8,
      hiddenMedium: true,
      harmonic2: 0.12,
      harmonic3: 0.2,
      startFreq: 320,
      startAmp: 35,
      startMedium: "air",
      brief: "ODD ECHO! Watch the blazing-fast target pulse in the tube to pick the hidden medium!",
      scienceFact: "Solid steel conducts sound at ~5,960 m/s \u2014 nearly 17x faster than air!"
    },
    {
      id: 6,
      sampleKey: "tree_frog",
      name: "Tree Frog",
      category: "wildlife",
      iconFrame: 2,
      timbre: "frog",
      targetFreq: 520,
      targetAmp: 70,
      targetMedium: "water",
      freqTolerance: 24,
      ampTolerance: 8,
      hiddenMedium: true,
      harmonic2: 0.28,
      harmonic3: 0.14,
      startFreq: 200,
      startAmp: 30,
      startMedium: "steel",
      brief: "ODD ECHO! Ripples distort the booth until you match the hidden medium speed.",
      scienceFact: "Comparing wave arrival speed reveals the medium: Air (slow) < Water (fast) < Steel (fastest)."
    },
    {
      id: 7,
      sampleKey: "synth_bass",
      name: "Synth Bass",
      category: "instrument",
      iconFrame: 6,
      timbre: "synth_bass",
      targetFreq: 140,
      targetAmp: 88,
      targetMedium: "steel",
      freqTolerance: 18,
      ampTolerance: 8,
      hiddenMedium: true,
      harmonic2: 0.42,
      harmonic3: 0.25,
      startFreq: 600,
      startAmp: 40,
      startMedium: "water",
      brief: "ODD ECHO! Lock in the heavy bass wave and find the ultra-fast hidden medium.",
      scienceFact: "Large amplitude means high wave energy \u2014 paired with solid steel, the punch arrives almost instantly!"
    },
    {
      id: 8,
      sampleKey: "wolf_howl",
      name: "Wolf Howl",
      category: "wildlife",
      iconFrame: 0,
      timbre: "wolf",
      targetFreq: 415,
      targetAmp: 84,
      targetMedium: "air",
      freqTolerance: 20,
      ampTolerance: 8,
      hiddenMedium: true,
      harmonic2: 0.24,
      harmonic3: 0.12,
      startFreq: 720,
      startAmp: 28,
      startMedium: "steel",
      brief: "FINAL ECHO! Decode the steady pulse speed and match the midnight Wolf Howl.",
      scienceFact: "You mastered Sound Waves: Frequency sets pitch, Amplitude sets loudness, and Medium sets wave speed!"
    }
  ];

  // src/platform.ts
  var STORAGE_KEY = "neon_audio_lab_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedSamples: [],
    highestLevel: 0,
    highScore: 0
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, unlockedSamples: [] };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      unlockedSamples: Array.isArray(obj.unlockedSamples) ? obj.unlockedSamples.filter((s) => typeof s === "string") : [],
      highestLevel: typeof obj.highestLevel === "number" && Number.isFinite(obj.highestLevel) ? Math.max(0, Math.floor(obj.highestLevel)) : 0,
      highScore: typeof obj.highScore === "number" && Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(obj.highScore)) : 0
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const result = await Promise.race([
          storage.get(STORAGE_KEY, DEFAULT_SAVE),
          new Promise((resolve) => setTimeout(() => resolve(null), 800))
        ]);
        return sanitizeSave(result);
      } catch {
        return sanitizeSave(null);
      }
    }
    try {
      const str = window.localStorage.getItem(STORAGE_KEY) ?? memoryFallback.get(STORAGE_KEY);
      if (str) return sanitizeSave(JSON.parse(str));
    } catch {
      const str = memoryFallback.get(STORAGE_KEY);
      if (str) return sanitizeSave(JSON.parse(str));
    }
    return sanitizeSave(null);
  }
  function saveSaveData(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage) {
      void storage.set(STORAGE_KEY, clean).catch(() => {
      });
      return;
    }
    const serialized = JSON.stringify(clean);
    memoryFallback.set(STORAGE_KEY, serialized);
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [STORAGE_KEY]: sanitizeSave(getSnapshot()) }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/scenes/StudioScene.ts
  var StudioScene = class extends import_phaser.default.Scene {
    soundEngine = new SoundEngine();
    // Persistent & runtime state
    saveData = {
      schemaVersion: 1,
      unlockedSamples: [],
      highestLevel: 0,
      highScore: 0
    };
    screen = "title";
    levelIndex = 0;
    score = 0;
    lives = 5;
    wrongAttempts = 0;
    // Player synth state
    playerFreq = 440;
    playerAmp = 50;
    playerMedium = "air";
    monitorOn = true;
    matchPercent = 0;
    freqProximity = 0;
    // Animation timers
    simTime = 0;
    wavePhase = 0;
    targetWavePhase = 0;
    glitchTimer = 0;
    celebrateTimer = 0;
    rippleTimer = 0;
    targetSampleFlash = 0;
    eqLevels = [0.2, 0.3, 0.4, 0.35, 0.3, 0.25, 0.2, 0.15];
    vuPitchNeedle = 0.2;
    vuAmpNeedle = 0.2;
    rainDrops = [];
    targetPulses = [{ t: 0.05, blockedFlash: 0 }, { t: 0.55, blockedFlash: 0 }];
    playerPulses = [{ t: 0.1, blockedFlash: 0 }, { t: 0.6, blockedFlash: 0 }];
    // Input drag tracking
    activeDrag = null;
    feedbackText = "";
    feedbackColor = "#e8f4ff";
    paused = false;
    gamepadCooldown = 0;
    // Display objects
    layout;
    bgImage;
    bgDimOverlay;
    rainGfx;
    artistSprite;
    consoleBaseGfx;
    dynamicGfx;
    glitchGfx;
    // HUD & Console Texts
    topLevelText;
    topScoreText;
    samplesBtnText;
    muteBtnText;
    briefLabel;
    scopeTargetTitle;
    scopeMatchText;
    scopeTelemetryText;
    scopeTargetIcon;
    scopeVacuumWarn;
    tubeTargetLabel;
    tubePlayerLabel;
    freqTitleText;
    freqValueText;
    ampTitleText;
    ampValueText;
    mediumTexts;
    hearBtnText;
    monBtnText;
    lockBtnText;
    eqLabelText;
    vuPitchLabel;
    vuAmpLabel;
    // Overlays (Title, Level Complete, Sample Library, Game Complete)
    overlayContainer;
    overlayHitRects = [];
    unsubscribeAutoSave = null;
    resizeHandler = null;
    constructor() {
      super({ key: "StudioScene" });
    }
    preload() {
      this.load.image("studio_booth", "assets/backgrounds/studio_booth.png");
      this.load.spritesheet("foley_artist", "assets/sprites/foley_artist_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("sample_icons", "assets/sprites/sample_icons_4x2.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.screen = "title";
      this.levelIndex = 0;
      this.score = 0;
      this.lives = 5;
      this.wrongAttempts = 0;
      this.activeDrag = null;
      this.glitchTimer = 0;
      this.celebrateTimer = 0;
      this.paused = false;
      this.rainDrops = [];
      for (let i = 0; i < 42; i++) {
        this.rainDrops.push({
          x: Math.random(),
          y: Math.random(),
          len: 10 + Math.random() * 18,
          speed: 0.22 + Math.random() * 0.32,
          alpha: 0.16 + Math.random() * 0.28
        });
      }
      void loadSaveData().then((loaded) => {
        this.saveData = loaded;
        this.refreshHudCopy();
        if (this.screen === "library") {
          this.rebuildOverlay();
        }
      });
      this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);
      this.bgImage = this.add.image(0, 0, "studio_booth").setOrigin(0.5, 0.5).setDepth(0);
      this.rainGfx = this.add.graphics().setDepth(1);
      this.bgDimOverlay = this.add.graphics().setDepth(2);
      this.artistSprite = this.add.sprite(0, 0, "foley_artist", 0).setOrigin(0.5, 1).setDepth(4);
      this.consoleBaseGfx = this.add.graphics().setDepth(5);
      this.dynamicGfx = this.add.graphics().setDepth(6);
      this.createConsoleTexts();
      this.glitchGfx = this.add.graphics().setDepth(20);
      this.overlayContainer = this.add.container(0, 0).setDepth(30);
      this.loadLevel(0, false);
      this.applyLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.bindInputs();
      this.registerWindowHandle();
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
        this.soundEngine.setActivePlaying(false);
      });
    }
    createConsoleTexts() {
      const hudFont = "'Chakra Petch', sans-serif";
      const monoFont = "'Space Mono', monospace";
      this.topLevelText = this.add.text(0, 0, "", {
        fontFamily: hudFont,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#fff4d6"
      }).setOrigin(0, 0.5).setDepth(10);
      this.topScoreText = this.add.text(0, 0, "", {
        fontFamily: monoFont,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#38e8ff"
      }).setOrigin(0, 0.5).setDepth(10);
      this.samplesBtnText = this.add.text(0, 0, "SAMPLES 0/8", {
        fontFamily: hudFont,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffd27d"
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.muteBtnText = this.add.text(0, 0, "SOUND ON", {
        fontFamily: hudFont,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#bfefff"
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.briefLabel = this.add.text(0, 0, "", {
        fontFamily: hudFont,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffeec8"
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.scopeTargetIcon = this.add.sprite(0, 0, "sample_icons", 3).setOrigin(0.5, 0.5).setDepth(10);
      this.scopeTargetTitle = this.add.text(0, 0, "", {
        fontFamily: hudFont,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffcb6b"
      }).setOrigin(0, 0.5).setDepth(10);
      this.scopeMatchText = this.add.text(0, 0, "", {
        fontFamily: monoFont,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#38e8ff"
      }).setOrigin(0, 0.5).setDepth(10);
      this.scopeTelemetryText = this.add.text(0, 0, "", {
        fontFamily: monoFont,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#8cf5ff"
      }).setOrigin(1, 0.5).setDepth(10);
      this.scopeVacuumWarn = this.add.text(0, 0, "VACUUM CHAMBER \u2014 NO MEDIUM, NO SOUND!", {
        fontFamily: hudFont,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ff6b81",
        backgroundColor: "#1b0910",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(11).setVisible(false);
      this.eqLabelText = this.add.text(0, 0, "EQ", {
        fontFamily: monoFont,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#9db4cc"
      }).setOrigin(0.5, 0).setDepth(10);
      this.vuPitchLabel = this.add.text(0, 0, "PITCH VU", {
        fontFamily: monoFont,
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffd27d"
      }).setOrigin(0.5, 1).setDepth(10);
      this.vuAmpLabel = this.add.text(0, 0, "LEVEL VU", {
        fontFamily: monoFont,
        fontSize: "11px",
        fontStyle: "bold",
        color: "#ffd27d"
      }).setOrigin(0.5, 1).setDepth(10);
      this.tubeTargetLabel = this.add.text(0, 0, "", {
        fontFamily: monoFont,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#ffcb6b"
      }).setOrigin(0, 0.5).setDepth(10);
      this.tubePlayerLabel = this.add.text(0, 0, "", {
        fontFamily: monoFont,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#38e8ff"
      }).setOrigin(0, 0.5).setDepth(10);
      this.freqTitleText = this.add.text(0, 0, "FREQUENCY (PITCH)", {
        fontFamily: hudFont,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#a9d6f5"
      }).setOrigin(0, 0).setDepth(10);
      this.freqValueText = this.add.text(0, 0, "440 Hz", {
        fontFamily: monoFont,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#38e8ff"
      }).setOrigin(1, 0).setDepth(10);
      this.ampTitleText = this.add.text(0, 0, "AMPLITUDE (LOUDNESS)", {
        fontFamily: hudFont,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f5d2a9"
      }).setOrigin(0, 0).setDepth(10);
      this.ampValueText = this.add.text(0, 0, "50 dB", {
        fontFamily: monoFont,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffb84d"
      }).setOrigin(1, 0).setDepth(10);
      this.mediumTexts = {};
      for (const id of MEDIUM_ORDER) {
        const cfg = MEDIUMS[id];
        this.mediumTexts[id] = {
          name: this.add.text(0, 0, cfg.label, {
            fontFamily: hudFont,
            fontSize: "14px",
            fontStyle: "bold",
            color: "#ffffff"
          }).setOrigin(0.5, 0.5).setDepth(10),
          speed: this.add.text(0, 0, cfg.shortLabel, {
            fontFamily: monoFont,
            fontSize: "11px",
            fontStyle: "bold",
            color: cfg.colorCss
          }).setOrigin(0.5, 0.5).setDepth(10)
        };
      }
      this.hearBtnText = this.add.text(0, 0, "HEAR TARGET", {
        fontFamily: hudFont,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fff4d6"
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.monBtnText = this.add.text(0, 0, "MONITOR ON", {
        fontFamily: hudFont,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#c9f7ff"
      }).setOrigin(0.5, 0.5).setDepth(10);
      this.lockBtnText = this.add.text(0, 0, "LOCK IN", {
        fontFamily: hudFont,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#071b16"
      }).setOrigin(0.5, 0.5).setDepth(10);
    }
    computeLayout(w, h) {
      const compact = h < 500 || w < 900;
      const pad = compact ? 8 : 16;
      const topBarY = compact ? 6 : 12;
      const topBarH = compact ? 34 : 44;
      const leftSafe = compact ? 54 : 16;
      const topBar = { x: leftSafe, y: topBarY, w: w - leftSafe - pad, h: topBarH };
      const btnH = compact ? 32 : 38;
      const muteBtnW = compact ? 92 : 108;
      const samplesBtnW = compact ? 116 : 138;
      const muteBtnRect = {
        x: topBar.x + topBar.w - muteBtnW,
        y: topBar.y + (topBar.h - btnH) * 0.5,
        w: muteBtnW,
        h: btnH
      };
      const samplesBtnRect = {
        x: muteBtnRect.x - samplesBtnW - 8,
        y: muteBtnRect.y,
        w: samplesBtnW,
        h: btnH
      };
      const artistZoneW = Math.round(w * (compact ? 0.16 : 0.175));
      const artistX = Math.round(artistZoneW * 0.52);
      const artistY = h - (compact ? 2 : 8);
      const artistScale = Math.min(artistZoneW * 1.12 / 512, h * 0.54 / 512);
      const windowRect = {
        x: Math.round(w * 0.05),
        y: Math.round(h * 0.12),
        w: Math.round(w * 0.42),
        h: Math.round(h * 0.52)
      };
      const consoleX = artistZoneW + (compact ? 2 : 8);
      const consoleY = topBarY + topBarH + (compact ? 6 : 14);
      const consoleW = Math.max(320, w - consoleX - pad);
      const consoleH = Math.max(220, h - consoleY - pad);
      const consoleRect = { x: consoleX, y: consoleY, w: consoleW, h: consoleH };
      const innerPad = compact ? 8 : 14;
      const gap = compact ? 6 : 10;
      const ix = consoleX + innerPad;
      const iw = consoleW - innerPad * 2;
      const ih = consoleH - innerPad * 2;
      const briefH = compact ? 22 : 30;
      const briefRect = { x: ix, y: consoleY + innerPad, w: iw, h: briefH };
      const availAfterBrief = ih - briefH - gap * 3;
      const scopeH = Math.round(availAfterBrief * (compact ? 0.36 : 0.41));
      const tubeH = Math.max(46, Math.round(availAfterBrief * (compact ? 0.19 : 0.18)));
      const ctrlH = Math.max(96, availAfterBrief - scopeH - tubeH);
      const scopeY = briefRect.y + briefRect.h + gap;
      const eqW = Math.max(58, Math.round(iw * 0.12));
      const vuW = Math.max(76, Math.round(iw * 0.15));
      const scopeW = iw - eqW - vuW - gap * 2;
      const eqRect = { x: ix, y: scopeY, w: eqW, h: scopeH };
      const scopeRect = { x: eqRect.x + eqRect.w + gap, y: scopeY, w: scopeW, h: scopeH };
      const vuRect = { x: scopeRect.x + scopeRect.w + gap, y: scopeY, w: vuW, h: scopeH };
      const tubeY = scopeY + scopeH + gap;
      const tubeRect = { x: ix, y: tubeY, w: iw, h: tubeH };
      const ctrlY = tubeY + tubeH + gap;
      const sliderRowH = Math.round(ctrlH * 0.47);
      const btnRowY = ctrlY + sliderRowH + gap;
      const btnRowH = Math.max(44, ctrlH - sliderRowH - gap);
      const sliderW = Math.floor((iw - gap) * 0.5);
      const freqSliderRect = { x: ix, y: ctrlY, w: sliderW, h: sliderRowH };
      const ampSliderRect = { x: ix + sliderW + gap, y: ctrlY, w: iw - sliderW - gap, h: sliderRowH };
      const mediumGroupW = Math.floor(iw * 0.54);
      const actionGroupX = ix + mediumGroupW + gap;
      const actionGroupW = iw - mediumGroupW - gap;
      const medGap = compact ? 4 : 6;
      const medW = Math.floor((mediumGroupW - medGap * 3) / 4);
      const mediumRects = {};
      MEDIUM_ORDER.forEach((id, idx) => {
        mediumRects[id] = {
          x: ix + idx * (medW + medGap),
          y: btnRowY,
          w: medW,
          h: btnRowH
        };
      });
      const actGap = compact ? 5 : 8;
      const hearW = Math.floor((actionGroupW - actGap * 2) * 0.33);
      const monW = Math.floor((actionGroupW - actGap * 2) * 0.3);
      const lockW = actionGroupW - hearW - monW - actGap * 2;
      const hearBtnRect = { x: actionGroupX, y: btnRowY, w: hearW, h: btnRowH };
      const monBtnRect = { x: hearBtnRect.x + hearW + actGap, y: btnRowY, w: monW, h: btnRowH };
      const lockBtnRect = { x: monBtnRect.x + monW + actGap, y: btnRowY, w: lockW, h: btnRowH };
      return {
        w,
        h,
        compact,
        pad,
        topBar,
        artistX,
        artistY,
        artistScale,
        windowRect,
        consoleRect,
        briefRect,
        eqRect,
        scopeRect,
        vuRect,
        tubeRect,
        freqSliderRect,
        ampSliderRect,
        mediumRects,
        hearBtnRect,
        monBtnRect,
        lockBtnRect,
        samplesBtnRect,
        muteBtnRect
      };
    }
    applyLayout(w, h) {
      this.layout = this.computeLayout(w, h);
      const L = this.layout;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      this.bgDimOverlay.clear();
      this.bgDimOverlay.fillStyle(461332, 0.32);
      this.bgDimOverlay.fillRect(0, 0, w, h);
      this.artistSprite.setPosition(L.artistX, L.artistY).setScale(L.artistScale);
      const fSmall = L.compact ? 11 : 13;
      const fMed = L.compact ? 13 : 15;
      const fBtn = L.compact ? 12 : 14;
      this.topLevelText.setFontSize(`${L.compact ? 14 : 18}px`).setPosition(L.topBar.x + 12, L.topBar.y + L.topBar.h * 0.5);
      this.topScoreText.setFontSize(`${L.compact ? 13 : 16}px`).setPosition(L.samplesBtnRect.x - (L.compact ? 115 : 145), L.topBar.y + L.topBar.h * 0.5);
      this.samplesBtnText.setFontSize(`${fBtn}px`).setPosition(L.samplesBtnRect.x + L.samplesBtnRect.w * 0.5, L.samplesBtnRect.y + L.samplesBtnRect.h * 0.5);
      this.muteBtnText.setFontSize(`${fBtn}px`).setPosition(L.muteBtnRect.x + L.muteBtnRect.w * 0.5, L.muteBtnRect.y + L.muteBtnRect.h * 0.5);
      this.briefLabel.setFontSize(`${L.compact ? 12 : 15}px`).setPosition(L.briefRect.x + L.briefRect.w * 0.5, L.briefRect.y + L.briefRect.h * 0.5);
      const iconSize = L.compact ? 26 : 36;
      this.scopeTargetIcon.setPosition(L.scopeRect.x + iconSize * 0.5 + 8, L.scopeRect.y + iconSize * 0.5 + 5).setScale(iconSize / 512);
      this.scopeTargetTitle.setFontSize(`${L.compact ? 13 : 16}px`).setPosition(L.scopeRect.x + iconSize + 14, L.scopeRect.y + (L.compact ? 13 : 16));
      this.scopeMatchText.setFontSize(`${fSmall}px`).setPosition(L.scopeRect.x + iconSize + 14, L.scopeRect.y + (L.compact ? 28 : 35));
      this.scopeTelemetryText.setFontSize(`${fSmall}px`).setPosition(L.scopeRect.x + L.scopeRect.w - 10, L.scopeRect.y + (L.compact ? 14 : 18));
      this.scopeVacuumWarn.setFontSize(`${L.compact ? 12 : 16}px`).setPosition(L.scopeRect.x + L.scopeRect.w * 0.5, L.scopeRect.y + L.scopeRect.h * 0.58);
      this.eqLabelText.setFontSize(`${L.compact ? 10 : 12}px`).setPosition(L.eqRect.x + L.eqRect.w * 0.5, L.eqRect.y + 4);
      this.vuPitchLabel.setFontSize(`${L.compact ? 9 : 11}px`).setPosition(L.vuRect.x + L.vuRect.w * 0.5, L.vuRect.y + L.vuRect.h * 0.48 - 2);
      this.vuAmpLabel.setFontSize(`${L.compact ? 9 : 11}px`).setPosition(L.vuRect.x + L.vuRect.w * 0.5, L.vuRect.y + L.vuRect.h - 4);
      this.tubeTargetLabel.setFontSize(`${L.compact ? 10 : 12}px`).setPosition(L.tubeRect.x + 10, L.tubeRect.y + L.tubeRect.h * 0.27);
      this.tubePlayerLabel.setFontSize(`${L.compact ? 10 : 12}px`).setPosition(L.tubeRect.x + 10, L.tubeRect.y + L.tubeRect.h * 0.74);
      this.freqTitleText.setFontSize(`${fSmall}px`).setPosition(L.freqSliderRect.x + 10, L.freqSliderRect.y + (L.compact ? 4 : 8));
      this.freqValueText.setFontSize(`${fMed}px`).setPosition(L.freqSliderRect.x + L.freqSliderRect.w - 10, L.freqSliderRect.y + (L.compact ? 3 : 6));
      this.ampTitleText.setFontSize(`${fSmall}px`).setPosition(L.ampSliderRect.x + 10, L.ampSliderRect.y + (L.compact ? 4 : 8));
      this.ampValueText.setFontSize(`${fMed}px`).setPosition(L.ampSliderRect.x + L.ampSliderRect.w - 10, L.ampSliderRect.y + (L.compact ? 3 : 6));
      for (const id of MEDIUM_ORDER) {
        const r = L.mediumRects[id];
        this.mediumTexts[id].name.setFontSize(`${L.compact ? 12 : 14}px`).setPosition(r.x + r.w * 0.5, r.y + r.h * 0.36);
        this.mediumTexts[id].speed.setFontSize(`${L.compact ? 9 : 11}px`).setPosition(r.x + r.w * 0.5, r.y + r.h * 0.72);
      }
      this.hearBtnText.setFontSize(`${L.compact ? 11 : 14}px`).setText(L.compact ? "HEAR" : "HEAR TARGET").setPosition(L.hearBtnRect.x + L.hearBtnRect.w * 0.5, L.hearBtnRect.y + L.hearBtnRect.h * 0.5);
      this.monBtnText.setFontSize(`${L.compact ? 11 : 13}px`).setPosition(L.monBtnRect.x + L.monBtnRect.w * 0.5, L.monBtnRect.y + L.monBtnRect.h * 0.5);
      this.lockBtnText.setFontSize(`${L.compact ? 13 : 16}px`).setPosition(L.lockBtnRect.x + L.lockBtnRect.w * 0.5, L.lockBtnRect.y + L.lockBtnRect.h * 0.5);
      this.drawConsoleStaticFrame();
      this.refreshHudCopy();
      this.rebuildOverlay();
    }
    drawConsoleStaticFrame() {
      const g = this.consoleBaseGfx;
      const L = this.layout;
      g.clear();
      g.fillStyle(790816, 0.88);
      g.fillRoundedRect(L.topBar.x, L.topBar.y, L.topBar.w, L.topBar.h, 8);
      g.lineStyle(1.5, 3729663, 0.35);
      g.strokeRoundedRect(L.topBar.x, L.topBar.y, L.topBar.w, L.topBar.h, 8);
      g.fillStyle(2038054, 0.95);
      g.fillRoundedRect(L.samplesBtnRect.x, L.samplesBtnRect.y, L.samplesBtnRect.w, L.samplesBtnRect.h, 6);
      g.lineStyle(1.5, 16758861, 0.7);
      g.strokeRoundedRect(L.samplesBtnRect.x, L.samplesBtnRect.y, L.samplesBtnRect.w, L.samplesBtnRect.h, 6);
      g.fillStyle(1253424, 0.95);
      g.fillRoundedRect(L.muteBtnRect.x, L.muteBtnRect.y, L.muteBtnRect.w, L.muteBtnRect.h, 6);
      g.lineStyle(1.5, 3729663, 0.6);
      g.strokeRoundedRect(L.muteBtnRect.x, L.muteBtnRect.y, L.muteBtnRect.w, L.muteBtnRect.h, 6);
      const c = L.consoleRect;
      g.fillStyle(3875606, 0.96);
      g.fillRoundedRect(c.x - 4, c.y - 2, c.w + 8, c.h + 4, 14);
      g.fillStyle(1185572, 0.94);
      g.fillRoundedRect(c.x, c.y, c.w, c.h, 12);
      g.lineStyle(2, 16758861, 0.45);
      g.strokeRoundedRect(c.x, c.y, c.w, c.h, 12);
      g.fillStyle(1580851, 0.95);
      g.fillRoundedRect(L.briefRect.x, L.briefRect.y, L.briefRect.w, L.briefRect.h, 6);
      g.lineStyle(1, 3729663, 0.35);
      g.strokeRoundedRect(L.briefRect.x, L.briefRect.y, L.briefRect.w, L.briefRect.h, 6);
      g.fillStyle(593175, 0.98);
      g.fillRoundedRect(L.eqRect.x, L.eqRect.y, L.eqRect.w, L.eqRect.h, 8);
      g.lineStyle(1.5, 2767708, 0.9);
      g.strokeRoundedRect(L.eqRect.x, L.eqRect.y, L.eqRect.w, L.eqRect.h, 8);
      g.fillStyle(396308, 0.98);
      g.fillRoundedRect(L.scopeRect.x, L.scopeRect.y, L.scopeRect.w, L.scopeRect.h, 10);
      g.lineStyle(2, 3729663, 0.55);
      g.strokeRoundedRect(L.scopeRect.x, L.scopeRect.y, L.scopeRect.w, L.scopeRect.h, 10);
      g.fillStyle(593175, 0.98);
      g.fillRoundedRect(L.vuRect.x, L.vuRect.y, L.vuRect.w, L.vuRect.h, 8);
      g.lineStyle(1.5, 16758861, 0.5);
      g.strokeRoundedRect(L.vuRect.x, L.vuRect.y, L.vuRect.w, L.vuRect.h, 8);
      g.fillStyle(527898, 0.96);
      g.fillRoundedRect(L.tubeRect.x, L.tubeRect.y, L.tubeRect.w, L.tubeRect.h, 8);
      g.lineStyle(1.5, 5086975, 0.55);
      g.strokeRoundedRect(L.tubeRect.x, L.tubeRect.y, L.tubeRect.w, L.tubeRect.h, 8);
      g.lineStyle(1, 2504792, 0.8);
      g.lineBetween(
        L.tubeRect.x + 8,
        L.tubeRect.y + L.tubeRect.h * 0.5,
        L.tubeRect.x + L.tubeRect.w - 8,
        L.tubeRect.y + L.tubeRect.h * 0.5
      );
      for (const r of [L.freqSliderRect, L.ampSliderRect]) {
        g.fillStyle(1449262, 0.96);
        g.fillRoundedRect(r.x, r.y, r.w, r.h, 8);
        g.lineStyle(1.5, 2899036, 0.9);
        g.strokeRoundedRect(r.x, r.y, r.w, r.h, 8);
      }
    }
    getCurrentLevel() {
      return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, this.levelIndex))];
    }
    loadLevel(index, playAudioPreview) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      const lvl = this.getCurrentLevel();
      this.playerFreq = lvl.startFreq;
      this.playerAmp = lvl.startAmp;
      this.playerMedium = lvl.startMedium;
      this.wrongAttempts = 0;
      this.glitchTimer = 0;
      this.celebrateTimer = 0;
      this.feedbackText = lvl.brief;
      this.feedbackColor = lvl.hiddenMedium ? "#ff9de2" : "#ffeec8";
      this.recomputeMatch();
      this.refreshHudCopy();
      if (playAudioPreview && this.screen === "playing") {
        this.soundEngine.playTargetSample(lvl);
        this.targetSampleFlash = 1.2;
      }
    }
    recomputeMatch() {
      const lvl = this.getCurrentLevel();
      const freqDiff = Math.abs(this.playerFreq - lvl.targetFreq);
      const ampDiff = Math.abs(this.playerAmp - lvl.targetAmp);
      this.freqProximity = Math.max(0, 1 - freqDiff / 95);
      if (this.playerMedium === "vacuum") {
        this.matchPercent = 0;
      } else {
        const freqScore = Math.max(0, 1 - freqDiff / 260);
        const ampScore = Math.max(0, 1 - ampDiff / 60);
        const medScore = this.playerMedium === lvl.targetMedium ? 1 : 0.25;
        this.matchPercent = Math.round((freqScore * 0.42 + ampScore * 0.33 + medScore * 0.25) * 100);
      }
      this.soundEngine.updateSynth(this.playerFreq, this.playerAmp, this.playerMedium, this.freqProximity);
      this.refreshHudCopy();
    }
    refreshHudCopy() {
      const lvl = this.getCurrentLevel();
      const medCfg = MEDIUMS[this.playerMedium];
      this.topLevelText?.setText(`LVL ${lvl.id}/${LEVELS.length} \xB7 ${lvl.name.toUpperCase()}`);
      this.topScoreText?.setText(`SCORE ${this.score}`);
      this.samplesBtnText?.setText(`SAMPLES ${this.saveData.unlockedSamples.length}/${LEVELS.length}`);
      this.muteBtnText?.setText(this.soundEngine.isMuted() ? "MUTED" : "SOUND ON");
      this.briefLabel?.setText(this.feedbackText).setColor(this.feedbackColor);
      this.scopeTargetIcon?.setFrame(lvl.iconFrame);
      const catLabel = lvl.category === "wildlife" ? "WILDLIFE" : "INSTRUMENT";
      this.scopeTargetTitle?.setText(`TARGET: ${lvl.name.toUpperCase()} (${catLabel})`);
      this.scopeMatchText?.setText(`SIGNAL MATCH: ${this.matchPercent}%`).setColor(this.matchPercent >= 88 ? "#52ffb8" : this.matchPercent >= 65 ? "#ffcb6b" : "#38e8ff");
      this.scopeTelemetryText?.setText(`${Math.round(this.playerFreq)} Hz \xB7 ${Math.round(this.playerAmp)} dB \xB7 ${medCfg.label}`);
      this.scopeVacuumWarn?.setVisible(this.playerMedium === "vacuum" && this.screen === "playing");
      const targetMedText = lvl.hiddenMedium && this.playerMedium !== lvl.targetMedium ? "TARGET PULSE: ??? (ODD ECHO)" : `TARGET PULSE: ${MEDIUMS[lvl.targetMedium].label} (${MEDIUMS[lvl.targetMedium].shortLabel})`;
      this.tubeTargetLabel?.setText(targetMedText);
      const playerTubeStr = this.playerMedium === "vacuum" ? "YOUR WAVE: VACUUM (0 m/s)" : `YOUR WAVE: ${medCfg.label} (${medCfg.shortLabel})`;
      this.tubePlayerLabel?.setText(playerTubeStr).setColor(medCfg.colorCss);
      this.freqValueText?.setText(`${Math.round(this.playerFreq)} Hz`);
      this.ampValueText?.setText(`${Math.round(this.playerAmp)} dB`);
      this.monBtnText?.setText(this.monitorOn ? this.layout?.compact ? "MON ON" : "MONITOR ON" : this.layout?.compact ? "MON OFF" : "STANDBY").setColor(this.monitorOn ? "#38e8ff" : "#8a9bb5");
    }
    bindInputs() {
      this.input.on("pointerdown", (pointer) => {
        this.soundEngine.unlock();
        const px = pointer.x;
        const py = pointer.y;
        if (this.screen !== "playing") {
          for (const item of this.overlayHitRects) {
            if (this.hitRect(px, py, item.rect)) {
              this.soundEngine.playClick();
              item.onClick();
              return;
            }
          }
          if (this.screen === "title") {
            this.soundEngine.playClick();
            this.startGame();
          }
          return;
        }
        const L = this.layout;
        if (this.hitRect(px, py, L.samplesBtnRect)) {
          this.soundEngine.playClick();
          this.openLibrary(true);
          return;
        }
        if (this.hitRect(px, py, L.muteBtnRect)) {
          this.soundEngine.setMuted(!this.soundEngine.isMuted());
          this.soundEngine.playClick();
          this.refreshHudCopy();
          return;
        }
        if (this.hitRect(px, py, L.freqSliderRect)) {
          this.activeDrag = "freq";
          this.updateSliderFromPointer(px);
          return;
        }
        if (this.hitRect(px, py, L.ampSliderRect)) {
          this.activeDrag = "amp";
          this.updateSliderFromPointer(px);
          return;
        }
        for (const id of MEDIUM_ORDER) {
          if (this.hitRect(px, py, L.mediumRects[id])) {
            this.selectMedium(id);
            return;
          }
        }
        if (this.hitRect(px, py, L.hearBtnRect)) {
          this.soundEngine.playClick();
          this.soundEngine.playTargetSample(this.getCurrentLevel());
          this.targetSampleFlash = 1.25;
          return;
        }
        if (this.hitRect(px, py, L.monBtnRect)) {
          this.monitorOn = !this.monitorOn;
          this.soundEngine.playClick();
          this.soundEngine.setMonitorOn(this.monitorOn);
          this.refreshHudCopy();
          return;
        }
        if (this.hitRect(px, py, L.lockBtnRect)) {
          this.submitMatch();
          return;
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.activeDrag && pointer.isDown && this.screen === "playing") {
          this.updateSliderFromPointer(pointer.x);
        }
      });
      this.input.on("pointerup", () => {
        this.activeDrag = null;
      });
      this.input.keyboard?.on("keydown", (ev) => {
        this.soundEngine.unlock();
        if (this.screen === "title") {
          if (ev.code === "Enter" || ev.code === "Space") {
            this.soundEngine.playClick();
            this.startGame();
          }
          return;
        }
        if (this.screen === "level_complete") {
          if (ev.code === "Enter" || ev.code === "Space") {
            this.soundEngine.playClick();
            this.advanceNextLevel();
          }
          return;
        }
        if (this.screen === "library") {
          if (ev.code === "Escape") {
            this.soundEngine.playClick();
            this.openLibrary(false);
          }
          return;
        }
        if (this.screen === "gameover") {
          if (ev.code === "Enter" || ev.code === "Space") {
            this.soundEngine.playClick();
            this.startGame();
          }
          return;
        }
        if (ev.code === "ArrowLeft" || ev.code === "KeyA") {
          this.setFrequency(this.playerFreq - 12);
        } else if (ev.code === "ArrowRight" || ev.code === "KeyD") {
          this.setFrequency(this.playerFreq + 12);
        } else if (ev.code === "ArrowDown" || ev.code === "KeyS") {
          this.setAmplitude(this.playerAmp - 3);
        } else if (ev.code === "ArrowUp" || ev.code === "KeyW") {
          this.setAmplitude(this.playerAmp + 3);
        } else if (ev.code === "Digit1") {
          this.selectMedium("air");
        } else if (ev.code === "Digit2") {
          this.selectMedium("water");
        } else if (ev.code === "Digit3") {
          this.selectMedium("steel");
        } else if (ev.code === "Digit4") {
          this.selectMedium("vacuum");
        } else if (ev.code === "Space") {
          this.soundEngine.playTargetSample(this.getCurrentLevel());
          this.targetSampleFlash = 1.25;
        } else if (ev.code === "KeyM") {
          this.monitorOn = !this.monitorOn;
          this.soundEngine.setMonitorOn(this.monitorOn);
          this.refreshHudCopy();
        } else if (ev.code === "Enter") {
          this.submitMatch();
        }
      });
    }
    hitRect(px, py, r) {
      return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
    }
    updateSliderFromPointer(px) {
      const L = this.layout;
      if (this.activeDrag === "freq") {
        const trackL = L.freqSliderRect.x + 16;
        const trackR = L.freqSliderRect.x + L.freqSliderRect.w - 16;
        const t = import_phaser.default.Math.Clamp((px - trackL) / Math.max(1, trackR - trackL), 0, 1);
        this.setFrequency(MIN_FREQ + t * (MAX_FREQ - MIN_FREQ));
      } else if (this.activeDrag === "amp") {
        const trackL = L.ampSliderRect.x + 16;
        const trackR = L.ampSliderRect.x + L.ampSliderRect.w - 16;
        const t = import_phaser.default.Math.Clamp((px - trackL) / Math.max(1, trackR - trackL), 0, 1);
        this.setAmplitude(MIN_AMP + t * (MAX_AMP - MIN_AMP));
      }
    }
    setFrequency(val) {
      this.playerFreq = import_phaser.default.Math.Clamp(Math.round(val), MIN_FREQ, MAX_FREQ);
      this.recomputeMatch();
    }
    setAmplitude(val) {
      this.playerAmp = import_phaser.default.Math.Clamp(Math.round(val), MIN_AMP, MAX_AMP);
      this.recomputeMatch();
    }
    selectMedium(medium) {
      if (this.playerMedium === medium) return;
      this.playerMedium = medium;
      this.soundEngine.playMediumSwitch(medium);
      if (medium === "vacuum") {
        this.feedbackText = "VACUUM SELECTED \u2014 Sound waves cannot travel without a medium!";
        this.feedbackColor = "#ff7b93";
        navigator.vibrate?.(12);
      } else {
        const lvl = this.getCurrentLevel();
        if (lvl.hiddenMedium && medium === lvl.targetMedium) {
          this.feedbackText = `ODD ECHO CLEARED! ${MEDIUMS[medium].label} (${MEDIUMS[medium].shortLabel}) matches the pulse speed!`;
          this.feedbackColor = "#52ffb8";
        } else {
          this.feedbackText = `${MEDIUMS[medium].label} (${MEDIUMS[medium].shortLabel}): ${MEDIUMS[medium].description}`;
          this.feedbackColor = "#d4f3ff";
        }
      }
      this.recomputeMatch();
    }
    startGame() {
      this.screen = "playing";
      this.score = 0;
      this.lives = 5;
      this.soundEngine.unlock();
      this.soundEngine.setActivePlaying(true);
      this.soundEngine.setMonitorOn(this.monitorOn);
      this.loadLevel(0, true);
      this.rebuildOverlay();
    }
    submitMatch() {
      if (this.screen !== "playing") return;
      const lvl = this.getCurrentLevel();
      if (this.playerMedium === "vacuum") {
        this.triggerMismatch("VACUUM SILENCE! Sound needs Air, Water, or Steel particles to travel!");
        return;
      }
      const freqOk = Math.abs(this.playerFreq - lvl.targetFreq) <= lvl.freqTolerance;
      const ampOk = Math.abs(this.playerAmp - lvl.targetAmp) <= lvl.ampTolerance;
      const medOk = this.playerMedium === lvl.targetMedium;
      if (freqOk && ampOk && medOk) {
        const bonus = Math.max(100, 300 - this.wrongAttempts * 50) + (lvl.hiddenMedium ? 150 : 0);
        this.score += bonus;
        this.celebrateTimer = 2;
        this.soundEngine.playSuccessChime();
        this.soundEngine.setActivePlaying(false);
        navigator.vibrate?.([15, 40, 20]);
        if (!this.saveData.unlockedSamples.includes(lvl.sampleKey)) {
          this.saveData.unlockedSamples.push(lvl.sampleKey);
        }
        this.saveData.highestLevel = Math.max(this.saveData.highestLevel, lvl.id);
        this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
        saveSaveData(this.saveData);
        this.feedbackText = `SIGNAL LOCKED! Unlocked ${lvl.name} (+${bonus} pts)`;
        this.feedbackColor = "#52ffb8";
        this.screen = "level_complete";
        this.refreshHudCopy();
        this.rebuildOverlay();
        return;
      }
      const hints = [];
      if (!medOk) {
        const targetSpeed = MEDIUMS[lvl.targetMedium].speedMs;
        const curSpeed = MEDIUMS[this.playerMedium].speedMs;
        if (lvl.hiddenMedium) {
          hints.push(curSpeed < targetSpeed ? "Echo too slow \u2014 try a FASTER medium!" : "Echo too fast \u2014 try a SLOWER medium!");
        } else {
          hints.push(`Switch medium to ${MEDIUMS[lvl.targetMedium].label}!`);
        }
      }
      if (!freqOk) {
        hints.push(this.playerFreq < lvl.targetFreq ? "Pitch too low \u2014 raise Frequency!" : "Pitch too high \u2014 lower Frequency!");
      }
      if (!ampOk) {
        hints.push(this.playerAmp < lvl.targetAmp ? "Too quiet \u2014 boost Amplitude!" : "Too loud \u2014 lower Amplitude!");
      }
      this.triggerMismatch(`STATIC MISMATCH! ${hints[0]}`);
    }
    triggerMismatch(message) {
      this.wrongAttempts += 1;
      this.glitchTimer = 0.48;
      this.feedbackText = message;
      this.feedbackColor = "#ff6b81";
      this.soundEngine.playWhiteNoiseBurst();
      navigator.vibrate?.(30);
      this.refreshHudCopy();
    }
    advanceNextLevel() {
      if (this.levelIndex + 1 >= LEVELS.length) {
        this.screen = "gameover";
        this.soundEngine.setActivePlaying(false);
        this.rebuildOverlay();
        return;
      }
      this.screen = "playing";
      this.soundEngine.setActivePlaying(true);
      this.loadLevel(this.levelIndex + 1, true);
      this.rebuildOverlay();
    }
    openLibrary(open) {
      if (open) {
        this.screen = "library";
        this.soundEngine.setActivePlaying(false);
      } else {
        this.screen = "playing";
        this.soundEngine.setActivePlaying(true);
      }
      this.refreshHudCopy();
      this.rebuildOverlay();
    }
    rebuildOverlay() {
      this.overlayContainer.removeAll(true);
      this.overlayHitRects = [];
      if (this.screen === "playing") return;
      const L = this.layout;
      const cx = L.w * 0.5;
      const cy = L.h * 0.5;
      const hudFont = "'Chakra Petch', sans-serif";
      const monoFont = "'Space Mono', monospace";
      const backdrop = this.add.graphics();
      backdrop.fillStyle(395540, this.screen === "title" ? 0.62 : 0.78);
      backdrop.fillRect(0, 0, L.w, L.h);
      this.overlayContainer.add(backdrop);
      if (this.screen === "title") {
        const cardW = Math.min(L.w - 36, L.compact ? 480 : 600);
        const cardH = Math.min(L.h - 28, L.compact ? 250 : 330);
        const cardX = cx - cardW * 0.5;
        const cardY = cy - cardH * 0.5;
        const card = this.add.graphics();
        card.fillStyle(1054246, 0.94);
        card.fillRoundedRect(cardX, cardY, cardW, cardH, 16);
        card.lineStyle(2.5, 3729663, 0.85);
        card.strokeRoundedRect(cardX, cardY, cardW, cardH, 16);
        card.lineStyle(1.5, 16758861, 0.55);
        card.strokeRoundedRect(cardX + 5, cardY + 5, cardW - 10, cardH - 10, 12);
        this.overlayContainer.add(card);
        const title = this.add.text(cx, cardY + (L.compact ? 44 : 62), "NEON AUDIO LAB", {
          fontFamily: hudFont,
          fontSize: `${L.compact ? 34 : 48}px`,
          fontStyle: "bold",
          color: "#38e8ff",
          stroke: "#071422",
          strokeThickness: 6
        }).setOrigin(0.5);
        const subtitle = this.add.text(cx, cardY + (L.compact ? 82 : 112), "SOUND WAVES \xB7 PITCH \xB7 LOUDNESS \xB7 MEDIA SPEED", {
          fontFamily: monoFont,
          fontSize: `${L.compact ? 11 : 14}px`,
          fontStyle: "bold",
          color: "#ffcb6b"
        }).setOrigin(0.5);
        const desc = this.add.text(
          cx,
          cardY + (L.compact ? 124 : 168),
          "Match mysterious wildlife calls & instrument notes!\nDial Frequency & Amplitude and route sound through Air, Water, or Steel.",
          {
            fontFamily: hudFont,
            fontSize: `${L.compact ? 13 : 16}px`,
            color: "#dceeff",
            align: "center",
            wordWrap: { width: cardW - 44 }
          }
        ).setOrigin(0.5);
        const btnW = L.compact ? 210 : 250;
        const btnH = L.compact ? 46 : 54;
        const btnRect = { x: cx - btnW * 0.5, y: cardY + cardH - btnH - (L.compact ? 38 : 54), w: btnW, h: btnH };
        const btnGfx = this.add.graphics();
        btnGfx.fillStyle(3729663, 1);
        btnGfx.fillRoundedRect(btnRect.x, btnRect.y, btnRect.w, btnRect.h, 10);
        btnGfx.lineStyle(2, 16777215, 0.7);
        btnGfx.strokeRoundedRect(btnRect.x, btnRect.y, btnRect.w, btnRect.h, 10);
        const btnLabel = this.add.text(cx, btnRect.y + btnRect.h * 0.5, "ENTER STUDIO", {
          fontFamily: hudFont,
          fontSize: `${L.compact ? 18 : 22}px`,
          fontStyle: "bold",
          color: "#07131e"
        }).setOrigin(0.5);
        const isCoarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
        const hintStr = isCoarse ? "Drag faders \xB7 Tap Medium pads \xB7 Tap LOCK IN" : "Drag sliders or Arrow Keys \xB7 1-4 Mediums \xB7 Space: Hear \xB7 Enter: Lock In";
        const hint = this.add.text(cx, cardY + cardH - (L.compact ? 16 : 24), hintStr, {
          fontFamily: hudFont,
          fontSize: `${L.compact ? 11 : 13}px`,
          color: "#95b2d1"
        }).setOrigin(0.5);
        this.overlayContainer.add([title, subtitle, desc, btnGfx, btnLabel, hint]);
        this.overlayHitRects.push({ rect: btnRect, onClick: () => this.startGame() });
        return;
      }
      if (this.screen === "level_complete") {
        const lvl = this.getCurrentLevel();
        const cardW = Math.min(L.w - 36, L.compact ? 500 : 580);
        const cardH = Math.min(L.h - 24, L.compact ? 270 : 360);
        const cardX = cx - cardW * 0.5;
        const cardY = cy - cardH * 0.5;
        const card = this.add.graphics();
        card.fillStyle(989732, 0.96);
        card.fillRoundedRect(cardX, cardY, cardW, cardH, 16);
        card.lineStyle(2.5, 5439416, 0.9);
        card.strokeRoundedRect(cardX, cardY, cardW, cardH, 16);
        this.overlayContainer.add(card);
        const heading = this.add.text(cx, cardY + (L.compact ? 28 : 40), "SAMPLE UNLOCKED!", {
          fontFamily: hudFont,
          fontSize: `${L.compact ? 22 : 30}px`,
          fontStyle: "bold",
          color: "#52ffb8"
        }).setOrigin(0.5);
        const iconSize = L.compact ? 64 : 96;
        const icon = this.add.sprite(cx, cardY + (L.compact ? 82 : 114), "sample_icons", lvl.iconFrame).setScale(iconSize / 512);
        const nameTxt = this.add.text(
          cx,
          cardY + (L.compact ? 128 : 178),
          `${lvl.name.toUpperCase()}  \xB7  ${lvl.targetFreq} Hz  \xB7  ${lvl.targetAmp} dB  \xB7  ${MEDIUMS[lvl.targetMedium].label}`,
          {
            fontFamily: monoFont,
            fontSize: `${L.compact ? 12 : 14}px`,
            fontStyle: "bold",
            color: "#ffcb6b"
          }
        ).setOrigin(0.5);
        const factTxt = this.add.text(cx, cardY + (L.compact ? 168 : 228), lvl.scienceFact, {
          fontFamily: hudFont,
          fontSize: `${L.compact ? 13 : 16}px`,
          color: "#e2f4ff",
          align: "center",
          wordWrap: { width: cardW - 44 }
        }).setOrigin(0.5);
        const btnH = L.compact ? 44 : 48;
        const playW = L.compact ? 155 : 180;
        const nextW = L.compact ? 175 : 200;
        const btnY = cardY + cardH - btnH - (L.compact ? 16 : 24);
        const playRect = { x: cx - (playW + nextW + 14) * 0.5, y: btnY, w: playW, h: btnH };
        const nextRect = { x: playRect.x + playW + 14, y: btnY, w: nextW, h: btnH };
        const btnG = this.add.graphics();
        btnG.fillStyle(2306119, 1);
        btnG.fillRoundedRect(playRect.x, playRect.y, playRect.w, playRect.h, 8);
        btnG.lineStyle(1.5, 16758861, 0.9);
        btnG.strokeRoundedRect(playRect.x, playRect.y, playRect.w, playRect.h, 8);
        btnG.fillStyle(5439416, 1);
        btnG.fillRoundedRect(nextRect.x, nextRect.y, nextRect.w, nextRect.h, 8);
        const playLbl = this.add.text(playRect.x + playRect.w * 0.5, playRect.y + playRect.h * 0.5, "PLAY SAMPLE", {
          fontFamily: hudFont,
          fontSize: `${L.compact ? 14 : 16}px`,
          fontStyle: "bold",
          color: "#ffcb6b"
        }).setOrigin(0.5);
        const isFinal = this.levelIndex + 1 >= LEVELS.length;
        const nextLbl = this.add.text(nextRect.x + nextRect.w * 0.5, nextRect.y + nextRect.h * 0.5, isFinal ? "FINISH SESSION" : "NEXT TRACK", {
          fontFamily: hudFont,
          fontSize: `${L.compact ? 14 : 16}px`,
          fontStyle: "bold",
          color: "#061a14"
        }).setOrigin(0.5);
        this.overlayContainer.add([heading, icon, nameTxt, factTxt, btnG, playLbl, nextLbl]);
        this.overlayHitRects.push({ rect: playRect, onClick: () => this.soundEngine.playTargetSample(lvl) });
        this.overlayHitRects.push({ rect: nextRect, onClick: () => this.advanceNextLevel() });
        return;
      }
      if (this.screen === "library") {
        const cardW = Math.min(L.w - 32, L.compact ? 680 : 820);
        const cardH = Math.min(L.h - 24, L.compact ? 330 : 480);
        const cardX = cx - cardW * 0.5;
        const cardY = cy - cardH * 0.5;
        const card = this.add.graphics();
        card.fillStyle(988452, 0.97);
        card.fillRoundedRect(cardX, cardY, cardW, cardH, 14);
        card.lineStyle(2, 16758861, 0.85);
        card.strokeRoundedRect(cardX, cardY, cardW, cardH, 14);
        this.overlayContainer.add(card);
        const heading = this.add.text(cardX + 20, cardY + (L.compact ? 22 : 30), `SAMPLE LIBRARY (${this.saveData.unlockedSamples.length}/${LEVELS.length})`, {
          fontFamily: hudFont,
          fontSize: `${L.compact ? 18 : 24}px`,
          fontStyle: "bold",
          color: "#ffcb6b"
        }).setOrigin(0, 0.5);
        const closeRect = {
          x: cardX + cardW - (L.compact ? 94 : 112),
          y: cardY + (L.compact ? 8 : 12),
          w: L.compact ? 82 : 96,
          h: L.compact ? 30 : 36
        };
        const closeG = this.add.graphics();
        closeG.fillStyle(2634314, 1);
        closeG.fillRoundedRect(closeRect.x, closeRect.y, closeRect.w, closeRect.h, 6);
        closeG.lineStyle(1.5, 3729663, 0.8);
        closeG.strokeRoundedRect(closeRect.x, closeRect.y, closeRect.w, closeRect.h, 6);
        const closeLbl = this.add.text(closeRect.x + closeRect.w * 0.5, closeRect.y + closeRect.h * 0.5, "CLOSE", {
          fontFamily: hudFont,
          fontSize: `${L.compact ? 13 : 15}px`,
          fontStyle: "bold",
          color: "#ffffff"
        }).setOrigin(0.5);
        this.overlayContainer.add([heading, closeG, closeLbl]);
        this.overlayHitRects.push({ rect: closeRect, onClick: () => this.openLibrary(false) });
        const gridTop = cardY + (L.compact ? 46 : 64);
        const gridPad = L.compact ? 10 : 16;
        const cellGap = L.compact ? 8 : 12;
        const cellW = (cardW - gridPad * 2 - cellGap * 3) / 4;
        const cellH = (cardH - (gridTop - cardY) - gridPad - cellGap) / 2;
        LEVELS.forEach((lvl, idx) => {
          const col = idx % 4;
          const row = Math.floor(idx / 4);
          const rx = cardX + gridPad + col * (cellW + cellGap);
          const ry = gridTop + row * (cellH + cellGap);
          const unlocked = this.saveData.unlockedSamples.includes(lvl.sampleKey);
          const cg = this.add.graphics();
          cg.fillStyle(unlocked ? 1516088 : 790555, 0.95);
          cg.fillRoundedRect(rx, ry, cellW, cellH, 10);
          cg.lineStyle(1.5, unlocked ? 3729663 : 2897485, unlocked ? 0.8 : 0.6);
          cg.strokeRoundedRect(rx, ry, cellW, cellH, 10);
          this.overlayContainer.add(cg);
          const iconSz = Math.min(cellW * 0.48, cellH * 0.52);
          const spr = this.add.sprite(rx + cellW * 0.5, ry + cellH * 0.36, "sample_icons", lvl.iconFrame).setScale(iconSz / 512).setAlpha(unlocked ? 1 : 0.22);
          this.overlayContainer.add(spr);
          const title = this.add.text(rx + cellW * 0.5, ry + cellH * 0.72, unlocked ? lvl.name : "LOCKED", {
            fontFamily: hudFont,
            fontSize: `${L.compact ? 12 : 15}px`,
            fontStyle: "bold",
            color: unlocked ? "#ffffff" : "#647694"
          }).setOrigin(0.5);
          const sub = this.add.text(
            rx + cellW * 0.5,
            ry + cellH * 0.88,
            unlocked ? `${lvl.targetFreq} Hz \xB7 ${MEDIUMS[lvl.targetMedium].label}` : `Level ${lvl.id}`,
            {
              fontFamily: monoFont,
              fontSize: `${L.compact ? 9 : 11}px`,
              color: unlocked ? "#38e8ff" : "#4a5a75"
            }
          ).setOrigin(0.5);
          this.overlayContainer.add([title, sub]);
          if (unlocked) {
            this.overlayHitRects.push({
              rect: { x: rx, y: ry, w: cellW, h: cellH },
              onClick: () => this.soundEngine.playTargetSample(lvl)
            });
          }
        });
        return;
      }
      if (this.screen === "gameover") {
        const cardW = Math.min(L.w - 36, L.compact ? 480 : 560);
        const cardH = Math.min(L.h - 24, L.compact ? 250 : 320);
        const cardX = cx - cardW * 0.5;
        const cardY = cy - cardH * 0.5;
        const card = this.add.graphics();
        card.fillStyle(1054760, 0.96);
        card.fillRoundedRect(cardX, cardY, cardW, cardH, 16);
        card.lineStyle(2.5, 16758861, 0.95);
        card.strokeRoundedRect(cardX, cardY, cardW, cardH, 16);
        this.overlayContainer.add(card);
        const title = this.add.text(cx, cardY + (L.compact ? 42 : 58), "STUDIO SESSION COMPLETE!", {
          fontFamily: hudFont,
          fontSize: `${L.compact ? 24 : 34}px`,
          fontStyle: "bold",
          color: "#ffcb6b"
        }).setOrigin(0.5);
        const stat = this.add.text(
          cx,
          cardY + (L.compact ? 105 : 138),
          `FINAL SCORE: ${this.score}
BEST SCORE: ${this.saveData.highScore}
SAMPLES UNLOCKED: ${this.saveData.unlockedSamples.length}/${LEVELS.length}`,
          {
            fontFamily: monoFont,
            fontSize: `${L.compact ? 14 : 18}px`,
            fontStyle: "bold",
            color: "#38e8ff",
            align: "center",
            lineSpacing: 8
          }
        ).setOrigin(0.5);
        const btnW = L.compact ? 190 : 230;
        const btnH = L.compact ? 46 : 52;
        const btnRect = { x: cx - btnW * 0.5, y: cardY + cardH - btnH - (L.compact ? 20 : 28), w: btnW, h: btnH };
        const btnG = this.add.graphics();
        btnG.fillStyle(3729663, 1);
        btnG.fillRoundedRect(btnRect.x, btnRect.y, btnRect.w, btnRect.h, 10);
        const btnLbl = this.add.text(cx, btnRect.y + btnRect.h * 0.5, "PLAY AGAIN", {
          fontFamily: hudFont,
          fontSize: `${L.compact ? 17 : 20}px`,
          fontStyle: "bold",
          color: "#07131e"
        }).setOrigin(0.5);
        this.overlayContainer.add([title, stat, btnG, btnLbl]);
        this.overlayHitRects.push({ rect: btnRect, onClick: () => this.startGame() });
      }
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
      this.pollHardwareGamepad(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      const lvl = this.getCurrentLevel();
      for (const drop of this.rainDrops) {
        drop.y += drop.speed * dt;
        drop.x -= drop.speed * 0.16 * dt;
        if (drop.y > 1.05 || drop.x < -0.05) {
          drop.y = -0.05;
          drop.x = Math.random() * 1.1;
        }
      }
      const freqRatio = this.playerFreq / 220;
      this.wavePhase += dt * (4.5 + freqRatio * 3.5);
      this.targetWavePhase += dt * (4.5 + lvl.targetFreq / 220 * 3.5);
      if (this.freqProximity > 0.82 && this.playerMedium !== "vacuum") {
        const diff = Math.atan2(
          Math.sin(this.targetWavePhase - this.wavePhase),
          Math.cos(this.targetWavePhase - this.wavePhase)
        );
        this.wavePhase += diff * Math.min(1, dt * 6.5);
      }
      if (this.glitchTimer > 0) this.glitchTimer = Math.max(0, this.glitchTimer - dt);
      if (this.celebrateTimer > 0) this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);
      if (this.targetSampleFlash > 0) this.targetSampleFlash = Math.max(0, this.targetSampleFlash - dt);
      const oddEchoActive = this.screen === "playing" && lvl.hiddenMedium && this.playerMedium !== lvl.targetMedium;
      if (oddEchoActive) {
        this.rippleTimer += dt;
      }
      const tubeSpan = Math.max(120, this.layout.tubeRect.w - 190);
      const targetSpeedNorm = MEDIUMS[lvl.targetMedium].visualSpeedPx / tubeSpan;
      for (const p of this.targetPulses) {
        p.t = (p.t + targetSpeedNorm * dt) % 1;
      }
      if (this.playerMedium === "vacuum") {
        for (const p of this.playerPulses) {
          p.t = 0.08;
          p.blockedFlash = this.simTime * 3.2 % 1;
        }
      } else {
        const playerSpeedNorm = MEDIUMS[this.playerMedium].visualSpeedPx / tubeSpan;
        for (const p of this.playerPulses) {
          p.t = (p.t + playerSpeedNorm * dt) % 1;
          p.blockedFlash = 0;
        }
      }
      const isSilent = this.playerMedium === "vacuum" || !this.monitorOn && this.screen === "playing";
      const normAmp = isSilent ? 0.03 : this.playerAmp / 100;
      const normFreq = (this.playerFreq - MIN_FREQ) / (MAX_FREQ - MIN_FREQ);
      for (let i = 0; i < this.eqLevels.length; i++) {
        const bandPos = i / (this.eqLevels.length - 1);
        const peak = Math.exp(-Math.pow((bandPos - normFreq) * 2.8, 2));
        const dance = 0.14 * Math.sin(this.simTime * (6 + i * 1.4) + i);
        const targetBar = isSilent ? 0.04 : import_phaser.default.Math.Clamp(normAmp * (0.3 + peak * 0.72) + dance * normAmp, 0.06, 0.98);
        this.eqLevels[i] = import_phaser.default.Math.Linear(this.eqLevels[i], targetBar, Math.min(1, dt * 12));
      }
      const targetVuPitch = isSilent ? 0.05 : import_phaser.default.Math.Clamp(0.15 + normFreq * 0.75 + Math.sin(this.simTime * 8) * 0.03, 0.05, 0.96);
      const targetVuAmp = isSilent ? 0.04 : import_phaser.default.Math.Clamp(normAmp * 0.92 + Math.cos(this.simTime * 11) * 0.035, 0.04, 0.97);
      this.vuPitchNeedle = import_phaser.default.Math.Linear(this.vuPitchNeedle, targetVuPitch, Math.min(1, dt * 10));
      this.vuAmpNeedle = import_phaser.default.Math.Linear(this.vuAmpNeedle, targetVuAmp, Math.min(1, dt * 10));
      let desiredFrame = 0;
      if (this.glitchTimer > 0) {
        desiredFrame = 3;
      } else if (this.celebrateTimer > 0 || this.screen === "level_complete" || this.screen === "gameover") {
        desiredFrame = 2;
      } else if (this.matchPercent >= 78 && this.playerMedium !== "vacuum") {
        desiredFrame = 1;
      }
      this.artistSprite.setFrame(desiredFrame);
      const bob = Math.sin(this.simTime * (desiredFrame === 1 ? 5.5 : 2.2)) * (desiredFrame === 1 ? 3.5 : 1.5);
      this.artistSprite.setY(this.layout.artistY + bob);
      this.renderRain();
      this.renderDynamicConsole(oddEchoActive);
      this.renderGlitchOverlay();
    }
    renderRain() {
      const g = this.rainGfx;
      const wr = this.layout.windowRect;
      g.clear();
      for (const d of this.rainDrops) {
        const x1 = wr.x + d.x * wr.w;
        const y1 = wr.y + d.y * wr.h;
        const x2 = x1 - d.len * 0.22;
        const y2 = y1 + d.len;
        g.lineStyle(1.4, 10476031, d.alpha);
        g.lineBetween(x1, y1, x2, y2);
      }
    }
    renderDynamicConsole(oddEchoActive) {
      const g = this.dynamicGfx;
      const L = this.layout;
      const lvl = this.getCurrentLevel();
      g.clear();
      const eq = L.eqRect;
      const barCount = this.eqLevels.length;
      const eqPad = 6;
      const eqTop = eq.y + (L.compact ? 18 : 22);
      const eqH = eq.h - (L.compact ? 24 : 30);
      const barGap = 3;
      const barW = Math.max(4, (eq.w - eqPad * 2 - barGap * (barCount - 1)) / barCount);
      for (let i = 0; i < barCount; i++) {
        const val = this.eqLevels[i];
        const bh = Math.max(4, eqH * val);
        const bx = eq.x + eqPad + i * (barW + barGap);
        const by = eqTop + eqH - bh;
        const color = val > 0.78 ? 16735900 : val > 0.45 ? 16758861 : 3729663;
        g.fillStyle(color, 0.9);
        g.fillRoundedRect(bx, by, barW, bh, 2);
      }
      const sc = L.scopeRect;
      const waveTop = sc.y + (L.compact ? 36 : 46);
      const waveH = sc.h - (L.compact ? 42 : 54);
      const midY = waveTop + waveH * 0.5;
      const maxAmpPx = waveH * 0.44;
      g.lineStyle(1, 1454410, 0.55);
      const gridCols = 8;
      for (let c = 1; c < gridCols; c++) {
        const gx = sc.x + sc.w * c / gridCols;
        g.lineBetween(gx, waveTop, gx, waveTop + waveH);
      }
      g.lineStyle(1, 2247790, 0.7);
      g.lineBetween(sc.x + 8, midY, sc.x + sc.w - 8, midY);
      if (oddEchoActive) {
        for (let r = 0; r < 3; r++) {
          const prog = (this.rippleTimer * 0.75 + r * 0.33) % 1;
          const rad = 18 + prog * (sc.w * 0.42);
          const alpha = (1 - prog) * 0.32;
          g.lineStyle(2, 16735940, alpha);
          g.strokeCircle(sc.x + sc.w * 0.5, midY, rad);
        }
      }
      const steps = 96;
      const waveLeft = sc.x + 10;
      const waveWidth = sc.w - 20;
      const targetCycles = 1.4 + (lvl.targetFreq - MIN_FREQ) / (MAX_FREQ - MIN_FREQ) * 6.5;
      const targetAmpPx = lvl.targetAmp / 100 * maxAmpPx;
      const targetAlpha = this.targetSampleFlash > 0 ? 0.95 : 0.65;
      g.lineStyle(this.targetSampleFlash > 0 ? 4.5 : 3, 16758861, targetAlpha * 0.32);
      this.traceWave(g, waveLeft, waveWidth, midY, targetCycles, targetAmpPx, lvl.harmonic2, lvl.harmonic3, this.targetWavePhase, steps, 0);
      g.lineStyle(2.2, 16763755, targetAlpha);
      this.traceWave(g, waveLeft, waveWidth, midY, targetCycles, targetAmpPx, lvl.harmonic2, lvl.harmonic3, this.targetWavePhase, steps, 0);
      if (this.playerMedium === "vacuum") {
        g.lineStyle(2.5, 16731501, 0.9);
        g.lineBetween(waveLeft, midY, waveLeft + waveWidth, midY);
      } else {
        const playerCycles = 1.4 + (this.playerFreq - MIN_FREQ) / (MAX_FREQ - MIN_FREQ) * 6.5;
        const playerAmpPx = this.playerAmp / 100 * maxAmpPx;
        const wobble = oddEchoActive ? Math.sin(this.simTime * 11) * 5.5 : 0;
        const waveColor = this.matchPercent >= 88 ? 5439416 : MEDIUMS[this.playerMedium].colorHex;
        g.lineStyle(5.5, waveColor, 0.24);
        this.traceWave(g, waveLeft, waveWidth, midY, playerCycles, playerAmpPx, lvl.harmonic2, lvl.harmonic3, this.wavePhase, steps, wobble);
        g.lineStyle(2.6, waveColor, 0.98);
        this.traceWave(g, waveLeft, waveWidth, midY, playerCycles, playerAmpPx, lvl.harmonic2, lvl.harmonic3, this.wavePhase, steps, wobble);
      }
      this.drawVuMeter(g, L.vuRect.x + 6, L.vuRect.y + 6, L.vuRect.w - 12, L.vuRect.h * 0.44, this.vuPitchNeedle);
      this.drawVuMeter(g, L.vuRect.x + 6, L.vuRect.y + L.vuRect.h * 0.51, L.vuRect.w - 12, L.vuRect.h * 0.43, this.vuAmpNeedle);
      const tb = L.tubeRect;
      const laneStartX = tb.x + (L.compact ? 190 : 272);
      const laneEndX = tb.x + tb.w - 14;
      const laneW = Math.max(80, laneEndX - laneStartX);
      const topLaneY = tb.y + tb.h * 0.27;
      const botLaneY = tb.y + tb.h * 0.74;
      g.fillStyle(990256, 0.9);
      g.fillRoundedRect(laneStartX, topLaneY - 7, laneW, 14, 7);
      g.fillStyle(this.playerMedium === "vacuum" ? 2493460 : 990256, 0.9);
      g.fillRoundedRect(laneStartX, botLaneY - 7, laneW, 14, 7);
      for (const p of this.targetPulses) {
        const px = laneStartX + p.t * laneW;
        g.fillStyle(16758861, 0.28);
        g.fillCircle(px, topLaneY, 10);
        g.fillStyle(16769689, 0.98);
        g.fillCircle(px, topLaneY, 5);
      }
      if (this.playerMedium === "vacuum") {
        const wallX = laneStartX + 26;
        g.lineStyle(3, 16731501, 0.95);
        g.lineBetween(wallX, botLaneY - 9, wallX, botLaneY + 9);
        const pulseAlpha = 0.4 + 0.5 * Math.sin(this.simTime * 10);
        g.fillStyle(16731501, pulseAlpha);
        g.fillCircle(laneStartX + 12, botLaneY, 4.5);
      } else {
        const medColor = MEDIUMS[this.playerMedium].colorHex;
        for (const p of this.playerPulses) {
          const px = laneStartX + p.t * laneW;
          const trailLen = this.playerMedium === "steel" ? 32 : this.playerMedium === "water" ? 16 : 8;
          g.lineStyle(4, medColor, 0.45);
          g.lineBetween(Math.max(laneStartX, px - trailLen), botLaneY, px, botLaneY);
          g.fillStyle(medColor, 0.3);
          g.fillCircle(px, botLaneY, 10);
          g.fillStyle(16777215, 0.95);
          g.fillCircle(px, botLaneY, 4.5);
        }
      }
      this.drawSlider(
        g,
        L.freqSliderRect,
        (this.playerFreq - MIN_FREQ) / (MAX_FREQ - MIN_FREQ),
        3729663,
        this.activeDrag === "freq"
      );
      this.drawSlider(
        g,
        L.ampSliderRect,
        (this.playerAmp - MIN_AMP) / (MAX_AMP - MIN_AMP),
        16758861,
        this.activeDrag === "amp"
      );
      for (const id of MEDIUM_ORDER) {
        const r = L.mediumRects[id];
        const cfg = MEDIUMS[id];
        const selected = this.playerMedium === id;
        g.fillStyle(selected ? cfg.colorHex : 1449779, selected ? 0.24 : 0.95);
        g.fillRoundedRect(r.x, r.y, r.w, r.h, 8);
        g.lineStyle(selected ? 2.5 : 1.5, cfg.colorHex, selected ? 1 : 0.4);
        g.strokeRoundedRect(r.x, r.y, r.w, r.h, 8);
      }
      g.fillStyle(this.targetSampleFlash > 0 ? 16758861 : 2498328, this.targetSampleFlash > 0 ? 0.38 : 0.95);
      g.fillRoundedRect(L.hearBtnRect.x, L.hearBtnRect.y, L.hearBtnRect.w, L.hearBtnRect.h, 8);
      g.lineStyle(2, 16758861, 0.9);
      g.strokeRoundedRect(L.hearBtnRect.x, L.hearBtnRect.y, L.hearBtnRect.w, L.hearBtnRect.h, 8);
      g.fillStyle(this.monitorOn ? 1058870 : 1580329, 0.95);
      g.fillRoundedRect(L.monBtnRect.x, L.monBtnRect.y, L.monBtnRect.w, L.monBtnRect.h, 8);
      g.lineStyle(1.8, this.monitorOn ? 3729663 : 6057868, 0.85);
      g.strokeRoundedRect(L.monBtnRect.x, L.monBtnRect.y, L.monBtnRect.w, L.monBtnRect.h, 8);
      const readyGlow = this.matchPercent >= 88 && this.playerMedium !== "vacuum";
      g.fillStyle(readyGlow ? 5439416 : 3729663, 1);
      g.fillRoundedRect(L.lockBtnRect.x, L.lockBtnRect.y, L.lockBtnRect.w, L.lockBtnRect.h, 8);
      g.lineStyle(2, 16777215, readyGlow ? 0.9 : 0.45);
      g.strokeRoundedRect(L.lockBtnRect.x, L.lockBtnRect.y, L.lockBtnRect.w, L.lockBtnRect.h, 8);
    }
    traceWave(g, left, width, midY, cycles, ampPx, h2, h3, phase, steps, wobblePx) {
      g.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = left + t * width;
        const ang = t * Math.PI * 2 * cycles - phase;
        const raw = Math.sin(ang) + h2 * Math.sin(ang * 2) + h3 * Math.sin(ang * 3);
        const norm = raw / (1 + h2 + h3);
        const dist = wobblePx !== 0 ? Math.sin(t * 22 + this.simTime * 18) * wobblePx : 0;
        const y = midY - norm * ampPx + dist;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokePath();
    }
    drawVuMeter(g, x, y, w, h, level) {
      g.fillStyle(2825488, 0.95);
      g.fillRoundedRect(x, y, w, h, 6);
      g.lineStyle(1, 16758861, 0.55);
      g.strokeRoundedRect(x, y, w, h, 6);
      const cx = x + w * 0.5;
      const cy = y + h * 0.88;
      const rad = Math.min(w * 0.42, h * 0.72);
      g.lineStyle(2, 16765565, 0.65);
      g.beginPath();
      g.arc(cx, cy, rad, Math.PI * 1.15, Math.PI * 1.85, false);
      g.strokePath();
      g.lineStyle(2.5, 16731501, 0.9);
      g.beginPath();
      g.arc(cx, cy, rad, Math.PI * 1.65, Math.PI * 1.85, false);
      g.strokePath();
      const angle = Math.PI * (1.15 + import_phaser.default.Math.Clamp(level, 0, 1) * 0.7);
      const nx = cx + Math.cos(angle) * (rad * 0.92);
      const ny = cy + Math.sin(angle) * (rad * 0.92);
      g.lineStyle(2, 16734810, 1);
      g.lineBetween(cx, cy, nx, ny);
      g.fillStyle(16763755, 1);
      g.fillCircle(cx, cy, 3.5);
    }
    drawSlider(g, r, norm, colorHex, dragging) {
      const trackL = r.x + 16;
      const trackR = r.x + r.w - 16;
      const trackY = r.y + r.h * 0.68;
      const thumbX = trackL + import_phaser.default.Math.Clamp(norm, 0, 1) * (trackR - trackL);
      g.fillStyle(593434, 1);
      g.fillRoundedRect(trackL, trackY - 5, trackR - trackL, 10, 5);
      g.fillStyle(colorHex, 0.85);
      g.fillRoundedRect(trackL, trackY - 5, Math.max(8, thumbX - trackL), 10, 5);
      const thumbW = this.layout.compact ? 22 : 26;
      const thumbH = this.layout.compact ? 26 : 32;
      g.fillStyle(dragging ? 16777215 : 14479103, 1);
      g.fillRoundedRect(thumbX - thumbW * 0.5, trackY - thumbH * 0.5, thumbW, thumbH, 6);
      g.lineStyle(2, colorHex, 1);
      g.strokeRoundedRect(thumbX - thumbW * 0.5, trackY - thumbH * 0.5, thumbW, thumbH, 6);
      g.lineStyle(2, 1054760, 0.9);
      g.lineBetween(thumbX, trackY - thumbH * 0.28, thumbX, trackY + thumbH * 0.28);
    }
    renderGlitchOverlay() {
      const g = this.glitchGfx;
      g.clear();
      if (this.glitchTimer <= 0) return;
      const L = this.layout;
      const intensity = this.glitchTimer / 0.48;
      g.fillStyle(16777215, 0.14 * intensity);
      g.fillRect(0, 0, L.w, L.h);
      const bars = 18;
      for (let i = 0; i < bars; i++) {
        const y = Math.random() * L.h;
        const h = 3 + Math.random() * 14;
        const col = i % 3 === 0 ? 16731501 : i % 3 === 1 ? 3729663 : 16777215;
        g.fillStyle(col, (0.18 + Math.random() * 0.35) * intensity);
        g.fillRect(0, y, L.w, h);
      }
    }
    pollHardwareGamepad(dt) {
      if (this.screen !== "playing") return;
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const ax0 = pad.axes[0] ?? 0;
      const ax1 = pad.axes[1] ?? 0;
      if (Math.abs(ax0) > 0.25) {
        this.setFrequency(this.playerFreq + ax0 * 220 * dt);
      }
      if (Math.abs(ax1) > 0.25) {
        this.setAmplitude(this.playerAmp - ax1 * 45 * dt);
      }
      if (this.gamepadCooldown <= 0) {
        if (pad.buttons[0]?.pressed) {
          this.submitMatch();
          this.gamepadCooldown = 0.35;
        } else if (pad.buttons[2]?.pressed) {
          this.soundEngine.playTargetSample(this.getCurrentLevel());
          this.targetSampleFlash = 1.25;
          this.gamepadCooldown = 0.45;
        } else if (pad.buttons[4]?.pressed || pad.buttons[5]?.pressed) {
          const idx = MEDIUM_ORDER.indexOf(this.playerMedium);
          const dir = pad.buttons[5]?.pressed ? 1 : -1;
          this.selectMedium(MEDIUM_ORDER[(idx + dir + MEDIUM_ORDER.length) % MEDIUM_ORDER.length]);
          this.gamepadCooldown = 0.28;
        }
      }
    }
    getStateSnapshot() {
      const lvl = this.getCurrentLevel();
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        level: lvl.id,
        totalLevels: LEVELS.length,
        unlockedCount: this.saveData.unlockedSamples.length,
        player: {
          frequency: this.playerFreq,
          amplitude: this.playerAmp,
          medium: this.playerMedium,
          monitorOn: this.monitorOn,
          matchPercent: this.matchPercent,
          wrongAttempts: this.wrongAttempts
        },
        target: {
          name: lvl.name,
          frequency: lvl.targetFreq,
          amplitude: lvl.targetAmp,
          medium: lvl.targetMedium,
          hiddenMedium: lvl.hiddenMedium
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
        },
        pause() {
          self.paused = true;
          self.soundEngine.setActivePlaying(false);
        },
        resume() {
          self.paused = false;
          if (self.screen === "playing") {
            self.soundEngine.setActivePlaying(true);
          }
        },
        startGame() {
          self.startGame();
        },
        setControls(freq, amp, medium) {
          if (typeof freq === "number") self.setFrequency(freq);
          if (typeof amp === "number") self.setAmplitude(amp);
          if (medium) self.selectMedium(medium);
        },
        submitMatch() {
          self.submitMatch();
        },
        openLibrary(open) {
          self.openLibrary(open);
        },
        nextLevel() {
          self.advanceNextLevel();
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200))
      ]);
    } catch {
    }
    const container = document.getElementById("game-container") ?? void 0;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container,
      backgroundColor: "#0b0e18",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [StudioScene]
    });
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWRrTXVtei9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvU3R1ZGlvU2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvL1NvdW5kRW5naW5lLnRzIiwgIi4uL3NyYy9kYXRhL2xldmVscy50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU3R1ZGlvU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TdHVkaW9TY2VuZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIEVuc3VyZSBvZmZsaW5lIE9GTCBmb250cyBhcmUgbG9hZGVkIGJlZm9yZSBQaGFzZXIgcmVuZGVycyBDYW52YXMvV2ViR0wgdGV4dFxuICB0cnkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgICBdKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gUHJvY2VlZCBjbGVhbmx5IGV2ZW4gaWYgZm9udHMucmVhZHkgaXMgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNvbnRhaW5lcicpID8/IHVuZGVmaW5lZDtcbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiBjb250YWluZXIsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBiMGUxOCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtTdHVkaW9TY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEd1YXJkIFdlYkdMIGNvbnRleHQgbG9zc1xuICBnYW1lLmV2ZW50cy5vbmNlKFBoYXNlci5Db3JlLkV2ZW50cy5SRUFEWSwgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU291bmRFbmdpbmUgfSBmcm9tICcuLi9hdWRpby9Tb3VuZEVuZ2luZSc7XG5pbXBvcnQgeyBMRVZFTFMsIE1BWF9BTVAsIE1BWF9GUkVRLCBNRURJVU1TLCBNRURJVU1fT1JERVIsIE1JTl9BTVAsIE1JTl9GUkVRIH0gZnJvbSAnLi4vZGF0YS9sZXZlbHMnO1xuaW1wb3J0IHsgbG9hZFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU2F2ZURhdGEgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTdGF0ZVNuYXBzaG90LCBMZXZlbFNwZWMsIE1lZGl1bUlkLCBTYXZlRGF0YSwgU2NyZWVuTW9kZSB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFJlY3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBMYXlvdXRNZXRyaWNzIHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGNvbXBhY3Q6IGJvb2xlYW47XG4gIHBhZDogbnVtYmVyO1xuICB0b3BCYXI6IFJlY3Q7XG4gIGFydGlzdFg6IG51bWJlcjtcbiAgYXJ0aXN0WTogbnVtYmVyO1xuICBhcnRpc3RTY2FsZTogbnVtYmVyO1xuICB3aW5kb3dSZWN0OiBSZWN0O1xuICBjb25zb2xlUmVjdDogUmVjdDtcbiAgYnJpZWZSZWN0OiBSZWN0O1xuICBlcVJlY3Q6IFJlY3Q7XG4gIHNjb3BlUmVjdDogUmVjdDtcbiAgdnVSZWN0OiBSZWN0O1xuICB0dWJlUmVjdDogUmVjdDtcbiAgZnJlcVNsaWRlclJlY3Q6IFJlY3Q7XG4gIGFtcFNsaWRlclJlY3Q6IFJlY3Q7XG4gIG1lZGl1bVJlY3RzOiBSZWNvcmQ8TWVkaXVtSWQsIFJlY3Q+O1xuICBoZWFyQnRuUmVjdDogUmVjdDtcbiAgbW9uQnRuUmVjdDogUmVjdDtcbiAgbG9ja0J0blJlY3Q6IFJlY3Q7XG4gIHNhbXBsZXNCdG5SZWN0OiBSZWN0O1xuICBtdXRlQnRuUmVjdDogUmVjdDtcbn1cblxuaW50ZXJmYWNlIFJhaW5Ecm9wIHtcbiAgeDogbnVtYmVyOyAvLyAwLi4xIGluc2lkZSB3aW5kb3dcbiAgeTogbnVtYmVyOyAvLyAwLi4xIGluc2lkZSB3aW5kb3dcbiAgbGVuOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDaGFtYmVyUHVsc2Uge1xuICB0OiBudW1iZXI7IC8vIDAuLjEgbm9ybWFsaXplZCBwcm9ncmVzcyBhY3Jvc3MgdHViZVxuICBibG9ja2VkRmxhc2g6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFN0dWRpb1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzb3VuZEVuZ2luZSA9IG5ldyBTb3VuZEVuZ2luZSgpO1xuXG4gIC8vIFBlcnNpc3RlbnQgJiBydW50aW1lIHN0YXRlXG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgdW5sb2NrZWRTYW1wbGVzOiBbXSxcbiAgICBoaWdoZXN0TGV2ZWw6IDAsXG4gICAgaGlnaFNjb3JlOiAwLFxuICB9O1xuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gNTtcbiAgcHJpdmF0ZSB3cm9uZ0F0dGVtcHRzID0gMDtcblxuICAvLyBQbGF5ZXIgc3ludGggc3RhdGVcbiAgcHJpdmF0ZSBwbGF5ZXJGcmVxID0gNDQwO1xuICBwcml2YXRlIHBsYXllckFtcCA9IDUwO1xuICBwcml2YXRlIHBsYXllck1lZGl1bTogTWVkaXVtSWQgPSAnYWlyJztcbiAgcHJpdmF0ZSBtb25pdG9yT24gPSB0cnVlO1xuICBwcml2YXRlIG1hdGNoUGVyY2VudCA9IDA7XG4gIHByaXZhdGUgZnJlcVByb3hpbWl0eSA9IDA7XG5cbiAgLy8gQW5pbWF0aW9uIHRpbWVyc1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIHdhdmVQaGFzZSA9IDA7XG4gIHByaXZhdGUgdGFyZ2V0V2F2ZVBoYXNlID0gMDtcbiAgcHJpdmF0ZSBnbGl0Y2hUaW1lciA9IDA7XG4gIHByaXZhdGUgY2VsZWJyYXRlVGltZXIgPSAwO1xuICBwcml2YXRlIHJpcHBsZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSB0YXJnZXRTYW1wbGVGbGFzaCA9IDA7XG4gIHByaXZhdGUgZXFMZXZlbHM6IG51bWJlcltdID0gWzAuMiwgMC4zLCAwLjQsIDAuMzUsIDAuMywgMC4yNSwgMC4yLCAwLjE1XTtcbiAgcHJpdmF0ZSB2dVBpdGNoTmVlZGxlID0gMC4yO1xuICBwcml2YXRlIHZ1QW1wTmVlZGxlID0gMC4yO1xuXG4gIHByaXZhdGUgcmFpbkRyb3BzOiBSYWluRHJvcFtdID0gW107XG4gIHByaXZhdGUgdGFyZ2V0UHVsc2VzOiBDaGFtYmVyUHVsc2VbXSA9IFt7IHQ6IDAuMDUsIGJsb2NrZWRGbGFzaDogMCB9LCB7IHQ6IDAuNTUsIGJsb2NrZWRGbGFzaDogMCB9XTtcbiAgcHJpdmF0ZSBwbGF5ZXJQdWxzZXM6IENoYW1iZXJQdWxzZVtdID0gW3sgdDogMC4xLCBibG9ja2VkRmxhc2g6IDAgfSwgeyB0OiAwLjYsIGJsb2NrZWRGbGFzaDogMCB9XTtcblxuICAvLyBJbnB1dCBkcmFnIHRyYWNraW5nXG4gIHByaXZhdGUgYWN0aXZlRHJhZzogJ2ZyZXEnIHwgJ2FtcCcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBmZWVkYmFja1RleHQgPSAnJztcbiAgcHJpdmF0ZSBmZWVkYmFja0NvbG9yID0gJyNlOGY0ZmYnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGdhbWVwYWRDb29sZG93biA9IDA7XG5cbiAgLy8gRGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgbGF5b3V0ITogTGF5b3V0TWV0cmljcztcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnRGltT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByYWluR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGFydGlzdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgY29uc29sZUJhc2VHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZHluYW1pY0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnbGl0Y2hHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gSFVEICYgQ29uc29sZSBUZXh0c1xuICBwcml2YXRlIHRvcExldmVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRvcFNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNhbXBsZXNCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBicmllZkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcGVUYXJnZXRUaXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjb3BlTWF0Y2hUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcGVUZWxlbWV0cnlUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcGVUYXJnZXRJY29uITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBzY29wZVZhY3V1bVdhcm4hOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0dWJlVGFyZ2V0TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0dWJlUGxheWVyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmcmVxVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZnJlcVZhbHVlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFtcFRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFtcFZhbHVlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG1lZGl1bVRleHRzITogUmVjb3JkPE1lZGl1bUlkLCB7IG5hbWU6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0OyBzcGVlZDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfT47XG4gIHByaXZhdGUgaGVhckJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtb25CdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbG9ja0J0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlcUxhYmVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHZ1UGl0Y2hMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHZ1QW1wTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBPdmVybGF5cyAoVGl0bGUsIExldmVsIENvbXBsZXRlLCBTYW1wbGUgTGlicmFyeSwgR2FtZSBDb21wbGV0ZSlcbiAgcHJpdmF0ZSBvdmVybGF5Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBvdmVybGF5SGl0UmVjdHM6IEFycmF5PHsgcmVjdDogUmVjdDsgb25DbGljazogKCkgPT4gdm9pZCB9PiA9IFtdO1xuXG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcjogKChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBwdWJsaWMgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTdHVkaW9TY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0dWRpb19ib290aCcsICdhc3NldHMvYmFja2dyb3VuZHMvc3R1ZGlvX2Jvb3RoLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZm9sZXlfYXJ0aXN0JywgJ2Fzc2V0cy9zcHJpdGVzL2ZvbGV5X2FydGlzdF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3NhbXBsZV9pY29ucycsICdhc3NldHMvc3ByaXRlcy9zYW1wbGVfaWNvbnNfNHgyLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gZmxhZ3Mgb24gc2luZ2xldG9uIHNjZW5lIHJldXNlXG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDU7XG4gICAgdGhpcy53cm9uZ0F0dGVtcHRzID0gMDtcbiAgICB0aGlzLmFjdGl2ZURyYWcgPSBudWxsO1xuICAgIHRoaXMuZ2xpdGNoVGltZXIgPSAwO1xuICAgIHRoaXMuY2VsZWJyYXRlVGltZXIgPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG5cbiAgICAvLyBTZWVkIHJhaW4gZHJvcGxldHNcbiAgICB0aGlzLnJhaW5Ecm9wcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDI7IGkrKykge1xuICAgICAgdGhpcy5yYWluRHJvcHMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIGxlbjogMTAgKyBNYXRoLnJhbmRvbSgpICogMTgsXG4gICAgICAgIHNwZWVkOiAwLjIyICsgTWF0aC5yYW5kb20oKSAqIDAuMzIsXG4gICAgICAgIGFscGhhOiAwLjE2ICsgTWF0aC5yYW5kb20oKSAqIDAuMjgsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBMb2FkIHBlcnNpc3RlbnQgc2F2ZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICB2b2lkIGxvYWRTYXZlRGF0YSgpLnRoZW4oKGxvYWRlZCkgPT4ge1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IGxvYWRlZDtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZENvcHkoKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2xpYnJhcnknKSB7XG4gICAgICAgIHRoaXMucmVidWlsZE92ZXJsYXkoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlRGF0YSk7XG5cbiAgICAvLyBDcmVhdGUgbGF5ZXJlZCBkaXNwbGF5IG9iamVjdHNcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3R1ZGlvX2Jvb3RoJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLnJhaW5HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMuYmdEaW1PdmVybGF5ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIHRoaXMuYXJ0aXN0U3ByaXRlID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdmb2xleV9hcnRpc3QnLCAwKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCg0KTtcblxuICAgIHRoaXMuY29uc29sZUJhc2VHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuZHluYW1pY0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG5cbiAgICB0aGlzLmNyZWF0ZUNvbnNvbGVUZXh0cygpO1xuXG4gICAgdGhpcy5nbGl0Y2hHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzApO1xuXG4gICAgLy8gTG9hZCBpbml0aWFsIGxldmVsIHBhcmFtZXRlcnNcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCBmYWxzZSk7XG5cbiAgICAvLyBDb21wdXRlIGluaXRpYWwgbGF5b3V0ICYgZHJhdyBzdGF0aWMgY29uc29sZSBmcmFtZVxuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgLy8gU3Vic2NyaWJlIHRvIHJlc3BvbnNpdmUgcmVzaXplXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIC8vIEJpbmQgcG9pbnRlciAmIGtleWJvYXJkIGlucHV0XG4gICAgdGhpcy5iaW5kSW5wdXRzKCk7XG5cbiAgICAvLyBSZWdpc3RlciBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcblxuICAgIC8vIENsZWFuIHVwIGxpc3RlbmVycyBvbiBzaHV0ZG93blxuICAgIHRoaXMuZXZlbnRzLm9uY2UoUGhhc2VyLlNjZW5lcy5FdmVudHMuU0hVVERPV04sICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKSB7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpO1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBudWxsO1xuICAgICAgfVxuICAgICAgdGhpcy5zb3VuZEVuZ2luZS5zZXRBY3RpdmVQbGF5aW5nKGZhbHNlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ29uc29sZVRleHRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGh1ZEZvbnQgPSBcIidDaGFrcmEgUGV0Y2gnLCBzYW5zLXNlcmlmXCI7XG4gICAgY29uc3QgbW9ub0ZvbnQgPSBcIidTcGFjZSBNb25vJywgbW9ub3NwYWNlXCI7XG5cbiAgICB0aGlzLnRvcExldmVsVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGh1ZEZvbnQsXG4gICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmZmY0ZDYnLFxuICAgIH0pLnNldE9yaWdpbigwLCAwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMudG9wU2NvcmVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogbW9ub0ZvbnQsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMzOGU4ZmYnLFxuICAgIH0pLnNldE9yaWdpbigwLCAwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuc2FtcGxlc0J0blRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTQU1QTEVTIDAvOCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGh1ZEZvbnQsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmZmQyN2QnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NPVU5EIE9OJywge1xuICAgICAgZm9udEZhbWlseTogaHVkRm9udCxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2JmZWZmZicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLmJyaWVmTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiBodWRGb250LFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmZlZWM4JyxcbiAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuc2NvcGVUYXJnZXRJY29uID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdzYW1wbGVfaWNvbnMnLCAzKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuc2NvcGVUYXJnZXRUaXRsZSA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGh1ZEZvbnQsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmZmNiNmInLFxuICAgIH0pLnNldE9yaWdpbigwLCAwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuc2NvcGVNYXRjaFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiBtb25vRm9udCxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzM4ZThmZicsXG4gICAgfSkuc2V0T3JpZ2luKDAsIDAuNSkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5zY29wZVRlbGVtZXRyeVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiBtb25vRm9udCxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzhjZjVmZicsXG4gICAgfSkuc2V0T3JpZ2luKDEsIDAuNSkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5zY29wZVZhY3V1bVdhcm4gPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdWQUNVVU0gQ0hBTUJFUiBcdTIwMTQgTk8gTUVESVVNLCBOTyBTT1VORCEnLCB7XG4gICAgICBmb250RmFtaWx5OiBodWRGb250LFxuICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmY2YjgxJyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxYjA5MTAnLFxuICAgICAgcGFkZGluZzogeyB4OiAxMCwgeTogNCB9LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTEpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5lcUxhYmVsVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0VRJywge1xuICAgICAgZm9udEZhbWlseTogbW9ub0ZvbnQsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyM5ZGI0Y2MnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMudnVQaXRjaExhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUElUQ0ggVlUnLCB7XG4gICAgICBmb250RmFtaWx5OiBtb25vRm9udCxcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZDI3ZCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy52dUFtcExhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnTEVWRUwgVlUnLCB7XG4gICAgICBmb250RmFtaWx5OiBtb25vRm9udCxcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZDI3ZCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy50dWJlVGFyZ2V0TGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiBtb25vRm9udCxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmY2I2YicsXG4gICAgfSkuc2V0T3JpZ2luKDAsIDAuNSkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy50dWJlUGxheWVyTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiBtb25vRm9udCxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzM4ZThmZicsXG4gICAgfSkuc2V0T3JpZ2luKDAsIDAuNSkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5mcmVxVGl0bGVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnRlJFUVVFTkNZIChQSVRDSCknLCB7XG4gICAgICBmb250RmFtaWx5OiBodWRGb250LFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjYTlkNmY1JyxcbiAgICB9KS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5mcmVxVmFsdWVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnNDQwIEh6Jywge1xuICAgICAgZm9udEZhbWlseTogbW9ub0ZvbnQsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMzOGU4ZmYnLFxuICAgIH0pLnNldE9yaWdpbigxLCAwKS5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLmFtcFRpdGxlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0FNUExJVFVERSAoTE9VRE5FU1MpJywge1xuICAgICAgZm9udEZhbWlseTogaHVkRm9udCxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2Y1ZDJhOScsXG4gICAgfSkuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuYW1wVmFsdWVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnNTAgZEInLCB7XG4gICAgICBmb250RmFtaWx5OiBtb25vRm9udCxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmYjg0ZCcsXG4gICAgfSkuc2V0T3JpZ2luKDEsIDApLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMubWVkaXVtVGV4dHMgPSB7fSBhcyBSZWNvcmQ8TWVkaXVtSWQsIHsgbmFtZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7IHNwZWVkOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB9PjtcbiAgICBmb3IgKGNvbnN0IGlkIG9mIE1FRElVTV9PUkRFUikge1xuICAgICAgY29uc3QgY2ZnID0gTUVESVVNU1tpZF07XG4gICAgICB0aGlzLm1lZGl1bVRleHRzW2lkXSA9IHtcbiAgICAgICAgbmFtZTogdGhpcy5hZGQudGV4dCgwLCAwLCBjZmcubGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBodWRGb250LFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxMCksXG4gICAgICAgIHNwZWVkOiB0aGlzLmFkZC50ZXh0KDAsIDAsIGNmZy5zaG9ydExhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogbW9ub0ZvbnQsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogY2ZnLmNvbG9yQ3NzLFxuICAgICAgICB9KS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDEwKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGhpcy5oZWFyQnRuVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0hFQVIgVEFSR0VUJywge1xuICAgICAgZm9udEZhbWlseTogaHVkRm9udCxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZjRkNicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLm1vbkJ0blRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdNT05JVE9SIE9OJywge1xuICAgICAgZm9udEZhbWlseTogaHVkRm9udCxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2M5ZjdmZicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxMCk7XG5cbiAgICB0aGlzLmxvY2tCdG5UZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnTE9DSyBJTicsIHtcbiAgICAgIGZvbnRGYW1pbHk6IGh1ZEZvbnQsXG4gICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMwNzFiMTYnLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogTGF5b3V0TWV0cmljcyB7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA1MDAgfHwgdyA8IDkwMDtcbiAgICBjb25zdCBwYWQgPSBjb21wYWN0ID8gOCA6IDE2O1xuICAgIGNvbnN0IHRvcEJhclkgPSBjb21wYWN0ID8gNiA6IDEyO1xuICAgIGNvbnN0IHRvcEJhckggPSBjb21wYWN0ID8gMzQgOiA0NDtcbiAgICBjb25zdCBsZWZ0U2FmZSA9IGNvbXBhY3QgPyA1NCA6IDE2O1xuXG4gICAgY29uc3QgdG9wQmFyOiBSZWN0ID0geyB4OiBsZWZ0U2FmZSwgeTogdG9wQmFyWSwgdzogdyAtIGxlZnRTYWZlIC0gcGFkLCBoOiB0b3BCYXJIIH07XG5cbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDMyIDogMzg7XG4gICAgY29uc3QgbXV0ZUJ0blcgPSBjb21wYWN0ID8gOTIgOiAxMDg7XG4gICAgY29uc3Qgc2FtcGxlc0J0blcgPSBjb21wYWN0ID8gMTE2IDogMTM4O1xuICAgIGNvbnN0IG11dGVCdG5SZWN0OiBSZWN0ID0ge1xuICAgICAgeDogdG9wQmFyLnggKyB0b3BCYXIudyAtIG11dGVCdG5XLFxuICAgICAgeTogdG9wQmFyLnkgKyAodG9wQmFyLmggLSBidG5IKSAqIDAuNSxcbiAgICAgIHc6IG11dGVCdG5XLFxuICAgICAgaDogYnRuSCxcbiAgICB9O1xuICAgIGNvbnN0IHNhbXBsZXNCdG5SZWN0OiBSZWN0ID0ge1xuICAgICAgeDogbXV0ZUJ0blJlY3QueCAtIHNhbXBsZXNCdG5XIC0gOCxcbiAgICAgIHk6IG11dGVCdG5SZWN0LnksXG4gICAgICB3OiBzYW1wbGVzQnRuVyxcbiAgICAgIGg6IGJ0bkgsXG4gICAgfTtcblxuICAgIGNvbnN0IGFydGlzdFpvbmVXID0gTWF0aC5yb3VuZCh3ICogKGNvbXBhY3QgPyAwLjE2IDogMC4xNzUpKTtcbiAgICBjb25zdCBhcnRpc3RYID0gTWF0aC5yb3VuZChhcnRpc3Rab25lVyAqIDAuNTIpO1xuICAgIGNvbnN0IGFydGlzdFkgPSBoIC0gKGNvbXBhY3QgPyAyIDogOCk7XG4gICAgY29uc3QgYXJ0aXN0U2NhbGUgPSBNYXRoLm1pbigoYXJ0aXN0Wm9uZVcgKiAxLjEyKSAvIDUxMiwgKGggKiAwLjU0KSAvIDUxMik7XG5cbiAgICAvLyBSYWluIHdpbmRvdyByZWdpb24gKG1hdGNoZXMgc3R1ZGlvX2Jvb3RoLnBuZyB1cHBlci1sZWZ0IHdpbmRvdylcbiAgICBjb25zdCB3aW5kb3dSZWN0OiBSZWN0ID0ge1xuICAgICAgeDogTWF0aC5yb3VuZCh3ICogMC4wNSksXG4gICAgICB5OiBNYXRoLnJvdW5kKGggKiAwLjEyKSxcbiAgICAgIHc6IE1hdGgucm91bmQodyAqIDAuNDIpLFxuICAgICAgaDogTWF0aC5yb3VuZChoICogMC41MiksXG4gICAgfTtcblxuICAgIGNvbnN0IGNvbnNvbGVYID0gYXJ0aXN0Wm9uZVcgKyAoY29tcGFjdCA/IDIgOiA4KTtcbiAgICBjb25zdCBjb25zb2xlWSA9IHRvcEJhclkgKyB0b3BCYXJIICsgKGNvbXBhY3QgPyA2IDogMTQpO1xuICAgIGNvbnN0IGNvbnNvbGVXID0gTWF0aC5tYXgoMzIwLCB3IC0gY29uc29sZVggLSBwYWQpO1xuICAgIGNvbnN0IGNvbnNvbGVIID0gTWF0aC5tYXgoMjIwLCBoIC0gY29uc29sZVkgLSBwYWQpO1xuICAgIGNvbnN0IGNvbnNvbGVSZWN0OiBSZWN0ID0geyB4OiBjb25zb2xlWCwgeTogY29uc29sZVksIHc6IGNvbnNvbGVXLCBoOiBjb25zb2xlSCB9O1xuXG4gICAgY29uc3QgaW5uZXJQYWQgPSBjb21wYWN0ID8gOCA6IDE0O1xuICAgIGNvbnN0IGdhcCA9IGNvbXBhY3QgPyA2IDogMTA7XG4gICAgY29uc3QgaXggPSBjb25zb2xlWCArIGlubmVyUGFkO1xuICAgIGNvbnN0IGl3ID0gY29uc29sZVcgLSBpbm5lclBhZCAqIDI7XG4gICAgY29uc3QgaWggPSBjb25zb2xlSCAtIGlubmVyUGFkICogMjtcblxuICAgIGNvbnN0IGJyaWVmSCA9IGNvbXBhY3QgPyAyMiA6IDMwO1xuICAgIGNvbnN0IGJyaWVmUmVjdDogUmVjdCA9IHsgeDogaXgsIHk6IGNvbnNvbGVZICsgaW5uZXJQYWQsIHc6IGl3LCBoOiBicmllZkggfTtcblxuICAgIGNvbnN0IGF2YWlsQWZ0ZXJCcmllZiA9IGloIC0gYnJpZWZIIC0gZ2FwICogMztcbiAgICBjb25zdCBzY29wZUggPSBNYXRoLnJvdW5kKGF2YWlsQWZ0ZXJCcmllZiAqIChjb21wYWN0ID8gMC4zNiA6IDAuNDEpKTtcbiAgICBjb25zdCB0dWJlSCA9IE1hdGgubWF4KDQ2LCBNYXRoLnJvdW5kKGF2YWlsQWZ0ZXJCcmllZiAqIChjb21wYWN0ID8gMC4xOSA6IDAuMTgpKSk7XG4gICAgY29uc3QgY3RybEggPSBNYXRoLm1heCg5NiwgYXZhaWxBZnRlckJyaWVmIC0gc2NvcGVIIC0gdHViZUgpO1xuXG4gICAgY29uc3Qgc2NvcGVZID0gYnJpZWZSZWN0LnkgKyBicmllZlJlY3QuaCArIGdhcDtcbiAgICBjb25zdCBlcVcgPSBNYXRoLm1heCg1OCwgTWF0aC5yb3VuZChpdyAqIDAuMTIpKTtcbiAgICBjb25zdCB2dVcgPSBNYXRoLm1heCg3NiwgTWF0aC5yb3VuZChpdyAqIDAuMTUpKTtcbiAgICBjb25zdCBzY29wZVcgPSBpdyAtIGVxVyAtIHZ1VyAtIGdhcCAqIDI7XG5cbiAgICBjb25zdCBlcVJlY3Q6IFJlY3QgPSB7IHg6IGl4LCB5OiBzY29wZVksIHc6IGVxVywgaDogc2NvcGVIIH07XG4gICAgY29uc3Qgc2NvcGVSZWN0OiBSZWN0ID0geyB4OiBlcVJlY3QueCArIGVxUmVjdC53ICsgZ2FwLCB5OiBzY29wZVksIHc6IHNjb3BlVywgaDogc2NvcGVIIH07XG4gICAgY29uc3QgdnVSZWN0OiBSZWN0ID0geyB4OiBzY29wZVJlY3QueCArIHNjb3BlUmVjdC53ICsgZ2FwLCB5OiBzY29wZVksIHc6IHZ1VywgaDogc2NvcGVIIH07XG5cbiAgICBjb25zdCB0dWJlWSA9IHNjb3BlWSArIHNjb3BlSCArIGdhcDtcbiAgICBjb25zdCB0dWJlUmVjdDogUmVjdCA9IHsgeDogaXgsIHk6IHR1YmVZLCB3OiBpdywgaDogdHViZUggfTtcblxuICAgIGNvbnN0IGN0cmxZID0gdHViZVkgKyB0dWJlSCArIGdhcDtcbiAgICBjb25zdCBzbGlkZXJSb3dIID0gTWF0aC5yb3VuZChjdHJsSCAqIDAuNDcpO1xuICAgIGNvbnN0IGJ0blJvd1kgPSBjdHJsWSArIHNsaWRlclJvd0ggKyBnYXA7XG4gICAgY29uc3QgYnRuUm93SCA9IE1hdGgubWF4KDQ0LCBjdHJsSCAtIHNsaWRlclJvd0ggLSBnYXApO1xuXG4gICAgY29uc3Qgc2xpZGVyVyA9IE1hdGguZmxvb3IoKGl3IC0gZ2FwKSAqIDAuNSk7XG4gICAgY29uc3QgZnJlcVNsaWRlclJlY3Q6IFJlY3QgPSB7IHg6IGl4LCB5OiBjdHJsWSwgdzogc2xpZGVyVywgaDogc2xpZGVyUm93SCB9O1xuICAgIGNvbnN0IGFtcFNsaWRlclJlY3Q6IFJlY3QgPSB7IHg6IGl4ICsgc2xpZGVyVyArIGdhcCwgeTogY3RybFksIHc6IGl3IC0gc2xpZGVyVyAtIGdhcCwgaDogc2xpZGVyUm93SCB9O1xuXG4gICAgLy8gQm90dG9tIHJvdzogNCBtZWRpdW0gcGFkcyBvbiBsZWZ0ICh+NTQlKSwgMyBhY3Rpb24gYnV0dG9ucyBvbiByaWdodCAofjQ0JSlcbiAgICBjb25zdCBtZWRpdW1Hcm91cFcgPSBNYXRoLmZsb29yKGl3ICogMC41NCk7XG4gICAgY29uc3QgYWN0aW9uR3JvdXBYID0gaXggKyBtZWRpdW1Hcm91cFcgKyBnYXA7XG4gICAgY29uc3QgYWN0aW9uR3JvdXBXID0gaXcgLSBtZWRpdW1Hcm91cFcgLSBnYXA7XG5cbiAgICBjb25zdCBtZWRHYXAgPSBjb21wYWN0ID8gNCA6IDY7XG4gICAgY29uc3QgbWVkVyA9IE1hdGguZmxvb3IoKG1lZGl1bUdyb3VwVyAtIG1lZEdhcCAqIDMpIC8gNCk7XG4gICAgY29uc3QgbWVkaXVtUmVjdHMgPSB7fSBhcyBSZWNvcmQ8TWVkaXVtSWQsIFJlY3Q+O1xuICAgIE1FRElVTV9PUkRFUi5mb3JFYWNoKChpZCwgaWR4KSA9PiB7XG4gICAgICBtZWRpdW1SZWN0c1tpZF0gPSB7XG4gICAgICAgIHg6IGl4ICsgaWR4ICogKG1lZFcgKyBtZWRHYXApLFxuICAgICAgICB5OiBidG5Sb3dZLFxuICAgICAgICB3OiBtZWRXLFxuICAgICAgICBoOiBidG5Sb3dILFxuICAgICAgfTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGFjdEdhcCA9IGNvbXBhY3QgPyA1IDogODtcbiAgICBjb25zdCBoZWFyVyA9IE1hdGguZmxvb3IoKGFjdGlvbkdyb3VwVyAtIGFjdEdhcCAqIDIpICogMC4zMyk7XG4gICAgY29uc3QgbW9uVyA9IE1hdGguZmxvb3IoKGFjdGlvbkdyb3VwVyAtIGFjdEdhcCAqIDIpICogMC4zMCk7XG4gICAgY29uc3QgbG9ja1cgPSBhY3Rpb25Hcm91cFcgLSBoZWFyVyAtIG1vblcgLSBhY3RHYXAgKiAyO1xuXG4gICAgY29uc3QgaGVhckJ0blJlY3Q6IFJlY3QgPSB7IHg6IGFjdGlvbkdyb3VwWCwgeTogYnRuUm93WSwgdzogaGVhclcsIGg6IGJ0blJvd0ggfTtcbiAgICBjb25zdCBtb25CdG5SZWN0OiBSZWN0ID0geyB4OiBoZWFyQnRuUmVjdC54ICsgaGVhclcgKyBhY3RHYXAsIHk6IGJ0blJvd1ksIHc6IG1vblcsIGg6IGJ0blJvd0ggfTtcbiAgICBjb25zdCBsb2NrQnRuUmVjdDogUmVjdCA9IHsgeDogbW9uQnRuUmVjdC54ICsgbW9uVyArIGFjdEdhcCwgeTogYnRuUm93WSwgdzogbG9ja1csIGg6IGJ0blJvd0ggfTtcblxuICAgIHJldHVybiB7XG4gICAgICB3LFxuICAgICAgaCxcbiAgICAgIGNvbXBhY3QsXG4gICAgICBwYWQsXG4gICAgICB0b3BCYXIsXG4gICAgICBhcnRpc3RYLFxuICAgICAgYXJ0aXN0WSxcbiAgICAgIGFydGlzdFNjYWxlLFxuICAgICAgd2luZG93UmVjdCxcbiAgICAgIGNvbnNvbGVSZWN0LFxuICAgICAgYnJpZWZSZWN0LFxuICAgICAgZXFSZWN0LFxuICAgICAgc2NvcGVSZWN0LFxuICAgICAgdnVSZWN0LFxuICAgICAgdHViZVJlY3QsXG4gICAgICBmcmVxU2xpZGVyUmVjdCxcbiAgICAgIGFtcFNsaWRlclJlY3QsXG4gICAgICBtZWRpdW1SZWN0cyxcbiAgICAgIGhlYXJCdG5SZWN0LFxuICAgICAgbW9uQnRuUmVjdCxcbiAgICAgIGxvY2tCdG5SZWN0LFxuICAgICAgc2FtcGxlc0J0blJlY3QsXG4gICAgICBtdXRlQnRuUmVjdCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0ID0gdGhpcy5jb21wdXRlTGF5b3V0KHcsIGgpO1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcblxuICAgIC8vIENvdmVyLXNjYWxlIHN0dWRpbyBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gU3VidGxlIGF0bW9zcGhlcmljIHZpZ25ldHRlIHNvIGNvbnNvbGUgcG9wcyBjbGVhbmx5XG4gICAgdGhpcy5iZ0RpbU92ZXJsYXkuY2xlYXIoKTtcbiAgICB0aGlzLmJnRGltT3ZlcmxheS5maWxsU3R5bGUoMHgwNzBhMTQsIDAuMzIpO1xuICAgIHRoaXMuYmdEaW1PdmVybGF5LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gUG9zaXRpb24gZm9sZXkgYXJ0aXN0XG4gICAgdGhpcy5hcnRpc3RTcHJpdGUuc2V0UG9zaXRpb24oTC5hcnRpc3RYLCBMLmFydGlzdFkpLnNldFNjYWxlKEwuYXJ0aXN0U2NhbGUpO1xuXG4gICAgLy8gUG9zaXRpb24gc3RhdGljIHRleHQgZWxlbWVudHMgd2l0aCByZXNwb25zaXZlIHR5cG9ncmFwaHlcbiAgICBjb25zdCBmU21hbGwgPSBMLmNvbXBhY3QgPyAxMSA6IDEzO1xuICAgIGNvbnN0IGZNZWQgPSBMLmNvbXBhY3QgPyAxMyA6IDE1O1xuICAgIGNvbnN0IGZCdG4gPSBMLmNvbXBhY3QgPyAxMiA6IDE0O1xuXG4gICAgdGhpcy50b3BMZXZlbFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShgJHtMLmNvbXBhY3QgPyAxNCA6IDE4fXB4YClcbiAgICAgIC5zZXRQb3NpdGlvbihMLnRvcEJhci54ICsgMTIsIEwudG9wQmFyLnkgKyBMLnRvcEJhci5oICogMC41KTtcblxuICAgIHRoaXMudG9wU2NvcmVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoYCR7TC5jb21wYWN0ID8gMTMgOiAxNn1weGApXG4gICAgICAuc2V0UG9zaXRpb24oTC5zYW1wbGVzQnRuUmVjdC54IC0gKEwuY29tcGFjdCA/IDExNSA6IDE0NSksIEwudG9wQmFyLnkgKyBMLnRvcEJhci5oICogMC41KTtcblxuICAgIHRoaXMuc2FtcGxlc0J0blRleHRcbiAgICAgIC5zZXRGb250U2l6ZShgJHtmQnRufXB4YClcbiAgICAgIC5zZXRQb3NpdGlvbihMLnNhbXBsZXNCdG5SZWN0LnggKyBMLnNhbXBsZXNCdG5SZWN0LncgKiAwLjUsIEwuc2FtcGxlc0J0blJlY3QueSArIEwuc2FtcGxlc0J0blJlY3QuaCAqIDAuNSk7XG5cbiAgICB0aGlzLm11dGVCdG5UZXh0XG4gICAgICAuc2V0Rm9udFNpemUoYCR7ZkJ0bn1weGApXG4gICAgICAuc2V0UG9zaXRpb24oTC5tdXRlQnRuUmVjdC54ICsgTC5tdXRlQnRuUmVjdC53ICogMC41LCBMLm11dGVCdG5SZWN0LnkgKyBMLm11dGVCdG5SZWN0LmggKiAwLjUpO1xuXG4gICAgdGhpcy5icmllZkxhYmVsXG4gICAgICAuc2V0Rm9udFNpemUoYCR7TC5jb21wYWN0ID8gMTIgOiAxNX1weGApXG4gICAgICAuc2V0UG9zaXRpb24oTC5icmllZlJlY3QueCArIEwuYnJpZWZSZWN0LncgKiAwLjUsIEwuYnJpZWZSZWN0LnkgKyBMLmJyaWVmUmVjdC5oICogMC41KTtcblxuICAgIC8vIE9zY2lsbG9zY29wZSBpbm5lciBsYWJlbHNcbiAgICBjb25zdCBpY29uU2l6ZSA9IEwuY29tcGFjdCA/IDI2IDogMzY7XG4gICAgdGhpcy5zY29wZVRhcmdldEljb25cbiAgICAgIC5zZXRQb3NpdGlvbihMLnNjb3BlUmVjdC54ICsgaWNvblNpemUgKiAwLjUgKyA4LCBMLnNjb3BlUmVjdC55ICsgaWNvblNpemUgKiAwLjUgKyA1KVxuICAgICAgLnNldFNjYWxlKGljb25TaXplIC8gNTEyKTtcblxuICAgIHRoaXMuc2NvcGVUYXJnZXRUaXRsZVxuICAgICAgLnNldEZvbnRTaXplKGAke0wuY29tcGFjdCA/IDEzIDogMTZ9cHhgKVxuICAgICAgLnNldFBvc2l0aW9uKEwuc2NvcGVSZWN0LnggKyBpY29uU2l6ZSArIDE0LCBMLnNjb3BlUmVjdC55ICsgKEwuY29tcGFjdCA/IDEzIDogMTYpKTtcblxuICAgIHRoaXMuc2NvcGVNYXRjaFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShgJHtmU21hbGx9cHhgKVxuICAgICAgLnNldFBvc2l0aW9uKEwuc2NvcGVSZWN0LnggKyBpY29uU2l6ZSArIDE0LCBMLnNjb3BlUmVjdC55ICsgKEwuY29tcGFjdCA/IDI4IDogMzUpKTtcblxuICAgIHRoaXMuc2NvcGVUZWxlbWV0cnlUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoYCR7ZlNtYWxsfXB4YClcbiAgICAgIC5zZXRQb3NpdGlvbihMLnNjb3BlUmVjdC54ICsgTC5zY29wZVJlY3QudyAtIDEwLCBMLnNjb3BlUmVjdC55ICsgKEwuY29tcGFjdCA/IDE0IDogMTgpKTtcblxuICAgIHRoaXMuc2NvcGVWYWN1dW1XYXJuXG4gICAgICAuc2V0Rm9udFNpemUoYCR7TC5jb21wYWN0ID8gMTIgOiAxNn1weGApXG4gICAgICAuc2V0UG9zaXRpb24oTC5zY29wZVJlY3QueCArIEwuc2NvcGVSZWN0LncgKiAwLjUsIEwuc2NvcGVSZWN0LnkgKyBMLnNjb3BlUmVjdC5oICogMC41OCk7XG5cbiAgICB0aGlzLmVxTGFiZWxUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoYCR7TC5jb21wYWN0ID8gMTAgOiAxMn1weGApXG4gICAgICAuc2V0UG9zaXRpb24oTC5lcVJlY3QueCArIEwuZXFSZWN0LncgKiAwLjUsIEwuZXFSZWN0LnkgKyA0KTtcblxuICAgIHRoaXMudnVQaXRjaExhYmVsXG4gICAgICAuc2V0Rm9udFNpemUoYCR7TC5jb21wYWN0ID8gOSA6IDExfXB4YClcbiAgICAgIC5zZXRQb3NpdGlvbihMLnZ1UmVjdC54ICsgTC52dVJlY3QudyAqIDAuNSwgTC52dVJlY3QueSArIEwudnVSZWN0LmggKiAwLjQ4IC0gMik7XG5cbiAgICB0aGlzLnZ1QW1wTGFiZWxcbiAgICAgIC5zZXRGb250U2l6ZShgJHtMLmNvbXBhY3QgPyA5IDogMTF9cHhgKVxuICAgICAgLnNldFBvc2l0aW9uKEwudnVSZWN0LnggKyBMLnZ1UmVjdC53ICogMC41LCBMLnZ1UmVjdC55ICsgTC52dVJlY3QuaCAtIDQpO1xuXG4gICAgLy8gQWNvdXN0aWMgdHViZSBsYW5lIGxhYmVsc1xuICAgIHRoaXMudHViZVRhcmdldExhYmVsXG4gICAgICAuc2V0Rm9udFNpemUoYCR7TC5jb21wYWN0ID8gMTAgOiAxMn1weGApXG4gICAgICAuc2V0UG9zaXRpb24oTC50dWJlUmVjdC54ICsgMTAsIEwudHViZVJlY3QueSArIEwudHViZVJlY3QuaCAqIDAuMjcpO1xuXG4gICAgdGhpcy50dWJlUGxheWVyTGFiZWxcbiAgICAgIC5zZXRGb250U2l6ZShgJHtMLmNvbXBhY3QgPyAxMCA6IDEyfXB4YClcbiAgICAgIC5zZXRQb3NpdGlvbihMLnR1YmVSZWN0LnggKyAxMCwgTC50dWJlUmVjdC55ICsgTC50dWJlUmVjdC5oICogMC43NCk7XG5cbiAgICAvLyBTbGlkZXJzXG4gICAgdGhpcy5mcmVxVGl0bGVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoYCR7ZlNtYWxsfXB4YClcbiAgICAgIC5zZXRQb3NpdGlvbihMLmZyZXFTbGlkZXJSZWN0LnggKyAxMCwgTC5mcmVxU2xpZGVyUmVjdC55ICsgKEwuY29tcGFjdCA/IDQgOiA4KSk7XG4gICAgdGhpcy5mcmVxVmFsdWVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoYCR7Zk1lZH1weGApXG4gICAgICAuc2V0UG9zaXRpb24oTC5mcmVxU2xpZGVyUmVjdC54ICsgTC5mcmVxU2xpZGVyUmVjdC53IC0gMTAsIEwuZnJlcVNsaWRlclJlY3QueSArIChMLmNvbXBhY3QgPyAzIDogNikpO1xuXG4gICAgdGhpcy5hbXBUaXRsZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShgJHtmU21hbGx9cHhgKVxuICAgICAgLnNldFBvc2l0aW9uKEwuYW1wU2xpZGVyUmVjdC54ICsgMTAsIEwuYW1wU2xpZGVyUmVjdC55ICsgKEwuY29tcGFjdCA/IDQgOiA4KSk7XG4gICAgdGhpcy5hbXBWYWx1ZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShgJHtmTWVkfXB4YClcbiAgICAgIC5zZXRQb3NpdGlvbihMLmFtcFNsaWRlclJlY3QueCArIEwuYW1wU2xpZGVyUmVjdC53IC0gMTAsIEwuYW1wU2xpZGVyUmVjdC55ICsgKEwuY29tcGFjdCA/IDMgOiA2KSk7XG5cbiAgICAvLyBNZWRpdW0gcGFkIGxhYmVsc1xuICAgIGZvciAoY29uc3QgaWQgb2YgTUVESVVNX09SREVSKSB7XG4gICAgICBjb25zdCByID0gTC5tZWRpdW1SZWN0c1tpZF07XG4gICAgICB0aGlzLm1lZGl1bVRleHRzW2lkXS5uYW1lXG4gICAgICAgIC5zZXRGb250U2l6ZShgJHtMLmNvbXBhY3QgPyAxMiA6IDE0fXB4YClcbiAgICAgICAgLnNldFBvc2l0aW9uKHIueCArIHIudyAqIDAuNSwgci55ICsgci5oICogMC4zNik7XG4gICAgICB0aGlzLm1lZGl1bVRleHRzW2lkXS5zcGVlZFxuICAgICAgICAuc2V0Rm9udFNpemUoYCR7TC5jb21wYWN0ID8gOSA6IDExfXB4YClcbiAgICAgICAgLnNldFBvc2l0aW9uKHIueCArIHIudyAqIDAuNSwgci55ICsgci5oICogMC43Mik7XG4gICAgfVxuXG4gICAgLy8gQWN0aW9uIGJ1dHRvbiBsYWJlbHNcbiAgICB0aGlzLmhlYXJCdG5UZXh0XG4gICAgICAuc2V0Rm9udFNpemUoYCR7TC5jb21wYWN0ID8gMTEgOiAxNH1weGApXG4gICAgICAuc2V0VGV4dChMLmNvbXBhY3QgPyAnSEVBUicgOiAnSEVBUiBUQVJHRVQnKVxuICAgICAgLnNldFBvc2l0aW9uKEwuaGVhckJ0blJlY3QueCArIEwuaGVhckJ0blJlY3QudyAqIDAuNSwgTC5oZWFyQnRuUmVjdC55ICsgTC5oZWFyQnRuUmVjdC5oICogMC41KTtcblxuICAgIHRoaXMubW9uQnRuVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGAke0wuY29tcGFjdCA/IDExIDogMTN9cHhgKVxuICAgICAgLnNldFBvc2l0aW9uKEwubW9uQnRuUmVjdC54ICsgTC5tb25CdG5SZWN0LncgKiAwLjUsIEwubW9uQnRuUmVjdC55ICsgTC5tb25CdG5SZWN0LmggKiAwLjUpO1xuXG4gICAgdGhpcy5sb2NrQnRuVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGAke0wuY29tcGFjdCA/IDEzIDogMTZ9cHhgKVxuICAgICAgLnNldFBvc2l0aW9uKEwubG9ja0J0blJlY3QueCArIEwubG9ja0J0blJlY3QudyAqIDAuNSwgTC5sb2NrQnRuUmVjdC55ICsgTC5sb2NrQnRuUmVjdC5oICogMC41KTtcblxuICAgIHRoaXMuZHJhd0NvbnNvbGVTdGF0aWNGcmFtZSgpO1xuICAgIHRoaXMucmVmcmVzaEh1ZENvcHkoKTtcbiAgICB0aGlzLnJlYnVpbGRPdmVybGF5KCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb25zb2xlU3RhdGljRnJhbWUoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuY29uc29sZUJhc2VHZng7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFRvcCBIVUQgYmFyIHBsYXRlXG4gICAgZy5maWxsU3R5bGUoMHgwYzExMjAsIDAuODgpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KEwudG9wQmFyLngsIEwudG9wQmFyLnksIEwudG9wQmFyLncsIEwudG9wQmFyLmgsIDgpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHgzOGU4ZmYsIDAuMzUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoTC50b3BCYXIueCwgTC50b3BCYXIueSwgTC50b3BCYXIudywgTC50b3BCYXIuaCwgOCk7XG5cbiAgICAvLyBTYW1wbGVzICYgTXV0ZSBidXR0b25zXG4gICAgZy5maWxsU3R5bGUoMHgxZjE5MjYsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KEwuc2FtcGxlc0J0blJlY3QueCwgTC5zYW1wbGVzQnRuUmVjdC55LCBMLnNhbXBsZXNCdG5SZWN0LncsIEwuc2FtcGxlc0J0blJlY3QuaCwgNik7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweGZmYjg0ZCwgMC43KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KEwuc2FtcGxlc0J0blJlY3QueCwgTC5zYW1wbGVzQnRuUmVjdC55LCBMLnNhbXBsZXNCdG5SZWN0LncsIEwuc2FtcGxlc0J0blJlY3QuaCwgNik7XG5cbiAgICBnLmZpbGxTdHlsZSgweDEzMjAzMCwgMC45NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoTC5tdXRlQnRuUmVjdC54LCBMLm11dGVCdG5SZWN0LnksIEwubXV0ZUJ0blJlY3QudywgTC5tdXRlQnRuUmVjdC5oLCA2KTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4MzhlOGZmLCAwLjYpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoTC5tdXRlQnRuUmVjdC54LCBMLm11dGVCdG5SZWN0LnksIEwubXV0ZUJ0blJlY3QudywgTC5tdXRlQnRuUmVjdC5oLCA2KTtcblxuICAgIC8vIE1haW4gY29uc29sZSB3YWxudXQgc2lkZS1jaGVla3MgJiBicnVzaGVkIGNoYXJjb2FsIGNoYXNzaXNcbiAgICBjb25zdCBjID0gTC5jb25zb2xlUmVjdDtcbiAgICBnLmZpbGxTdHlsZSgweDNiMjMxNiwgMC45Nik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoYy54IC0gNCwgYy55IC0gMiwgYy53ICsgOCwgYy5oICsgNCwgMTQpO1xuICAgIGcuZmlsbFN0eWxlKDB4MTIxNzI0LCAwLjk0KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjLngsIGMueSwgYy53LCBjLmgsIDEyKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweGZmYjg0ZCwgMC40NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChjLngsIGMueSwgYy53LCBjLmgsIDEyKTtcblxuICAgIC8vIEJyaWVmIHN0cmlwIHBsYXRlXG4gICAgZy5maWxsU3R5bGUoMHgxODFmMzMsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KEwuYnJpZWZSZWN0LngsIEwuYnJpZWZSZWN0LnksIEwuYnJpZWZSZWN0LncsIEwuYnJpZWZSZWN0LmgsIDYpO1xuICAgIGcubGluZVN0eWxlKDEsIDB4MzhlOGZmLCAwLjM1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KEwuYnJpZWZSZWN0LngsIEwuYnJpZWZSZWN0LnksIEwuYnJpZWZSZWN0LncsIEwuYnJpZWZSZWN0LmgsIDYpO1xuXG4gICAgLy8gRVEgYmF5XG4gICAgZy5maWxsU3R5bGUoMHgwOTBkMTcsIDAuOTgpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KEwuZXFSZWN0LngsIEwuZXFSZWN0LnksIEwuZXFSZWN0LncsIEwuZXFSZWN0LmgsIDgpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHgyYTNiNWMsIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChMLmVxUmVjdC54LCBMLmVxUmVjdC55LCBMLmVxUmVjdC53LCBMLmVxUmVjdC5oLCA4KTtcblxuICAgIC8vIE9zY2lsbG9zY29wZSBDUlQgYmV6ZWxcbiAgICBnLmZpbGxTdHlsZSgweDA2MGMxNCwgMC45OCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoTC5zY29wZVJlY3QueCwgTC5zY29wZVJlY3QueSwgTC5zY29wZVJlY3QudywgTC5zY29wZVJlY3QuaCwgMTApO1xuICAgIGcubGluZVN0eWxlKDIsIDB4MzhlOGZmLCAwLjU1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KEwuc2NvcGVSZWN0LngsIEwuc2NvcGVSZWN0LnksIEwuc2NvcGVSZWN0LncsIEwuc2NvcGVSZWN0LmgsIDEwKTtcblxuICAgIC8vIFZVIG1ldGVyIGJheVxuICAgIGcuZmlsbFN0eWxlKDB4MDkwZDE3LCAwLjk4KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChMLnZ1UmVjdC54LCBMLnZ1UmVjdC55LCBMLnZ1UmVjdC53LCBMLnZ1UmVjdC5oLCA4KTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZmZiODRkLCAwLjUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoTC52dVJlY3QueCwgTC52dVJlY3QueSwgTC52dVJlY3QudywgTC52dVJlY3QuaCwgOCk7XG5cbiAgICAvLyBBY291c3RpYyBNZWRpdW0gQ2hhbWJlciBUdWJlIGZyYW1lXG4gICAgZy5maWxsU3R5bGUoMHgwODBlMWEsIDAuOTYpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KEwudHViZVJlY3QueCwgTC50dWJlUmVjdC55LCBMLnR1YmVSZWN0LncsIEwudHViZVJlY3QuaCwgOCk7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweDRkOWVmZiwgMC41NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChMLnR1YmVSZWN0LngsIEwudHViZVJlY3QueSwgTC50dWJlUmVjdC53LCBMLnR1YmVSZWN0LmgsIDgpO1xuXG4gICAgLy8gRGl2aWRlciBiZXR3ZWVuIHVwcGVyICh0YXJnZXQpIGFuZCBsb3dlciAocGxheWVyKSBjaGFtYmVyIGxhbmVzXG4gICAgZy5saW5lU3R5bGUoMSwgMHgyNjM4NTgsIDAuOCk7XG4gICAgZy5saW5lQmV0d2VlbihcbiAgICAgIEwudHViZVJlY3QueCArIDgsXG4gICAgICBMLnR1YmVSZWN0LnkgKyBMLnR1YmVSZWN0LmggKiAwLjUsXG4gICAgICBMLnR1YmVSZWN0LnggKyBMLnR1YmVSZWN0LncgLSA4LFxuICAgICAgTC50dWJlUmVjdC55ICsgTC50dWJlUmVjdC5oICogMC41LFxuICAgICk7XG5cbiAgICAvLyBTbGlkZXIgaG91c2luZ3NcbiAgICBmb3IgKGNvbnN0IHIgb2YgW0wuZnJlcVNsaWRlclJlY3QsIEwuYW1wU2xpZGVyUmVjdF0pIHtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MTYxZDJlLCAwLjk2KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHIueCwgci55LCByLncsIHIuaCwgOCk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4MmMzYzVjLCAwLjkpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChyLngsIHIueSwgci53LCByLmgsIDgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3VycmVudExldmVsKCk6IExldmVsU3BlYyB7XG4gICAgcmV0dXJuIExFVkVMU1tNYXRoLm1heCgwLCBNYXRoLm1pbihMRVZFTFMubGVuZ3RoIC0gMSwgdGhpcy5sZXZlbEluZGV4KSldO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlciwgcGxheUF1ZGlvUHJldmlldzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgdGhpcy5wbGF5ZXJGcmVxID0gbHZsLnN0YXJ0RnJlcTtcbiAgICB0aGlzLnBsYXllckFtcCA9IGx2bC5zdGFydEFtcDtcbiAgICB0aGlzLnBsYXllck1lZGl1bSA9IGx2bC5zdGFydE1lZGl1bTtcbiAgICB0aGlzLndyb25nQXR0ZW1wdHMgPSAwO1xuICAgIHRoaXMuZ2xpdGNoVGltZXIgPSAwO1xuICAgIHRoaXMuY2VsZWJyYXRlVGltZXIgPSAwO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0ID0gbHZsLmJyaWVmO1xuICAgIHRoaXMuZmVlZGJhY2tDb2xvciA9IGx2bC5oaWRkZW5NZWRpdW0gPyAnI2ZmOWRlMicgOiAnI2ZmZWVjOCc7XG5cbiAgICB0aGlzLnJlY29tcHV0ZU1hdGNoKCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkQ29weSgpO1xuXG4gICAgaWYgKHBsYXlBdWRpb1ByZXZpZXcgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5VGFyZ2V0U2FtcGxlKGx2bCk7XG4gICAgICB0aGlzLnRhcmdldFNhbXBsZUZsYXNoID0gMS4yO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlTWF0Y2goKTogdm9pZCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBmcmVxRGlmZiA9IE1hdGguYWJzKHRoaXMucGxheWVyRnJlcSAtIGx2bC50YXJnZXRGcmVxKTtcbiAgICBjb25zdCBhbXBEaWZmID0gTWF0aC5hYnModGhpcy5wbGF5ZXJBbXAgLSBsdmwudGFyZ2V0QW1wKTtcblxuICAgIC8vIFByb3hpbWl0eSBmb3Igd2FybSBhbmFsb2cgdmlueWwgaGlzcyAoMC4uMSBhcyBmcmVxdWVuY3kgc2V0dGxlcyBuZWFyIHRhcmdldClcbiAgICB0aGlzLmZyZXFQcm94aW1pdHkgPSBNYXRoLm1heCgwLCAxIC0gZnJlcURpZmYgLyA5NSk7XG5cbiAgICBpZiAodGhpcy5wbGF5ZXJNZWRpdW0gPT09ICd2YWN1dW0nKSB7XG4gICAgICB0aGlzLm1hdGNoUGVyY2VudCA9IDA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGZyZXFTY29yZSA9IE1hdGgubWF4KDAsIDEgLSBmcmVxRGlmZiAvIDI2MCk7XG4gICAgICBjb25zdCBhbXBTY29yZSA9IE1hdGgubWF4KDAsIDEgLSBhbXBEaWZmIC8gNjApO1xuICAgICAgY29uc3QgbWVkU2NvcmUgPSB0aGlzLnBsYXllck1lZGl1bSA9PT0gbHZsLnRhcmdldE1lZGl1bSA/IDEgOiAwLjI1O1xuICAgICAgdGhpcy5tYXRjaFBlcmNlbnQgPSBNYXRoLnJvdW5kKChmcmVxU2NvcmUgKiAwLjQyICsgYW1wU2NvcmUgKiAwLjMzICsgbWVkU2NvcmUgKiAwLjI1KSAqIDEwMCk7XG4gICAgfVxuXG4gICAgdGhpcy5zb3VuZEVuZ2luZS51cGRhdGVTeW50aCh0aGlzLnBsYXllckZyZXEsIHRoaXMucGxheWVyQW1wLCB0aGlzLnBsYXllck1lZGl1bSwgdGhpcy5mcmVxUHJveGltaXR5KTtcbiAgICB0aGlzLnJlZnJlc2hIdWRDb3B5KCk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hIdWRDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgbWVkQ2ZnID0gTUVESVVNU1t0aGlzLnBsYXllck1lZGl1bV07XG5cbiAgICB0aGlzLnRvcExldmVsVGV4dD8uc2V0VGV4dChgTFZMICR7bHZsLmlkfS8ke0xFVkVMUy5sZW5ndGh9IFx1MDBCNyAke2x2bC5uYW1lLnRvVXBwZXJDYXNlKCl9YCk7XG4gICAgdGhpcy50b3BTY29yZVRleHQ/LnNldFRleHQoYFNDT1JFICR7dGhpcy5zY29yZX1gKTtcbiAgICB0aGlzLnNhbXBsZXNCdG5UZXh0Py5zZXRUZXh0KGBTQU1QTEVTICR7dGhpcy5zYXZlRGF0YS51bmxvY2tlZFNhbXBsZXMubGVuZ3RofS8ke0xFVkVMUy5sZW5ndGh9YCk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dD8uc2V0VGV4dCh0aGlzLnNvdW5kRW5naW5lLmlzTXV0ZWQoKSA/ICdNVVRFRCcgOiAnU09VTkQgT04nKTtcblxuICAgIHRoaXMuYnJpZWZMYWJlbD8uc2V0VGV4dCh0aGlzLmZlZWRiYWNrVGV4dCkuc2V0Q29sb3IodGhpcy5mZWVkYmFja0NvbG9yKTtcblxuICAgIHRoaXMuc2NvcGVUYXJnZXRJY29uPy5zZXRGcmFtZShsdmwuaWNvbkZyYW1lKTtcbiAgICBjb25zdCBjYXRMYWJlbCA9IGx2bC5jYXRlZ29yeSA9PT0gJ3dpbGRsaWZlJyA/ICdXSUxETElGRScgOiAnSU5TVFJVTUVOVCc7XG4gICAgdGhpcy5zY29wZVRhcmdldFRpdGxlPy5zZXRUZXh0KGBUQVJHRVQ6ICR7bHZsLm5hbWUudG9VcHBlckNhc2UoKX0gKCR7Y2F0TGFiZWx9KWApO1xuICAgIHRoaXMuc2NvcGVNYXRjaFRleHRcbiAgICAgID8uc2V0VGV4dChgU0lHTkFMIE1BVENIOiAke3RoaXMubWF0Y2hQZXJjZW50fSVgKVxuICAgICAgLnNldENvbG9yKHRoaXMubWF0Y2hQZXJjZW50ID49IDg4ID8gJyM1MmZmYjgnIDogdGhpcy5tYXRjaFBlcmNlbnQgPj0gNjUgPyAnI2ZmY2I2YicgOiAnIzM4ZThmZicpO1xuXG4gICAgdGhpcy5zY29wZVRlbGVtZXRyeVRleHQ/LnNldFRleHQoYCR7TWF0aC5yb3VuZCh0aGlzLnBsYXllckZyZXEpfSBIeiBcdTAwQjcgJHtNYXRoLnJvdW5kKHRoaXMucGxheWVyQW1wKX0gZEIgXHUwMEI3ICR7bWVkQ2ZnLmxhYmVsfWApO1xuICAgIHRoaXMuc2NvcGVWYWN1dW1XYXJuPy5zZXRWaXNpYmxlKHRoaXMucGxheWVyTWVkaXVtID09PSAndmFjdXVtJyAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcblxuICAgIGNvbnN0IHRhcmdldE1lZFRleHQgPSBsdmwuaGlkZGVuTWVkaXVtICYmIHRoaXMucGxheWVyTWVkaXVtICE9PSBsdmwudGFyZ2V0TWVkaXVtXG4gICAgICA/ICdUQVJHRVQgUFVMU0U6ID8/PyAoT0REIEVDSE8pJ1xuICAgICAgOiBgVEFSR0VUIFBVTFNFOiAke01FRElVTVNbbHZsLnRhcmdldE1lZGl1bV0ubGFiZWx9ICgke01FRElVTVNbbHZsLnRhcmdldE1lZGl1bV0uc2hvcnRMYWJlbH0pYDtcbiAgICB0aGlzLnR1YmVUYXJnZXRMYWJlbD8uc2V0VGV4dCh0YXJnZXRNZWRUZXh0KTtcblxuICAgIGNvbnN0IHBsYXllclR1YmVTdHIgPSB0aGlzLnBsYXllck1lZGl1bSA9PT0gJ3ZhY3V1bSdcbiAgICAgID8gJ1lPVVIgV0FWRTogVkFDVVVNICgwIG0vcyknXG4gICAgICA6IGBZT1VSIFdBVkU6ICR7bWVkQ2ZnLmxhYmVsfSAoJHttZWRDZmcuc2hvcnRMYWJlbH0pYDtcbiAgICB0aGlzLnR1YmVQbGF5ZXJMYWJlbD8uc2V0VGV4dChwbGF5ZXJUdWJlU3RyKS5zZXRDb2xvcihtZWRDZmcuY29sb3JDc3MpO1xuXG4gICAgdGhpcy5mcmVxVmFsdWVUZXh0Py5zZXRUZXh0KGAke01hdGgucm91bmQodGhpcy5wbGF5ZXJGcmVxKX0gSHpgKTtcbiAgICB0aGlzLmFtcFZhbHVlVGV4dD8uc2V0VGV4dChgJHtNYXRoLnJvdW5kKHRoaXMucGxheWVyQW1wKX0gZEJgKTtcbiAgICB0aGlzLm1vbkJ0blRleHRcbiAgICAgID8uc2V0VGV4dCh0aGlzLm1vbml0b3JPbiA/ICh0aGlzLmxheW91dD8uY29tcGFjdCA/ICdNT04gT04nIDogJ01PTklUT1IgT04nKSA6ICh0aGlzLmxheW91dD8uY29tcGFjdCA/ICdNT04gT0ZGJyA6ICdTVEFOREJZJykpXG4gICAgICAuc2V0Q29sb3IodGhpcy5tb25pdG9yT24gPyAnIzM4ZThmZicgOiAnIzhhOWJiNScpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kRW5naW5lLnVubG9jaygpO1xuICAgICAgY29uc3QgcHggPSBwb2ludGVyLng7XG4gICAgICBjb25zdCBweSA9IHBvaW50ZXIueTtcblxuICAgICAgLy8gT3ZlcmxheSBoaXQtdGVzdGluZyBmaXJzdCB3aGVuIGFuIG92ZXJsYXkgaXMgYWN0aXZlXG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgdGhpcy5vdmVybGF5SGl0UmVjdHMpIHtcbiAgICAgICAgICBpZiAodGhpcy5oaXRSZWN0KHB4LCBweSwgaXRlbS5yZWN0KSkge1xuICAgICAgICAgICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5Q2xpY2soKTtcbiAgICAgICAgICAgIGl0ZW0ub25DbGljaygpO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICAvLyBPbiB0aXRsZSBzY3JlZW4sIHRhcHBpbmcgYW55d2hlcmUgc3RhcnRzIHRoZSBnYW1lIGNsZWFubHlcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5Q2xpY2soKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgICAvLyBUb3AgYmFyIGJ1dHRvbnNcbiAgICAgIGlmICh0aGlzLmhpdFJlY3QocHgsIHB5LCBMLnNhbXBsZXNCdG5SZWN0KSkge1xuICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLm9wZW5MaWJyYXJ5KHRydWUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5oaXRSZWN0KHB4LCBweSwgTC5tdXRlQnRuUmVjdCkpIHtcbiAgICAgICAgdGhpcy5zb3VuZEVuZ2luZS5zZXRNdXRlZCghdGhpcy5zb3VuZEVuZ2luZS5pc011dGVkKCkpO1xuICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnJlZnJlc2hIdWRDb3B5KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gU2xpZGVyc1xuICAgICAgaWYgKHRoaXMuaGl0UmVjdChweCwgcHksIEwuZnJlcVNsaWRlclJlY3QpKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlRHJhZyA9ICdmcmVxJztcbiAgICAgICAgdGhpcy51cGRhdGVTbGlkZXJGcm9tUG9pbnRlcihweCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmhpdFJlY3QocHgsIHB5LCBMLmFtcFNsaWRlclJlY3QpKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlRHJhZyA9ICdhbXAnO1xuICAgICAgICB0aGlzLnVwZGF0ZVNsaWRlckZyb21Qb2ludGVyKHB4KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNZWRpdW0gc2VsZWN0b3IgcGFkc1xuICAgICAgZm9yIChjb25zdCBpZCBvZiBNRURJVU1fT1JERVIpIHtcbiAgICAgICAgaWYgKHRoaXMuaGl0UmVjdChweCwgcHksIEwubWVkaXVtUmVjdHNbaWRdKSkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0TWVkaXVtKGlkKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQWN0aW9uIGJ1dHRvbnNcbiAgICAgIGlmICh0aGlzLmhpdFJlY3QocHgsIHB5LCBMLmhlYXJCdG5SZWN0KSkge1xuICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlUYXJnZXRTYW1wbGUodGhpcy5nZXRDdXJyZW50TGV2ZWwoKSk7XG4gICAgICAgIHRoaXMudGFyZ2V0U2FtcGxlRmxhc2ggPSAxLjI1O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5oaXRSZWN0KHB4LCBweSwgTC5tb25CdG5SZWN0KSkge1xuICAgICAgICB0aGlzLm1vbml0b3JPbiA9ICF0aGlzLm1vbml0b3JPbjtcbiAgICAgICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5zb3VuZEVuZ2luZS5zZXRNb25pdG9yT24odGhpcy5tb25pdG9yT24pO1xuICAgICAgICB0aGlzLnJlZnJlc2hIdWRDb3B5KCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmhpdFJlY3QocHgsIHB5LCBMLmxvY2tCdG5SZWN0KSkge1xuICAgICAgICB0aGlzLnN1Ym1pdE1hdGNoKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5hY3RpdmVEcmFnICYmIHBvaW50ZXIuaXNEb3duICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy51cGRhdGVTbGlkZXJGcm9tUG9pbnRlcihwb2ludGVyLngpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3RpdmVEcmFnID0gbnVsbDtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICB0aGlzLnNvdW5kRW5naW5lLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnRW50ZXInIHx8IGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnbGV2ZWxfY29tcGxldGUnKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnRW50ZXInIHx8IGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuYWR2YW5jZU5leHRMZXZlbCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2xpYnJhcnknKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnRXNjYXBlJykge1xuICAgICAgICAgIHRoaXMuc291bmRFbmdpbmUucGxheUNsaWNrKCk7XG4gICAgICAgICAgdGhpcy5vcGVuTGlicmFyeShmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnRW50ZXInIHx8IGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ0Fycm93TGVmdCcgfHwgZXYuY29kZSA9PT0gJ0tleUEnKSB7XG4gICAgICAgIHRoaXMuc2V0RnJlcXVlbmN5KHRoaXMucGxheWVyRnJlcSAtIDEyKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0Fycm93UmlnaHQnIHx8IGV2LmNvZGUgPT09ICdLZXlEJykge1xuICAgICAgICB0aGlzLnNldEZyZXF1ZW5jeSh0aGlzLnBsYXllckZyZXEgKyAxMik7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdBcnJvd0Rvd24nIHx8IGV2LmNvZGUgPT09ICdLZXlTJykge1xuICAgICAgICB0aGlzLnNldEFtcGxpdHVkZSh0aGlzLnBsYXllckFtcCAtIDMpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnQXJyb3dVcCcgfHwgZXYuY29kZSA9PT0gJ0tleVcnKSB7XG4gICAgICAgIHRoaXMuc2V0QW1wbGl0dWRlKHRoaXMucGxheWVyQW1wICsgMyk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdEaWdpdDEnKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0TWVkaXVtKCdhaXInKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0RpZ2l0MicpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RNZWRpdW0oJ3dhdGVyJyk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdEaWdpdDMnKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0TWVkaXVtKCdzdGVlbCcpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnRGlnaXQ0Jykge1xuICAgICAgICB0aGlzLnNlbGVjdE1lZGl1bSgndmFjdXVtJyk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5VGFyZ2V0U2FtcGxlKHRoaXMuZ2V0Q3VycmVudExldmVsKCkpO1xuICAgICAgICB0aGlzLnRhcmdldFNhbXBsZUZsYXNoID0gMS4yNTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICAgIHRoaXMubW9uaXRvck9uID0gIXRoaXMubW9uaXRvck9uO1xuICAgICAgICB0aGlzLnNvdW5kRW5naW5lLnNldE1vbml0b3JPbih0aGlzLm1vbml0b3JPbik7XG4gICAgICAgIHRoaXMucmVmcmVzaEh1ZENvcHkoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICB0aGlzLnN1Ym1pdE1hdGNoKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhpdFJlY3QocHg6IG51bWJlciwgcHk6IG51bWJlciwgcjogUmVjdCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiBweCA+PSByLnggJiYgcHggPD0gci54ICsgci53ICYmIHB5ID49IHIueSAmJiBweSA8PSByLnkgKyByLmg7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNsaWRlckZyb21Qb2ludGVyKHB4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgaWYgKHRoaXMuYWN0aXZlRHJhZyA9PT0gJ2ZyZXEnKSB7XG4gICAgICBjb25zdCB0cmFja0wgPSBMLmZyZXFTbGlkZXJSZWN0LnggKyAxNjtcbiAgICAgIGNvbnN0IHRyYWNrUiA9IEwuZnJlcVNsaWRlclJlY3QueCArIEwuZnJlcVNsaWRlclJlY3QudyAtIDE2O1xuICAgICAgY29uc3QgdCA9IFBoYXNlci5NYXRoLkNsYW1wKChweCAtIHRyYWNrTCkgLyBNYXRoLm1heCgxLCB0cmFja1IgLSB0cmFja0wpLCAwLCAxKTtcbiAgICAgIHRoaXMuc2V0RnJlcXVlbmN5KE1JTl9GUkVRICsgdCAqIChNQVhfRlJFUSAtIE1JTl9GUkVRKSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZURyYWcgPT09ICdhbXAnKSB7XG4gICAgICBjb25zdCB0cmFja0wgPSBMLmFtcFNsaWRlclJlY3QueCArIDE2O1xuICAgICAgY29uc3QgdHJhY2tSID0gTC5hbXBTbGlkZXJSZWN0LnggKyBMLmFtcFNsaWRlclJlY3QudyAtIDE2O1xuICAgICAgY29uc3QgdCA9IFBoYXNlci5NYXRoLkNsYW1wKChweCAtIHRyYWNrTCkgLyBNYXRoLm1heCgxLCB0cmFja1IgLSB0cmFja0wpLCAwLCAxKTtcbiAgICAgIHRoaXMuc2V0QW1wbGl0dWRlKE1JTl9BTVAgKyB0ICogKE1BWF9BTVAgLSBNSU5fQU1QKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRGcmVxdWVuY3kodmFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXllckZyZXEgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLnJvdW5kKHZhbCksIE1JTl9GUkVRLCBNQVhfRlJFUSk7XG4gICAgdGhpcy5yZWNvbXB1dGVNYXRjaCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRBbXBsaXR1ZGUodmFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXllckFtcCA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQodmFsKSwgTUlOX0FNUCwgTUFYX0FNUCk7XG4gICAgdGhpcy5yZWNvbXB1dGVNYXRjaCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RNZWRpdW0obWVkaXVtOiBNZWRpdW1JZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBsYXllck1lZGl1bSA9PT0gbWVkaXVtKSByZXR1cm47XG4gICAgdGhpcy5wbGF5ZXJNZWRpdW0gPSBtZWRpdW07XG4gICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5TWVkaXVtU3dpdGNoKG1lZGl1bSk7XG4gICAgaWYgKG1lZGl1bSA9PT0gJ3ZhY3V1bScpIHtcbiAgICAgIHRoaXMuZmVlZGJhY2tUZXh0ID0gJ1ZBQ1VVTSBTRUxFQ1RFRCBcdTIwMTQgU291bmQgd2F2ZXMgY2Fubm90IHRyYXZlbCB3aXRob3V0IGEgbWVkaXVtISc7XG4gICAgICB0aGlzLmZlZWRiYWNrQ29sb3IgPSAnI2ZmN2I5Myc7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICAgIGlmIChsdmwuaGlkZGVuTWVkaXVtICYmIG1lZGl1bSA9PT0gbHZsLnRhcmdldE1lZGl1bSkge1xuICAgICAgICB0aGlzLmZlZWRiYWNrVGV4dCA9IGBPREQgRUNITyBDTEVBUkVEISAke01FRElVTVNbbWVkaXVtXS5sYWJlbH0gKCR7TUVESVVNU1ttZWRpdW1dLnNob3J0TGFiZWx9KSBtYXRjaGVzIHRoZSBwdWxzZSBzcGVlZCFgO1xuICAgICAgICB0aGlzLmZlZWRiYWNrQ29sb3IgPSAnIzUyZmZiOCc7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmZlZWRiYWNrVGV4dCA9IGAke01FRElVTVNbbWVkaXVtXS5sYWJlbH0gKCR7TUVESVVNU1ttZWRpdW1dLnNob3J0TGFiZWx9KTogJHtNRURJVU1TW21lZGl1bV0uZGVzY3JpcHRpb259YDtcbiAgICAgICAgdGhpcy5mZWVkYmFja0NvbG9yID0gJyNkNGYzZmYnO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnJlY29tcHV0ZU1hdGNoKCk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gNTtcbiAgICB0aGlzLnNvdW5kRW5naW5lLnVubG9jaygpO1xuICAgIHRoaXMuc291bmRFbmdpbmUuc2V0QWN0aXZlUGxheWluZyh0cnVlKTtcbiAgICB0aGlzLnNvdW5kRW5naW5lLnNldE1vbml0b3JPbih0aGlzLm1vbml0b3JPbik7XG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgdHJ1ZSk7XG4gICAgdGhpcy5yZWJ1aWxkT3ZlcmxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdWJtaXRNYXRjaCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG5cbiAgICAvLyBDaGVjayB2YWN1dW0gZmlyc3RcbiAgICBpZiAodGhpcy5wbGF5ZXJNZWRpdW0gPT09ICd2YWN1dW0nKSB7XG4gICAgICB0aGlzLnRyaWdnZXJNaXNtYXRjaCgnVkFDVVVNIFNJTEVOQ0UhIFNvdW5kIG5lZWRzIEFpciwgV2F0ZXIsIG9yIFN0ZWVsIHBhcnRpY2xlcyB0byB0cmF2ZWwhJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZnJlcU9rID0gTWF0aC5hYnModGhpcy5wbGF5ZXJGcmVxIC0gbHZsLnRhcmdldEZyZXEpIDw9IGx2bC5mcmVxVG9sZXJhbmNlO1xuICAgIGNvbnN0IGFtcE9rID0gTWF0aC5hYnModGhpcy5wbGF5ZXJBbXAgLSBsdmwudGFyZ2V0QW1wKSA8PSBsdmwuYW1wVG9sZXJhbmNlO1xuICAgIGNvbnN0IG1lZE9rID0gdGhpcy5wbGF5ZXJNZWRpdW0gPT09IGx2bC50YXJnZXRNZWRpdW07XG5cbiAgICBpZiAoZnJlcU9rICYmIGFtcE9rICYmIG1lZE9rKSB7XG4gICAgICAvLyBTdWNjZXNzIVxuICAgICAgY29uc3QgYm9udXMgPSBNYXRoLm1heCgxMDAsIDMwMCAtIHRoaXMud3JvbmdBdHRlbXB0cyAqIDUwKSArIChsdmwuaGlkZGVuTWVkaXVtID8gMTUwIDogMCk7XG4gICAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuICAgICAgdGhpcy5jZWxlYnJhdGVUaW1lciA9IDIuMDtcbiAgICAgIHRoaXMuc291bmRFbmdpbmUucGxheVN1Y2Nlc3NDaGltZSgpO1xuICAgICAgdGhpcy5zb3VuZEVuZ2luZS5zZXRBY3RpdmVQbGF5aW5nKGZhbHNlKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oWzE1LCA0MCwgMjBdKTtcblxuICAgICAgaWYgKCF0aGlzLnNhdmVEYXRhLnVubG9ja2VkU2FtcGxlcy5pbmNsdWRlcyhsdmwuc2FtcGxlS2V5KSkge1xuICAgICAgICB0aGlzLnNhdmVEYXRhLnVubG9ja2VkU2FtcGxlcy5wdXNoKGx2bC5zYW1wbGVLZXkpO1xuICAgICAgfVxuICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoZXN0TGV2ZWwgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hlc3RMZXZlbCwgbHZsLmlkKTtcbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgc2F2ZVNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgICB0aGlzLmZlZWRiYWNrVGV4dCA9IGBTSUdOQUwgTE9DS0VEISBVbmxvY2tlZCAke2x2bC5uYW1lfSAoKyR7Ym9udXN9IHB0cylgO1xuICAgICAgdGhpcy5mZWVkYmFja0NvbG9yID0gJyM1MmZmYjgnO1xuICAgICAgdGhpcy5zY3JlZW4gPSAnbGV2ZWxfY29tcGxldGUnO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkQ29weSgpO1xuICAgICAgdGhpcy5yZWJ1aWxkT3ZlcmxheSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFNwZWNpZmljIHNjaWVuY2UgY29hY2hpbmcgZmVlZGJhY2sgKyB3aGl0ZSBub2lzZSBnbGl0Y2ggYnVyc3RcbiAgICBjb25zdCBoaW50czogc3RyaW5nW10gPSBbXTtcbiAgICBpZiAoIW1lZE9rKSB7XG4gICAgICBjb25zdCB0YXJnZXRTcGVlZCA9IE1FRElVTVNbbHZsLnRhcmdldE1lZGl1bV0uc3BlZWRNcztcbiAgICAgIGNvbnN0IGN1clNwZWVkID0gTUVESVVNU1t0aGlzLnBsYXllck1lZGl1bV0uc3BlZWRNcztcbiAgICAgIGlmIChsdmwuaGlkZGVuTWVkaXVtKSB7XG4gICAgICAgIGhpbnRzLnB1c2goY3VyU3BlZWQgPCB0YXJnZXRTcGVlZCA/ICdFY2hvIHRvbyBzbG93IFx1MjAxNCB0cnkgYSBGQVNURVIgbWVkaXVtIScgOiAnRWNobyB0b28gZmFzdCBcdTIwMTQgdHJ5IGEgU0xPV0VSIG1lZGl1bSEnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGhpbnRzLnB1c2goYFN3aXRjaCBtZWRpdW0gdG8gJHtNRURJVU1TW2x2bC50YXJnZXRNZWRpdW1dLmxhYmVsfSFgKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCFmcmVxT2spIHtcbiAgICAgIGhpbnRzLnB1c2godGhpcy5wbGF5ZXJGcmVxIDwgbHZsLnRhcmdldEZyZXEgPyAnUGl0Y2ggdG9vIGxvdyBcdTIwMTQgcmFpc2UgRnJlcXVlbmN5IScgOiAnUGl0Y2ggdG9vIGhpZ2ggXHUyMDE0IGxvd2VyIEZyZXF1ZW5jeSEnKTtcbiAgICB9XG4gICAgaWYgKCFhbXBPaykge1xuICAgICAgaGludHMucHVzaCh0aGlzLnBsYXllckFtcCA8IGx2bC50YXJnZXRBbXAgPyAnVG9vIHF1aWV0IFx1MjAxNCBib29zdCBBbXBsaXR1ZGUhJyA6ICdUb28gbG91ZCBcdTIwMTQgbG93ZXIgQW1wbGl0dWRlIScpO1xuICAgIH1cblxuICAgIHRoaXMudHJpZ2dlck1pc21hdGNoKGBTVEFUSUMgTUlTTUFUQ0ghICR7aGludHNbMF19YCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJNaXNtYXRjaChtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLndyb25nQXR0ZW1wdHMgKz0gMTtcbiAgICB0aGlzLmdsaXRjaFRpbWVyID0gMC40ODtcbiAgICB0aGlzLmZlZWRiYWNrVGV4dCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5mZWVkYmFja0NvbG9yID0gJyNmZjZiODEnO1xuICAgIHRoaXMuc291bmRFbmdpbmUucGxheVdoaXRlTm9pc2VCdXJzdCgpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMzApO1xuICAgIHRoaXMucmVmcmVzaEh1ZENvcHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZU5leHRMZXZlbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sZXZlbEluZGV4ICsgMSA+PSBMRVZFTFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnNvdW5kRW5naW5lLnNldEFjdGl2ZVBsYXlpbmcoZmFsc2UpO1xuICAgICAgdGhpcy5yZWJ1aWxkT3ZlcmxheSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNvdW5kRW5naW5lLnNldEFjdGl2ZVBsYXlpbmcodHJ1ZSk7XG4gICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4ICsgMSwgdHJ1ZSk7XG4gICAgdGhpcy5yZWJ1aWxkT3ZlcmxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuTGlicmFyeShvcGVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKG9wZW4pIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2xpYnJhcnknO1xuICAgICAgdGhpcy5zb3VuZEVuZ2luZS5zZXRBY3RpdmVQbGF5aW5nKGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLnNvdW5kRW5naW5lLnNldEFjdGl2ZVBsYXlpbmcodHJ1ZSk7XG4gICAgfVxuICAgIHRoaXMucmVmcmVzaEh1ZENvcHkoKTtcbiAgICB0aGlzLnJlYnVpbGRPdmVybGF5KCk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5vdmVybGF5SGl0UmVjdHMgPSBbXTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgY3ggPSBMLncgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBMLmggKiAwLjU7XG4gICAgY29uc3QgaHVkRm9udCA9IFwiJ0NoYWtyYSBQZXRjaCcsIHNhbnMtc2VyaWZcIjtcbiAgICBjb25zdCBtb25vRm9udCA9IFwiJ1NwYWNlIE1vbm8nLCBtb25vc3BhY2VcIjtcblxuICAgIGNvbnN0IGJhY2tkcm9wID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiYWNrZHJvcC5maWxsU3R5bGUoMHgwNjA5MTQsIHRoaXMuc2NyZWVuID09PSAndGl0bGUnID8gMC42MiA6IDAuNzgpO1xuICAgIGJhY2tkcm9wLmZpbGxSZWN0KDAsIDAsIEwudywgTC5oKTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKGJhY2tkcm9wKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbihMLncgLSAzNiwgTC5jb21wYWN0ID8gNDgwIDogNjAwKTtcbiAgICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oTC5oIC0gMjgsIEwuY29tcGFjdCA/IDI1MCA6IDMzMCk7XG4gICAgICBjb25zdCBjYXJkWCA9IGN4IC0gY2FyZFcgKiAwLjU7XG4gICAgICBjb25zdCBjYXJkWSA9IGN5IC0gY2FyZEggKiAwLjU7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY2FyZC5maWxsU3R5bGUoMHgxMDE2MjYsIDAuOTQpO1xuICAgICAgY2FyZC5maWxsUm91bmRlZFJlY3QoY2FyZFgsIGNhcmRZLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICAgIGNhcmQubGluZVN0eWxlKDIuNSwgMHgzOGU4ZmYsIDAuODUpO1xuICAgICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdChjYXJkWCwgY2FyZFksIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgICAgY2FyZC5saW5lU3R5bGUoMS41LCAweGZmYjg0ZCwgMC41NSk7XG4gICAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KGNhcmRYICsgNSwgY2FyZFkgKyA1LCBjYXJkVyAtIDEwLCBjYXJkSCAtIDEwLCAxMik7XG4gICAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKGNhcmQpO1xuXG4gICAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkLnRleHQoY3gsIGNhcmRZICsgKEwuY29tcGFjdCA/IDQ0IDogNjIpLCAnTkVPTiBBVURJTyBMQUInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IGh1ZEZvbnQsXG4gICAgICAgIGZvbnRTaXplOiBgJHtMLmNvbXBhY3QgPyAzNCA6IDQ4fXB4YCxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzM4ZThmZicsXG4gICAgICAgIHN0cm9rZTogJyMwNzE0MjInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3Qgc3VidGl0bGUgPSB0aGlzLmFkZC50ZXh0KGN4LCBjYXJkWSArIChMLmNvbXBhY3QgPyA4MiA6IDExMiksICdTT1VORCBXQVZFUyBcdTAwQjcgUElUQ0ggXHUwMEI3IExPVURORVNTIFx1MDBCNyBNRURJQSBTUEVFRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogbW9ub0ZvbnQsXG4gICAgICAgIGZvbnRTaXplOiBgJHtMLmNvbXBhY3QgPyAxMSA6IDE0fXB4YCxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmY2I2YicsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgZGVzYyA9IHRoaXMuYWRkLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICBjYXJkWSArIChMLmNvbXBhY3QgPyAxMjQgOiAxNjgpLFxuICAgICAgICAnTWF0Y2ggbXlzdGVyaW91cyB3aWxkbGlmZSBjYWxscyAmIGluc3RydW1lbnQgbm90ZXMhXFxuRGlhbCBGcmVxdWVuY3kgJiBBbXBsaXR1ZGUgYW5kIHJvdXRlIHNvdW5kIHRocm91Z2ggQWlyLCBXYXRlciwgb3IgU3RlZWwuJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IGh1ZEZvbnQsXG4gICAgICAgICAgZm9udFNpemU6IGAke0wuY29tcGFjdCA/IDEzIDogMTZ9cHhgLFxuICAgICAgICAgIGNvbG9yOiAnI2RjZWVmZicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIDQ0IH0sXG4gICAgICAgIH0sXG4gICAgICApLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBidG5XID0gTC5jb21wYWN0ID8gMjEwIDogMjUwO1xuICAgICAgY29uc3QgYnRuSCA9IEwuY29tcGFjdCA/IDQ2IDogNTQ7XG4gICAgICBjb25zdCBidG5SZWN0OiBSZWN0ID0geyB4OiBjeCAtIGJ0blcgKiAwLjUsIHk6IGNhcmRZICsgY2FyZEggLSBidG5IIC0gKEwuY29tcGFjdCA/IDM4IDogNTQpLCB3OiBidG5XLCBoOiBidG5IIH07XG5cbiAgICAgIGNvbnN0IGJ0bkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBidG5HZnguZmlsbFN0eWxlKDB4MzhlOGZmLCAxKTtcbiAgICAgIGJ0bkdmeC5maWxsUm91bmRlZFJlY3QoYnRuUmVjdC54LCBidG5SZWN0LnksIGJ0blJlY3QudywgYnRuUmVjdC5oLCAxMCk7XG4gICAgICBidG5HZngubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjcpO1xuICAgICAgYnRuR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGJ0blJlY3QueCwgYnRuUmVjdC55LCBidG5SZWN0LncsIGJ0blJlY3QuaCwgMTApO1xuXG4gICAgICBjb25zdCBidG5MYWJlbCA9IHRoaXMuYWRkLnRleHQoY3gsIGJ0blJlY3QueSArIGJ0blJlY3QuaCAqIDAuNSwgJ0VOVEVSIFNUVURJTycsIHtcbiAgICAgICAgZm9udEZhbWlseTogaHVkRm9udCxcbiAgICAgICAgZm9udFNpemU6IGAke0wuY29tcGFjdCA/IDE4IDogMjJ9cHhgLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDcxMzFlJyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBpc0NvYXJzZSA9IHR5cGVvZiB3aW5kb3cubWF0Y2hNZWRpYSA9PT0gJ2Z1bmN0aW9uJyAmJiB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgICAgY29uc3QgaGludFN0ciA9IGlzQ29hcnNlXG4gICAgICAgID8gJ0RyYWcgZmFkZXJzIFx1MDBCNyBUYXAgTWVkaXVtIHBhZHMgXHUwMEI3IFRhcCBMT0NLIElOJ1xuICAgICAgICA6ICdEcmFnIHNsaWRlcnMgb3IgQXJyb3cgS2V5cyBcdTAwQjcgMS00IE1lZGl1bXMgXHUwMEI3IFNwYWNlOiBIZWFyIFx1MDBCNyBFbnRlcjogTG9jayBJbic7XG4gICAgICBjb25zdCBoaW50ID0gdGhpcy5hZGQudGV4dChjeCwgY2FyZFkgKyBjYXJkSCAtIChMLmNvbXBhY3QgPyAxNiA6IDI0KSwgaGludFN0ciwge1xuICAgICAgICBmb250RmFtaWx5OiBodWRGb250LFxuICAgICAgICBmb250U2l6ZTogYCR7TC5jb21wYWN0ID8gMTEgOiAxM31weGAsXG4gICAgICAgIGNvbG9yOiAnIzk1YjJkMScsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChbdGl0bGUsIHN1YnRpdGxlLCBkZXNjLCBidG5HZngsIGJ0bkxhYmVsLCBoaW50XSk7XG4gICAgICB0aGlzLm92ZXJsYXlIaXRSZWN0cy5wdXNoKHsgcmVjdDogYnRuUmVjdCwgb25DbGljazogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdsZXZlbF9jb21wbGV0ZScpIHtcbiAgICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKEwudyAtIDM2LCBMLmNvbXBhY3QgPyA1MDAgOiA1ODApO1xuICAgICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihMLmggLSAyNCwgTC5jb21wYWN0ID8gMjcwIDogMzYwKTtcbiAgICAgIGNvbnN0IGNhcmRYID0gY3ggLSBjYXJkVyAqIDAuNTtcbiAgICAgIGNvbnN0IGNhcmRZID0gY3kgLSBjYXJkSCAqIDAuNTtcblxuICAgICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjYXJkLmZpbGxTdHlsZSgweDBmMWEyNCwgMC45Nik7XG4gICAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChjYXJkWCwgY2FyZFksIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgICAgY2FyZC5saW5lU3R5bGUoMi41LCAweDUyZmZiOCwgMC45KTtcbiAgICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY2FyZFgsIGNhcmRZLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQoY2FyZCk7XG5cbiAgICAgIGNvbnN0IGhlYWRpbmcgPSB0aGlzLmFkZC50ZXh0KGN4LCBjYXJkWSArIChMLmNvbXBhY3QgPyAyOCA6IDQwKSwgJ1NBTVBMRSBVTkxPQ0tFRCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IGh1ZEZvbnQsXG4gICAgICAgIGZvbnRTaXplOiBgJHtMLmNvbXBhY3QgPyAyMiA6IDMwfXB4YCxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzUyZmZiOCcsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgaWNvblNpemUgPSBMLmNvbXBhY3QgPyA2NCA6IDk2O1xuICAgICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkLnNwcml0ZShjeCwgY2FyZFkgKyAoTC5jb21wYWN0ID8gODIgOiAxMTQpLCAnc2FtcGxlX2ljb25zJywgbHZsLmljb25GcmFtZSlcbiAgICAgICAgLnNldFNjYWxlKGljb25TaXplIC8gNTEyKTtcblxuICAgICAgY29uc3QgbmFtZVR4dCA9IHRoaXMuYWRkLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICBjYXJkWSArIChMLmNvbXBhY3QgPyAxMjggOiAxNzgpLFxuICAgICAgICBgJHtsdmwubmFtZS50b1VwcGVyQ2FzZSgpfSAgXHUwMEI3ICAke2x2bC50YXJnZXRGcmVxfSBIeiAgXHUwMEI3ICAke2x2bC50YXJnZXRBbXB9IGRCICBcdTAwQjcgICR7TUVESVVNU1tsdmwudGFyZ2V0TWVkaXVtXS5sYWJlbH1gLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogbW9ub0ZvbnQsXG4gICAgICAgICAgZm9udFNpemU6IGAke0wuY29tcGFjdCA/IDEyIDogMTR9cHhgLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmY2I2YicsXG4gICAgICAgIH0sXG4gICAgICApLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBmYWN0VHh0ID0gdGhpcy5hZGQudGV4dChjeCwgY2FyZFkgKyAoTC5jb21wYWN0ID8gMTY4IDogMjI4KSwgbHZsLnNjaWVuY2VGYWN0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IGh1ZEZvbnQsXG4gICAgICAgIGZvbnRTaXplOiBgJHtMLmNvbXBhY3QgPyAxMyA6IDE2fXB4YCxcbiAgICAgICAgY29sb3I6ICcjZTJmNGZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY2FyZFcgLSA0NCB9LFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IGJ0bkggPSBMLmNvbXBhY3QgPyA0NCA6IDQ4O1xuICAgICAgY29uc3QgcGxheVcgPSBMLmNvbXBhY3QgPyAxNTUgOiAxODA7XG4gICAgICBjb25zdCBuZXh0VyA9IEwuY29tcGFjdCA/IDE3NSA6IDIwMDtcbiAgICAgIGNvbnN0IGJ0blkgPSBjYXJkWSArIGNhcmRIIC0gYnRuSCAtIChMLmNvbXBhY3QgPyAxNiA6IDI0KTtcbiAgICAgIGNvbnN0IHBsYXlSZWN0OiBSZWN0ID0geyB4OiBjeCAtIChwbGF5VyArIG5leHRXICsgMTQpICogMC41LCB5OiBidG5ZLCB3OiBwbGF5VywgaDogYnRuSCB9O1xuICAgICAgY29uc3QgbmV4dFJlY3Q6IFJlY3QgPSB7IHg6IHBsYXlSZWN0LnggKyBwbGF5VyArIDE0LCB5OiBidG5ZLCB3OiBuZXh0VywgaDogYnRuSCB9O1xuXG4gICAgICBjb25zdCBidG5HID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGJ0bkcuZmlsbFN0eWxlKDB4MjMzMDQ3LCAxKTtcbiAgICAgIGJ0bkcuZmlsbFJvdW5kZWRSZWN0KHBsYXlSZWN0LngsIHBsYXlSZWN0LnksIHBsYXlSZWN0LncsIHBsYXlSZWN0LmgsIDgpO1xuICAgICAgYnRuRy5saW5lU3R5bGUoMS41LCAweGZmYjg0ZCwgMC45KTtcbiAgICAgIGJ0bkcuc3Ryb2tlUm91bmRlZFJlY3QocGxheVJlY3QueCwgcGxheVJlY3QueSwgcGxheVJlY3QudywgcGxheVJlY3QuaCwgOCk7XG5cbiAgICAgIGJ0bkcuZmlsbFN0eWxlKDB4NTJmZmI4LCAxKTtcbiAgICAgIGJ0bkcuZmlsbFJvdW5kZWRSZWN0KG5leHRSZWN0LngsIG5leHRSZWN0LnksIG5leHRSZWN0LncsIG5leHRSZWN0LmgsIDgpO1xuXG4gICAgICBjb25zdCBwbGF5TGJsID0gdGhpcy5hZGQudGV4dChwbGF5UmVjdC54ICsgcGxheVJlY3QudyAqIDAuNSwgcGxheVJlY3QueSArIHBsYXlSZWN0LmggKiAwLjUsICdQTEFZIFNBTVBMRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogaHVkRm9udCxcbiAgICAgICAgZm9udFNpemU6IGAke0wuY29tcGFjdCA/IDE0IDogMTZ9cHhgLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZjYjZiJyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBpc0ZpbmFsID0gdGhpcy5sZXZlbEluZGV4ICsgMSA+PSBMRVZFTFMubGVuZ3RoO1xuICAgICAgY29uc3QgbmV4dExibCA9IHRoaXMuYWRkLnRleHQobmV4dFJlY3QueCArIG5leHRSZWN0LncgKiAwLjUsIG5leHRSZWN0LnkgKyBuZXh0UmVjdC5oICogMC41LCBpc0ZpbmFsID8gJ0ZJTklTSCBTRVNTSU9OJyA6ICdORVhUIFRSQUNLJywge1xuICAgICAgICBmb250RmFtaWx5OiBodWRGb250LFxuICAgICAgICBmb250U2l6ZTogYCR7TC5jb21wYWN0ID8gMTQgOiAxNn1weGAsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMwNjFhMTQnLFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQoW2hlYWRpbmcsIGljb24sIG5hbWVUeHQsIGZhY3RUeHQsIGJ0bkcsIHBsYXlMYmwsIG5leHRMYmxdKTtcbiAgICAgIHRoaXMub3ZlcmxheUhpdFJlY3RzLnB1c2goeyByZWN0OiBwbGF5UmVjdCwgb25DbGljazogKCkgPT4gdGhpcy5zb3VuZEVuZ2luZS5wbGF5VGFyZ2V0U2FtcGxlKGx2bCkgfSk7XG4gICAgICB0aGlzLm92ZXJsYXlIaXRSZWN0cy5wdXNoKHsgcmVjdDogbmV4dFJlY3QsIG9uQ2xpY2s6ICgpID0+IHRoaXMuYWR2YW5jZU5leHRMZXZlbCgpIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2xpYnJhcnknKSB7XG4gICAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKEwudyAtIDMyLCBMLmNvbXBhY3QgPyA2ODAgOiA4MjApO1xuICAgICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihMLmggLSAyNCwgTC5jb21wYWN0ID8gMzMwIDogNDgwKTtcbiAgICAgIGNvbnN0IGNhcmRYID0gY3ggLSBjYXJkVyAqIDAuNTtcbiAgICAgIGNvbnN0IGNhcmRZID0gY3kgLSBjYXJkSCAqIDAuNTtcblxuICAgICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjYXJkLmZpbGxTdHlsZSgweDBmMTUyNCwgMC45Nyk7XG4gICAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChjYXJkWCwgY2FyZFksIGNhcmRXLCBjYXJkSCwgMTQpO1xuICAgICAgY2FyZC5saW5lU3R5bGUoMiwgMHhmZmI4NGQsIDAuODUpO1xuICAgICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdChjYXJkWCwgY2FyZFksIGNhcmRXLCBjYXJkSCwgMTQpO1xuICAgICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChjYXJkKTtcblxuICAgICAgY29uc3QgaGVhZGluZyA9IHRoaXMuYWRkLnRleHQoY2FyZFggKyAyMCwgY2FyZFkgKyAoTC5jb21wYWN0ID8gMjIgOiAzMCksIGBTQU1QTEUgTElCUkFSWSAoJHt0aGlzLnNhdmVEYXRhLnVubG9ja2VkU2FtcGxlcy5sZW5ndGh9LyR7TEVWRUxTLmxlbmd0aH0pYCwge1xuICAgICAgICBmb250RmFtaWx5OiBodWRGb250LFxuICAgICAgICBmb250U2l6ZTogYCR7TC5jb21wYWN0ID8gMTggOiAyNH1weGAsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmNiNmInLFxuICAgICAgfSkuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGNsb3NlUmVjdDogUmVjdCA9IHtcbiAgICAgICAgeDogY2FyZFggKyBjYXJkVyAtIChMLmNvbXBhY3QgPyA5NCA6IDExMiksXG4gICAgICAgIHk6IGNhcmRZICsgKEwuY29tcGFjdCA/IDggOiAxMiksXG4gICAgICAgIHc6IEwuY29tcGFjdCA/IDgyIDogOTYsXG4gICAgICAgIGg6IEwuY29tcGFjdCA/IDMwIDogMzYsXG4gICAgICB9O1xuICAgICAgY29uc3QgY2xvc2VHID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNsb3NlRy5maWxsU3R5bGUoMHgyODMyNGEsIDEpO1xuICAgICAgY2xvc2VHLmZpbGxSb3VuZGVkUmVjdChjbG9zZVJlY3QueCwgY2xvc2VSZWN0LnksIGNsb3NlUmVjdC53LCBjbG9zZVJlY3QuaCwgNik7XG4gICAgICBjbG9zZUcubGluZVN0eWxlKDEuNSwgMHgzOGU4ZmYsIDAuOCk7XG4gICAgICBjbG9zZUcuc3Ryb2tlUm91bmRlZFJlY3QoY2xvc2VSZWN0LngsIGNsb3NlUmVjdC55LCBjbG9zZVJlY3QudywgY2xvc2VSZWN0LmgsIDYpO1xuICAgICAgY29uc3QgY2xvc2VMYmwgPSB0aGlzLmFkZC50ZXh0KGNsb3NlUmVjdC54ICsgY2xvc2VSZWN0LncgKiAwLjUsIGNsb3NlUmVjdC55ICsgY2xvc2VSZWN0LmggKiAwLjUsICdDTE9TRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogaHVkRm9udCxcbiAgICAgICAgZm9udFNpemU6IGAke0wuY29tcGFjdCA/IDEzIDogMTV9cHhgLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChbaGVhZGluZywgY2xvc2VHLCBjbG9zZUxibF0pO1xuICAgICAgdGhpcy5vdmVybGF5SGl0UmVjdHMucHVzaCh7IHJlY3Q6IGNsb3NlUmVjdCwgb25DbGljazogKCkgPT4gdGhpcy5vcGVuTGlicmFyeShmYWxzZSkgfSk7XG5cbiAgICAgIC8vIDR4MiBncmlkIG9mIHNhbXBsZSBjYXJkc1xuICAgICAgY29uc3QgZ3JpZFRvcCA9IGNhcmRZICsgKEwuY29tcGFjdCA/IDQ2IDogNjQpO1xuICAgICAgY29uc3QgZ3JpZFBhZCA9IEwuY29tcGFjdCA/IDEwIDogMTY7XG4gICAgICBjb25zdCBjZWxsR2FwID0gTC5jb21wYWN0ID8gOCA6IDEyO1xuICAgICAgY29uc3QgY2VsbFcgPSAoY2FyZFcgLSBncmlkUGFkICogMiAtIGNlbGxHYXAgKiAzKSAvIDQ7XG4gICAgICBjb25zdCBjZWxsSCA9IChjYXJkSCAtIChncmlkVG9wIC0gY2FyZFkpIC0gZ3JpZFBhZCAtIGNlbGxHYXApIC8gMjtcblxuICAgICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IGNvbCA9IGlkeCAlIDQ7XG4gICAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoaWR4IC8gNCk7XG4gICAgICAgIGNvbnN0IHJ4ID0gY2FyZFggKyBncmlkUGFkICsgY29sICogKGNlbGxXICsgY2VsbEdhcCk7XG4gICAgICAgIGNvbnN0IHJ5ID0gZ3JpZFRvcCArIHJvdyAqIChjZWxsSCArIGNlbGxHYXApO1xuICAgICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRTYW1wbGVzLmluY2x1ZGVzKGx2bC5zYW1wbGVLZXkpO1xuXG4gICAgICAgIGNvbnN0IGNnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgY2cuZmlsbFN0eWxlKHVubG9ja2VkID8gMHgxNzIyMzggOiAweDBjMTAxYiwgMC45NSk7XG4gICAgICAgIGNnLmZpbGxSb3VuZGVkUmVjdChyeCwgcnksIGNlbGxXLCBjZWxsSCwgMTApO1xuICAgICAgICBjZy5saW5lU3R5bGUoMS41LCB1bmxvY2tlZCA/IDB4MzhlOGZmIDogMHgyYzM2NGQsIHVubG9ja2VkID8gMC44IDogMC42KTtcbiAgICAgICAgY2cuc3Ryb2tlUm91bmRlZFJlY3QocngsIHJ5LCBjZWxsVywgY2VsbEgsIDEwKTtcbiAgICAgICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChjZyk7XG5cbiAgICAgICAgY29uc3QgaWNvblN6ID0gTWF0aC5taW4oY2VsbFcgKiAwLjQ4LCBjZWxsSCAqIDAuNTIpO1xuICAgICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZC5zcHJpdGUocnggKyBjZWxsVyAqIDAuNSwgcnkgKyBjZWxsSCAqIDAuMzYsICdzYW1wbGVfaWNvbnMnLCBsdmwuaWNvbkZyYW1lKVxuICAgICAgICAgIC5zZXRTY2FsZShpY29uU3ogLyA1MTIpXG4gICAgICAgICAgLnNldEFscGhhKHVubG9ja2VkID8gMSA6IDAuMjIpO1xuICAgICAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKHNwcik7XG5cbiAgICAgICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZC50ZXh0KHJ4ICsgY2VsbFcgKiAwLjUsIHJ5ICsgY2VsbEggKiAwLjcyLCB1bmxvY2tlZCA/IGx2bC5uYW1lIDogJ0xPQ0tFRCcsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBodWRGb250LFxuICAgICAgICAgIGZvbnRTaXplOiBgJHtMLmNvbXBhY3QgPyAxMiA6IDE1fXB4YCxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogdW5sb2NrZWQgPyAnI2ZmZmZmZicgOiAnIzY0NzY5NCcsXG4gICAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICAgIGNvbnN0IHN1YiA9IHRoaXMuYWRkLnRleHQoXG4gICAgICAgICAgcnggKyBjZWxsVyAqIDAuNSxcbiAgICAgICAgICByeSArIGNlbGxIICogMC44OCxcbiAgICAgICAgICB1bmxvY2tlZCA/IGAke2x2bC50YXJnZXRGcmVxfSBIeiBcdTAwQjcgJHtNRURJVU1TW2x2bC50YXJnZXRNZWRpdW1dLmxhYmVsfWAgOiBgTGV2ZWwgJHtsdmwuaWR9YCxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiBtb25vRm9udCxcbiAgICAgICAgICAgIGZvbnRTaXplOiBgJHtMLmNvbXBhY3QgPyA5IDogMTF9cHhgLFxuICAgICAgICAgICAgY29sb3I6IHVubG9ja2VkID8gJyMzOGU4ZmYnIDogJyM0YTVhNzUnLFxuICAgICAgICAgIH0sXG4gICAgICAgICkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChbdGl0bGUsIHN1Yl0pO1xuXG4gICAgICAgIGlmICh1bmxvY2tlZCkge1xuICAgICAgICAgIHRoaXMub3ZlcmxheUhpdFJlY3RzLnB1c2goe1xuICAgICAgICAgICAgcmVjdDogeyB4OiByeCwgeTogcnksIHc6IGNlbGxXLCBoOiBjZWxsSCB9LFxuICAgICAgICAgICAgb25DbGljazogKCkgPT4gdGhpcy5zb3VuZEVuZ2luZS5wbGF5VGFyZ2V0U2FtcGxlKGx2bCksXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbihMLncgLSAzNiwgTC5jb21wYWN0ID8gNDgwIDogNTYwKTtcbiAgICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oTC5oIC0gMjQsIEwuY29tcGFjdCA/IDI1MCA6IDMyMCk7XG4gICAgICBjb25zdCBjYXJkWCA9IGN4IC0gY2FyZFcgKiAwLjU7XG4gICAgICBjb25zdCBjYXJkWSA9IGN5IC0gY2FyZEggKiAwLjU7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY2FyZC5maWxsU3R5bGUoMHgxMDE4MjgsIDAuOTYpO1xuICAgICAgY2FyZC5maWxsUm91bmRlZFJlY3QoY2FyZFgsIGNhcmRZLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICAgIGNhcmQubGluZVN0eWxlKDIuNSwgMHhmZmI4NGQsIDAuOTUpO1xuICAgICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdChjYXJkWCwgY2FyZFksIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChjYXJkKTtcblxuICAgICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZC50ZXh0KGN4LCBjYXJkWSArIChMLmNvbXBhY3QgPyA0MiA6IDU4KSwgJ1NUVURJTyBTRVNTSU9OIENPTVBMRVRFIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogaHVkRm9udCxcbiAgICAgICAgZm9udFNpemU6IGAke0wuY29tcGFjdCA/IDI0IDogMzR9cHhgLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZjYjZiJyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBzdGF0ID0gdGhpcy5hZGQudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIGNhcmRZICsgKEwuY29tcGFjdCA/IDEwNSA6IDEzOCksXG4gICAgICAgIGBGSU5BTCBTQ09SRTogJHt0aGlzLnNjb3JlfVxcbkJFU1QgU0NPUkU6ICR7dGhpcy5zYXZlRGF0YS5oaWdoU2NvcmV9XFxuU0FNUExFUyBVTkxPQ0tFRDogJHt0aGlzLnNhdmVEYXRhLnVubG9ja2VkU2FtcGxlcy5sZW5ndGh9LyR7TEVWRUxTLmxlbmd0aH1gLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogbW9ub0ZvbnQsXG4gICAgICAgICAgZm9udFNpemU6IGAke0wuY29tcGFjdCA/IDE0IDogMTh9cHhgLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzM4ZThmZicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA4LFxuICAgICAgICB9LFxuICAgICAgKS5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgYnRuVyA9IEwuY29tcGFjdCA/IDE5MCA6IDIzMDtcbiAgICAgIGNvbnN0IGJ0bkggPSBMLmNvbXBhY3QgPyA0NiA6IDUyO1xuICAgICAgY29uc3QgYnRuUmVjdDogUmVjdCA9IHsgeDogY3ggLSBidG5XICogMC41LCB5OiBjYXJkWSArIGNhcmRIIC0gYnRuSCAtIChMLmNvbXBhY3QgPyAyMCA6IDI4KSwgdzogYnRuVywgaDogYnRuSCB9O1xuICAgICAgY29uc3QgYnRuRyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBidG5HLmZpbGxTdHlsZSgweDM4ZThmZiwgMSk7XG4gICAgICBidG5HLmZpbGxSb3VuZGVkUmVjdChidG5SZWN0LngsIGJ0blJlY3QueSwgYnRuUmVjdC53LCBidG5SZWN0LmgsIDEwKTtcbiAgICAgIGNvbnN0IGJ0bkxibCA9IHRoaXMuYWRkLnRleHQoY3gsIGJ0blJlY3QueSArIGJ0blJlY3QuaCAqIDAuNSwgJ1BMQVkgQUdBSU4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IGh1ZEZvbnQsXG4gICAgICAgIGZvbnRTaXplOiBgJHtMLmNvbXBhY3QgPyAxNyA6IDIwfXB4YCxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzA3MTMxZScsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChbdGl0bGUsIHN0YXQsIGJ0bkcsIGJ0bkxibF0pO1xuICAgICAgdGhpcy5vdmVybGF5SGl0UmVjdHMucHVzaCh7IHJlY3Q6IGJ0blJlY3QsIG9uQ2xpY2s6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCkgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZChkdCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcblxuICAgIC8vIFVwZGF0ZSBnZW50bGUgcmFpbiBzdHJlYWtzIG92ZXIgc3R1ZGlvIHdpbmRvd1xuICAgIGZvciAoY29uc3QgZHJvcCBvZiB0aGlzLnJhaW5Ecm9wcykge1xuICAgICAgZHJvcC55ICs9IGRyb3Auc3BlZWQgKiBkdDtcbiAgICAgIGRyb3AueCAtPSBkcm9wLnNwZWVkICogMC4xNiAqIGR0O1xuICAgICAgaWYgKGRyb3AueSA+IDEuMDUgfHwgZHJvcC54IDwgLTAuMDUpIHtcbiAgICAgICAgZHJvcC55ID0gLTAuMDU7XG4gICAgICAgIGRyb3AueCA9IE1hdGgucmFuZG9tKCkgKiAxLjE7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHdhdmUgcGhhc2VzIChzbW9vdGhseSBwaGFzZS1sb2NrIHdoZW4gZnJlcXVlbmN5IHNldHRsZXMgbmVhciB0YXJnZXQhKVxuICAgIGNvbnN0IGZyZXFSYXRpbyA9IHRoaXMucGxheWVyRnJlcSAvIDIyMDtcbiAgICB0aGlzLndhdmVQaGFzZSArPSBkdCAqICg0LjUgKyBmcmVxUmF0aW8gKiAzLjUpO1xuICAgIHRoaXMudGFyZ2V0V2F2ZVBoYXNlICs9IGR0ICogKDQuNSArIChsdmwudGFyZ2V0RnJlcSAvIDIyMCkgKiAzLjUpO1xuICAgIGlmICh0aGlzLmZyZXFQcm94aW1pdHkgPiAwLjgyICYmIHRoaXMucGxheWVyTWVkaXVtICE9PSAndmFjdXVtJykge1xuICAgICAgY29uc3QgZGlmZiA9IE1hdGguYXRhbjIoXG4gICAgICAgIE1hdGguc2luKHRoaXMudGFyZ2V0V2F2ZVBoYXNlIC0gdGhpcy53YXZlUGhhc2UpLFxuICAgICAgICBNYXRoLmNvcyh0aGlzLnRhcmdldFdhdmVQaGFzZSAtIHRoaXMud2F2ZVBoYXNlKSxcbiAgICAgICk7XG4gICAgICB0aGlzLndhdmVQaGFzZSArPSBkaWZmICogTWF0aC5taW4oMSwgZHQgKiA2LjUpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmdsaXRjaFRpbWVyID4gMCkgdGhpcy5nbGl0Y2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuZ2xpdGNoVGltZXIgLSBkdCk7XG4gICAgaWYgKHRoaXMuY2VsZWJyYXRlVGltZXIgPiAwKSB0aGlzLmNlbGVicmF0ZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5jZWxlYnJhdGVUaW1lciAtIGR0KTtcbiAgICBpZiAodGhpcy50YXJnZXRTYW1wbGVGbGFzaCA+IDApIHRoaXMudGFyZ2V0U2FtcGxlRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLnRhcmdldFNhbXBsZUZsYXNoIC0gZHQpO1xuXG4gICAgY29uc3Qgb2RkRWNob0FjdGl2ZSA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgbHZsLmhpZGRlbk1lZGl1bSAmJiB0aGlzLnBsYXllck1lZGl1bSAhPT0gbHZsLnRhcmdldE1lZGl1bTtcbiAgICBpZiAob2RkRWNob0FjdGl2ZSkge1xuICAgICAgdGhpcy5yaXBwbGVUaW1lciArPSBkdDtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgQWNvdXN0aWMgTWVkaXVtIENoYW1iZXIgcHVsc2VzIChub3JtYWxpemVkIGFjcm9zcyB0dWJlIHdpZHRoKVxuICAgIGNvbnN0IHR1YmVTcGFuID0gTWF0aC5tYXgoMTIwLCB0aGlzLmxheW91dC50dWJlUmVjdC53IC0gMTkwKTtcbiAgICBjb25zdCB0YXJnZXRTcGVlZE5vcm0gPSBNRURJVU1TW2x2bC50YXJnZXRNZWRpdW1dLnZpc3VhbFNwZWVkUHggLyB0dWJlU3BhbjtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy50YXJnZXRQdWxzZXMpIHtcbiAgICAgIHAudCA9IChwLnQgKyB0YXJnZXRTcGVlZE5vcm0gKiBkdCkgJSAxO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBsYXllck1lZGl1bSA9PT0gJ3ZhY3V1bScpIHtcbiAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBsYXllclB1bHNlcykge1xuICAgICAgICBwLnQgPSAwLjA4O1xuICAgICAgICBwLmJsb2NrZWRGbGFzaCA9ICh0aGlzLnNpbVRpbWUgKiAzLjIpICUgMTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcGxheWVyU3BlZWROb3JtID0gTUVESVVNU1t0aGlzLnBsYXllck1lZGl1bV0udmlzdWFsU3BlZWRQeCAvIHR1YmVTcGFuO1xuICAgICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGxheWVyUHVsc2VzKSB7XG4gICAgICAgIHAudCA9IChwLnQgKyBwbGF5ZXJTcGVlZE5vcm0gKiBkdCkgJSAxO1xuICAgICAgICBwLmJsb2NrZWRGbGFzaCA9IDA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIEVxdWFsaXplciBiYXJzICYgQW5hbG9nIFZVIG5lZWRsZXNcbiAgICBjb25zdCBpc1NpbGVudCA9IHRoaXMucGxheWVyTWVkaXVtID09PSAndmFjdXVtJyB8fCAoIXRoaXMubW9uaXRvck9uICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpO1xuICAgIGNvbnN0IG5vcm1BbXAgPSBpc1NpbGVudCA/IDAuMDMgOiB0aGlzLnBsYXllckFtcCAvIDEwMDtcbiAgICBjb25zdCBub3JtRnJlcSA9ICh0aGlzLnBsYXllckZyZXEgLSBNSU5fRlJFUSkgLyAoTUFYX0ZSRVEgLSBNSU5fRlJFUSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZXFMZXZlbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGJhbmRQb3MgPSBpIC8gKHRoaXMuZXFMZXZlbHMubGVuZ3RoIC0gMSk7XG4gICAgICBjb25zdCBwZWFrID0gTWF0aC5leHAoLU1hdGgucG93KChiYW5kUG9zIC0gbm9ybUZyZXEpICogMi44LCAyKSk7XG4gICAgICBjb25zdCBkYW5jZSA9IDAuMTQgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAoNiArIGkgKiAxLjQpICsgaSk7XG4gICAgICBjb25zdCB0YXJnZXRCYXIgPSBpc1NpbGVudFxuICAgICAgICA/IDAuMDRcbiAgICAgICAgOiBQaGFzZXIuTWF0aC5DbGFtcChub3JtQW1wICogKDAuMyArIHBlYWsgKiAwLjcyKSArIGRhbmNlICogbm9ybUFtcCwgMC4wNiwgMC45OCk7XG4gICAgICB0aGlzLmVxTGV2ZWxzW2ldID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuZXFMZXZlbHNbaV0sIHRhcmdldEJhciwgTWF0aC5taW4oMSwgZHQgKiAxMikpO1xuICAgIH1cblxuICAgIGNvbnN0IHRhcmdldFZ1UGl0Y2ggPSBpc1NpbGVudCA/IDAuMDUgOiBQaGFzZXIuTWF0aC5DbGFtcCgwLjE1ICsgbm9ybUZyZXEgKiAwLjc1ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogOCkgKiAwLjAzLCAwLjA1LCAwLjk2KTtcbiAgICBjb25zdCB0YXJnZXRWdUFtcCA9IGlzU2lsZW50ID8gMC4wNCA6IFBoYXNlci5NYXRoLkNsYW1wKG5vcm1BbXAgKiAwLjkyICsgTWF0aC5jb3ModGhpcy5zaW1UaW1lICogMTEpICogMC4wMzUsIDAuMDQsIDAuOTcpO1xuICAgIHRoaXMudnVQaXRjaE5lZWRsZSA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnZ1UGl0Y2hOZWVkbGUsIHRhcmdldFZ1UGl0Y2gsIE1hdGgubWluKDEsIGR0ICogMTApKTtcbiAgICB0aGlzLnZ1QW1wTmVlZGxlID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMudnVBbXBOZWVkbGUsIHRhcmdldFZ1QW1wLCBNYXRoLm1pbigxLCBkdCAqIDEwKSk7XG5cbiAgICAvLyBVcGRhdGUgRm9sZXkgQXJ0aXN0IGV4cHJlc3Npb24gZnJhbWUgJiBzdWJ0bGUgaGVhZC1ib2JcbiAgICBsZXQgZGVzaXJlZEZyYW1lID0gMDtcbiAgICBpZiAodGhpcy5nbGl0Y2hUaW1lciA+IDApIHtcbiAgICAgIGRlc2lyZWRGcmFtZSA9IDM7IC8vIFN0YXJ0bGVkIHdpbmNpbmcgZnJvbSBzdGF0aWMgbm9pc2UhXG4gICAgfSBlbHNlIGlmICh0aGlzLmNlbGVicmF0ZVRpbWVyID4gMCB8fCB0aGlzLnNjcmVlbiA9PT0gJ2xldmVsX2NvbXBsZXRlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgZGVzaXJlZEZyYW1lID0gMjsgLy8gQ2VsZWJyYXRpbmcgdGh1bWJzLXVwIVxuICAgIH0gZWxzZSBpZiAodGhpcy5tYXRjaFBlcmNlbnQgPj0gNzggJiYgdGhpcy5wbGF5ZXJNZWRpdW0gIT09ICd2YWN1dW0nKSB7XG4gICAgICBkZXNpcmVkRnJhbWUgPSAxOyAvLyBIYXBweSBub2RkaW5nIGdyb292ZSFcbiAgICB9XG4gICAgdGhpcy5hcnRpc3RTcHJpdGUuc2V0RnJhbWUoZGVzaXJlZEZyYW1lKTtcbiAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAoZGVzaXJlZEZyYW1lID09PSAxID8gNS41IDogMi4yKSkgKiAoZGVzaXJlZEZyYW1lID09PSAxID8gMy41IDogMS41KTtcbiAgICB0aGlzLmFydGlzdFNwcml0ZS5zZXRZKHRoaXMubGF5b3V0LmFydGlzdFkgKyBib2IpO1xuXG4gICAgLy8gUmVuZGVyIGFsbCBkeW5hbWljIGxheWVyc1xuICAgIHRoaXMucmVuZGVyUmFpbigpO1xuICAgIHRoaXMucmVuZGVyRHluYW1pY0NvbnNvbGUob2RkRWNob0FjdGl2ZSk7XG4gICAgdGhpcy5yZW5kZXJHbGl0Y2hPdmVybGF5KCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJhaW4oKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucmFpbkdmeDtcbiAgICBjb25zdCB3ciA9IHRoaXMubGF5b3V0LndpbmRvd1JlY3Q7XG4gICAgZy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLnJhaW5Ecm9wcykge1xuICAgICAgY29uc3QgeDEgPSB3ci54ICsgZC54ICogd3IudztcbiAgICAgIGNvbnN0IHkxID0gd3IueSArIGQueSAqIHdyLmg7XG4gICAgICBjb25zdCB4MiA9IHgxIC0gZC5sZW4gKiAwLjIyO1xuICAgICAgY29uc3QgeTIgPSB5MSArIGQubGVuO1xuICAgICAgZy5saW5lU3R5bGUoMS40LCAweDlmZDlmZiwgZC5hbHBoYSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgxLCB5MSwgeDIsIHkyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckR5bmFtaWNDb25zb2xlKG9kZEVjaG9BY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5keW5hbWljR2Z4O1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIDEuIERhbmNpbmcgRXF1YWxpemVyIEJhcnNcbiAgICBjb25zdCBlcSA9IEwuZXFSZWN0O1xuICAgIGNvbnN0IGJhckNvdW50ID0gdGhpcy5lcUxldmVscy5sZW5ndGg7XG4gICAgY29uc3QgZXFQYWQgPSA2O1xuICAgIGNvbnN0IGVxVG9wID0gZXEueSArIChMLmNvbXBhY3QgPyAxOCA6IDIyKTtcbiAgICBjb25zdCBlcUggPSBlcS5oIC0gKEwuY29tcGFjdCA/IDI0IDogMzApO1xuICAgIGNvbnN0IGJhckdhcCA9IDM7XG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWF4KDQsIChlcS53IC0gZXFQYWQgKiAyIC0gYmFyR2FwICogKGJhckNvdW50IC0gMSkpIC8gYmFyQ291bnQpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBiYXJDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCB2YWwgPSB0aGlzLmVxTGV2ZWxzW2ldO1xuICAgICAgY29uc3QgYmggPSBNYXRoLm1heCg0LCBlcUggKiB2YWwpO1xuICAgICAgY29uc3QgYnggPSBlcS54ICsgZXFQYWQgKyBpICogKGJhclcgKyBiYXJHYXApO1xuICAgICAgY29uc3QgYnkgPSBlcVRvcCArIGVxSCAtIGJoO1xuICAgICAgY29uc3QgY29sb3IgPSB2YWwgPiAwLjc4ID8gMHhmZjVlOWMgOiB2YWwgPiAwLjQ1ID8gMHhmZmI4NGQgOiAweDM4ZThmZjtcbiAgICAgIGcuZmlsbFN0eWxlKGNvbG9yLCAwLjkpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoYngsIGJ5LCBiYXJXLCBiaCwgMik7XG4gICAgfVxuXG4gICAgLy8gMi4gRHVhbC1UcmFjZSBPc2NpbGxvc2NvcGVcbiAgICBjb25zdCBzYyA9IEwuc2NvcGVSZWN0O1xuICAgIGNvbnN0IHdhdmVUb3AgPSBzYy55ICsgKEwuY29tcGFjdCA/IDM2IDogNDYpO1xuICAgIGNvbnN0IHdhdmVIID0gc2MuaCAtIChMLmNvbXBhY3QgPyA0MiA6IDU0KTtcbiAgICBjb25zdCBtaWRZID0gd2F2ZVRvcCArIHdhdmVIICogMC41O1xuICAgIGNvbnN0IG1heEFtcFB4ID0gd2F2ZUggKiAwLjQ0O1xuXG4gICAgLy8gU3VidGxlIG9zY2lsbG9zY29wZSBncmlkXG4gICAgZy5saW5lU3R5bGUoMSwgMHgxNjMxNGEsIDAuNTUpO1xuICAgIGNvbnN0IGdyaWRDb2xzID0gODtcbiAgICBmb3IgKGxldCBjID0gMTsgYyA8IGdyaWRDb2xzOyBjKyspIHtcbiAgICAgIGNvbnN0IGd4ID0gc2MueCArIChzYy53ICogYykgLyBncmlkQ29scztcbiAgICAgIGcubGluZUJldHdlZW4oZ3gsIHdhdmVUb3AsIGd4LCB3YXZlVG9wICsgd2F2ZUgpO1xuICAgIH1cbiAgICBnLmxpbmVTdHlsZSgxLCAweDIyNGM2ZSwgMC43KTtcbiAgICBnLmxpbmVCZXR3ZWVuKHNjLnggKyA4LCBtaWRZLCBzYy54ICsgc2MudyAtIDgsIG1pZFkpO1xuXG4gICAgLy8gT2RkIEVjaG8gcmh5dGhtaWMgcmlwcGxlIGRpc3RvcnRpb24gb24gb3NjaWxsb3Njb3BlXG4gICAgaWYgKG9kZEVjaG9BY3RpdmUpIHtcbiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgMzsgcisrKSB7XG4gICAgICAgIGNvbnN0IHByb2cgPSAodGhpcy5yaXBwbGVUaW1lciAqIDAuNzUgKyByICogMC4zMykgJSAxO1xuICAgICAgICBjb25zdCByYWQgPSAxOCArIHByb2cgKiAoc2MudyAqIDAuNDIpO1xuICAgICAgICBjb25zdCBhbHBoYSA9ICgxIC0gcHJvZykgKiAwLjMyO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweGZmNWVjNCwgYWxwaGEpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShzYy54ICsgc2MudyAqIDAuNSwgbWlkWSwgcmFkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBzdGVwcyA9IDk2O1xuICAgIGNvbnN0IHdhdmVMZWZ0ID0gc2MueCArIDEwO1xuICAgIGNvbnN0IHdhdmVXaWR0aCA9IHNjLncgLSAyMDtcblxuICAgIC8vIFRhcmdldCBXYXZlZm9ybSAod2FybSBhbWJlci9nb2xkIGdsb3dpbmcgcmVmZXJlbmNlKVxuICAgIGNvbnN0IHRhcmdldEN5Y2xlcyA9IDEuNCArICgobHZsLnRhcmdldEZyZXEgLSBNSU5fRlJFUSkgLyAoTUFYX0ZSRVEgLSBNSU5fRlJFUSkpICogNi41O1xuICAgIGNvbnN0IHRhcmdldEFtcFB4ID0gKGx2bC50YXJnZXRBbXAgLyAxMDApICogbWF4QW1wUHg7XG4gICAgY29uc3QgdGFyZ2V0QWxwaGEgPSB0aGlzLnRhcmdldFNhbXBsZUZsYXNoID4gMCA/IDAuOTUgOiAwLjY1O1xuXG4gICAgZy5saW5lU3R5bGUodGhpcy50YXJnZXRTYW1wbGVGbGFzaCA+IDAgPyA0LjUgOiAzLjAsIDB4ZmZiODRkLCB0YXJnZXRBbHBoYSAqIDAuMzIpO1xuICAgIHRoaXMudHJhY2VXYXZlKGcsIHdhdmVMZWZ0LCB3YXZlV2lkdGgsIG1pZFksIHRhcmdldEN5Y2xlcywgdGFyZ2V0QW1wUHgsIGx2bC5oYXJtb25pYzIsIGx2bC5oYXJtb25pYzMsIHRoaXMudGFyZ2V0V2F2ZVBoYXNlLCBzdGVwcywgMCk7XG4gICAgZy5saW5lU3R5bGUoMi4yLCAweGZmY2I2YiwgdGFyZ2V0QWxwaGEpO1xuICAgIHRoaXMudHJhY2VXYXZlKGcsIHdhdmVMZWZ0LCB3YXZlV2lkdGgsIG1pZFksIHRhcmdldEN5Y2xlcywgdGFyZ2V0QW1wUHgsIGx2bC5oYXJtb25pYzIsIGx2bC5oYXJtb25pYzMsIHRoaXMudGFyZ2V0V2F2ZVBoYXNlLCBzdGVwcywgMCk7XG5cbiAgICAvLyBQbGF5ZXIgV2F2ZWZvcm0gKG5lb24gY3lhbiwgb3IgcmVkIGZsYXRsaW5lIGluIFZhY3V1bSEpXG4gICAgaWYgKHRoaXMucGxheWVyTWVkaXVtID09PSAndmFjdXVtJykge1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweGZmNGQ2ZCwgMC45KTtcbiAgICAgIGcubGluZUJldHdlZW4od2F2ZUxlZnQsIG1pZFksIHdhdmVMZWZ0ICsgd2F2ZVdpZHRoLCBtaWRZKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcGxheWVyQ3ljbGVzID0gMS40ICsgKCh0aGlzLnBsYXllckZyZXEgLSBNSU5fRlJFUSkgLyAoTUFYX0ZSRVEgLSBNSU5fRlJFUSkpICogNi41O1xuICAgICAgY29uc3QgcGxheWVyQW1wUHggPSAodGhpcy5wbGF5ZXJBbXAgLyAxMDApICogbWF4QW1wUHg7XG4gICAgICBjb25zdCB3b2JibGUgPSBvZGRFY2hvQWN0aXZlID8gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMTEpICogNS41IDogMDtcbiAgICAgIGNvbnN0IHdhdmVDb2xvciA9IHRoaXMubWF0Y2hQZXJjZW50ID49IDg4ID8gMHg1MmZmYjggOiBNRURJVU1TW3RoaXMucGxheWVyTWVkaXVtXS5jb2xvckhleDtcblxuICAgICAgZy5saW5lU3R5bGUoNS41LCB3YXZlQ29sb3IsIDAuMjQpO1xuICAgICAgdGhpcy50cmFjZVdhdmUoZywgd2F2ZUxlZnQsIHdhdmVXaWR0aCwgbWlkWSwgcGxheWVyQ3ljbGVzLCBwbGF5ZXJBbXBQeCwgbHZsLmhhcm1vbmljMiwgbHZsLmhhcm1vbmljMywgdGhpcy53YXZlUGhhc2UsIHN0ZXBzLCB3b2JibGUpO1xuICAgICAgZy5saW5lU3R5bGUoMi42LCB3YXZlQ29sb3IsIDAuOTgpO1xuICAgICAgdGhpcy50cmFjZVdhdmUoZywgd2F2ZUxlZnQsIHdhdmVXaWR0aCwgbWlkWSwgcGxheWVyQ3ljbGVzLCBwbGF5ZXJBbXBQeCwgbHZsLmhhcm1vbmljMiwgbHZsLmhhcm1vbmljMywgdGhpcy53YXZlUGhhc2UsIHN0ZXBzLCB3b2JibGUpO1xuICAgIH1cblxuICAgIC8vIDMuIER1YWwgQW5hbG9nIFZVIE1ldGVyc1xuICAgIHRoaXMuZHJhd1Z1TWV0ZXIoZywgTC52dVJlY3QueCArIDYsIEwudnVSZWN0LnkgKyA2LCBMLnZ1UmVjdC53IC0gMTIsIEwudnVSZWN0LmggKiAwLjQ0LCB0aGlzLnZ1UGl0Y2hOZWVkbGUpO1xuICAgIHRoaXMuZHJhd1Z1TWV0ZXIoZywgTC52dVJlY3QueCArIDYsIEwudnVSZWN0LnkgKyBMLnZ1UmVjdC5oICogMC41MSwgTC52dVJlY3QudyAtIDEyLCBMLnZ1UmVjdC5oICogMC40MywgdGhpcy52dUFtcE5lZWRsZSk7XG5cbiAgICAvLyA0LiBBY291c3RpYyBNZWRpdW0gQ2hhbWJlciBUdWJlIFB1bHNlc1xuICAgIGNvbnN0IHRiID0gTC50dWJlUmVjdDtcbiAgICBjb25zdCBsYW5lU3RhcnRYID0gdGIueCArIChMLmNvbXBhY3QgPyAxOTAgOiAyNzIpO1xuICAgIGNvbnN0IGxhbmVFbmRYID0gdGIueCArIHRiLncgLSAxNDtcbiAgICBjb25zdCBsYW5lVyA9IE1hdGgubWF4KDgwLCBsYW5lRW5kWCAtIGxhbmVTdGFydFgpO1xuICAgIGNvbnN0IHRvcExhbmVZID0gdGIueSArIHRiLmggKiAwLjI3O1xuICAgIGNvbnN0IGJvdExhbmVZID0gdGIueSArIHRiLmggKiAwLjc0O1xuXG4gICAgLy8gQ2hhbWJlciBjb25kdWl0IGdsYXNzIHRyYWNrc1xuICAgIGcuZmlsbFN0eWxlKDB4MGYxYzMwLCAwLjkpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGxhbmVTdGFydFgsIHRvcExhbmVZIC0gNywgbGFuZVcsIDE0LCA3KTtcbiAgICBnLmZpbGxTdHlsZSh0aGlzLnBsYXllck1lZGl1bSA9PT0gJ3ZhY3V1bScgPyAweDI2MGMxNCA6IDB4MGYxYzMwLCAwLjkpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGxhbmVTdGFydFgsIGJvdExhbmVZIC0gNywgbGFuZVcsIDE0LCA3KTtcblxuICAgIC8vIFRhcmdldCBwdWxzZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy50YXJnZXRQdWxzZXMpIHtcbiAgICAgIGNvbnN0IHB4ID0gbGFuZVN0YXJ0WCArIHAudCAqIGxhbmVXO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmI4NGQsIDAuMjgpO1xuICAgICAgZy5maWxsQ2lyY2xlKHB4LCB0b3BMYW5lWSwgMTApO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmUyOTksIDAuOTgpO1xuICAgICAgZy5maWxsQ2lyY2xlKHB4LCB0b3BMYW5lWSwgNSk7XG4gICAgfVxuXG4gICAgLy8gUGxheWVyIHB1bHNlc1xuICAgIGlmICh0aGlzLnBsYXllck1lZGl1bSA9PT0gJ3ZhY3V1bScpIHtcbiAgICAgIC8vIFJlZCB2YWN1dW0gYmFycmllciB3YWxsIGJsb2NraW5nIHdhdmUgcHJvcGFnYXRpb25cbiAgICAgIGNvbnN0IHdhbGxYID0gbGFuZVN0YXJ0WCArIDI2O1xuICAgICAgZy5saW5lU3R5bGUoMywgMHhmZjRkNmQsIDAuOTUpO1xuICAgICAgZy5saW5lQmV0d2Vlbih3YWxsWCwgYm90TGFuZVkgLSA5LCB3YWxsWCwgYm90TGFuZVkgKyA5KTtcbiAgICAgIGNvbnN0IHB1bHNlQWxwaGEgPSAwLjQgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxMCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmNGQ2ZCwgcHVsc2VBbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUobGFuZVN0YXJ0WCArIDEyLCBib3RMYW5lWSwgNC41KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgbWVkQ29sb3IgPSBNRURJVU1TW3RoaXMucGxheWVyTWVkaXVtXS5jb2xvckhleDtcbiAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBsYXllclB1bHNlcykge1xuICAgICAgICBjb25zdCBweCA9IGxhbmVTdGFydFggKyBwLnQgKiBsYW5lVztcbiAgICAgICAgLy8gU3BlZWQgdHJhaWwgKGxvbmdlc3QgZm9yIFN0ZWVsISlcbiAgICAgICAgY29uc3QgdHJhaWxMZW4gPSB0aGlzLnBsYXllck1lZGl1bSA9PT0gJ3N0ZWVsJyA/IDMyIDogdGhpcy5wbGF5ZXJNZWRpdW0gPT09ICd3YXRlcicgPyAxNiA6IDg7XG4gICAgICAgIGcubGluZVN0eWxlKDQsIG1lZENvbG9yLCAwLjQ1KTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihNYXRoLm1heChsYW5lU3RhcnRYLCBweCAtIHRyYWlsTGVuKSwgYm90TGFuZVksIHB4LCBib3RMYW5lWSk7XG4gICAgICAgIGcuZmlsbFN0eWxlKG1lZENvbG9yLCAwLjMpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocHgsIGJvdExhbmVZLCAxMCk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHB4LCBib3RMYW5lWSwgNC41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBGcmVxdWVuY3kgJiBBbXBsaXR1ZGUgU2xpZGVyc1xuICAgIHRoaXMuZHJhd1NsaWRlcihcbiAgICAgIGcsXG4gICAgICBMLmZyZXFTbGlkZXJSZWN0LFxuICAgICAgKHRoaXMucGxheWVyRnJlcSAtIE1JTl9GUkVRKSAvIChNQVhfRlJFUSAtIE1JTl9GUkVRKSxcbiAgICAgIDB4MzhlOGZmLFxuICAgICAgdGhpcy5hY3RpdmVEcmFnID09PSAnZnJlcScsXG4gICAgKTtcbiAgICB0aGlzLmRyYXdTbGlkZXIoXG4gICAgICBnLFxuICAgICAgTC5hbXBTbGlkZXJSZWN0LFxuICAgICAgKHRoaXMucGxheWVyQW1wIC0gTUlOX0FNUCkgLyAoTUFYX0FNUCAtIE1JTl9BTVApLFxuICAgICAgMHhmZmI4NGQsXG4gICAgICB0aGlzLmFjdGl2ZURyYWcgPT09ICdhbXAnLFxuICAgICk7XG5cbiAgICAvLyA2LiBNZWRpdW0gU2VsZWN0b3IgUGFkc1xuICAgIGZvciAoY29uc3QgaWQgb2YgTUVESVVNX09SREVSKSB7XG4gICAgICBjb25zdCByID0gTC5tZWRpdW1SZWN0c1tpZF07XG4gICAgICBjb25zdCBjZmcgPSBNRURJVU1TW2lkXTtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gdGhpcy5wbGF5ZXJNZWRpdW0gPT09IGlkO1xuICAgICAgZy5maWxsU3R5bGUoc2VsZWN0ZWQgPyBjZmcuY29sb3JIZXggOiAweDE2MWYzMywgc2VsZWN0ZWQgPyAwLjI0IDogMC45NSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChyLngsIHIueSwgci53LCByLmgsIDgpO1xuICAgICAgZy5saW5lU3R5bGUoc2VsZWN0ZWQgPyAyLjUgOiAxLjUsIGNmZy5jb2xvckhleCwgc2VsZWN0ZWQgPyAxIDogMC40KTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3Qoci54LCByLnksIHIudywgci5oLCA4KTtcbiAgICB9XG5cbiAgICAvLyA3LiBBY3Rpb24gQnV0dG9uc1xuICAgIC8vIEhlYXIgVGFyZ2V0XG4gICAgZy5maWxsU3R5bGUodGhpcy50YXJnZXRTYW1wbGVGbGFzaCA+IDAgPyAweGZmYjg0ZCA6IDB4MjYxZjE4LCB0aGlzLnRhcmdldFNhbXBsZUZsYXNoID4gMCA/IDAuMzggOiAwLjk1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChMLmhlYXJCdG5SZWN0LngsIEwuaGVhckJ0blJlY3QueSwgTC5oZWFyQnRuUmVjdC53LCBMLmhlYXJCdG5SZWN0LmgsIDgpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4ZmZiODRkLCAwLjkpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoTC5oZWFyQnRuUmVjdC54LCBMLmhlYXJCdG5SZWN0LnksIEwuaGVhckJ0blJlY3QudywgTC5oZWFyQnRuUmVjdC5oLCA4KTtcblxuICAgIC8vIE1vbml0b3IgT24vT2ZmXG4gICAgZy5maWxsU3R5bGUodGhpcy5tb25pdG9yT24gPyAweDEwMjgzNiA6IDB4MTgxZDI5LCAwLjk1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChMLm1vbkJ0blJlY3QueCwgTC5tb25CdG5SZWN0LnksIEwubW9uQnRuUmVjdC53LCBMLm1vbkJ0blJlY3QuaCwgOCk7XG4gICAgZy5saW5lU3R5bGUoMS44LCB0aGlzLm1vbml0b3JPbiA/IDB4MzhlOGZmIDogMHg1YzZmOGMsIDAuODUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoTC5tb25CdG5SZWN0LngsIEwubW9uQnRuUmVjdC55LCBMLm1vbkJ0blJlY3QudywgTC5tb25CdG5SZWN0LmgsIDgpO1xuXG4gICAgLy8gTG9jayBJbiBwcmltYXJ5IENUQVxuICAgIGNvbnN0IHJlYWR5R2xvdyA9IHRoaXMubWF0Y2hQZXJjZW50ID49IDg4ICYmIHRoaXMucGxheWVyTWVkaXVtICE9PSAndmFjdXVtJztcbiAgICBnLmZpbGxTdHlsZShyZWFkeUdsb3cgPyAweDUyZmZiOCA6IDB4MzhlOGZmLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChMLmxvY2tCdG5SZWN0LngsIEwubG9ja0J0blJlY3QueSwgTC5sb2NrQnRuUmVjdC53LCBMLmxvY2tCdG5SZWN0LmgsIDgpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCByZWFkeUdsb3cgPyAwLjkgOiAwLjQ1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KEwubG9ja0J0blJlY3QueCwgTC5sb2NrQnRuUmVjdC55LCBMLmxvY2tCdG5SZWN0LncsIEwubG9ja0J0blJlY3QuaCwgOCk7XG4gIH1cblxuICBwcml2YXRlIHRyYWNlV2F2ZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgbGVmdDogbnVtYmVyLFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgbWlkWTogbnVtYmVyLFxuICAgIGN5Y2xlczogbnVtYmVyLFxuICAgIGFtcFB4OiBudW1iZXIsXG4gICAgaDI6IG51bWJlcixcbiAgICBoMzogbnVtYmVyLFxuICAgIHBoYXNlOiBudW1iZXIsXG4gICAgc3RlcHM6IG51bWJlcixcbiAgICB3b2JibGVQeDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICBjb25zdCB4ID0gbGVmdCArIHQgKiB3aWR0aDtcbiAgICAgIGNvbnN0IGFuZyA9IHQgKiBNYXRoLlBJICogMiAqIGN5Y2xlcyAtIHBoYXNlO1xuICAgICAgY29uc3QgcmF3ID0gTWF0aC5zaW4oYW5nKSArIGgyICogTWF0aC5zaW4oYW5nICogMikgKyBoMyAqIE1hdGguc2luKGFuZyAqIDMpO1xuICAgICAgY29uc3Qgbm9ybSA9IHJhdyAvICgxICsgaDIgKyBoMyk7XG4gICAgICBjb25zdCBkaXN0ID0gd29iYmxlUHggIT09IDAgPyBNYXRoLnNpbih0ICogMjIgKyB0aGlzLnNpbVRpbWUgKiAxOCkgKiB3b2JibGVQeCA6IDA7XG4gICAgICBjb25zdCB5ID0gbWlkWSAtIG5vcm0gKiBhbXBQeCArIGRpc3Q7XG4gICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGcubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Z1TWV0ZXIoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBsZXZlbDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICAvLyBXYXJtIGFtYmVyIGJhY2tsaXQgYW5hbG9nIGZhY2VcbiAgICBnLmZpbGxTdHlsZSgweDJiMWQxMCwgMC45NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgNik7XG4gICAgZy5saW5lU3R5bGUoMSwgMHhmZmI4NGQsIDAuNTUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgNik7XG5cbiAgICBjb25zdCBjeCA9IHggKyB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0geSArIGggKiAwLjg4O1xuICAgIGNvbnN0IHJhZCA9IE1hdGgubWluKHcgKiAwLjQyLCBoICogMC43Mik7XG5cbiAgICAvLyBTY2FsZSBhcmNcbiAgICBnLmxpbmVTdHlsZSgyLCAweGZmZDI3ZCwgMC42NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYyhjeCwgY3ksIHJhZCwgTWF0aC5QSSAqIDEuMTUsIE1hdGguUEkgKiAxLjg1LCBmYWxzZSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBSZWQgcGVhayB6b25lXG4gICAgZy5saW5lU3R5bGUoMi41LCAweGZmNGQ2ZCwgMC45KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcuYXJjKGN4LCBjeSwgcmFkLCBNYXRoLlBJICogMS42NSwgTWF0aC5QSSAqIDEuODUsIGZhbHNlKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIFN3aW5naW5nIG5lZWRsZVxuICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5QSSAqICgxLjE1ICsgUGhhc2VyLk1hdGguQ2xhbXAobGV2ZWwsIDAsIDEpICogMC43KTtcbiAgICBjb25zdCBueCA9IGN4ICsgTWF0aC5jb3MoYW5nbGUpICogKHJhZCAqIDAuOTIpO1xuICAgIGNvbnN0IG55ID0gY3kgKyBNYXRoLnNpbihhbmdsZSkgKiAocmFkICogMC45Mik7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhmZjVhNWEsIDEpO1xuICAgIGcubGluZUJldHdlZW4oY3gsIGN5LCBueCwgbnkpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmZjYjZiLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoY3gsIGN5LCAzLjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2xpZGVyKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICByOiBSZWN0LFxuICAgIG5vcm06IG51bWJlcixcbiAgICBjb2xvckhleDogbnVtYmVyLFxuICAgIGRyYWdnaW5nOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB0cmFja0wgPSByLnggKyAxNjtcbiAgICBjb25zdCB0cmFja1IgPSByLnggKyByLncgLSAxNjtcbiAgICBjb25zdCB0cmFja1kgPSByLnkgKyByLmggKiAwLjY4O1xuICAgIGNvbnN0IHRodW1iWCA9IHRyYWNrTCArIFBoYXNlci5NYXRoLkNsYW1wKG5vcm0sIDAsIDEpICogKHRyYWNrUiAtIHRyYWNrTCk7XG5cbiAgICAvLyBUcmFjayBncm9vdmVcbiAgICBnLmZpbGxTdHlsZSgweDA5MGUxYSwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QodHJhY2tMLCB0cmFja1kgLSA1LCB0cmFja1IgLSB0cmFja0wsIDEwLCA1KTtcblxuICAgIC8vIEFjdGl2ZSBmaWxsZWQgcG9ydGlvblxuICAgIGcuZmlsbFN0eWxlKGNvbG9ySGV4LCAwLjg1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0cmFja0wsIHRyYWNrWSAtIDUsIE1hdGgubWF4KDgsIHRodW1iWCAtIHRyYWNrTCksIDEwLCA1KTtcblxuICAgIC8vIFN0dWRpbyBmYWRlciB0aHVtYlxuICAgIGNvbnN0IHRodW1iVyA9IHRoaXMubGF5b3V0LmNvbXBhY3QgPyAyMiA6IDI2O1xuICAgIGNvbnN0IHRodW1iSCA9IHRoaXMubGF5b3V0LmNvbXBhY3QgPyAyNiA6IDMyO1xuICAgIGcuZmlsbFN0eWxlKGRyYWdnaW5nID8gMHhmZmZmZmYgOiAweGRjZWVmZiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QodGh1bWJYIC0gdGh1bWJXICogMC41LCB0cmFja1kgLSB0aHVtYkggKiAwLjUsIHRodW1iVywgdGh1bWJILCA2KTtcbiAgICBnLmxpbmVTdHlsZSgyLCBjb2xvckhleCwgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh0aHVtYlggLSB0aHVtYlcgKiAwLjUsIHRyYWNrWSAtIHRodW1iSCAqIDAuNSwgdGh1bWJXLCB0aHVtYkgsIDYpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4MTAxODI4LCAwLjkpO1xuICAgIGcubGluZUJldHdlZW4odGh1bWJYLCB0cmFja1kgLSB0aHVtYkggKiAwLjI4LCB0aHVtYlgsIHRyYWNrWSArIHRodW1iSCAqIDAuMjgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHbGl0Y2hPdmVybGF5KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdsaXRjaEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuZ2xpdGNoVGltZXIgPD0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGludGVuc2l0eSA9IHRoaXMuZ2xpdGNoVGltZXIgLyAwLjQ4O1xuICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjE0ICogaW50ZW5zaXR5KTtcbiAgICBnLmZpbGxSZWN0KDAsIDAsIEwudywgTC5oKTtcblxuICAgIC8vIEhvcml6b250YWwgd2hpdGUtbm9pc2Ugc3RhdGljIHNjYW5saW5lc1xuICAgIGNvbnN0IGJhcnMgPSAxODtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJhcnM7IGkrKykge1xuICAgICAgY29uc3QgeSA9IE1hdGgucmFuZG9tKCkgKiBMLmg7XG4gICAgICBjb25zdCBoID0gMyArIE1hdGgucmFuZG9tKCkgKiAxNDtcbiAgICAgIGNvbnN0IGNvbCA9IGkgJSAzID09PSAwID8gMHhmZjRkNmQgOiBpICUgMyA9PT0gMSA/IDB4MzhlOGZmIDogMHhmZmZmZmY7XG4gICAgICBnLmZpbGxTdHlsZShjb2wsICgwLjE4ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUpICogaW50ZW5zaXR5KTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgeSwgTC53LCBoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmdhbWVwYWRDb29sZG93biAtIGR0KTtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBheDAgPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgIGNvbnN0IGF4MSA9IHBhZC5heGVzWzFdID8/IDA7XG4gICAgaWYgKE1hdGguYWJzKGF4MCkgPiAwLjI1KSB7XG4gICAgICB0aGlzLnNldEZyZXF1ZW5jeSh0aGlzLnBsYXllckZyZXEgKyBheDAgKiAyMjAgKiBkdCk7XG4gICAgfVxuICAgIGlmIChNYXRoLmFicyhheDEpID4gMC4yNSkge1xuICAgICAgdGhpcy5zZXRBbXBsaXR1ZGUodGhpcy5wbGF5ZXJBbXAgLSBheDEgKiA0NSAqIGR0KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duIDw9IDApIHtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkge1xuICAgICAgICB0aGlzLnN1Ym1pdE1hdGNoKCk7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zNTtcbiAgICAgIH0gZWxzZSBpZiAocGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQpIHtcbiAgICAgICAgdGhpcy5zb3VuZEVuZ2luZS5wbGF5VGFyZ2V0U2FtcGxlKHRoaXMuZ2V0Q3VycmVudExldmVsKCkpO1xuICAgICAgICB0aGlzLnRhcmdldFNhbXBsZUZsYXNoID0gMS4yNTtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjQ1O1xuICAgICAgfSBlbHNlIGlmIChwYWQuYnV0dG9uc1s0XT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1s1XT8ucHJlc3NlZCkge1xuICAgICAgICBjb25zdCBpZHggPSBNRURJVU1fT1JERVIuaW5kZXhPZih0aGlzLnBsYXllck1lZGl1bSk7XG4gICAgICAgIGNvbnN0IGRpciA9IHBhZC5idXR0b25zWzVdPy5wcmVzc2VkID8gMSA6IC0xO1xuICAgICAgICB0aGlzLnNlbGVjdE1lZGl1bShNRURJVU1fT1JERVJbKGlkeCArIGRpciArIE1FRElVTV9PUkRFUi5sZW5ndGgpICUgTUVESVVNX09SREVSLmxlbmd0aF0pO1xuICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjg7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIGxldmVsOiBsdmwuaWQsXG4gICAgICB0b3RhbExldmVsczogTEVWRUxTLmxlbmd0aCxcbiAgICAgIHVubG9ja2VkQ291bnQ6IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRTYW1wbGVzLmxlbmd0aCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBmcmVxdWVuY3k6IHRoaXMucGxheWVyRnJlcSxcbiAgICAgICAgYW1wbGl0dWRlOiB0aGlzLnBsYXllckFtcCxcbiAgICAgICAgbWVkaXVtOiB0aGlzLnBsYXllck1lZGl1bSxcbiAgICAgICAgbW9uaXRvck9uOiB0aGlzLm1vbml0b3JPbixcbiAgICAgICAgbWF0Y2hQZXJjZW50OiB0aGlzLm1hdGNoUGVyY2VudCxcbiAgICAgICAgd3JvbmdBdHRlbXB0czogdGhpcy53cm9uZ0F0dGVtcHRzLFxuICAgICAgfSxcbiAgICAgIHRhcmdldDoge1xuICAgICAgICBuYW1lOiBsdmwubmFtZSxcbiAgICAgICAgZnJlcXVlbmN5OiBsdmwudGFyZ2V0RnJlcSxcbiAgICAgICAgYW1wbGl0dWRlOiBsdmwudGFyZ2V0QW1wLFxuICAgICAgICBtZWRpdW06IGx2bC50YXJnZXRNZWRpdW0sXG4gICAgICAgIGhpZGRlbk1lZGl1bTogbHZsLmhpZGRlbk1lZGl1bSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuc291bmRFbmdpbmUuc2V0QWN0aXZlUGxheWluZyhmYWxzZSk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICBpZiAoc2VsZi5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHNlbGYuc291bmRFbmdpbmUuc2V0QWN0aXZlUGxheWluZyh0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICBzZXRDb250cm9scyhmcmVxPzogbnVtYmVyLCBhbXA/OiBudW1iZXIsIG1lZGl1bT86IE1lZGl1bUlkKTogdm9pZCB7XG4gICAgICAgIGlmICh0eXBlb2YgZnJlcSA9PT0gJ251bWJlcicpIHNlbGYuc2V0RnJlcXVlbmN5KGZyZXEpO1xuICAgICAgICBpZiAodHlwZW9mIGFtcCA9PT0gJ251bWJlcicpIHNlbGYuc2V0QW1wbGl0dWRlKGFtcCk7XG4gICAgICAgIGlmIChtZWRpdW0pIHNlbGYuc2VsZWN0TWVkaXVtKG1lZGl1bSk7XG4gICAgICB9LFxuICAgICAgc3VibWl0TWF0Y2goKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc3VibWl0TWF0Y2goKTtcbiAgICAgIH0sXG4gICAgICBvcGVuTGlicmFyeShvcGVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgICAgIHNlbGYub3BlbkxpYnJhcnkob3Blbik7XG4gICAgICB9LFxuICAgICAgbmV4dExldmVsKCk6IHZvaWQge1xuICAgICAgICBzZWxmLmFkdmFuY2VOZXh0TGV2ZWwoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTGV2ZWxTcGVjLCBNZWRpdW1JZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kRW5naW5lIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgb3NjTWFpbjogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBvc2NIYXJtOiBPc2NpbGxhdG9yTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhhcm1HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1lZGl1bUZpbHRlcjogQmlxdWFkRmlsdGVyTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBsYXllckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdmlueWxHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHZpbnlsU291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBub2lzZUJ1ZmZlcjogQXVkaW9CdWZmZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGJnbUF1ZGlvOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIG1vbml0b3JPbiA9IHRydWU7XG4gIHByaXZhdGUgYWN0aXZlUGxheWluZyA9IGZhbHNlO1xuXG4gIHByaXZhdGUgY3VycmVudEZyZXEgPSAzMzA7XG4gIHByaXZhdGUgY3VycmVudEFtcCA9IDUwO1xuICBwcml2YXRlIGN1cnJlbnRNZWRpdW06IE1lZGl1bUlkID0gJ2Fpcic7XG4gIHByaXZhdGUgZnJlcVByb3hpbWl0eSA9IDA7IC8vIDAuLjEgY2xvc2VuZXNzIHRvIHRhcmdldCBmcmVxdWVuY3kgZm9yIGFuYWxvZyB2aW55bCBoaXNzXG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICAgIHRoaXMuYnVpbGRHcmFwaCgpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICB0aGlzLmN0eCA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdm9pZCB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIHRoaXMuc3RhcnRCZ20oKTtcbiAgICB0aGlzLnN5bmNMaXZlU3ludGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRHcmFwaCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG5cbiAgICB0aGlzLm1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHRoaXMubWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gdGhpcy5tdXRlZCA/IDAgOiAwLjg1O1xuICAgIHRoaXMubWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAvLyBNZWRpdW0gZmlsdGVyXG4gICAgdGhpcy5tZWRpdW1GaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgdGhpcy5tZWRpdW1GaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICB0aGlzLm1lZGl1bUZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSAzODAwO1xuICAgIHRoaXMubWVkaXVtRmlsdGVyLlEudmFsdWUgPSAwLjg7XG5cbiAgICB0aGlzLnBsYXllckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHRoaXMucGxheWVyR2Fpbi5nYWluLnZhbHVlID0gMC4wMDAxO1xuXG4gICAgdGhpcy5tZWRpdW1GaWx0ZXIuY29ubmVjdCh0aGlzLnBsYXllckdhaW4pO1xuICAgIHRoaXMucGxheWVyR2Fpbi5jb25uZWN0KHRoaXMubWFzdGVyR2Fpbik7XG5cbiAgICAvLyBNYWluIG9zY2lsbGF0b3JcbiAgICB0aGlzLm9zY01haW4gPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIHRoaXMub3NjTWFpbi50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICB0aGlzLm9zY01haW4uZnJlcXVlbmN5LnZhbHVlID0gdGhpcy5jdXJyZW50RnJlcTtcbiAgICB0aGlzLm9zY01haW4uY29ubmVjdCh0aGlzLm1lZGl1bUZpbHRlcik7XG4gICAgdGhpcy5vc2NNYWluLnN0YXJ0KCk7XG5cbiAgICAvLyBIYXJtb25pYyBvdmVydG9uZSBvc2NpbGxhdG9yXG4gICAgdGhpcy5vc2NIYXJtID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICB0aGlzLm9zY0hhcm0udHlwZSA9ICdzaW5lJztcbiAgICB0aGlzLm9zY0hhcm0uZnJlcXVlbmN5LnZhbHVlID0gdGhpcy5jdXJyZW50RnJlcSAqIDI7XG4gICAgdGhpcy5oYXJtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgdGhpcy5oYXJtR2Fpbi5nYWluLnZhbHVlID0gMC4yMjtcbiAgICB0aGlzLm9zY0hhcm0uY29ubmVjdCh0aGlzLmhhcm1HYWluKTtcbiAgICB0aGlzLmhhcm1HYWluLmNvbm5lY3QodGhpcy5tZWRpdW1GaWx0ZXIpO1xuICAgIHRoaXMub3NjSGFybS5zdGFydCgpO1xuXG4gICAgLy8gU2hhcmVkIHdoaXRlIG5vaXNlIGJ1ZmZlciAoMS41cylcbiAgICBjb25zdCBzYW1wbGVSYXRlID0gY3R4LnNhbXBsZVJhdGU7XG4gICAgY29uc3Qgbm9pc2VMZW4gPSBNYXRoLmZsb29yKHNhbXBsZVJhdGUgKiAxLjUpO1xuICAgIHRoaXMubm9pc2VCdWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIG5vaXNlTGVuLCBzYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gdGhpcy5ub2lzZUJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG5vaXNlTGVuOyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSBNYXRoLnJhbmRvbSgpICogMiAtIDE7XG4gICAgfVxuXG4gICAgLy8gV2FybSBhbmFsb2cgdmlueWwgaGlzcyArIGdlbnRsZSBjcmFja2xlIGJ1ZmZlciAoM3Mgc2VhbWxlc3MgbG9vcClcbiAgICBjb25zdCB2aW55bExlbiA9IE1hdGguZmxvb3Ioc2FtcGxlUmF0ZSAqIDMuMCk7XG4gICAgY29uc3QgdmlueWxCdWYgPSBjdHguY3JlYXRlQnVmZmVyKDEsIHZpbnlsTGVuLCBzYW1wbGVSYXRlKTtcbiAgICBjb25zdCB2RGF0YSA9IHZpbnlsQnVmLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGxldCBiMCA9IDA7XG4gICAgbGV0IGIxID0gMDtcbiAgICBsZXQgYjIgPSAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdmlueWxMZW47IGkrKykge1xuICAgICAgY29uc3Qgd2hpdGUgPSBNYXRoLnJhbmRvbSgpICogMiAtIDE7XG4gICAgICBiMCA9IDAuOTk3ICogYjAgKyB3aGl0ZSAqIDAuMDI5O1xuICAgICAgYjEgPSAwLjk4NSAqIGIxICsgd2hpdGUgKiAwLjAzMjtcbiAgICAgIGIyID0gMC45NTAgKiBiMiArIHdoaXRlICogMC4wNDg7XG4gICAgICBsZXQgc2FtcGxlID0gKGIwICsgYjEgKyBiMiArIHdoaXRlICogMC4wMTUpICogMC4zNTtcbiAgICAgIC8vIFNwYXJzZSBzb2Z0IHZpbnlsIGNyYWNrbGUgcG9wc1xuICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjAwMDU1KSB7XG4gICAgICAgIHNhbXBsZSArPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIDAuNjU7XG4gICAgICB9XG4gICAgICB2RGF0YVtpXSA9IHNhbXBsZTtcbiAgICB9XG5cbiAgICBjb25zdCB2aW55bEZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICB2aW55bEZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICB2aW55bEZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSAxODUwO1xuICAgIHZpbnlsRmlsdGVyLlEudmFsdWUgPSAwLjc7XG5cbiAgICB0aGlzLnZpbnlsR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgdGhpcy52aW55bEdhaW4uZ2Fpbi52YWx1ZSA9IDAuMDAwMTtcblxuICAgIHRoaXMudmlueWxTb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgdGhpcy52aW55bFNvdXJjZS5idWZmZXIgPSB2aW55bEJ1ZjtcbiAgICB0aGlzLnZpbnlsU291cmNlLmxvb3AgPSB0cnVlO1xuICAgIHRoaXMudmlueWxTb3VyY2UuY29ubmVjdCh2aW55bEZpbHRlcik7XG4gICAgdmlueWxGaWx0ZXIuY29ubmVjdCh0aGlzLnZpbnlsR2Fpbik7XG4gICAgdGhpcy52aW55bEdhaW4uY29ubmVjdCh0aGlzLm1hc3RlckdhaW4pO1xuICAgIHRoaXMudmlueWxTb3VyY2Uuc3RhcnQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtU3RhcnRlZCkgcmV0dXJuO1xuICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vc3R1ZGlvX2xvZmlfcmFpbi5tcDMnKTtcbiAgICAgIGF1ZGlvLmxvb3AgPSB0cnVlO1xuICAgICAgYXVkaW8udm9sdW1lID0gdGhpcy5tdXRlZCA/IDAgOiAwLjI7XG4gICAgICB0aGlzLmJnbUF1ZGlvID0gYXVkaW87XG4gICAgICB2b2lkIGF1ZGlvLnBsYXkoKS5jYXRjaCgoKSA9PiB7XG4gICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IGZhbHNlO1xuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMubWFzdGVyR2FpbiAmJiB0aGlzLmN0eCkge1xuICAgICAgdGhpcy5tYXN0ZXJHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKG11dGVkID8gMCA6IDAuODUsIHRoaXMuY3R4LmN1cnJlbnRUaW1lLCAwLjAzKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYmdtQXVkaW8pIHtcbiAgICAgIHRoaXMuYmdtQXVkaW8udm9sdW1lID0gbXV0ZWQgPyAwIDogdGhpcy5hY3RpdmVQbGF5aW5nICYmIHRoaXMubW9uaXRvck9uID8gMC4xNCA6IDAuMjI7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgc2V0QWN0aXZlUGxheWluZyhhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZVBsYXlpbmcgPSBhY3RpdmU7XG4gICAgaWYgKHRoaXMuYmdtQXVkaW8gJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgIHRoaXMuYmdtQXVkaW8udm9sdW1lID0gYWN0aXZlICYmIHRoaXMubW9uaXRvck9uID8gMC4xNCA6IDAuMjI7XG4gICAgfVxuICAgIHRoaXMuc3luY0xpdmVTeW50aCgpO1xuICB9XG5cbiAgcHVibGljIHNldE1vbml0b3JPbihvbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubW9uaXRvck9uID0gb247XG4gICAgaWYgKHRoaXMuYmdtQXVkaW8gJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgIHRoaXMuYmdtQXVkaW8udm9sdW1lID0gdGhpcy5hY3RpdmVQbGF5aW5nICYmIG9uID8gMC4xNCA6IDAuMjI7XG4gICAgfVxuICAgIHRoaXMuc3luY0xpdmVTeW50aCgpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVN5bnRoKGZyZXE6IG51bWJlciwgYW1wOiBudW1iZXIsIG1lZGl1bTogTWVkaXVtSWQsIGZyZXFQcm94aW1pdHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudEZyZXEgPSBmcmVxO1xuICAgIHRoaXMuY3VycmVudEFtcCA9IGFtcDtcbiAgICB0aGlzLmN1cnJlbnRNZWRpdW0gPSBtZWRpdW07XG4gICAgdGhpcy5mcmVxUHJveGltaXR5ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgZnJlcVByb3hpbWl0eSkpO1xuICAgIHRoaXMuc3luY0xpdmVTeW50aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jTGl2ZVN5bnRoKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHggfHwgIXRoaXMub3NjTWFpbiB8fCAhdGhpcy5vc2NIYXJtIHx8ICF0aGlzLmhhcm1HYWluIHx8ICF0aGlzLm1lZGl1bUZpbHRlciB8fCAhdGhpcy5wbGF5ZXJHYWluIHx8ICF0aGlzLnZpbnlsR2Fpbikge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBpc0F1ZGlibGUgPSB0aGlzLnVubG9ja2VkICYmICF0aGlzLm11dGVkICYmIHRoaXMuYWN0aXZlUGxheWluZyAmJiB0aGlzLm1vbml0b3JPbiAmJiB0aGlzLmN1cnJlbnRNZWRpdW0gIT09ICd2YWN1dW0nO1xuXG4gICAgLy8gUGl0Y2ggKEZyZXF1ZW5jeSlcbiAgICB0aGlzLm9zY01haW4uZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSh0aGlzLmN1cnJlbnRGcmVxLCBub3csIDAuMDI1KTtcblxuICAgIC8vIE1lZGl1bSB0aW1icmUgc2hhcGluZ1xuICAgIGlmICh0aGlzLmN1cnJlbnRNZWRpdW0gPT09ICdzdGVlbCcpIHtcbiAgICAgIHRoaXMub3NjTWFpbi50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIHRoaXMub3NjSGFybS5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKHRoaXMuY3VycmVudEZyZXEgKiAyLjc2LCBub3csIDAuMDI1KTtcbiAgICAgIHRoaXMuaGFybUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMC4yOCwgbm93LCAwLjAzKTtcbiAgICAgIHRoaXMubWVkaXVtRmlsdGVyLnR5cGUgPSAnaGlnaHNoZWxmJztcbiAgICAgIHRoaXMubWVkaXVtRmlsdGVyLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUoMTQwMCwgbm93LCAwLjA0KTtcbiAgICAgIHRoaXMubWVkaXVtRmlsdGVyLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDYsIG5vdywgMC4wNCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmN1cnJlbnRNZWRpdW0gPT09ICd3YXRlcicpIHtcbiAgICAgIHRoaXMub3NjTWFpbi50eXBlID0gJ3NpbmUnO1xuICAgICAgdGhpcy5vc2NIYXJtLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUodGhpcy5jdXJyZW50RnJlcSAqIDIuMCwgbm93LCAwLjAyNSk7XG4gICAgICB0aGlzLmhhcm1HYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAuMTgsIG5vdywgMC4wMyk7XG4gICAgICB0aGlzLm1lZGl1bUZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgdGhpcy5tZWRpdW1GaWx0ZXIuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSg4ODAsIG5vdywgMC4wNCk7XG4gICAgICB0aGlzLm1lZGl1bUZpbHRlci5RLnNldFRhcmdldEF0VGltZSgzLjAsIG5vdywgMC4wNCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEFpciAob3IgdmFjdXVtIGJlZm9yZSBnYWluIGN1dClcbiAgICAgIHRoaXMub3NjTWFpbi50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIHRoaXMub3NjSGFybS5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKHRoaXMuY3VycmVudEZyZXEgKiAyLjAsIG5vdywgMC4wMjUpO1xuICAgICAgdGhpcy5oYXJtR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSgwLjIsIG5vdywgMC4wMyk7XG4gICAgICB0aGlzLm1lZGl1bUZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgdGhpcy5tZWRpdW1GaWx0ZXIuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSgzNjAwLCBub3csIDAuMDQpO1xuICAgICAgdGhpcy5tZWRpdW1GaWx0ZXIuUS5zZXRUYXJnZXRBdFRpbWUoMC44LCBub3csIDAuMDQpO1xuICAgIH1cblxuICAgIC8vIEFtcGxpdHVkZSAtPiBMb3VkbmVzcyBnYWluICh2YWN1dW0gY29tcGxldGVseSBzaWxlbmNlcyBzb3VuZCEpXG4gICAgY29uc3Qgbm9ybUFtcCA9IE1hdGgubWF4KDAuMDUsIE1hdGgubWluKDEsIHRoaXMuY3VycmVudEFtcCAvIDEwMCkpO1xuICAgIGNvbnN0IHRhcmdldEdhaW4gPSBpc0F1ZGlibGUgPyAwLjAyNSArIG5vcm1BbXAgKiAwLjIyIDogMC4wMDAxO1xuICAgIHRoaXMucGxheWVyR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXRHYWluLCBub3csIDAuMDM1KTtcblxuICAgIC8vIFdhcm0gYW5hbG9nIHZpbnlsIGhpc3MgZmFkZXMgaW4gYXMgZnJlcXVlbmN5IHNldHRsZXMgbmVhciB0YXJnZXRcbiAgICBjb25zdCBoaXNzTGV2ZWwgPSBpc0F1ZGlibGUgPyB0aGlzLmZyZXFQcm94aW1pdHkgKiAwLjA4NSA6IDAuMDAwMTtcbiAgICB0aGlzLnZpbnlsR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZShoaXNzTGV2ZWwsIG5vdywgMC4wOCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVRhcmdldFNhbXBsZShsZXZlbDogTGV2ZWxTcGVjKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLm1hc3RlckdhaW4gfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGR1ciA9IDEuMjU7XG4gICAgY29uc3QgYmFzZUZyZXEgPSBsZXZlbC50YXJnZXRGcmVxO1xuICAgIGNvbnN0IG5vcm1BbXAgPSBNYXRoLm1heCgwLjEyLCBNYXRoLm1pbigxLCBsZXZlbC50YXJnZXRBbXAgLyAxMDApKTtcbiAgICBjb25zdCBwZWFrR2FpbiA9IDAuMDYgKyBub3JtQW1wICogMC4yNDtcblxuICAgIC8vIFRlbXBvcmFyaWx5IGR1Y2sgbGl2ZSBwbGF5ZXIgbW9uaXRvciBzbyB0aGUgdGFyZ2V0IHNhbXBsZSBpcyBjcnlzdGFsIGNsZWFyXG4gICAgaWYgKHRoaXMucGxheWVyR2Fpbikge1xuICAgICAgdGhpcy5wbGF5ZXJHYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKG5vdyk7XG4gICAgICB0aGlzLnBsYXllckdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMC4wMDAxLCBub3csIDAuMDIpO1xuICAgICAgc2V0VGltZW91dCgoKSA9PiB0aGlzLnN5bmNMaXZlU3ludGgoKSwgTWF0aC5mbG9vcihkdXIgKiAxMDAwKSArIDgwKTtcbiAgICB9XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgaWYgKGxldmVsLnRhcmdldE1lZGl1bSA9PT0gJ3dhdGVyJykge1xuICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gOTUwO1xuICAgICAgZmlsdGVyLlEudmFsdWUgPSAyLjg7XG4gICAgfSBlbHNlIGlmIChsZXZlbC50YXJnZXRNZWRpdW0gPT09ICdzdGVlbCcpIHtcbiAgICAgIGZpbHRlci50eXBlID0gJ2hpZ2hzaGVsZic7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gMTUwMDtcbiAgICAgIGZpbHRlci5nYWluLnZhbHVlID0gNztcbiAgICB9IGVsc2Uge1xuICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gNDIwMDtcbiAgICAgIGZpbHRlci5RLnZhbHVlID0gMC43O1xuICAgIH1cblxuICAgIGNvbnN0IGVudiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZW52LmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGVudi5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QodGhpcy5tYXN0ZXJHYWluKTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3Qgb3NjMiA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZzIgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy5jb25uZWN0KGVudik7XG4gICAgb3NjMi5jb25uZWN0KGcyKTtcbiAgICBnMi5jb25uZWN0KGVudik7XG5cbiAgICBzd2l0Y2ggKGxldmVsLnRpbWJyZSkge1xuICAgICAgY2FzZSAnb3dsJzoge1xuICAgICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgICAgb3NjMi50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgICAgZzIuZ2Fpbi52YWx1ZSA9IDAuMTQ7XG4gICAgICAgIC8vIENsYXNzaWMgc29mdCB0d28tcGFydCBob290XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEgKiAxLjA1LCBub3cpO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyArIDAuMjUpO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2VGcmVxICogMS4wNCwgbm93ICsgMC41NSk7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlRnJlcSAqIDAuOTQsIG5vdyArIDEuMTUpO1xuICAgICAgICBvc2MyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIDIsIG5vdyk7XG4gICAgICAgIGVudi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHBlYWtHYWluLCBub3cgKyAwLjA4KTtcbiAgICAgICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAxLCBub3cgKyAwLjQ0KTtcbiAgICAgICAgZW52LmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUocGVha0dhaW4gKiAwLjkyLCBub3cgKyAwLjYyKTtcbiAgICAgICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cik7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnY2VsbG8nOiB7XG4gICAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgICAgb3NjMi50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgICAgZzIuZ2Fpbi52YWx1ZSA9IDAuNDU7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyk7XG4gICAgICAgIG9zYzIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2VGcmVxICogMiwgbm93KTtcbiAgICAgICAgLy8gR2VudGxlIHZpYnJhdG9cbiAgICAgICAgY29uc3QgbGZvID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgbGZvRyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIGxmby5mcmVxdWVuY3kudmFsdWUgPSA1LjI7XG4gICAgICAgIGxmb0cuZ2Fpbi52YWx1ZSA9IDMuNTtcbiAgICAgICAgbGZvLmNvbm5lY3QobGZvRyk7XG4gICAgICAgIGxmb0cuY29ubmVjdChvc2MuZnJlcXVlbmN5KTtcbiAgICAgICAgbGZvLnN0YXJ0KG5vdyk7XG4gICAgICAgIGxmby5zdG9wKG5vdyArIGR1cik7XG4gICAgICAgIGVudi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHBlYWtHYWluLCBub3cgKyAwLjE4KTtcbiAgICAgICAgZW52LmdhaW4uc2V0VmFsdWVBdFRpbWUocGVha0dhaW4gKiAwLjksIG5vdyArIDAuOSk7XG4gICAgICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBkdXIpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ3doYWxlJzoge1xuICAgICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgICAgb3NjMi50eXBlID0gJ3NpbmUnO1xuICAgICAgICBnMi5nYWluLnZhbHVlID0gMC4yNTtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIDAuODIsIG5vdyk7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlRnJlcSAqIDEuMTIsIG5vdyArIDAuNTUpO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoYmFzZUZyZXEgKiAwLjkyLCBub3cgKyBkdXIpO1xuICAgICAgICBvc2MyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIDEuNjQsIG5vdyk7XG4gICAgICAgIG9zYzIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoYmFzZUZyZXEgKiAyLjI0LCBub3cgKyAwLjU1KTtcbiAgICAgICAgZW52LmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUocGVha0dhaW4sIG5vdyArIDAuMjgpO1xuICAgICAgICBlbnYuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgZHVyKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdmbHV0ZSc6IHtcbiAgICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICAgIG9zYzIudHlwZSA9ICdzaW5lJztcbiAgICAgICAgZzIuZ2Fpbi52YWx1ZSA9IDAuMTtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSwgbm93KTtcbiAgICAgICAgb3NjMi5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEgKiAyLCBub3cpO1xuICAgICAgICBlbnYuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShwZWFrR2Fpbiwgbm93ICsgMC4xKTtcbiAgICAgICAgZW52LmdhaW4uc2V0VmFsdWVBdFRpbWUocGVha0dhaW4gKiAwLjg1LCBub3cgKyAwLjg1KTtcbiAgICAgICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cik7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnZ2xhc3NfaGFycCc6IHtcbiAgICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICAgIG9zYzIudHlwZSA9ICdzaW5lJztcbiAgICAgICAgZzIuZ2Fpbi52YWx1ZSA9IDAuMjg7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyk7XG4gICAgICAgIG9zYzIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2VGcmVxICogMi43NTYsIG5vdyk7XG4gICAgICAgIGVudi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHBlYWtHYWluLCBub3cgKyAwLjIyKTtcbiAgICAgICAgZW52LmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIGR1cik7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnZnJvZyc6IHtcbiAgICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgICBvc2MyLnR5cGUgPSAnc3F1YXJlJztcbiAgICAgICAgZzIuZ2Fpbi52YWx1ZSA9IDAuMTQ7XG4gICAgICAgIC8vIFRocmVlIHJoeXRobWljIHRyZWUtZnJvZyBjaGlycHNcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMzQ7XG4gICAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIDAuODgsIHQpO1xuICAgICAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlRnJlcSAqIDEuMDgsIHQgKyAwLjE0KTtcbiAgICAgICAgICBvc2MyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIDEuNzYsIHQpO1xuICAgICAgICAgIGVudi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgICAgICBlbnYuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShwZWFrR2FpbiwgdCArIDAuMDQpO1xuICAgICAgICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjIyKTtcbiAgICAgICAgfVxuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ3N5bnRoX2Jhc3MnOiB7XG4gICAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgICAgb3NjMi50eXBlID0gJ3NxdWFyZSc7XG4gICAgICAgIGcyLmdhaW4udmFsdWUgPSAwLjM1O1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2VGcmVxLCBub3cpO1xuICAgICAgICBvc2MyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIDAuNSwgbm93KTtcbiAgICAgICAgZW52LmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUocGVha0dhaW4sIG5vdyArIDAuMDMpO1xuICAgICAgICBlbnYuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKHBlYWtHYWluICogMC41NSwgbm93ICsgMC4zNSk7XG4gICAgICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBkdXIpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ3dvbGYnOiB7XG4gICAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgICAgb3NjMi50eXBlID0gJ3NpbmUnO1xuICAgICAgICBnMi5nYWluLnZhbHVlID0gMC4yODtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIDAuNjgsIG5vdyk7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlRnJlcSAqIDEuMDYsIG5vdyArIDAuNDUpO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoYmFzZUZyZXEgKiAwLjg2LCBub3cgKyBkdXIpO1xuICAgICAgICBvc2MyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIDEuMzYsIG5vdyk7XG4gICAgICAgIG9zYzIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoYmFzZUZyZXEgKiAyLjEyLCBub3cgKyAwLjQ1KTtcbiAgICAgICAgZW52LmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUocGVha0dhaW4sIG5vdyArIDAuMjIpO1xuICAgICAgICBlbnYuZ2Fpbi5zZXRWYWx1ZUF0VGltZShwZWFrR2FpbiAqIDAuOSwgbm93ICsgMC43OCk7XG4gICAgICAgIGVudi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBkdXIpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2MyLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgZHVyICsgMC4wNSk7XG4gICAgb3NjMi5zdG9wKG5vdyArIGR1ciArIDAuMDUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLm1hc3RlckdhaW4gfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDkyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMjQwLCBub3cgKyAwLjAyNSk7XG4gICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDMpO1xuICAgIG9zYy5jb25uZWN0KGcpO1xuICAgIGcuY29ubmVjdCh0aGlzLm1hc3RlckdhaW4pO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDM1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TWVkaXVtU3dpdGNoKG1lZGl1bTogTWVkaXVtSWQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLm1hc3RlckdhaW4gfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy5jb25uZWN0KGcpO1xuICAgIGcuY29ubmVjdCh0aGlzLm1hc3RlckdhaW4pO1xuXG4gICAgaWYgKG1lZGl1bSA9PT0gJ3N0ZWVsJykge1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE0ODAsIG5vdyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMjIwMCwgbm93ICsgMC4wOSk7XG4gICAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgbm93KTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE2KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4xNyk7XG4gICAgfSBlbHNlIGlmIChtZWRpdW0gPT09ICd3YXRlcicpIHtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzNDAsIG5vdyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNjgwLCBub3cgKyAwLjA5KTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCBub3cpO1xuICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTIpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyAwLjEzKTtcbiAgICB9IGVsc2UgaWYgKG1lZGl1bSA9PT0gJ3ZhY3V1bScpIHtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjYwLCBub3cpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDU1LCBub3cgKyAwLjE0KTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCBub3cpO1xuICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTUpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyAwLjE2KTtcbiAgICB9IGVsc2Uge1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1NjAsIG5vdyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDIwLCBub3cgKyAwLjA2KTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCBub3cpO1xuICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDcpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyAwLjA4KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVN1Y2Nlc3NDaGltZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLm1hc3RlckdhaW4gfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzQ0MCwgNTU0LjM3LCA2NTkuMjUsIDg4MF07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLm1hc3RlckdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA3NTtcbiAgICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGcuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE4LCB0ICsgMC4wMik7XG4gICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuNDIpO1xuICAgICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgICBnLmNvbm5lY3QodGhpcy5tYXN0ZXJHYWluKTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjQ1KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5V2hpdGVOb2lzZUJ1cnN0KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHggfHwgIXRoaXMubWFzdGVyR2FpbiB8fCAhdGhpcy5ub2lzZUJ1ZmZlciB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IHRoaXMubm9pc2VCdWZmZXI7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSB0aGlzLmN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDE2MDA7XG4gICAgZmlsdGVyLlEudmFsdWUgPSAwLjY7XG5cbiAgICBjb25zdCBnID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI4LCBub3cpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjM0KTtcblxuICAgIHNyYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZyk7XG4gICAgZy5jb25uZWN0KHRoaXMubWFzdGVyR2Fpbik7XG4gICAgc3JjLnN0YXJ0KG5vdyk7XG4gICAgc3JjLnN0b3Aobm93ICsgMC4zNik7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IExldmVsU3BlYywgTWVkaXVtQ29uZmlnLCBNZWRpdW1JZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1JTl9GUkVRID0gMTEwO1xuZXhwb3J0IGNvbnN0IE1BWF9GUkVRID0gODgwO1xuZXhwb3J0IGNvbnN0IE1JTl9BTVAgPSAxMDtcbmV4cG9ydCBjb25zdCBNQVhfQU1QID0gMTAwO1xuXG5leHBvcnQgY29uc3QgTUVESVVNUzogUmVjb3JkPE1lZGl1bUlkLCBNZWRpdW1Db25maWc+ID0ge1xuICBhaXI6IHtcbiAgICBpZDogJ2FpcicsXG4gICAgbGFiZWw6ICdBSVInLFxuICAgIHNob3J0TGFiZWw6ICczNDMgbS9zJyxcbiAgICBzcGVlZE1zOiAzNDMsXG4gICAgdmlzdWFsU3BlZWRQeDogMTQwLFxuICAgIGNvbG9ySGV4OiAweDM4ZThmZixcbiAgICBjb2xvckNzczogJyMzOGU4ZmYnLFxuICAgIGRlc2NyaXB0aW9uOiAnR2FzIFx1MjAxNCBzcGFjZWQgbW9sZWN1bGVzIGNhcnJ5IHNvdW5kIGF0IGJhc2VsaW5lIHNwZWVkLicsXG4gIH0sXG4gIHdhdGVyOiB7XG4gICAgaWQ6ICd3YXRlcicsXG4gICAgbGFiZWw6ICdXQVRFUicsXG4gICAgc2hvcnRMYWJlbDogJzEsNDgwIG0vcycsXG4gICAgc3BlZWRNczogMTQ4MCxcbiAgICB2aXN1YWxTcGVlZFB4OiAzODAsXG4gICAgY29sb3JIZXg6IDB4NGQ5ZWZmLFxuICAgIGNvbG9yQ3NzOiAnIzRkOWVmZicsXG4gICAgZGVzY3JpcHRpb246ICdMaXF1aWQgXHUyMDE0IGNsb3NlciBtb2xlY3VsZXMgY2Fycnkgc291bmQgfjQuM3ggZmFzdGVyIHRoYW4gYWlyLicsXG4gIH0sXG4gIHN0ZWVsOiB7XG4gICAgaWQ6ICdzdGVlbCcsXG4gICAgbGFiZWw6ICdTVEVFTCcsXG4gICAgc2hvcnRMYWJlbDogJzUsOTYwIG0vcycsXG4gICAgc3BlZWRNczogNTk2MCxcbiAgICB2aXN1YWxTcGVlZFB4OiA4NjAsXG4gICAgY29sb3JIZXg6IDB4ZmZiODRkLFxuICAgIGNvbG9yQ3NzOiAnI2ZmYjg0ZCcsXG4gICAgZGVzY3JpcHRpb246ICdTb2xpZCBcdTIwMTQgdGlnaHRseSBwYWNrZWQgYXRvbXMgY2Fycnkgc291bmQgfjE3eCBmYXN0ZXIgdGhhbiBhaXIhJyxcbiAgfSxcbiAgdmFjdXVtOiB7XG4gICAgaWQ6ICd2YWN1dW0nLFxuICAgIGxhYmVsOiAnVkFDVVVNJyxcbiAgICBzaG9ydExhYmVsOiAnMCBtL3MnLFxuICAgIHNwZWVkTXM6IDAsXG4gICAgdmlzdWFsU3BlZWRQeDogMCxcbiAgICBjb2xvckhleDogMHhmZjRkNmQsXG4gICAgY29sb3JDc3M6ICcjZmY0ZDZkJyxcbiAgICBkZXNjcmlwdGlvbjogJ0VtcHR5IHNwYWNlIFx1MjAxNCBubyBwYXJ0aWNsZXMgdG8gdmlicmF0ZSwgc28gc291bmQgaXMgc2lsZW50IScsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgTUVESVVNX09SREVSOiBNZWRpdW1JZFtdID0gWydhaXInLCAnd2F0ZXInLCAnc3RlZWwnLCAndmFjdXVtJ107XG5cbi8vIEZyYW1lIG1hcHBpbmcgaW4gYXNzZXRzL3Nwcml0ZXMvc2FtcGxlX2ljb25zXzR4Mi5wbmc6XG4vLyBSb3cgMDogMD1Xb2xmLCAxPVdoYWxlLCAyPVRyZWUgRnJvZywgMz1CYXJuIE93bFxuLy8gUm93IDE6IDQ9Q2VsbG8sIDU9Rmx1dGUsIDY9U3ludGggQmFzcywgNz1HbGFzcyBIYXJwXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbFNwZWNbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHNhbXBsZUtleTogJ2Jhcm5fb3dsJyxcbiAgICBuYW1lOiAnQmFybiBPd2wnLFxuICAgIGNhdGVnb3J5OiAnd2lsZGxpZmUnLFxuICAgIGljb25GcmFtZTogMyxcbiAgICB0aW1icmU6ICdvd2wnLFxuICAgIHRhcmdldEZyZXE6IDI4MCxcbiAgICB0YXJnZXRBbXA6IDU1LFxuICAgIHRhcmdldE1lZGl1bTogJ2FpcicsXG4gICAgZnJlcVRvbGVyYW5jZTogMjQsXG4gICAgYW1wVG9sZXJhbmNlOiA5LFxuICAgIGhpZGRlbk1lZGl1bTogZmFsc2UsXG4gICAgaGFybW9uaWMyOiAwLjE0LFxuICAgIGhhcm1vbmljMzogMC4wNSxcbiAgICBzdGFydEZyZXE6IDQ4MCxcbiAgICBzdGFydEFtcDogMzAsXG4gICAgc3RhcnRNZWRpdW06ICdhaXInLFxuICAgIGJyaWVmOiAnRGlhbCBGcmVxdWVuY3kgKHBpdGNoKSAmIEFtcGxpdHVkZSAobG91ZG5lc3MpIHRvIG1hdGNoIHRoZSBCYXJuIE93bCBpbiBBaXIuJyxcbiAgICBzY2llbmNlRmFjdDogJ0hpZ2hlciBmcmVxdWVuY3kgbWFrZXMgYSBoaWdoZXIgcGl0Y2g7IHRhbGxlciBhbXBsaXR1ZGUgbWFrZXMgYSBsb3VkZXIgc291bmQhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHNhbXBsZUtleTogJ2NlbGxvJyxcbiAgICBuYW1lOiAnQ2VsbG8gTm90ZScsXG4gICAgY2F0ZWdvcnk6ICdpbnN0cnVtZW50JyxcbiAgICBpY29uRnJhbWU6IDQsXG4gICAgdGltYnJlOiAnY2VsbG8nLFxuICAgIHRhcmdldEZyZXE6IDE2NSxcbiAgICB0YXJnZXRBbXA6IDc4LFxuICAgIHRhcmdldE1lZGl1bTogJ2FpcicsXG4gICAgZnJlcVRvbGVyYW5jZTogMjAsXG4gICAgYW1wVG9sZXJhbmNlOiA5LFxuICAgIGhpZGRlbk1lZGl1bTogZmFsc2UsXG4gICAgaGFybW9uaWMyOiAwLjM1LFxuICAgIGhhcm1vbmljMzogMC4xOCxcbiAgICBzdGFydEZyZXE6IDUyMCxcbiAgICBzdGFydEFtcDogMzUsXG4gICAgc3RhcnRNZWRpdW06ICdhaXInLFxuICAgIGJyaWVmOiAnQSBkZWVwLCBib2xkIENlbGxvIG5vdGUhIExvd2VyIHRoZSBGcmVxdWVuY3kgYW5kIGJvb3N0IHRoZSBBbXBsaXR1ZGUuJyxcbiAgICBzY2llbmNlRmFjdDogJ0xvdy1mcmVxdWVuY3kgd2F2ZXMgc3RyZXRjaCB3aWRlciB3aXRoIGZld2VyIGN5Y2xlcyBwZXIgc2Vjb25kLCBjcmVhdGluZyBkZWVwIGJhc3MgcGl0Y2guJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHNhbXBsZUtleTogJ3doYWxlJyxcbiAgICBuYW1lOiAnV2hhbGUgU29uZycsXG4gICAgY2F0ZWdvcnk6ICd3aWxkbGlmZScsXG4gICAgaWNvbkZyYW1lOiAxLFxuICAgIHRpbWJyZTogJ3doYWxlJyxcbiAgICB0YXJnZXRGcmVxOiAyMTAsXG4gICAgdGFyZ2V0QW1wOiA4MixcbiAgICB0YXJnZXRNZWRpdW06ICd3YXRlcicsXG4gICAgZnJlcVRvbGVyYW5jZTogMjIsXG4gICAgYW1wVG9sZXJhbmNlOiA5LFxuICAgIGhpZGRlbk1lZGl1bTogZmFsc2UsXG4gICAgaGFybW9uaWMyOiAwLjIyLFxuICAgIGhhcm1vbmljMzogMC4wOCxcbiAgICBzdGFydEZyZXE6IDQyMCxcbiAgICBzdGFydEFtcDogNDUsXG4gICAgc3RhcnRNZWRpdW06ICdhaXInLFxuICAgIGJyaWVmOiAnUm91dGUgdGhlIHNpZ25hbCB0aHJvdWdoIFdBVEVSICgxLDQ4MCBtL3MpIHRvIG1hdGNoIHRoZSBkZWVwIG9jZWFuIFdoYWxlIFNvbmchJyxcbiAgICBzY2llbmNlRmFjdDogJ1NvdW5kIHRyYXZlbHMgb3ZlciA0eCBmYXN0ZXIgaW4gbGlxdWlkIHdhdGVyIHRoYW4gaW4gYWlyLCBsZXR0aW5nIHdoYWxlIHNvbmdzIGNhcnJ5IGZvciBtaWxlcy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgc2FtcGxlS2V5OiAnZmx1dGUnLFxuICAgIG5hbWU6ICdTaWx2ZXIgRmx1dGUnLFxuICAgIGNhdGVnb3J5OiAnaW5zdHJ1bWVudCcsXG4gICAgaWNvbkZyYW1lOiA1LFxuICAgIHRpbWJyZTogJ2ZsdXRlJyxcbiAgICB0YXJnZXRGcmVxOiA2NjAsXG4gICAgdGFyZ2V0QW1wOiA0NixcbiAgICB0YXJnZXRNZWRpdW06ICdhaXInLFxuICAgIGZyZXFUb2xlcmFuY2U6IDI4LFxuICAgIGFtcFRvbGVyYW5jZTogOCxcbiAgICBoaWRkZW5NZWRpdW06IGZhbHNlLFxuICAgIGhhcm1vbmljMjogMC4xLFxuICAgIGhhcm1vbmljMzogMC4wMyxcbiAgICBzdGFydEZyZXE6IDI0MCxcbiAgICBzdGFydEFtcDogODAsXG4gICAgc3RhcnRNZWRpdW06ICd2YWN1dW0nLFxuICAgIGJyaWVmOiAnQ2hhbWJlciBpcyBpbiBWQUNVVU0gKHNpbGVudCkhIFN3aXRjaCB0byBBSVIgYW5kIHR1bmUgYSBoaWdoLCBnZW50bGUgRmx1dGUgdG9uZS4nLFxuICAgIHNjaWVuY2VGYWN0OiAnU291bmQgaXMgYSBtZWNoYW5pY2FsIHdhdmUgXHUyMDE0IGl0IGNhbm5vdCB0cmF2ZWwgdGhyb3VnaCBhIHZhY3V1bSB3aGVyZSB0aGVyZSBhcmUgbm8gcGFydGljbGVzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBzYW1wbGVLZXk6ICdnbGFzc19oYXJwJyxcbiAgICBuYW1lOiAnR2xhc3MgSGFycCcsXG4gICAgY2F0ZWdvcnk6ICdpbnN0cnVtZW50JyxcbiAgICBpY29uRnJhbWU6IDcsXG4gICAgdGltYnJlOiAnZ2xhc3NfaGFycCcsXG4gICAgdGFyZ2V0RnJlcTogNzQwLFxuICAgIHRhcmdldEFtcDogNjIsXG4gICAgdGFyZ2V0TWVkaXVtOiAnc3RlZWwnLFxuICAgIGZyZXFUb2xlcmFuY2U6IDI4LFxuICAgIGFtcFRvbGVyYW5jZTogOCxcbiAgICBoaWRkZW5NZWRpdW06IHRydWUsXG4gICAgaGFybW9uaWMyOiAwLjEyLFxuICAgIGhhcm1vbmljMzogMC4yLFxuICAgIHN0YXJ0RnJlcTogMzIwLFxuICAgIHN0YXJ0QW1wOiAzNSxcbiAgICBzdGFydE1lZGl1bTogJ2FpcicsXG4gICAgYnJpZWY6ICdPREQgRUNITyEgV2F0Y2ggdGhlIGJsYXppbmctZmFzdCB0YXJnZXQgcHVsc2UgaW4gdGhlIHR1YmUgdG8gcGljayB0aGUgaGlkZGVuIG1lZGl1bSEnLFxuICAgIHNjaWVuY2VGYWN0OiAnU29saWQgc3RlZWwgY29uZHVjdHMgc291bmQgYXQgfjUsOTYwIG0vcyBcdTIwMTQgbmVhcmx5IDE3eCBmYXN0ZXIgdGhhbiBhaXIhJyxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIHNhbXBsZUtleTogJ3RyZWVfZnJvZycsXG4gICAgbmFtZTogJ1RyZWUgRnJvZycsXG4gICAgY2F0ZWdvcnk6ICd3aWxkbGlmZScsXG4gICAgaWNvbkZyYW1lOiAyLFxuICAgIHRpbWJyZTogJ2Zyb2cnLFxuICAgIHRhcmdldEZyZXE6IDUyMCxcbiAgICB0YXJnZXRBbXA6IDcwLFxuICAgIHRhcmdldE1lZGl1bTogJ3dhdGVyJyxcbiAgICBmcmVxVG9sZXJhbmNlOiAyNCxcbiAgICBhbXBUb2xlcmFuY2U6IDgsXG4gICAgaGlkZGVuTWVkaXVtOiB0cnVlLFxuICAgIGhhcm1vbmljMjogMC4yOCxcbiAgICBoYXJtb25pYzM6IDAuMTQsXG4gICAgc3RhcnRGcmVxOiAyMDAsXG4gICAgc3RhcnRBbXA6IDMwLFxuICAgIHN0YXJ0TWVkaXVtOiAnc3RlZWwnLFxuICAgIGJyaWVmOiAnT0REIEVDSE8hIFJpcHBsZXMgZGlzdG9ydCB0aGUgYm9vdGggdW50aWwgeW91IG1hdGNoIHRoZSBoaWRkZW4gbWVkaXVtIHNwZWVkLicsXG4gICAgc2NpZW5jZUZhY3Q6ICdDb21wYXJpbmcgd2F2ZSBhcnJpdmFsIHNwZWVkIHJldmVhbHMgdGhlIG1lZGl1bTogQWlyIChzbG93KSA8IFdhdGVyIChmYXN0KSA8IFN0ZWVsIChmYXN0ZXN0KS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDcsXG4gICAgc2FtcGxlS2V5OiAnc3ludGhfYmFzcycsXG4gICAgbmFtZTogJ1N5bnRoIEJhc3MnLFxuICAgIGNhdGVnb3J5OiAnaW5zdHJ1bWVudCcsXG4gICAgaWNvbkZyYW1lOiA2LFxuICAgIHRpbWJyZTogJ3N5bnRoX2Jhc3MnLFxuICAgIHRhcmdldEZyZXE6IDE0MCxcbiAgICB0YXJnZXRBbXA6IDg4LFxuICAgIHRhcmdldE1lZGl1bTogJ3N0ZWVsJyxcbiAgICBmcmVxVG9sZXJhbmNlOiAxOCxcbiAgICBhbXBUb2xlcmFuY2U6IDgsXG4gICAgaGlkZGVuTWVkaXVtOiB0cnVlLFxuICAgIGhhcm1vbmljMjogMC40MixcbiAgICBoYXJtb25pYzM6IDAuMjUsXG4gICAgc3RhcnRGcmVxOiA2MDAsXG4gICAgc3RhcnRBbXA6IDQwLFxuICAgIHN0YXJ0TWVkaXVtOiAnd2F0ZXInLFxuICAgIGJyaWVmOiAnT0REIEVDSE8hIExvY2sgaW4gdGhlIGhlYXZ5IGJhc3Mgd2F2ZSBhbmQgZmluZCB0aGUgdWx0cmEtZmFzdCBoaWRkZW4gbWVkaXVtLicsXG4gICAgc2NpZW5jZUZhY3Q6ICdMYXJnZSBhbXBsaXR1ZGUgbWVhbnMgaGlnaCB3YXZlIGVuZXJneSBcdTIwMTQgcGFpcmVkIHdpdGggc29saWQgc3RlZWwsIHRoZSBwdW5jaCBhcnJpdmVzIGFsbW9zdCBpbnN0YW50bHkhJyxcbiAgfSxcbiAge1xuICAgIGlkOiA4LFxuICAgIHNhbXBsZUtleTogJ3dvbGZfaG93bCcsXG4gICAgbmFtZTogJ1dvbGYgSG93bCcsXG4gICAgY2F0ZWdvcnk6ICd3aWxkbGlmZScsXG4gICAgaWNvbkZyYW1lOiAwLFxuICAgIHRpbWJyZTogJ3dvbGYnLFxuICAgIHRhcmdldEZyZXE6IDQxNSxcbiAgICB0YXJnZXRBbXA6IDg0LFxuICAgIHRhcmdldE1lZGl1bTogJ2FpcicsXG4gICAgZnJlcVRvbGVyYW5jZTogMjAsXG4gICAgYW1wVG9sZXJhbmNlOiA4LFxuICAgIGhpZGRlbk1lZGl1bTogdHJ1ZSxcbiAgICBoYXJtb25pYzI6IDAuMjQsXG4gICAgaGFybW9uaWMzOiAwLjEyLFxuICAgIHN0YXJ0RnJlcTogNzIwLFxuICAgIHN0YXJ0QW1wOiAyOCxcbiAgICBzdGFydE1lZGl1bTogJ3N0ZWVsJyxcbiAgICBicmllZjogJ0ZJTkFMIEVDSE8hIERlY29kZSB0aGUgc3RlYWR5IHB1bHNlIHNwZWVkIGFuZCBtYXRjaCB0aGUgbWlkbmlnaHQgV29sZiBIb3dsLicsXG4gICAgc2NpZW5jZUZhY3Q6ICdZb3UgbWFzdGVyZWQgU291bmQgV2F2ZXM6IEZyZXF1ZW5jeSBzZXRzIHBpdGNoLCBBbXBsaXR1ZGUgc2V0cyBsb3VkbmVzcywgYW5kIE1lZGl1bSBzZXRzIHdhdmUgc3BlZWQhJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICduZW9uX2F1ZGlvX2xhYl9zYXZlX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdW5sb2NrZWRTYW1wbGVzOiBbXSxcbiAgaGlnaGVzdExldmVsOiAwLFxuICBoaWdoU2NvcmU6IDAsXG59O1xuXG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmZ1bmN0aW9uIHNhbml0aXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCB1bmxvY2tlZFNhbXBsZXM6IFtdIH07XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgdW5sb2NrZWRTYW1wbGVzOiBBcnJheS5pc0FycmF5KG9iai51bmxvY2tlZFNhbXBsZXMpXG4gICAgICA/IG9iai51bmxvY2tlZFNhbXBsZXMuZmlsdGVyKChzKTogcyBpcyBzdHJpbmcgPT4gdHlwZW9mIHMgPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXSxcbiAgICBoaWdoZXN0TGV2ZWw6XG4gICAgICB0eXBlb2Ygb2JqLmhpZ2hlc3RMZXZlbCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5oaWdoZXN0TGV2ZWwpXG4gICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihvYmouaGlnaGVzdExldmVsKSlcbiAgICAgICAgOiAwLFxuICAgIGhpZ2hTY29yZTpcbiAgICAgIHR5cGVvZiBvYmouaGlnaFNjb3JlID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLmhpZ2hTY29yZSlcbiAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKG9iai5oaWdoU2NvcmUpKVxuICAgICAgICA6IDAsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0PFNhdmVEYXRhPihTVE9SQUdFX0tFWSwgREVGQVVMVF9TQVZFKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgODAwKSksXG4gICAgICBdKTtcbiAgICAgIHJldHVybiBzYW5pdGl6ZVNhdmUocmVzdWx0KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBzYW5pdGl6ZVNhdmUobnVsbCk7XG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgY29uc3Qgc3RyID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKSA/PyBtZW1vcnlGYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpO1xuICAgIGlmIChzdHIpIHJldHVybiBzYW5pdGl6ZVNhdmUoSlNPTi5wYXJzZShzdHIpKTtcbiAgfSBjYXRjaCB7XG4gICAgY29uc3Qgc3RyID0gbWVtb3J5RmFsbGJhY2suZ2V0KFNUT1JBR0VfS0VZKTtcbiAgICBpZiAoc3RyKSByZXR1cm4gc2FuaXRpemVTYXZlKEpTT04ucGFyc2Uoc3RyKSk7XG4gIH1cbiAgcmV0dXJuIHNhbml0aXplU2F2ZShudWxsKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhdmVTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICBjb25zdCBjbGVhbiA9IHNhbml0aXplU2F2ZShkYXRhKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHZvaWQgc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIGNsZWFuKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeShjbGVhbik7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSB3aXRob3V0IGxvY2FsU3RvcmFnZTsgbWVtb3J5IGZhbGxiYWNrIGFscmVhZHkgdXBkYXRlZFxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7IFtTVE9SQUdFX0tFWV06IHNhbml0aXplU2F2ZShnZXRTbmFwc2hvdCgpKSB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfSxcbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDRVosTUFBTSxjQUFOLE1BQWtCO0FBQUEsSUFDZixNQUEyQjtBQUFBLElBQzNCLGFBQThCO0FBQUEsSUFDOUIsVUFBaUM7QUFBQSxJQUNqQyxVQUFpQztBQUFBLElBQ2pDLFdBQTRCO0FBQUEsSUFDNUIsZUFBd0M7QUFBQSxJQUN4QyxhQUE4QjtBQUFBLElBQzlCLFlBQTZCO0FBQUEsSUFDN0IsY0FBNEM7QUFBQSxJQUM1QyxjQUFrQztBQUFBLElBRWxDLFdBQW9DO0FBQUEsSUFDcEMsYUFBYTtBQUFBLElBRWIsV0FBVztBQUFBLElBQ1gsUUFBUTtBQUFBLElBQ1IsWUFBWTtBQUFBLElBQ1osZ0JBQWdCO0FBQUEsSUFFaEIsY0FBYztBQUFBLElBQ2QsYUFBYTtBQUFBLElBQ2IsZ0JBQTBCO0FBQUEsSUFDMUIsZ0JBQWdCO0FBQUE7QUFBQSxJQUVqQixTQUFlO0FBQ3BCLFVBQUksQ0FBQyxLQUFLLEtBQUs7QUFDYixjQUFNLFdBQVcsT0FBTyxnQkFBaUIsT0FBbUU7QUFDNUcsWUFBSSxVQUFVO0FBQ1osY0FBSTtBQUNGLGlCQUFLLE1BQU0sSUFBSSxTQUFTO0FBQ3hCLGlCQUFLLFdBQVc7QUFBQSxVQUNsQixRQUFRO0FBQ04saUJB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QWU7QUFDYixlQUFLLFNBQVM7QUFDZCxjQUFJLEtBQUssV0FBVyxXQUFXO0FBQzdCLGlCQUFLLFlBQVksaUJBQWlCLElBQUk7QUFBQSxVQUN4QztBQUFBLFFBQ0Y7QUFBQSxRQUNBLFlBQWtCO0FBQ2hCLGVBQUssVUFBVTtBQUFBLFFBQ2pCO0FBQUEsUUFDQSxZQUFZLE1BQWUsS0FBYyxRQUF5QjtBQUNoRSxjQUFJLE9BQU8sU0FBUyxTQUFVLE1BQUssYUFBYSxJQUFJO0FBQ3BELGNBQUksT0FBTyxRQUFRLFNBQVUsTUFBSyxhQUFhLEdBQUc7QUFDbEQsY0FBSSxPQUFRLE1BQUssYUFBYSxNQUFNO0FBQUEsUUFDdEM7QUFBQSxRQUNBLGNBQW9CO0FBQ2xCLGVBQUssWUFBWTtBQUFBLFFBQ25CO0FBQUEsUUFDQSxZQUFZLE1BQXFCO0FBQy9CLGVBQUssWUFBWSxJQUFJO0FBQUEsUUFDdkI7QUFBQSxRQUNBLFlBQWtCO0FBQ2hCLGVBQUssaUJBQWlCO0FBQUEsUUFDeEI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBRDk3REEsaUJBQWUsT0FBc0I7QUFFbkMsUUFBSTtBQUNGLFlBQU0sUUFBUSxLQUFLO0FBQUEsUUFDakIsU0FBUyxNQUFNO0FBQUEsUUFDZixJQUFJLFFBQWMsQ0FBQyxZQUFZLFdBQVcsU0FBUyxJQUFJLENBQUM7QUFBQSxNQUMxRCxDQUFDO0FBQUEsSUFDSCxRQUFRO0FBQUEsSUFFUjtBQUVBLFVBQU0sWUFBWSxTQUFTLGVBQWUsZ0JBQWdCLEtBQUs7QUFDL0QsVUFBTSxPQUFPLElBQUksZUFBQUMsUUFBTyxLQUFLO0FBQUEsTUFDM0IsTUFBTSxlQUFBQSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLE9BQU8sT0FBTztBQUFBLFFBQ2QsUUFBUSxPQUFPO0FBQUEsTUFDakI7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFdBQVc7QUFBQSxJQUNyQixDQUFDO0FBR0QsU0FBSyxPQUFPLEtBQUssZUFBQUEsUUFBTyxLQUFLLE9BQU8sT0FBTyxNQUFNO0FBQy9DLFlBQU0sU0FBUyxLQUFLO0FBQ3BCLFVBQUksUUFBUTtBQUNWLGVBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsWUFBRSxlQUFlO0FBQUEsUUFDbkIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFBQSxFQUNIO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
