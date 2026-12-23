import Phaser from 'phaser';

export class AudioManager {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;
  private lastChugAt = 0;
  private lastLockBeepAt = 0;

  constructor(scene: Phaser.Scene, initialMuted = false) {
    this.scene = scene;
    this.muted = initialMuted;
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) {
      if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        this.bgm.play();
      }
      return;
    }
    this.unlocked = true;

    const soundMgr = this.scene.sound;
    if (soundMgr && 'context' in soundMgr) {
      const ctx = (soundMgr as Phaser.Sound.WebAudioSoundManager).context;
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    }

    if (this.scene.cache.audio.exists('bgm')) {
      try {
        this.bgm = this.scene.sound.add('bgm', {
          loop: true,
          volume: 0.26,
        });
        if (!this.muted) {
          this.bgm.play();
        }
      } catch {
        // Ignore audio errors in headless environments
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgm) {
      if (muted && this.bgm.isPlaying) {
        this.bgm.pause();
      } else if (!muted && this.unlocked) {
        if (this.bgm.isPaused) {
          this.bgm.resume();
        } else if (!this.bgm.isPlaying) {
          this.bgm.play();
        }
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private playSfx(
    key: string,
    volume = 0.55,
    rate = 1.0,
    detune = 0
  ): void {
    if (this.muted || !this.unlocked) return;
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume, rate, detune });
    } catch {
      // Ignore audio decode/playback errors
    }
  }

  public playCoalShovel(): void {
    const rate = 0.94 + Math.random() * 0.14;
    this.playSfx('sfx_coal', 0.62, rate);
  }

  public playSteamVent(): void {
    this.playSfx('sfx_vent', 0.58, 0.96 + Math.random() * 0.08);
  }

  public playWaterPump(): void {
    this.playSfx('sfx_pump', 0.54, 0.95 + Math.random() * 0.1);
  }

  public playUiClick(): void {
    this.playSfx('sfx_click', 0.45, 1.0);
  }

  public playPistonChug(rpmNormalized: number, isGeothermal: boolean): void {
    const now = this.scene.time.now;
    if (now - this.lastChugAt < 110) return;
    this.lastChugAt = now;
    const baseRate = isGeothermal ? 1.25 : 0.85;
    const rate = baseRate + rpmNormalized * 0.45;
    const vol = 0.24 + rpmNormalized * 0.22;
    this.playSfx('sfx_chug', vol, rate);
  }

  public playThermalLockAlarm(): void {
    const now = this.scene.time.now;
    if (now - this.lastLockBeepAt < 1300) return;
    this.lastLockBeepAt = now;
    this.playSfx('sfx_lock', 0.52, 1.0);
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = null;
    }
  }
}
