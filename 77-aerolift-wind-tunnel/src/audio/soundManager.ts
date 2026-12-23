export class SoundManager {
  private ctx: AudioContext | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private windGain: GainNode | null = null;
  private warnOsc: OscillatorNode | null = null;
  private warnGain: GainNode | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;
  private lastTickTime = 0;

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.bgmAudio && this.bgmAudio.paused && !this.muted) {
        this.bgmAudio.play().catch(() => {});
      }
      return;
    }

    this.unlocked = true;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.setupWarningOscillator();
      }
    } catch {
      this.ctx = null;
    }

    // Background music via HTMLAudioElement (streamed cleanly)
    try {
      const bgm = new Audio('assets/audio/lab_ambient.mp3');
      bgm.loop = true;
      bgm.volume = this.muted ? 0 : 0.28;
      bgm.play().catch(() => {});
      this.bgmAudio = bgm;
    } catch {
      this.bgmAudio = null;
    }

    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.preloadBuffers();
    }
  }

  private setupWarningOscillator(): void {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 420;
      gain.gain.value = 0;
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      this.warnOsc = osc;
      this.warnGain = gain;
    } catch {
      this.warnOsc = null;
      this.warnGain = null;
    }
  }

  private async preloadBuffers(): Promise<void> {
    if (!this.ctx) return;
    const files: Array<[string, string]> = [
      ['wind', 'assets/audio/wind_loop.wav'],
      ['tick', 'assets/audio/dial_tick.wav'],
      ['click', 'assets/audio/button_click.wav'],
      ['pocket', 'assets/audio/pocket_enter.wav'],
      ['pass', 'assets/audio/challenge_pass.wav'],
      ['crash', 'assets/audio/crash_thud.wav'],
    ];

    await Promise.all(
      files.map(async ([key, url]) => {
        try {
          const resp = await fetch(url);
          if (!resp.ok || !this.ctx) return;
          const arr = await resp.arrayBuffer();
          const buf = await this.ctx.decodeAudioData(arr);
          this.buffers.set(key, buf);
          if (key === 'wind') {
            this.startWindLoop();
          }
        } catch {
          // Ignore individual audio load failures gracefully
        }
      }),
    );
  }

  private startWindLoop(): void {
    if (!this.ctx || this.windSource) return;
    const buf = this.buffers.get('wind');
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buf;
      src.loop = true;
      src.playbackRate.value = 1.0;
      gain.gain.value = this.muted ? 0 : 0.14;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
      this.windSource = src;
      this.windGain = gain;
    } catch {
      this.windSource = null;
      this.windGain = null;
    }
  }

  /**
   * Updates continuous wind whoosh pitch/volume and rising low-lift / stall warning tone.
   * warningLevel: 0 (safe) to 1 (critical low-lift / deep stall)
   */
  public updateContinuous(windSpeed: number, stallFactor: number, warningLevel: number, timeSec: number): void {
    if (!this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;

    if (this.windSource && this.windGain) {
      const speedNorm = Math.max(0, Math.min(1, (windSpeed - 20) / 70));
      const targetRate = 0.72 + speedNorm * 0.85 + stallFactor * 0.22;
      const targetVol = this.muted ? 0 : 0.08 + speedNorm * 0.18 + stallFactor * 0.12;
      this.windSource.playbackRate.setTargetAtTime(targetRate, now, 0.08);
      this.windGain.gain.setTargetAtTime(targetVol, now, 0.08);
    }

    if (this.warnOsc && this.warnGain) {
      if (this.muted || warningLevel <= 0.05) {
        this.warnGain.gain.setTargetAtTime(0, now, 0.05);
      } else {
        // Rising warning tone: pitch rises smoothly from 420 Hz up to 1080 Hz as lift drops or stall deepens
        const clamped = Math.min(1, warningLevel);
        const pulseHz = 3.5 + clamped * 6.5;
        const pulse = 0.5 + 0.5 * Math.sin(timeSec * Math.PI * 2 * pulseHz);
        const freq = 420 + clamped * 640 + pulse * 45;
        const vol = (0.04 + clamped * 0.11) * (0.45 + 0.55 * pulse);
        this.warnOsc.frequency.setTargetAtTime(freq, now, 0.04);
        this.warnGain.gain.setTargetAtTime(vol, now, 0.04);
      }
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.bgmAudio) {
      this.bgmAudio.volume = this.muted ? 0 : 0.28;
      if (!this.muted && this.bgmAudio.paused && this.unlocked) {
        this.bgmAudio.play().catch(() => {});
      }
    }
    if (this.muted && this.warnGain && this.ctx) {
      this.warnGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
    }
    if (this.muted && this.windGain && this.ctx) {
      this.windGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
    }
    return this.muted;
  }

  public playTick(): void {
    const nowMs = performance.now();
    if (nowMs - this.lastTickTime < 45) return;
    this.lastTickTime = nowMs;
    this.playOneShot('tick', 0.22);
  }

  public playClick(): void {
    this.playOneShot('click', 0.32);
  }

  public playPocket(): void {
    this.playOneShot('pocket', 0.36);
  }

  public playPass(): void {
    this.playOneShot('pass', 0.45);
  }

  public playCrash(): void {
    this.playOneShot('crash', 0.48);
  }

  private playOneShot(key: string, volume: number): void {
    if (this.muted || !this.ctx || !this.unlocked) return;
    const buf = this.buffers.get(key);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buf;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    } catch {
      // Ignore
    }
  }
}
