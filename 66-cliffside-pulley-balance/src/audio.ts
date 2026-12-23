export type SfxName =
  | 'ratchet'
  | 'brake_release'
  | 'creak'
  | 'snap'
  | 'bell'
  | 'crash'
  | 'upgrade';

const SFX_PATHS: Record<SfxName, string> = {
  ratchet: 'assets/audio/sfx_ratchet.wav',
  brake_release: 'assets/audio/sfx_brake_release.wav',
  creak: 'assets/audio/sfx_creak.wav',
  snap: 'assets/audio/sfx_snap.wav',
  bell: 'assets/audio/sfx_bell.wav',
  crash: 'assets/audio/sfx_crash.wav',
  upgrade: 'assets/audio/sfx_upgrade.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxName, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private loadingPromise: Promise<void> | null = null;
  private lastCreakMs = 0;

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
      if (!mute && this.unlocked && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {});
      }
    }
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.unlocked) {
      this.unlocked = true;
      this.preloadBuffers();
      this.startBgm();
    } else if (this.bgmEl && !this.muted && this.bgmEl.paused) {
      this.bgmEl.play().catch(() => {});
    }
  }

  private preloadBuffers(): void {
    if (this.loadingPromise || !this.ctx) return;
    const ctx = this.ctx;
    this.loadingPromise = Promise.all(
      (Object.keys(SFX_PATHS) as SfxName[]).map(async (name) => {
        try {
          const resp = await fetch(SFX_PATHS[name]);
          if (!resp.ok) return;
          const arr = await resp.arrayBuffer();
          const decoded = await ctx.decodeAudioData(arr);
          this.buffers.set(name, decoded);
        } catch {
          // Ignore individual audio decode failures
        }
      })
    ).then(() => undefined);
  }

  private startBgm(): void {
    if (this.bgmEl) return;
    const el = new Audio('assets/audio/quarry_bgm.mp3');
    el.loop = true;
    el.volume = 0.28;
    el.muted = this.muted;
    this.bgmEl = el;
    if (!this.muted) {
      el.play().catch(() => {});
    }
  }

  public play(name: SfxName, volume = 0.7): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    if (name === 'creak') {
      const now = performance.now();
      if (now - this.lastCreakMs < 550) return;
      this.lastCreakMs = now;
    }
    const buf = this.buffers.get(name);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.value = Math.max(0, Math.min(1, volume));
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Safe no-op
    }
  }
}
