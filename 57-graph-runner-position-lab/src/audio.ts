export class LabAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private humFilter: BiquadFilterNode | null = null;
  private glitchGain: GainNode | null = null;
  private glitchSource: AudioBufferSourceNode | null = null;
  private bgm: HTMLAudioElement | null = null;
  private unlocked = false;
  public muted = false;

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.bgm && this.bgm.paused && !this.muted) {
        void this.bgm.play().catch(() => {});
      }
      return;
    }
    this.unlocked = true;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.7;
        this.masterGain.connect(this.ctx.destination);

        // Continuous throttle hum oscillator
        this.humOsc = this.ctx.createOscillator();
        this.humOsc.type = 'sawtooth';
        this.humOsc.frequency.value = 80;

        this.humFilter = this.ctx.createBiquadFilter();
        this.humFilter.type = 'lowpass';
        this.humFilter.frequency.value = 260;
        this.humFilter.Q.value = 3.0;

        this.humGain = this.ctx.createGain();
        this.humGain.gain.value = 0;

        this.humOsc.connect(this.humFilter);
        this.humFilter.connect(this.humGain);
        this.humGain.connect(this.masterGain);
        this.humOsc.start();

        // Continuous glitch static noise loop (muted until off-track)
        const bufferSize = this.ctx.sampleRate * 1.5;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = (Math.random() * 2 - 1) * (i % 19 === 0 ? 1 : 0.45);
        }
        this.glitchSource = this.ctx.createBufferSource();
        this.glitchSource.buffer = noiseBuffer;
        this.glitchSource.loop = true;

        const glitchFilter = this.ctx.createBiquadFilter();
        glitchFilter.type = 'bandpass';
        glitchFilter.frequency.value = 1400;
        glitchFilter.Q.value = 1.4;

        this.glitchGain = this.ctx.createGain();
        this.glitchGain.gain.value = 0;

        this.glitchSource.connect(glitchFilter);
        glitchFilter.connect(this.glitchGain);
        this.glitchGain.connect(this.masterGain);
        this.glitchSource.start();
      }
    } catch {
      // AudioContext unavailable in headless environment
    }

    try {
      this.bgm = new Audio('assets/audio/bgm_lab.mp3');
      this.bgm.loop = true;
      this.bgm.volume = this.muted ? 0 : 0.34;
      if (!this.muted) {
        void this.bgm.play().catch(() => {});
      }
    } catch {
      // Ignore audio load failures
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.7, this.ctx.currentTime, 0.03);
    }
    if (this.bgm) {
      this.bgm.volume = muted ? 0 : 0.34;
      if (muted) {
        this.bgm.pause();
      } else if (this.unlocked) {
        void this.bgm.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public updateContinuous(speedAbs: number, boostActive: boolean, glitchIntensity: number, playing: boolean): void {
    if (!this.ctx || !this.humOsc || !this.humGain || !this.humFilter || !this.glitchGain) return;
    const now = this.ctx.currentTime;

    if (!playing || this.muted) {
      this.humGain.gain.setTargetAtTime(0, now, 0.06);
      this.glitchGain.gain.setTargetAtTime(0, now, 0.05);
      return;
    }

    // Throttle hum proportional to speed
    const targetFreq = speedAbs < 0.05 ? 65 : 90 + speedAbs * 36 + (boostActive ? 85 : 0);
    const targetFilter = speedAbs < 0.05 ? 180 : 320 + speedAbs * 110 + (boostActive ? 400 : 0);
    const targetGain = speedAbs < 0.05 ? 0.012 : Math.min(0.11, 0.03 + speedAbs * 0.015 + (boostActive ? 0.025 : 0));

    this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.05);
    this.humFilter.frequency.setTargetAtTime(targetFilter, now, 0.05);
    this.humGain.gain.setTargetAtTime(targetGain, now, 0.05);

    // Glitch static buzz when off-track
    const targetGlitch = glitchIntensity > 0.05 ? Math.min(0.14, glitchIntensity * 0.14) : 0;
    this.glitchGain.gain.setTargetAtTime(targetGlitch, now, 0.04);
  }

  public playClick(pitch = 620): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.35, now + 0.045);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playVertexPulse(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [880, 1318.5];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const start = now + idx * 0.045;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.34);
    });
  }

  public playBoostPickup(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [587.33, 880, 1174.66];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const start = now + idx * 0.04;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.14, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.24);
    });
  }

  public playBoostActivate(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.26);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(400, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.26);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  public playClearanceFanfare(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1174.66];
    chord.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const start = now + i * 0.07;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.58);
    });
  }

  public playFailTone(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [320, 240, 175];
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const start = now + i * 0.11;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.12, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.22);
    });
  }
}
