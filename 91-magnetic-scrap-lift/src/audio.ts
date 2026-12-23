import Phaser from 'phaser';

export class AudioController {
  private scene: Phaser.Scene;
  private bgm?: Phaser.Sound.BaseSound;
  private hum?: Phaser.Sound.BaseSound;
  private muted = false;
  private unlocked = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) {
      if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        this.bgm.play();
      }
      return;
    }
    this.unlocked = true;

    try {
      const ctx = (this.scene.sound as Phaser.Sound.WebAudioSoundManager).context;
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume();
      }
    } catch {
      // Ignore if HTML5 audio fallback
    }

    if (this.scene.cache.audio.exists('bgm') && !this.bgm) {
      this.bgm = this.scene.sound.add('bgm', { loop: true, volume: 0.28 });
      if (!this.muted) {
        this.bgm.play();
      }
    }

    if (this.scene.cache.audio.exists('mag_hum') && !this.hum) {
      this.hum = this.scene.sound.add('mag_hum', { loop: true, volume: 0.0 });
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.scene.sound.mute = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public updateMagnetHum(active: boolean, forceNewtons: number): void {
    if (!this.unlocked || !this.hum) return;
    if (active && !this.muted) {
      const norm = Phaser.Math.Clamp(forceNewtons / 3500, 0.08, 1);
      const targetVol = 0.08 + norm * 0.24;
      const targetRate = 0.78 + norm * 0.65;
      if (!this.hum.isPlaying) {
        this.hum.play({ loop: true, volume: targetVol, rate: targetRate });
      } else {
        const webSound = this.hum as Phaser.Sound.WebAudioSound;
        webSound.setVolume(targetVol);
        webSound.setRate(targetRate);
      }
    } else if (this.hum.isPlaying) {
      this.hum.stop();
    }
  }

  public playSfx(key: string, volume = 0.55, rate = 1.0): void {
    if (!this.unlocked || this.muted) return;
    if (!this.scene.cache.audio.exists(key)) return;
    this.scene.sound.play(key, { volume, rate });
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = undefined;
    }
    if (this.hum) {
      this.hum.stop();
      this.hum.destroy();
      this.hum = undefined;
    }
  }
}
