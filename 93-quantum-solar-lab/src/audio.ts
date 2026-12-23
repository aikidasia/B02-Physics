import { Howl, Howler } from 'howler';

type SfxKey = 'spark' | 'laser' | 'flare_warn' | 'overheat' | 'ui_click' | 'charge_ready' | 'impact';

class LabAudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private unlocked = false;
  private muted = false;
  private lastSparkMs = 0;

  public init(): void {
    if (this.bgm) return;

    this.bgm = new Howl({
      src: ['assets/audio/bgm_orbital_lab.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const sfxDefs: Record<SfxKey, { src: string; vol: number }> = {
      spark: { src: 'assets/audio/spark.wav', vol: 0.22 },
      laser: { src: 'assets/audio/laser.wav', vol: 0.55 },
      flare_warn: { src: 'assets/audio/flare_warn.wav', vol: 0.45 },
      overheat: { src: 'assets/audio/overheat.wav', vol: 0.48 },
      ui_click: { src: 'assets/audio/ui_click.wav', vol: 0.32 },
      charge_ready: { src: 'assets/audio/charge_ready.wav', vol: 0.45 },
      impact: { src: 'assets/audio/impact.wav', vol: 0.5 },
    };

    (Object.keys(sfxDefs) as SfxKey[]).forEach((key) => {
      this.sfx[key] = new Howl({
        src: [sfxDefs[key].src],
        volume: sfxDefs[key].vol,
        preload: true,
      });
    });
  }

  public unlockAndStartBgm(): void {
    this.init();
    if (!this.unlocked) {
      this.unlocked = true;
      try {
        if (Howler.ctx && Howler.ctx.state === 'suspended') {
          void Howler.ctx.resume();
        }
      } catch {
        // Ignore browser audio context restrictions
      }
    }
    if (this.bgm && !this.bgm.playing() && !this.muted) {
      this.bgm.play();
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

  public play(key: SfxKey, rate = 1.0): void {
    if (this.muted || !this.unlocked) return;
    const sound = this.sfx[key];
    if (!sound) return;

    if (key === 'spark') {
      const now = performance.now();
      if (now - this.lastSparkMs < 85) return;
      this.lastSparkMs = now;
    }

    const id = sound.play();
    if (rate !== 1.0) {
      sound.rate(rate, id);
    }
  }
}

export const labAudio = new LabAudioManager();
