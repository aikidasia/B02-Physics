import { Howl, Howler } from 'howler';

export type SfxName =
  | 'clunk'
  | 'creak'
  | 'rope'
  | 'parchment'
  | 'snap'
  | 'strain'
  | 'fanfare'
  | 'crumble';

class SoundManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxName, Howl>> = {};
  private unlocked = false;
  private muted = false;

  public init(initialMuted = false): void {
    this.muted = initialMuted;
    Howler.mute(this.muted);

    if (!this.bgm) {
      this.bgm = new Howl({
        src: ['assets/audio/medieval_theme.mp3'],
        loop: true,
        volume: 0.34,
        preload: true,
      });
    }

    const sfxDefs: Record<SfxName, { path: string; vol: number }> = {
      clunk: { path: 'assets/audio/sfx_clunk.wav', vol: 0.72 },
      creak: { path: 'assets/audio/sfx_creak.wav', vol: 0.55 },
      rope: { path: 'assets/audio/sfx_rope.wav', vol: 0.55 },
      parchment: { path: 'assets/audio/sfx_parchment.wav', vol: 0.5 },
      snap: { path: 'assets/audio/sfx_snap.wav', vol: 0.52 },
      strain: { path: 'assets/audio/sfx_strain.wav', vol: 0.62 },
      fanfare: { path: 'assets/audio/sfx_fanfare.wav', vol: 0.68 },
      crumble: { path: 'assets/audio/sfx_crumble.wav', vol: 0.65 },
    };

    for (const [name, cfg] of Object.entries(sfxDefs) as [SfxName, { path: string; vol: number }][]) {
      if (!this.sfx[name]) {
        this.sfx[name] = new Howl({
          src: [cfg.path],
          volume: cfg.vol,
          preload: true,
        });
      }
    }
  }

  public unlockAndStartBgm(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().catch(() => {});
      }
    }
    if (this.bgm && !this.bgm.playing() && !this.muted) {
      this.bgm.play();
    }
  }

  public play(name: SfxName, rate = 1.0): void {
    if (this.muted) return;
    if (!this.unlocked) {
      this.unlocked = true;
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().catch(() => {});
      }
    }
    const sound = this.sfx[name];
    if (sound) {
      const id = sound.play();
      if (rate !== 1.0) {
        sound.rate(rate, id);
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    if (!this.muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
    return this.muted;
  }
}

export const soundManager = new SoundManager();
