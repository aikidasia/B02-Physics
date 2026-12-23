import { Howl, Howler } from 'howler';

export type SfxName =
  | 'lock'
  | 'citation'
  | 'clear'
  | 'wrong'
  | 'pulse'
  | 'mach'
  | 'miss'
  | 'storm'
  | 'shift';

const SFX_PATHS: Record<SfxName, string> = {
  lock: 'assets/audio/sfx_lock.wav',
  citation: 'assets/audio/sfx_citation.wav',
  clear: 'assets/audio/sfx_clear.wav',
  wrong: 'assets/audio/sfx_wrong.wav',
  pulse: 'assets/audio/sfx_pulse_burst.wav',
  mach: 'assets/audio/sfx_mach_boom.wav',
  miss: 'assets/audio/sfx_gate_miss.wav',
  storm: 'assets/audio/sfx_storm_surge.wav',
  shift: 'assets/audio/sfx_shift_clear.wav',
};

const SFX_VOLUMES: Record<SfxName, number> = {
  lock: 0.42,
  citation: 0.55,
  clear: 0.45,
  wrong: 0.52,
  pulse: 0.65,
  mach: 0.62,
  miss: 0.58,
  storm: 0.48,
  shift: 0.58,
};

export class RadarAudio {
  private bgm: Howl | null = null;
  private sfx = new Map<SfxName, Howl>();
  private unlocked = false;
  private muted = false;

  public unlockAndStartBgm(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      try {
        if (Howler.ctx && Howler.ctx.state === 'suspended') {
          void Howler.ctx.resume();
        }
      } catch {
        // Ignore autoplay restrictions in headless runs
      }

      if (!this.bgm) {
        this.bgm = new Howl({
          src: ['assets/audio/radar_ambient.mp3'],
          loop: true,
          volume: 0.32,
          html5: false,
        });
      }

      for (const [name, src] of Object.entries(SFX_PATHS) as [SfxName, string][]) {
        if (!this.sfx.has(name)) {
          this.sfx.set(
            name,
            new Howl({
              src: [src],
              volume: SFX_VOLUMES[name],
            })
          );
        }
      }
    }

    if (this.bgm && !this.bgm.playing() && !this.muted) {
      this.bgm.play();
    }
  }

  public play(name: SfxName): void {
    if (this.muted || !this.unlocked) return;
    const sound = this.sfx.get(name);
    if (sound) {
      sound.play();
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    if (!this.muted && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }
}
