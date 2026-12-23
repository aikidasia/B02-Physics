import Phaser from 'phaser';

export class LabAudio {
  private scene: Phaser.Scene;
  private bgm?: Phaser.Sound.BaseSound;
  private rocketLoop?: Phaser.Sound.BaseSound;
  private muted: boolean = false;
  private unlocked: boolean = false;

  constructor(scene: Phaser.Scene, muted = false) {
    this.scene = scene;
    this.muted = muted;
  }

  public unlockAndStartBgm(): void {
    this.unlocked = true;
    const sm = this.scene.sound;
    if (sm && 'context' in sm) {
      const ctx = (sm as Phaser.Sound.WebAudioSoundManager).context;
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    }
    this.scene.sound.mute = this.muted;
    if (!this.bgm && this.scene.cache.audio.exists('bgm_desert_lab')) {
      this.bgm = this.scene.sound.add('bgm_desert_lab', {
        loop: true,
        volume: 0.34,
      });
      this.bgm.play();
    } else if (this.bgm && !this.bgm.isPlaying) {
      this.bgm.play();
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    this.scene.sound.mute = mute;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playSfx(key: string, volume = 0.65, rate = 1.0): void {
    if (!this.unlocked || this.muted) return;
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume, rate });
    } catch {
      // Audio decode or gesture guard
    }
  }

  public startRocketRoar(forceRatio: number): void {
    if (!this.unlocked || this.muted) return;
    if (!this.scene.cache.audio.exists('sfx_rocket_loop')) return;
    this.stopRocketRoar();
    const rate = Phaser.Math.Clamp(0.82 + forceRatio * 0.45, 0.75, 1.45);
    this.rocketLoop = this.scene.sound.add('sfx_rocket_loop', {
      loop: true,
      volume: 0.48,
      rate,
    });
    this.rocketLoop.play();
  }

  public updateRocketRoar(speedRatio: number): void {
    if (this.rocketLoop && this.rocketLoop.isPlaying && 'setRate' in this.rocketLoop) {
      const rate = Phaser.Math.Clamp(0.85 + speedRatio * 0.5, 0.8, 1.55);
      (this.rocketLoop as Phaser.Sound.WebAudioSound).setRate(rate);
    }
  }

  public stopRocketRoar(): void {
    if (this.rocketLoop) {
      try {
        this.rocketLoop.stop();
        this.rocketLoop.destroy();
      } catch {
        // Ignore cleanup errors
      }
      this.rocketLoop = undefined;
    }
  }

  public destroy(): void {
    this.stopRocketRoar();
    if (this.bgm) {
      try {
        this.bgm.stop();
        this.bgm.destroy();
      } catch {
        // Ignore
      }
      this.bgm = undefined;
    }
  }
}
