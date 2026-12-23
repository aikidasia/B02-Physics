type SfxKey = 'click' | 'launch' | 'screech' | 'crash' | 'medal' | 'upgrade';

const SFX_PATHS: Record<SfxKey, string> = {
  click: 'assets/audio/sfx_click.wav',
  launch: 'assets/audio/sfx_launch.wav',
  screech: 'assets/audio/sfx_screech.wav',
  crash: 'assets/audio/sfx_crash.wav',
  medal: 'assets/audio/sfx_medal.wav',
  upgrade: 'assets/audio/sfx_upgrade.wav',
};

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmEl: HTMLAudioElement | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private loadingPromise: Promise<void> | null = null;
  private unlocked = false;
  private muted = false;

  // Continuous EV motor whine nodes
  private motorOsc1: OscillatorNode | null = null;
  private motorOsc2: OscillatorNode | null = null;
  private motorGain: GainNode | null = null;

  // Continuous rain ambience nodes
  private rainSource: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;

  // Cooldown for heavy-deceleration tire screech bursts
  private lastScreechAt = 0;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.03);
    }
    if (this.bgmEl) {
      this.bgmEl.muted = muted;
      if (!muted && this.unlocked && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {});
      }
    }
  }

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx?.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.bgmEl && !this.muted && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {});
      }
      return;
    }
    this.unlocked = true;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.85;
        this.masterGain.connect(this.ctx.destination);
        this.setupMotorNodes();
        this.setupRainNodes();
        this.preloadSfx();
      } catch {
        this.ctx = null;
      }
    }

    try {
      this.bgmEl = new Audio('assets/audio/bgm_telemetry.mp3');
      this.bgmEl.loop = true;
      this.bgmEl.volume = 0.28;
      this.bgmEl.muted = this.muted;
      if (!this.muted) {
        this.bgmEl.play().catch(() => {});
      }
    } catch {
      this.bgmEl = null;
    }
  }

  private preloadSfx(): void {
    if (!this.ctx || this.loadingPromise) return;
    const ctx = this.ctx;
    this.loadingPromise = Promise.all(
      (Object.keys(SFX_PATHS) as SfxKey[]).map(async (key) => {
        try {
          const resp = await fetch(SFX_PATHS[key]);
          if (!resp.ok) return;
          const arr = await resp.arrayBuffer();
          const buf = await ctx.decodeAudioData(arr);
          this.buffers.set(key, buf);
        } catch {
          // ignore offline decode issues
        }
      })
    ).then(() => {});
  }

  private setupMotorNodes(): void {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    this.motorGain = ctx.createGain();
    this.motorGain.gain.value = 0;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 820;
    filter.Q.value = 2.2;

    this.motorOsc1 = ctx.createOscillator();
    this.motorOsc1.type = 'sawtooth';
    this.motorOsc1.frequency.value = 140;

    this.motorOsc2 = ctx.createOscillator();
    this.motorOsc2.type = 'triangle';
    this.motorOsc2.frequency.value = 280;

    const g1 = ctx.createGain();
    g1.gain.value = 0.35;
    const g2 = ctx.createGain();
    g2.gain.value = 0.65;

    this.motorOsc1.connect(g1).connect(filter);
    this.motorOsc2.connect(g2).connect(filter);
    filter.connect(this.motorGain).connect(this.masterGain);

    this.motorOsc1.start();
    this.motorOsc2.start();
  }

  private setupRainNodes(): void {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2400;
    hp.Q.value = 0.7;

    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0;

    src.connect(hp).connect(this.rainGain).connect(this.masterGain);
    src.start();
    this.rainSource = src;
  }

  public setRainAmbience(active: boolean): void {
    if (!this.ctx || !this.rainGain) return;
    const target = active ? 0.14 : 0;
    this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
  }

  public updateMotorTelemetry(velocity: number, accel: number, running: boolean, wet: boolean): void {
    if (!this.ctx || !this.motorGain || !this.motorOsc1 || !this.motorOsc2) return;
    const now = this.ctx.currentTime;

    if (!running || velocity <= 0.15) {
      this.motorGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }

    const vNorm = Math.min(1, velocity / 75);
    const braking = accel < -0.5;
    // Futuristic EV inverter whine: rises with speed, shifts harmonic timbre during regen braking
    const baseFreq = 160 + vNorm * 680 + (braking ? 90 : 0);
    this.motorOsc1.frequency.setTargetAtTime(baseFreq, now, 0.04);
    this.motorOsc2.frequency.setTargetAtTime(baseFreq * (braking ? 2.5 : 2.0), now, 0.04);

    const targetGain = 0.06 + vNorm * 0.11 + (braking ? 0.04 : 0);
    this.motorGain.gain.setTargetAtTime(targetGain, now, 0.05);

    // Trigger sharp high-pitch rubber tire screech on heavy deceleration
    const screechThreshold = wet ? -4.2 : -5.6;
    if (braking && accel <= screechThreshold && velocity > 6.5) {
      const msNow = performance.now();
      if (msNow - this.lastScreechAt > 1100) {
        this.lastScreechAt = msNow;
        this.play('screech', wet ? 0.42 : 0.56);
      }
    }
  }

  public play(key: SfxKey, volume = 0.7): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const buf = this.buffers.get(key);
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.value = volume;
    src.connect(g).connect(this.masterGain);
    src.start();
  }

  public destroy(): void {
    try {
      this.motorOsc1?.stop();
      this.motorOsc2?.stop();
      this.rainSource?.stop();
      this.bgmEl?.pause();
    } catch {
      // ignore
    }
  }
}
