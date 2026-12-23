export type SfxKey =
  | 'ratchet'
  | 'launch'
  | 'splash'
  | 'stone_thud'
  | 'rock_hit'
  | 'victory'
  | 'ui_click';

const SFX_URLS: Record<SfxKey, string> = {
  ratchet: 'assets/audio/sfx_ratchet.wav',
  launch: 'assets/audio/sfx_launch.wav',
  splash: 'assets/audio/sfx_splash.wav',
  stone_thud: 'assets/audio/sfx_stone_thud.wav',
  rock_hit: 'assets/audio/sfx_rock_hit.wav',
  victory: 'assets/audio/sfx_victory.wav',
  ui_click: 'assets/audio/sfx_ui_click.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgm: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private lastRatchetMs = 0;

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
        this.preloadSfx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.bgm) {
      const audio = new Audio('assets/audio/bgm_renaissance.mp3');
      audio.loop = true;
      audio.volume = 0.28;
      this.bgm = audio;
    }

    this.unlocked = true;
    if (!this.muted && this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  private preloadSfx(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    (Object.keys(SFX_URLS) as SfxKey[]).forEach((key) => {
      fetch(SFX_URLS[key])
        .then((res) => res.arrayBuffer())
        .then((arr) => ctx.decodeAudioData(arr))
        .then((buf) => {
          this.buffers.set(key, buf);
        })
        .catch(() => {
          // Graceful fallback if audio unavailable
        });
    });
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgm) {
      if (muted) {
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

  public playSfx(key: SfxKey, volume = 0.75, pitchRate = 1.0): void {
    if (this.muted || !this.unlocked || !this.ctx) return;

    if (key === 'ratchet') {
      const now = performance.now();
      if (now - this.lastRatchetMs < 65) return;
      this.lastRatchetMs = now;
    }

    const buffer = this.buffers.get(key);
    if (!buffer) return;

    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.value = pitchRate;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Ignore decode/start race
    }
  }
}
