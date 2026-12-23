export type SfxKey =
  | 'tick'
  | 'tock'
  | 'chime_gold'
  | 'chime_miss'
  | 'wrench_snap'
  | 'gear_lockup'
  | 'blackout_flicker'
  | 'level_complete'
  | 'ui_click';

const SFX_FILES: Record<SfxKey, string> = {
  tick: 'assets/audio/tick.wav',
  tock: 'assets/audio/tock.wav',
  chime_gold: 'assets/audio/chime_gold.wav',
  chime_miss: 'assets/audio/chime_miss.wav',
  wrench_snap: 'assets/audio/wrench_snap.wav',
  gear_lockup: 'assets/audio/gear_lockup.wav',
  blackout_flicker: 'assets/audio/blackout_flicker.wav',
  level_complete: 'assets/audio/level_complete.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

export class HorologyAudio {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgmAudio: HTMLAudioElement | null = null;
  private bgmGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.03);
    }
    if (this.bgmAudio) {
      this.bgmAudio.muted = muted;
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.loadingStarted) {
      this.loadingStarted = true;
      this.preloadSfx();
      this.startBgm();
    } else if (this.bgmAudio && this.bgmAudio.paused) {
      this.bgmAudio.play().catch(() => {});
    }

    this.unlocked = true;
  }

  private preloadSfx(): void {
    if (!this.ctx) return;
    for (const [key, url] of Object.entries(SFX_FILES) as [SfxKey, string][]) {
      fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => (buf && this.ctx ? this.ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        })
        .catch(() => {});
    }
  }

  private startBgm(): void {
    if (this.bgmAudio) return;
    const audio = new Audio('assets/audio/clockwork_bgm.mp3');
    audio.loop = true;
    audio.volume = 0.24;
    audio.muted = this.muted;
    this.bgmAudio = audio;
    audio.play().catch(() => {});
  }

  public setBlackoutDampening(active: boolean): void {
    if (!this.bgmAudio) return;
    // Lower BGM slightly during blackouts so the pitch-shifting acoustic echoes shine clearly
    this.bgmAudio.volume = active ? 0.1 : 0.24;
  }

  public playSfx(key: SfxKey, volume = 0.7, playbackRate = 1.0): void {
    if (!this.unlocked || this.muted || !this.ctx || !this.masterGain) return;
    const buffer = this.buffers.get(key);
    if (!buffer) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.value = playbackRate;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.masterGain);
      src.start();
    } catch {
      // Ignore transient audio context errors
    }
  }

  /**
   * Plays a rich resonant acoustic echo for pendulum swings.
   * Especially vital during Sudden Blackouts:
   * - `periodError` = (T - 1.000): negative = too fast (sharp/high), positive = too slow (flat/low).
   * - As |periodError| -> 0, the echo converges to a pure, warm golden D5 + A5 harmonic fifth!
   */
  public playAcousticEcho(periodError: number, blackoutActive: boolean, bobTimbreDetune = 0): void {
    if (!this.unlocked || this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const absErr = Math.abs(periodError);
    // Closeness 0..1 (1 = dead on 1.000s)
    const closeness = Math.max(0, 1 - absErr / 0.28);

    // Base target harmonic frequency (D5 = 587.33 Hz)
    // If T > 1.0 (too slow), pitch drops; if T < 1.0 (too fast), pitch rises
    const pitchShiftSemitones = Math.max(-6, Math.min(6, -periodError * 18));
    const baseFreq = 587.33 * Math.pow(2, pitchShiftSemitones / 12);

    const vol = blackoutActive ? 0.26 : 0.08 + closeness * 0.07;

    // Primary resonant bell tone
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc1.detune.setValueAtTime(bobTimbreDetune, now);

    const g1 = this.ctx.createGain();
    g1.gain.setValueAtTime(0.001, now);
    g1.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    g1.gain.exponentialRampToValueAtTime(0.0008, now + (blackoutActive ? 0.95 : 0.45));

    osc1.connect(g1);
    g1.connect(this.masterGain);
    osc1.start(now);
    osc1.stop(now + (blackoutActive ? 1.0 : 0.5));

    // Harmonic overtone / echo tail (converges to pure fifth 1.5x when close to 1.00s)
    const harmonicRatio = 1.5 + (1 - closeness) * 0.16 * Math.sign(periodError || 1);
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(baseFreq * harmonicRatio, now + 0.06);

    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.setValueAtTime(0.001, now + 0.06);
    g2.gain.exponentialRampToValueAtTime(vol * (0.25 + closeness * 0.45), now + 0.09);
    g2.gain.exponentialRampToValueAtTime(0.0008, now + (blackoutActive ? 1.15 : 0.52));

    osc2.connect(g2);
    g2.connect(this.masterGain);
    osc2.start(now + 0.06);
    osc2.stop(now + (blackoutActive ? 1.2 : 0.55));
  }

  /**
   * Subtle pure golden pulse on the exact 1.000s metronome reference beat.
   */
  public playMetronomeBeat(blackoutActive: boolean): void {
    if (!this.unlocked || this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now); // A5 crisp reference chime
    const gain = this.ctx.createGain();
    const peak = blackoutActive ? 0.16 : 0.075;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.19);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.21);
  }
}

export const audioManager = new HorologyAudio();
