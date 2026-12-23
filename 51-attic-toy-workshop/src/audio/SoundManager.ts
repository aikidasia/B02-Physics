import Phaser from 'phaser';

export type SfxKey =
  | 'wood_clack'
  | 'spring_boing'
  | 'wind_whoosh'
  | 'magnet_hum'
  | 'ramp_launch'
  | 'domino_clatter'
  | 'music_box_chime'
  | 'level_fanfare'
  | 'chalk_draw'
  | 'ui_click';

export class SoundManager {
  private static instance: SoundManager | null = null;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;
  private lastPlayed = new Map<SfxKey, number>();

  static get(): SoundManager {
    if (!SoundManager.instance) {
      SoundManager.instance = new SoundManager();
    }
    return SoundManager.instance;
  }

  setMuted(muted: boolean, scene?: Phaser.Scene): void {
    this.muted = muted;
    if (scene?.sound) {
      scene.sound.mute = muted;
    }
    if (this.bgm) {
      if (muted) {
        if (this.bgm.isPlaying) this.bgm.pause();
      } else if (this.unlocked) {
        if (this.bgm.isPaused) this.bgm.resume();
        else if (!this.bgm.isPlaying) this.bgm.play();
      }
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  unlockAndStartBgm(scene: Phaser.Scene): void {
    this.unlocked = true;
    if (!scene?.sound) return;
    scene.sound.mute = this.muted;

    try {
      const ctx = (scene.sound as unknown as { context?: AudioContext }).context;
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    } catch {
      // Ignore audio context resume errors
    }

    if (!this.bgm && scene.cache.audio.exists('workshop_bgm')) {
      this.bgm = scene.sound.add('workshop_bgm', {
        loop: true,
        volume: 0.28,
      });
    }
    if (this.bgm && !this.muted) {
      if (this.bgm.isPaused) {
        this.bgm.resume();
      } else if (!this.bgm.isPlaying) {
        try {
          this.bgm.play();
        } catch {
          // Will play on next gesture
        }
      }
    }
  }

  play(scene: Phaser.Scene, key: SfxKey, volume = 0.65, cooldownMs = 80): void {
    if (this.muted || !scene?.sound) return;
    if (!scene.cache.audio.exists(key)) return;

    const now = performance.now();
    const prev = this.lastPlayed.get(key) ?? 0;
    if (now - prev < cooldownMs) return;
    this.lastPlayed.set(key, now);

    try {
      scene.sound.play(key, { volume });
    } catch {
      // Ignore autoplay blocks prior to user gesture
    }
  }
}
