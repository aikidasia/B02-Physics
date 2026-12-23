import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_attach'
  | 'sfx_inflate'
  | 'sfx_deflate'
  | 'sfx_deliver'
  | 'sfx_crash'
  | 'sfx_snag'
  | 'sfx_untangle'
  | 'sfx_oxygen'
  | 'sfx_click';

export class SoundController {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;
  private lastPlayed = new Map<string, number>();

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public unlockAndStartBgm(): void {
    this.unlocked = true;
    const mgr = this.scene.sound;
    if (mgr && 'context' in mgr) {
      const ctx = (mgr as Phaser.Sound.WebAudioSoundManager).context;
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    }
    if (!this.bgm && this.scene.cache.audio.exists('bgm_underwater')) {
      this.bgm = this.scene.sound.add('bgm_underwater', {
        loop: true,
        volume: this.muted ? 0 : 0.34,
      });
      this.bgm.play();
    } else if (this.bgm && !this.bgm.isPlaying && !this.muted) {
      this.bgm.play();
    }
  }

  public play(key: SfxKey, volume = 0.55, minIntervalMs = 70): void {
    if (this.muted || !this.unlocked) return;
    const now = performance.now();
    const prev = this.lastPlayed.get(key) ?? 0;
    if (now - prev < minIntervalMs) return;
    this.lastPlayed.set(key, now);

    if (this.scene.cache.audio.exists(key)) {
      this.scene.sound.play(key, { volume });
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.scene.sound.mute = this.muted;
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = null;
    }
  }
}
