export type SfxKey =
  | 'launch'
  | 'booster'
  | 'dock_perfect'
  | 'dock_good'
  | 'clang'
  | 'steam'
  | 'click'
  | 'apex_ping';

const SFX_URLS: Record<SfxKey, string> = {
  launch: 'assets/audio/sfx_launch.wav',
  booster: 'assets/audio/sfx_booster.wav',
  dock_perfect: 'assets/audio/sfx_dock_perfect.wav',
  dock_good: 'assets/audio/sfx_dock_good.wav',
  clang: 'assets/audio/sfx_clang.wav',
  steam: 'assets/audio/sfx_steam.wav',
  click: 'assets/audio/sfx_click.wav',
  apex_ping: 'assets/audio/sfx_apex_ping.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private boosterSource: AudioBufferSourceNode | null = null;
  private boosterGain: GainNode | null = null;
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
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
      this.initBgm();
    }
    this.unlocked = true;
    this.syncBgmPlayback();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgmEl) {
      this.bgmEl.muted = muted;
      if (!muted && this.unlocked) {
        this.bgmEl.play().catch(() => {});
      }
    }
    if (this.boosterGain && this.ctx) {
      this.boosterGain.gain.setTargetAtTime(muted ? 0 : 0.24, this.ctx.currentTime, 0.04);
    }
  }

  private initBgm(): void {
    try {
      const el = new Audio('assets/audio/bgm_shaft.mp3');
      el.loop = true;
      el.volume = 0.28;
      el.muted = this.muted;
      this.bgmEl = el;
    } catch {
      this.bgmEl = null;
    }
  }

  private syncBgmPlayback(): void {
    if (this.bgmEl && !this.muted && this.bgmEl.paused) {
      this.bgmEl.play().catch(() => {});
    }
  }

  private preloadSfx(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    (Object.keys(SFX_URLS) as SfxKey[]).forEach((key) => {
      fetch(SFX_URLS[key])
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((arr) => (arr ? ctx.decodeAudioData(arr) : null))
        .then((buf) => {
          if (buf) this.buffers.set(key, buf);
        })
        .catch(() => {});
    });
  }

  public play(key: SfxKey, volume = 0.65, rate = 1.0): void {
    if (this.muted || !this.ctx || !this.unlocked) return;
    const buf = this.buffers.get(key);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rate;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // ignore audio errors
    }
  }

  public startBooster(intensity = 1.0): void {
    this.stopBooster();
    if (!this.ctx || !this.unlocked) return;
    const buf = this.buffers.get('booster');
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.playbackRate.value = 0.85 + intensity * 0.35;
      const gain = this.ctx.createGain();
      gain.gain.value = this.muted ? 0 : 0.14 + intensity * 0.18;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
      this.boosterSource = src;
      this.boosterGain = gain;
    } catch {
      // ignore
    }
  }

  public stopBooster(): void {
    if (this.boosterSource) {
      try {
        this.boosterSource.stop();
        this.boosterSource.disconnect();
      } catch {
        // ignore
      }
      this.boosterSource = null;
    }
    if (this.boosterGain) {
      try {
        this.boosterGain.disconnect();
      } catch {
        // ignore
      }
      this.boosterGain = null;
    }
  }
}
