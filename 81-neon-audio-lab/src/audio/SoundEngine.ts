import type { LevelSpec, MediumId } from '../types';

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscMain: OscillatorNode | null = null;
  private oscHarm: OscillatorNode | null = null;
  private harmGain: GainNode | null = null;
  private mediumFilter: BiquadFilterNode | null = null;
  private playerGain: GainNode | null = null;
  private vinylGain: GainNode | null = null;
  private vinylSource: AudioBufferSourceNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private bgmAudio: HTMLAudioElement | null = null;
  private bgmStarted = false;

  private unlocked = false;
  private muted = false;
  private monitorOn = true;
  private activePlaying = false;

  private currentFreq = 330;
  private currentAmp = 50;
  private currentMedium: MediumId = 'air';
  private freqProximity = 0; // 0..1 closeness to target frequency for analog vinyl hiss

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
          this.buildGraph();
        } catch {
          this.ctx = null;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    this.startBgm();
    this.syncLiveSynth();
  }

  private buildGraph(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;

    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.85;
    this.masterGain.connect(ctx.destination);

    // Medium filter
    this.mediumFilter = ctx.createBiquadFilter();
    this.mediumFilter.type = 'lowpass';
    this.mediumFilter.frequency.value = 3800;
    this.mediumFilter.Q.value = 0.8;

    this.playerGain = ctx.createGain();
    this.playerGain.gain.value = 0.0001;

    this.mediumFilter.connect(this.playerGain);
    this.playerGain.connect(this.masterGain);

    // Main oscillator
    this.oscMain = ctx.createOscillator();
    this.oscMain.type = 'triangle';
    this.oscMain.frequency.value = this.currentFreq;
    this.oscMain.connect(this.mediumFilter);
    this.oscMain.start();

    // Harmonic overtone oscillator
    this.oscHarm = ctx.createOscillator();
    this.oscHarm.type = 'sine';
    this.oscHarm.frequency.value = this.currentFreq * 2;
    this.harmGain = ctx.createGain();
    this.harmGain.gain.value = 0.22;
    this.oscHarm.connect(this.harmGain);
    this.harmGain.connect(this.mediumFilter);
    this.oscHarm.start();

    // Shared white noise buffer (1.5s)
    const sampleRate = ctx.sampleRate;
    const noiseLen = Math.floor(sampleRate * 1.5);
    this.noiseBuffer = ctx.createBuffer(1, noiseLen, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseLen; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Warm analog vinyl hiss + gentle crackle buffer (3s seamless loop)
    const vinylLen = Math.floor(sampleRate * 3.0);
    const vinylBuf = ctx.createBuffer(1, vinylLen, sampleRate);
    const vData = vinylBuf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < vinylLen; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      let sample = (b0 + b1 + b2 + white * 0.015) * 0.35;
      // Sparse soft vinyl crackle pops
      if (Math.random() < 0.00055) {
        sample += (Math.random() * 2 - 1) * 0.65;
      }
      vData[i] = sample;
    }

    const vinylFilter = ctx.createBiquadFilter();
    vinylFilter.type = 'bandpass';
    vinylFilter.frequency.value = 1850;
    vinylFilter.Q.value = 0.7;

    this.vinylGain = ctx.createGain();
    this.vinylGain.gain.value = 0.0001;

    this.vinylSource = ctx.createBufferSource();
    this.vinylSource.buffer = vinylBuf;
    this.vinylSource.loop = true;
    this.vinylSource.connect(vinylFilter);
    vinylFilter.connect(this.vinylGain);
    this.vinylGain.connect(this.masterGain);
    this.vinylSource.start();
  }

  private startBgm(): void {
    if (this.bgmStarted) return;
    this.bgmStarted = true;
    try {
      const audio = new Audio('assets/audio/studio_lofi_rain.mp3');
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

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.03);
    }
    if (this.bgmAudio) {
      this.bgmAudio.volume = muted ? 0 : this.activePlaying && this.monitorOn ? 0.14 : 0.22;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setActivePlaying(active: boolean): void {
    this.activePlaying = active;
    if (this.bgmAudio && !this.muted) {
      this.bgmAudio.volume = active && this.monitorOn ? 0.14 : 0.22;
    }
    this.syncLiveSynth();
  }

  public setMonitorOn(on: boolean): void {
    this.monitorOn = on;
    if (this.bgmAudio && !this.muted) {
      this.bgmAudio.volume = this.activePlaying && on ? 0.14 : 0.22;
    }
    this.syncLiveSynth();
  }

  public updateSynth(freq: number, amp: number, medium: MediumId, freqProximity: number): void {
    this.currentFreq = freq;
    this.currentAmp = amp;
    this.currentMedium = medium;
    this.freqProximity = Math.max(0, Math.min(1, freqProximity));
    this.syncLiveSynth();
  }

  private syncLiveSynth(): void {
    if (!this.ctx || !this.oscMain || !this.oscHarm || !this.harmGain || !this.mediumFilter || !this.playerGain || !this.vinylGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const isAudible = this.unlocked && !this.muted && this.activePlaying && this.monitorOn && this.currentMedium !== 'vacuum';

    // Pitch (Frequency)
    this.oscMain.frequency.setTargetAtTime(this.currentFreq, now, 0.025);

    // Medium timbre shaping
    if (this.currentMedium === 'steel') {
      this.oscMain.type = 'sawtooth';
      this.oscHarm.frequency.setTargetAtTime(this.currentFreq * 2.76, now, 0.025);
      this.harmGain.gain.setTargetAtTime(0.28, now, 0.03);
      this.mediumFilter.type = 'highshelf';
      this.mediumFilter.frequency.setTargetAtTime(1400, now, 0.04);
      this.mediumFilter.gain.setTargetAtTime(6, now, 0.04);
    } else if (this.currentMedium === 'water') {
      this.oscMain.type = 'sine';
      this.oscHarm.frequency.setTargetAtTime(this.currentFreq * 2.0, now, 0.025);
      this.harmGain.gain.setTargetAtTime(0.18, now, 0.03);
      this.mediumFilter.type = 'lowpass';
      this.mediumFilter.frequency.setTargetAtTime(880, now, 0.04);
      this.mediumFilter.Q.setTargetAtTime(3.0, now, 0.04);
    } else {
      // Air (or vacuum before gain cut)
      this.oscMain.type = 'triangle';
      this.oscHarm.frequency.setTargetAtTime(this.currentFreq * 2.0, now, 0.025);
      this.harmGain.gain.setTargetAtTime(0.2, now, 0.03);
      this.mediumFilter.type = 'lowpass';
      this.mediumFilter.frequency.setTargetAtTime(3600, now, 0.04);
      this.mediumFilter.Q.setTargetAtTime(0.8, now, 0.04);
    }

    // Amplitude -> Loudness gain (vacuum completely silences sound!)
    const normAmp = Math.max(0.05, Math.min(1, this.currentAmp / 100));
    const targetGain = isAudible ? 0.025 + normAmp * 0.22 : 0.0001;
    this.playerGain.gain.setTargetAtTime(targetGain, now, 0.035);

    // Warm analog vinyl hiss fades in as frequency settles near target
    const hissLevel = isAudible ? this.freqProximity * 0.085 : 0.0001;
    this.vinylGain.gain.setTargetAtTime(hissLevel, now, 0.08);
  }

  public playTargetSample(level: LevelSpec): void {
    this.unlock();
    if (!this.ctx || !this.masterGain || this.muted) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = 1.25;
    const baseFreq = level.targetFreq;
    const normAmp = Math.max(0.12, Math.min(1, level.targetAmp / 100));
    const peakGain = 0.06 + normAmp * 0.24;

    // Temporarily duck live player monitor so the target sample is crystal clear
    if (this.playerGain) {
      this.playerGain.gain.cancelScheduledValues(now);
      this.playerGain.gain.setTargetAtTime(0.0001, now, 0.02);
      setTimeout(() => this.syncLiveSynth(), Math.floor(dur * 1000) + 80);
    }

    const filter = ctx.createBiquadFilter();
    if (level.targetMedium === 'water') {
      filter.type = 'lowpass';
      filter.frequency.value = 950;
      filter.Q.value = 2.8;
    } else if (level.targetMedium === 'steel') {
      filter.type = 'highshelf';
      filter.frequency.value = 1500;
      filter.gain.value = 7;
    } else {
      filter.type = 'lowpass';
      filter.frequency.value = 4200;
      filter.Q.value = 0.7;
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.connect(filter);
    filter.connect(this.masterGain);

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc.connect(env);
    osc2.connect(g2);
    g2.connect(env);

    switch (level.timbre) {
      case 'owl': {
        osc.type = 'sine';
        osc2.type = 'triangle';
        g2.gain.value = 0.14;
        // Classic soft two-part hoot
        osc.frequency.setValueAtTime(baseFreq * 1.05, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.25);
        osc.frequency.setValueAtTime(baseFreq * 1.04, now + 0.55);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.94, now + 1.15);
        osc2.frequency.setValueAtTime(baseFreq * 2, now);
        env.gain.linearRampToValueAtTime(peakGain, now + 0.08);
        env.gain.exponentialRampToValueAtTime(0.01, now + 0.44);
        env.gain.linearRampToValueAtTime(peakGain * 0.92, now + 0.62);
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        break;
      }
      case 'cello': {
        osc.type = 'sawtooth';
        osc2.type = 'triangle';
        g2.gain.value = 0.45;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc2.frequency.setValueAtTime(baseFreq * 2, now);
        // Gentle vibrato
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
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        break;
      }
      case 'whale': {
        osc.type = 'sine';
        osc2.type = 'sine';
        g2.gain.value = 0.25;
        osc.frequency.setValueAtTime(baseFreq * 0.82, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.55);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + dur);
        osc2.frequency.setValueAtTime(baseFreq * 1.64, now);
        osc2.frequency.exponentialRampToValueAtTime(baseFreq * 2.24, now + 0.55);
        env.gain.linearRampToValueAtTime(peakGain, now + 0.28);
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        break;
      }
      case 'flute': {
        osc.type = 'sine';
        osc2.type = 'sine';
        g2.gain.value = 0.1;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc2.frequency.setValueAtTime(baseFreq * 2, now);
        env.gain.linearRampToValueAtTime(peakGain, now + 0.1);
        env.gain.setValueAtTime(peakGain * 0.85, now + 0.85);
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        break;
      }
      case 'glass_harp': {
        osc.type = 'sine';
        osc2.type = 'sine';
        g2.gain.value = 0.28;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc2.frequency.setValueAtTime(baseFreq * 2.756, now);
        env.gain.linearRampToValueAtTime(peakGain, now + 0.22);
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        break;
      }
      case 'frog': {
        osc.type = 'triangle';
        osc2.type = 'square';
        g2.gain.value = 0.14;
        // Three rhythmic tree-frog chirps
        for (let i = 0; i < 3; i++) {
          const t = now + i * 0.34;
          osc.frequency.setValueAtTime(baseFreq * 0.88, t);
          osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.08, t + 0.14);
          osc2.frequency.setValueAtTime(baseFreq * 1.76, t);
          env.gain.setValueAtTime(0.001, t);
          env.gain.linearRampToValueAtTime(peakGain, t + 0.04);
          env.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        }
        break;
      }
      case 'synth_bass': {
        osc.type = 'sawtooth';
        osc2.type = 'square';
        g2.gain.value = 0.35;
        osc.frequency.setValueAtTime(baseFreq, now);
        osc2.frequency.setValueAtTime(baseFreq * 0.5, now);
        env.gain.linearRampToValueAtTime(peakGain, now + 0.03);
        env.gain.exponentialRampToValueAtTime(peakGain * 0.55, now + 0.35);
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        break;
      }
      case 'wolf': {
        osc.type = 'triangle';
        osc2.type = 'sine';
        g2.gain.value = 0.28;
        osc.frequency.setValueAtTime(baseFreq * 0.68, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.06, now + 0.45);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.86, now + dur);
        osc2.frequency.setValueAtTime(baseFreq * 1.36, now);
        osc2.frequency.exponentialRampToValueAtTime(baseFreq * 2.12, now + 0.45);
        env.gain.linearRampToValueAtTime(peakGain, now + 0.22);
        env.gain.setValueAtTime(peakGain * 0.9, now + 0.78);
        env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        break;
      }
    }

    osc.start(now);
    osc2.start(now);
    osc.stop(now + dur + 0.05);
    osc2.stop(now + dur + 0.05);
  }

  public playClick(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.025);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  public playMediumSwitch(medium: MediumId): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.connect(g);
    g.connect(this.masterGain);

    if (medium === 'steel') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1480, now);
      osc.frequency.exponentialRampToValueAtTime(2200, now + 0.09);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.17);
    } else if (medium === 'water') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.13);
    } else if (medium === 'vacuum') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.14);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.16);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(560, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.06);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.08);
    }
  }

  public playSuccessChime(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + idx * 0.075;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  public playWhiteNoiseBurst(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1600;
    filter.Q.value = 0.6;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.36);
  }
}
