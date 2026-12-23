export type SfxName =
  | 'click'
  | 'shutter_flash'
  | 'dim_flash'
  | 'spark'
  | 'fuse_blow'
  | 'capture_chime'
  | 'journal_unlock'
  | 'meteor_alert';

const SFX_URLS: Record<SfxName, string> = {
  click: 'assets/audio/sfx_click.wav',
  shutter_flash: 'assets/audio/sfx_shutter_flash.wav',
  dim_flash: 'assets/audio/sfx_dim_flash.wav',
  spark: 'assets/audio/sfx_spark.wav',
  fuse_blow: 'assets/audio/sfx_fuse_blow.wav',
  capture_chime: 'assets/audio/sfx_capture_chime.wav',
  journal_unlock: 'assets/audio/sfx_journal_unlock.wav',
  meteor_alert: 'assets/audio/sfx_meteor_alert.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxName, AudioBuffer>();
  private bgm: HTMLAudioElement | null = null;
  private whineOsc: OscillatorNode | null = null;
  private whineGain: GainNode | null = null;
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;
  private lastSparkTime = 0;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgm) {
      this.bgm.muted = muted;
      if (!muted && this.unlocked && this.bgm.paused) {
        this.bgm.play().catch(() => {});
      }
    }
    if (this.whineGain && this.ctx) {
      this.whineGain.gain.setTargetAtTime(muted ? 0 : 0.008, this.ctx.currentTime, 0.08);
    }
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

    if (!this.loadingStarted) {
      this.loadingStarted = true;
      this.preloadSfx();
      this.initBgm();
      this.initWhine();
    }

    this.unlocked = true;
    if (this.bgm && !this.muted && this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  private initBgm(): void {
    const audio = new Audio('assets/audio/bgm_starlight.mp3');
    audio.loop = true;
    audio.volume = 0.28;
    audio.muted = this.muted;
    this.bgm = audio;
    if (!this.muted) {
      audio.play().catch(() => {});
    }
  }

  private initWhine(): void {
    if (!this.ctx || this.whineOsc) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 320;
      gain.gain.value = 0;
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      this.whineOsc = osc;
      this.whineGain = gain;
    } catch {
      // Ignore audio hardware limitations in headless environments
    }
  }

  private preloadSfx(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    (Object.keys(SFX_URLS) as SfxName[]).forEach((name) => {
      fetch(SFX_URLS[name])
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => (buf ? ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) this.buffers.set(name, decoded);
        })
        .catch(() => {});
    });
  }

  public updateChargeWhine(chargeRatio: number, isCharging: boolean, fuseBurnout: boolean): void {
    if (!this.ctx || !this.whineOsc || !this.whineGain || !this.unlocked) return;
    const now = this.ctx.currentTime;
    if (this.muted || fuseBurnout || !isCharging || chargeRatio > 0.985 || chargeRatio < 0.02) {
      this.whineGain.gain.setTargetAtTime(0, now, 0.12);
      return;
    }
    // Authentic camera flash capacitor whine: gentle rising sine pitch as voltage climbs
    const freq = 260 + Math.pow(chargeRatio, 1.35) * 1450;
    const targetGain = 0.012 * (1 - chargeRatio * 0.65);
    this.whineOsc.frequency.setTargetAtTime(freq, now, 0.08);
    this.whineGain.gain.setTargetAtTime(targetGain, now, 0.08);
  }

  public play(name: SfxName, volume = 0.65): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    if (name === 'spark') {
      const now = performance.now();
      if (now - this.lastSparkTime < 420) return;
      this.lastSparkTime = now;
    }
    const buf = this.buffers.get(name);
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
      // Ignore playback errors
    }
  }
}
