type SfxName =
  | 'ui_click'
  | 'lock_chime'
  | 'slowmo_snap'
  | 'scan_hit'
  | 'scan_miss'
  | 'scan_complete'
  | 'debris_hit'
  | 'glare_alert'
  | 'upgrade_buy';

const SFX_FILES: Record<SfxName, string> = {
  ui_click: 'assets/audio/ui_click.wav',
  lock_chime: 'assets/audio/lock_chime.wav',
  slowmo_snap: 'assets/audio/slowmo_snap.wav',
  scan_hit: 'assets/audio/scan_hit.wav',
  scan_miss: 'assets/audio/scan_miss.wav',
  scan_complete: 'assets/audio/scan_complete.wav',
  debris_hit: 'assets/audio/debris_hit.wav',
  glare_alert: 'assets/audio/glare_alert.wav',
  upgrade_buy: 'assets/audio/upgrade_buy.wav',
};

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxName, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private muted = false;
  private unlocked = false;

  // Continuous synthesized mechanical audio nodes
  private wheelOsc: OscillatorNode | null = null;
  private wheelGain: GainNode | null = null;
  private wingOsc: OscillatorNode | null = null;
  private wingGain: GainNode | null = null;
  private lastGlareAlertTime = 0;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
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

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.bgmEl && this.bgmEl.paused && !this.muted) {
        this.bgmEl.play().catch(() => {});
      }
      return;
    }
    this.unlocked = true;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.setupContinuousMotors();
      this.preloadSfx();
    }

    const bgm = new Audio('assets/audio/ambient_space.mp3');
    bgm.loop = true;
    bgm.volume = 0.28;
    bgm.muted = this.muted;
    this.bgmEl = bgm;
    if (!this.muted) {
      bgm.play().catch(() => {});
    }
  }

  private setupContinuousMotors(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // Reaction wheel hum (smooth sine + subtle triangle through lowpass)
    const wFilter = this.ctx.createBiquadFilter();
    wFilter.type = 'lowpass';
    wFilter.frequency.setValueAtTime(420, now);

    const wGain = this.ctx.createGain();
    wGain.gain.setValueAtTime(0, now);

    const wOsc = this.ctx.createOscillator();
    wOsc.type = 'triangle';
    wOsc.frequency.setValueAtTime(95, now);

    wOsc.connect(wFilter);
    wFilter.connect(wGain);
    wGain.connect(this.ctx.destination);
    wOsc.start(now);

    this.wheelOsc = wOsc;
    this.wheelGain = wGain;

    // Wing actuator servo whir
    const aFilter = this.ctx.createBiquadFilter();
    aFilter.type = 'bandpass';
    aFilter.frequency.setValueAtTime(340, now);
    aFilter.Q.setValueAtTime(2.5, now);

    const aGain = this.ctx.createGain();
    aGain.gain.setValueAtTime(0, now);

    const aOsc = this.ctx.createOscillator();
    aOsc.type = 'sawtooth';
    aOsc.frequency.setValueAtTime(160, now);

    aOsc.connect(aFilter);
    aFilter.connect(aGain);
    aGain.connect(this.ctx.destination);
    aOsc.start(now);

    this.wingOsc = aOsc;
    this.wingGain = aGain;
  }

  private preloadSfx(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    for (const [name, url] of Object.entries(SFX_FILES) as [SfxName, string][]) {
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((ab) => (ab ? ctx.decodeAudioData(ab) : null))
        .then((buf) => {
          if (buf) this.buffers.set(name, buf);
        })
        .catch(() => {});
    }
  }

  public play(name: SfxName, volume = 0.65): void {
    if (this.muted || !this.ctx) return;
    if (name === 'glare_alert') {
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
      // Ignore audio scheduling errors when tab is backgrounded
    }
  }

  public updateMotors(wheelNormSpeed: number, wingMoving: boolean, activeGameplay: boolean): void {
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
}
