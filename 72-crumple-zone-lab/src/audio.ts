export type SfxKey =
  | 'ui_click'
  | 'beep'
  | 'launch'
  | 'klaxon'
  | 'airbag_pop'
  | 'crumple'
  | 'crack'
  | 'pass_chime';

const SFX_PATHS: Record<SfxKey, string> = {
  ui_click: 'assets/audio/ui_click.wav',
  beep: 'assets/audio/beep.wav',
  launch: 'assets/audio/launch.wav',
  klaxon: 'assets/audio/klaxon.wav',
  airbag_pop: 'assets/audio/airbag_pop.wav',
  crumple: 'assets/audio/crumple.wav',
  crack: 'assets/audio/crack.wav',
  pass_chime: 'assets/audio/pass_chime.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgm: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;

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
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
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
    }
    if (!this.bgm) {
      this.bgm = new Audio('assets/audio/lab_bgm.mp3');
      this.bgm.loop = true;
      this.bgm.volume = 0.24;
      this.bgm.muted = this.muted;
    }
    this.unlocked = true;
    if (!this.muted && this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  private preloadSfx(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    (Object.keys(SFX_PATHS) as SfxKey[]).forEach((key) => {
      fetch(SFX_PATHS[key])
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => (buf ? ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        })
        .catch(() => {});
    });
  }

  public play(key: SfxKey, volume = 0.7, rate = 1.0): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const buffer = this.buffers.get(key);
    if (!buffer) return;
    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buffer;
      src.playbackRate.value = rate;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Ignore playback errors in headless environments
    }
  }
}
