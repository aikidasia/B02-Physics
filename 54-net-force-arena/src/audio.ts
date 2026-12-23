import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_whistle'
  | 'sfx_deploy'
  | 'sfx_remove'
  | 'sfx_creak'
  | 'sfx_snap'
  | 'sfx_turbo'
  | 'sfx_shockwave'
  | 'sfx_win'
  | 'sfx_lose'
  | 'sfx_click';

export class AudioController {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;
  private lastCreakMs = 0;

  constructor(scene: Phaser.Scene, muted = false) {
    this.scene = scene;
    this.muted = muted;
  }

  public unlockAndStartBgm(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      const mgr = this.scene.sound as Phaser.Sound.WebAudioSoundManager;
      if (mgr?.context && mgr.context.state === 'suspended') {
        mgr.context.resume().catch(() => {});
      }
    }
    this.ensureBgmPlaying();
  }

  private ensureBgmPlaying(): void {
    if (this.muted) return;
    if (!this.scene.cache.audio.exists('bgm_arena')) return;
    if (!this.bgm) {
      this.bgm = this.scene.sound.add('bgm_arena', {
        loop: true,
        volume: 0.32,
      });
    }
    if (this.bgm && !this.bgm.isPlaying) {
      try {
        this.bgm.play();
      } catch {
        // wait for next gesture
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.scene.sound.mute = muted;
    if (!muted && this.unlocked) {
      this.ensureBgmPlaying();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public play(key: SfxKey, volume = 0.72, rate = 1.0): void {
    if (this.muted) return;
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume, rate });
    } catch {
      // ignore before gesture
    }
  }

  public playCreakThrottled(nowMs: number): void {
    if (nowMs - this.lastCreakMs < 360) return;
    this.lastCreakMs = nowMs;
    this.play('sfx_creak', 0.45, 0.92 + Math.random() * 0.2);
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = null;
    }
  }
}
