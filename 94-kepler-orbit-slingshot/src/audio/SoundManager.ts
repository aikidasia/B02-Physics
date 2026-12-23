import { Howl, Howler } from 'howler';

type SfxKey =
  | 'thruster_burn'
  | 'shutter_snap'
  | 'flare_warn'
  | 'flare_gust'
  | 'transfer_chime'
  | 'ui_click'
  | 'mission_complete'
  | 'mission_fail';

class SoundManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private initialized = false;
  private unlocked = false;
  private muted = false;

  public init(initialMuted = false): void {
    if (this.initialized) return;
    this.initialized = true;
    this.muted = initialMuted;
    Howler.mute(this.muted);

    this.bgm = new Howl({
      src: ['assets/audio/ambient_orbit.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const sfxConfig: Record<SfxKey, number> = {
      thruster_burn: 0.55,
      shutter_snap: 0.72,
      flare_warn: 0.45,
      flare_gust: 0.52,
      transfer_chime: 0.6,
      ui_click: 0.35,
      mission_complete: 0.65,
      mission_fail: 0.55,
    };

    (Object.keys(sfxConfig) as SfxKey[]).forEach((key) => {
      this.sfx[key] = new Howl({
        src: [`assets/audio/${key}.wav`],
        volume: sfxConfig[key],
        preload: true,
      });
    });
  }

  public unlockAndStartBgm(): void {
    if (!this.initialized) this.init(this.muted);
    if (!this.unlocked) {
      this.unlocked = true;
      try {
        if (Howler.ctx && Howler.ctx.state === 'suspended') {
          void Howler.ctx.resume();
        }
      } catch {
        // ignore autoplay resume errors
      }
    }
    if (this.bgm && !this.bgm.playing() && !this.muted) {
      this.bgm.play();
    }
  }

  public play(key: SfxKey): void {
    if (!this.initialized || this.muted || !this.unlocked) return;
    const sound = this.sfx[key];
    if (sound) {
      sound.play();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
    if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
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

export const soundManager = new SoundManager();
