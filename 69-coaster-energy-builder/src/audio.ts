import { Howl, Howler } from 'howler';

export type SfxName =
  | 'click'
  | 'launch'
  | 'dino_cheer'
  | 'stall_puff'
  | 'fireworks'
  | 'unlock'
  | 'loop_whoosh';

class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxName, Howl>> = {};
  private unlocked = false;
  private muted = false;
  private initialized = false;

  public init(initialMuted = false): void {
    if (this.initialized) return;
    this.initialized = true;
    this.muted = initialMuted;
    Howler.mute(this.muted);

    this.bgm = new Howl({
      src: ['assets/audio/park_theme.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const files: Record<SfxName, { path: string; vol: number }> = {
      click: { path: 'assets/audio/sfx_click.wav', vol: 0.55 },
      launch: { path: 'assets/audio/sfx_launch.wav', vol: 0.65 },
      dino_cheer: { path: 'assets/audio/sfx_dino_cheer.wav', vol: 0.72 },
      stall_puff: { path: 'assets/audio/sfx_stall_puff.wav', vol: 0.7 },
      fireworks: { path: 'assets/audio/sfx_fireworks.wav', vol: 0.65 },
      unlock: { path: 'assets/audio/sfx_unlock.wav', vol: 0.7 },
      loop_whoosh: { path: 'assets/audio/sfx_loop_whoosh.wav', vol: 0.55 },
    };

    for (const [key, cfg] of Object.entries(files) as Array<[SfxName, { path: string; vol: number }]>) {
      this.sfx[key] = new Howl({
        src: [cfg.path],
        volume: cfg.vol,
        preload: true,
      });
    }
  }

  public unlockAndStartBgm(): void {
    if (!this.initialized) this.init(this.muted);
    if (!this.unlocked) {
      this.unlocked = true;
      try {
        if (Howler.ctx && Howler.ctx.state === 'suspended') {
          Howler.ctx.resume().catch(() => {});
        }
      } catch {
        // ignore
      }
    }
    if (this.bgm && !this.bgm.playing() && !this.muted) {
      try {
        this.bgm.play();
      } catch {
        // ignore autoplay block
      }
    }
  }

  public play(name: SfxName): void {
    if (!this.unlocked || this.muted) return;
    const h = this.sfx[name];
    if (h) {
      try {
        h.play();
      } catch {
        // ignore
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
    if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      try {
        this.bgm.play();
      } catch {
        // ignore
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }
}

export const audioManager = new AudioManager();
