import { Howl, Howler } from 'howler';

type SfxKey =
  | 'lever_clank'
  | 'hydraulic_hiss'
  | 'metal_creak'
  | 'vent_steam'
  | 'alarm_beep'
  | 'cylinder_swap'
  | 'level_clear'
  | 'damage_crunch'
  | 'ui_click';

class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private initialized = false;
  private unlocked = false;
  private muted = false;
  private lastPlayed: Partial<Record<SfxKey, number>> = {};

  public init(): void {
    if (this.initialized) return;
    this.initialized = true;

    this.bgm = new Howl({
      src: ['assets/audio/garage_theme.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const sfxConfig: Record<SfxKey, { vol: number }> = {
      lever_clank: { vol: 0.55 },
      hydraulic_hiss: { vol: 0.42 },
      metal_creak: { vol: 0.48 },
      vent_steam: { vol: 0.62 },
      alarm_beep: { vol: 0.38 },
      cylinder_swap: { vol: 0.60 },
      level_clear: { vol: 0.65 },
      damage_crunch: { vol: 0.68 },
      ui_click: { vol: 0.45 },
    };

    (Object.keys(sfxConfig) as SfxKey[]).forEach((key) => {
      this.sfx[key] = new Howl({
        src: [`assets/audio/${key}.wav`],
        volume: sfxConfig[key].vol,
        preload: true,
      });
    });
  }

  public unlockAndStartMusic(): void {
    this.init();
    if (!this.unlocked) {
      this.unlocked = true;
      try {
        if (Howler.ctx && Howler.ctx.state === 'suspended') {
          void Howler.ctx.resume();
        }
      } catch {
        // Ignore autoplay unlock errors
      }
    }
    if (this.bgm && !this.bgm.playing() && !this.muted) {
      this.bgm.play();
    }
  }

  public play(key: SfxKey, options?: { rate?: number; cooldownMs?: number; volume?: number }): void {
    if (!this.unlocked || this.muted) return;
    const sound = this.sfx[key];
    if (!sound) return;

    const now = performance.now();
    const cooldown = options?.cooldownMs ?? 60;
    const prev = this.lastPlayed[key] ?? 0;
    if (now - prev < cooldown) return;
    this.lastPlayed[key] = now;

    const id = sound.play();
    if (options?.rate) {
      sound.rate(options.rate, id);
    }
    if (options?.volume !== undefined) {
      sound.volume(options.volume, id);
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

export const audio = new AudioManager();
