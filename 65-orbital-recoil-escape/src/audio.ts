export class OrbitalAudio {
  private ctx: AudioContext | null = null;
  private bgm: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private bgmVolume = 0.34;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.bgm) {
      this.bgm = new Audio('assets/audio/orbital_bgm.mp3');
      this.bgm.loop = true;
      this.bgm.volume = this.muted ? 0 : this.bgmVolume;
    }
    this.unlocked = true;
    if (!this.muted && this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.bgm) {
      this.bgm.volume = this.muted ? 0 : this.bgmVolume;
      if (this.muted) {
        this.bgm.pause();
      } else if (this.unlocked) {
        this.bgm.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) return null;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Deep hydraulic push-off thump + crisp contact click, scaled by target mass */
  public playPush(targetKind: 'wrench' | 'crate' | 'satellite' | 'toss'): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (targetKind === 'wrench' || targetKind === 'toss') {
      // Metallic wrench clink + light glove flick
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1180, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.09);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);

      const ping = ctx.createOscillator();
      const pGain = ctx.createGain();
      ping.type = 'sine';
      ping.frequency.setValueAtTime(2150, now);
      ping.frequency.exponentialRampToValueAtTime(1650, now + 0.07);
      pGain.gain.setValueAtTime(0.08, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      ping.connect(pGain);
      pGain.connect(ctx.destination);
      ping.start(now);
      ping.stop(now + 0.09);
      return;
    }

    const isHeavy = targetKind === 'satellite';
    // Bass recoil thump
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(isHeavy ? 145 : 185, now);
    sub.frequency.exponentialRampToValueAtTime(isHeavy ? 42 : 64, now + (isHeavy ? 0.24 : 0.17));
    subGain.gain.setValueAtTime(isHeavy ? 0.34 : 0.24, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + (isHeavy ? 0.26 : 0.19));
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.28);

    // Metallic hull resonance
    const clank = ctx.createOscillator();
    const clankGain = ctx.createGain();
    clank.type = 'triangle';
    clank.frequency.setValueAtTime(isHeavy ? 310 : 480, now);
    clank.frequency.exponentialRampToValueAtTime(isHeavy ? 180 : 280, now + 0.12);
    clankGain.gain.setValueAtTime(0.14, now);
    clankGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    clank.connect(clankGain);
    clankGain.connect(ctx.destination);
    clank.start(now);
    clank.stop(now + 0.14);
  }

  /** Elastic twangy ricochet off a drifting solar panel */
  public playSolarBounce(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.24);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(850, now);
    filter.Q.setValueAtTime(3.2, now);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  /** Urgent pulsing debris shower warning beep */
  public playDebrisWarning(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    for (let i = 0; i < 2; i++) {
      const start = now + i * 0.16;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, start);
      osc.frequency.setValueAtTime(660, start + 0.05);
      gain.gain.setValueAtTime(0.075, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.12);
    }
  }

  /** Meteoroid impact on cover or astronaut suit */
  public playMeteorHit(hitAstronaut: boolean): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(hitAstronaut ? 700 : 1200, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(hitAstronaut ? 0.32 : 0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    if (hitAstronaut) {
      const alarm = ctx.createOscillator();
      const aGain = ctx.createGain();
      alarm.type = 'sawtooth';
      alarm.frequency.setValueAtTime(340, now);
      alarm.frequency.linearRampToValueAtTime(160, now + 0.28);
      aGain.gain.setValueAtTime(0.16, now);
      aGain.gain.exponentialRampToValueAtTime(0.001, now + 0.29);
      alarm.connect(aGain);
      aGain.connect(ctx.destination);
      alarm.start(now);
      alarm.stop(now + 0.3);
    }
  }

  /** Pressurized airlock depressurization hiss + mechanical latch */
  public playAirlockDepressurize(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Mechanical latch clunk
    const latch = ctx.createOscillator();
    const lGain = ctx.createGain();
    latch.type = 'triangle';
    latch.frequency.setValueAtTime(190, now);
    latch.frequency.exponentialRampToValueAtTime(75, now + 0.15);
    lGain.gain.setValueAtTime(0.28, now);
    lGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    latch.connect(lGain);
    lGain.connect(ctx.destination);
    latch.start(now);
    latch.stop(now + 0.17);

    // Pressurized gas venting hiss (bandpass-swept white noise)
    const dur = 1.25;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      const env = Math.min(1, t * 12) * Math.pow(1 - t, 1.4);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const hiss = ctx.createBufferSource();
    hiss.buffer = buffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2800, now + 0.08);
    bp.frequency.exponentialRampToValueAtTime(900, now + dur);
    bp.Q.setValueAtTime(1.4, now);

    const hGain = ctx.createGain();
    hGain.gain.setValueAtTime(0.28, now + 0.06);
    hGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    hiss.connect(bp);
    bp.connect(hGain);
    hGain.connect(ctx.destination);
    hiss.start(now + 0.06);
  }

  /** Bright sci-fi harmonic victory chime */
  public playVictoryChime(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.16, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.46);
    });
  }

  /** Crisp UI click for mass pack toggle & buttons */
  public playUiClick(pitch = 620): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.3, now + 0.045);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }
}
