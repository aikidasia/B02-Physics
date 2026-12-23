/**
 * AudioEngine: Plays looping transit BGM (assets/audio/bgm_transit.mp3)
 * and synthesizes crisp transit control-room sound effects via WebAudio.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private bgm: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private lastWarnTime = 0;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.bgm) {
      this.bgm.muted = mute;
      if (!mute && this.unlocked && this.bgm.paused) {
        this.bgm.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.bgm && !this.muted && this.bgm.paused) {
        this.bgm.play().catch(() => {});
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
      }
    } catch {
      this.ctx = null;
    }

    try {
      const audio = new Audio('assets/audio/bgm_transit.mp3');
      audio.loop = true;
      audio.volume = 0.24;
      audio.muted = this.muted;
      this.bgm = audio;
      if (!this.muted) {
        audio.play().catch(() => {});
      }
    } catch {
      this.bgm = null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
    endFreq?: number
  ): void {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio scheduling errors
    }
  }

  public playClick(): void {
    this.playTone(740, 0.045, 'triangle', 0.09, 0, 520);
  }

  public playDispatch(): void {
    this.playTone(440, 0.11, 'sine', 0.14, 0);
    this.playTone(660, 0.16, 'triangle', 0.14, 0.07);
    this.playTone(880, 0.22, 'sine', 0.12, 0.14);
  }

  public playStationBell(): void {
    // Classic crisp dual-tone transit chime
    this.playTone(1046.5, 0.35, 'sine', 0.16, 0);
    this.playTone(1318.5, 0.55, 'sine', 0.15, 0.16);
    this.playTone(2093, 0.22, 'triangle', 0.05, 0);
  }

  public playBoost(): void {
    this.playTone(320, 0.32, 'sawtooth', 0.07, 0, 1280);
    this.playTone(640, 0.36, 'sine', 0.11, 0.04, 1560);
  }

  public playWarning(): void {
    const now = performance.now();
    if (now - this.lastWarnTime < 750) return;
    this.lastWarnTime = now;
    this.playTone(880, 0.08, 'square', 0.06, 0);
    this.playTone(880, 0.08, 'square', 0.06, 0.11);
  }

  public playPenalty(): void {
    this.playTone(240, 0.18, 'sawtooth', 0.11, 0, 180);
    this.playTone(170, 0.24, 'sawtooth', 0.11, 0.14, 130);
  }

  public playCollision(): void {
    this.playTone(160, 0.35, 'sawtooth', 0.18, 0, 48);
    this.playTone(110, 0.42, 'square', 0.14, 0.05, 42);
    this.playTone(580, 0.12, 'square', 0.1, 0.12);
    this.playTone(420, 0.18, 'square', 0.1, 0.25);
  }

  public playBadgeFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.42, 'triangle', 0.13, i * 0.085);
    });
  }
}
