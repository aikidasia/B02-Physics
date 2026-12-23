import { Howl, Howler } from 'howler';

type SfxKey =
  | 'chute'
  | 'debris'
  | 'impact_soft'
  | 'impact_hard'
  | 'seal'
  | 'ui_click'
  | 'launch';

export class AudioManager {
  private bgm: Howl | null = null;
  private thruster: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private unlocked = false;
  private muted = false;
  private thrusterPlaying = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
    Howler.mute(this.muted);
  }

  public init(): void {
    if (this.bgm) return;

    this.bgm = new Howl({
      src: ['assets/audio/bgm_observatory.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    this.thruster = new Howl({
      src: ['assets/audio/sfx_thruster.wav'],
      loop: true,
      volume: 0.42,
      preload: true,
    });

    const map: Record<SfxKey, { src: string; vol: number }> = {
      chute: { src: 'assets/audio/sfx_chute.wav', vol: 0.58 },
      debris: { src: 'assets/audio/sfx_debris.wav', vol: 0.5 },
      impact_soft: { src: 'assets/audio/sfx_impact_soft.wav', vol: 0.65 },
      impact_hard: { src: 'assets/audio/sfx_impact_hard.wav', vol: 0.72 },
      seal: { src: 'assets/audio/sfx_seal.wav', vol: 0.72 },
      ui_click: { src: 'assets/audio/sfx_ui_click.wav', vol: 0.4 },
      launch: { src: 'assets/audio/sfx_launch.wav', vol: 0.58 },
    };

    (Object.keys(map) as SfxKey[]).forEach((key) => {
      this.sfx[key] = new Howl({
        src: [map[key].src],
        volume: map[key].vol,
        preload: true,
      });
    });
  }

  public unlock(): void {
    if (!this.bgm) this.init();
    if (!this.unlocked) {
      this.unlocked = true;
      try {
        if (Howler.ctx && Howler.ctx.state === 'suspended') {
          void Howler.ctx.resume();
        }
      } catch {
        // ignore audio context resume issues
      }
    }
    if (this.bgm && !this.bgm.playing() && !this.muted) {
      this.bgm.play();
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    Howler.mute(mute);
    if (!mute && this.unlocked && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
    if (mute) {
      this.setThruster(false);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public play(key: SfxKey): void {
    if (this.muted || !this.unlocked) return;
    this.sfx[key]?.play();
  }

  public setThruster(active: boolean): void {
    if (!this.thruster || !this.unlocked || this.muted) {
      if (this.thrusterPlaying && this.thruster) {
        this.thruster.stop();
        this.thrusterPlaying = false;
      }
      return;
    }
    if (active && !this.thrusterPlaying) {
      this.thruster.play();
      this.thrusterPlaying = true;
    } else if (!active && this.thrusterPlaying) {
      this.thruster.stop();
      this.thrusterPlaying = false;
    }
  }
}
