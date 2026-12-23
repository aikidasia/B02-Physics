import { Howl, Howler } from 'howler';

export type SfxKey = 'tick' | 'select' | 'launch' | 'brake' | 'bumper' | 'score' | 'miss';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private unlocked = false;
  private muted = false;
  private lastTickTime = 0;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
    Howler.mute(this.muted);
  }

  public init(): void {
    if (this.bgm) return;

    this.bgm = new Howl({
      src: ['assets/audio/bgm_arcade.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const sfxFiles: Record<SfxKey, { src: string; vol: number }> = {
      tick: { src: 'assets/audio/sfx_tick.wav', vol: 0.42 },
      select: { src: 'assets/audio/sfx_select.wav', vol: 0.5 },
      launch: { src: 'assets/audio/sfx_launch.wav', vol: 0.68 },
      brake: { src: 'assets/audio/sfx_brake.wav', vol: 0.58 },
      bumper: { src: 'assets/audio/sfx_bumper.wav', vol: 0.62 },
      score: { src: 'assets/audio/sfx_score.wav', vol: 0.72 },
      miss: { src: 'assets/audio/sfx_miss.wav', vol: 0.55 },
    };

    (Object.keys(sfxFiles) as SfxKey[]).forEach((key) => {
      this.sfx[key] = new Howl({
        src: [sfxFiles[key].src],
        volume: sfxFiles[key].vol,
        preload: true,
      });
    });
  }

  public unlockAndStartBgm(): void {
    this.init();
    if (!this.unlocked) {
      this.unlocked = true;
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume().catch(() => {});
      }
    }
    if (this.bgm && !this.bgm.playing() && !this.muted) {
      this.bgm.play();
    }
  }

  public playSfx(key: SfxKey, rate = 1.0): void {
    if (this.muted || !this.unlocked) return;
    if (key === 'tick') {
      const now = performance.now();
      if (now - this.lastTickTime < 42) return;
      this.lastTickTime = now;
    }
    const sound = this.sfx[key];
    if (!sound) return;
    const id = sound.play();
    if (rate !== 1.0) {
      sound.rate(rate, id);
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    Howler.mute(this.muted);
    if (!this.muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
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
