import { Howl, Howler } from 'howler';

export type SfxName =
  | 'elastic_bounce'
  | 'magnetic_lock'
  | 'crate_collect'
  | 'oil_slide'
  | 'launch'
  | 'wall_bump'
  | 'ui_click'
  | 'level_complete';

class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxName, Howl>> = {};
  private unlocked = false;
  private muted = false;
  private lastOilTime = 0;

  public init(initialMuted = false): void {
    this.muted = initialMuted;
    Howler.mute(this.muted);

    if (!this.bgm) {
      this.bgm = new Howl({
        src: ['assets/audio/bgm_warehouse.mp3'],
        loop: true,
        volume: 0.28,
        preload: true,
      });
    }

    const names: SfxName[] = [
      'elastic_bounce',
      'magnetic_lock',
      'crate_collect',
      'oil_slide',
      'launch',
      'wall_bump',
      'ui_click',
      'level_complete',
    ];
    for (const name of names) {
      if (!this.sfx[name]) {
        this.sfx[name] = new Howl({
          src: [`assets/audio/${name}.wav`],
          volume: name === 'ui_click' ? 0.35 : name === 'oil_slide' ? 0.32 : 0.55,
          preload: true,
        });
      }
    }
  }

  public unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume();
      }
      if (this.bgm && !this.bgm.playing() && !this.muted) {
        this.bgm.play();
      }
    } catch {
      // Ignore autoplay errors
    }
  }

  public play(name: SfxName, rate = 1.0, volumeScale = 1.0): void {
    if (this.muted || !this.unlocked) return;
    const now = performance.now();
    if (name === 'oil_slide') {
      if (now - this.lastOilTime < 380) return;
      this.lastOilTime = now;
    }
    const sound = this.sfx[name];
    if (!sound) return;
    const id = sound.play();
    sound.rate(Math.max(0.7, Math.min(1.4, rate)), id);
    const baseVol = name === 'ui_click' ? 0.35 : name === 'oil_slide' ? 0.32 : 0.55;
    sound.volume(Math.min(1, baseVol * volumeScale), id);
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

export const audio = new AudioManager();
