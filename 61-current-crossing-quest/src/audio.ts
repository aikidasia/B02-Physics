import Phaser from 'phaser';

export class AudioController {
  private sound: Phaser.Sound.BaseSoundManager;
  private bgm?: Phaser.Sound.BaseSound;
  private waterLoop?: Phaser.Sound.BaseSound;
  private engineLoop?: Phaser.Sound.BaseSound;
  private unlocked = false;
  private muted = false;
  private lowFuelCooldown = 0;

  constructor(sound: Phaser.Sound.BaseSoundManager, initiallyMuted = false) {
    this.sound = sound;
    this.muted = initiallyMuted;
    this.sound.mute = initiallyMuted;
  }

  public unlockAndStartLoops(): void {
    if (this.unlocked) return;
    this.unlocked = true;

    const webAudio = this.sound as Phaser.Sound.WebAudioSoundManager;
    if (webAudio.context && webAudio.context.state === 'suspended') {
      void webAudio.context.resume().catch(() => {});
    }

    try {
      if (!this.bgm && this.sound.game.cache.audio.exists('bgm_river')) {
        this.bgm = this.sound.add('bgm_river', { loop: true, volume: 0.30 });
        this.bgm.play();
      }
      if (!this.waterLoop && this.sound.game.cache.audio.exists('sfx_water')) {
        this.waterLoop = this.sound.add('sfx_water', { loop: true, volume: 0.18 });
        this.waterLoop.play();
      }
      if (!this.engineLoop && this.sound.game.cache.audio.exists('sfx_engine')) {
        this.engineLoop = this.sound.add('sfx_engine', { loop: true, volume: 0.0 });
        this.engineLoop.play();
      }
    } catch {
      // Ignore autoplay errors before first gesture
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    this.sound.mute = mute;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public updateContinuous(throttle: number, isPlaying: boolean, lowFuel: boolean, dt: number): void {
    if (!this.unlocked) return;

    if (this.engineLoop) {
      const targetVol = isPlaying ? 0.04 + throttle * 0.26 : 0;
      const targetRate = 0.72 + throttle * 0.72;
      const snd = this.engineLoop as Phaser.Sound.WebAudioSound;
      if (typeof snd.setVolume === 'function') snd.setVolume(targetVol);
      if (typeof snd.setRate === 'function') snd.setRate(targetRate);
    }

    if (this.waterLoop) {
      const snd = this.waterLoop as Phaser.Sound.WebAudioSound;
      if (typeof snd.setVolume === 'function') {
        snd.setVolume(isPlaying ? 0.22 : 0.10);
      }
    }

    if (isPlaying && lowFuel) {
      this.lowFuelCooldown -= dt;
      if (this.lowFuelCooldown <= 0) {
        this.lowFuelCooldown = 1.15;
        this.playOneShot('sfx_low_fuel', 0.34);
      }
    } else {
      this.lowFuelCooldown = 0.2;
    }
  }

  public playSplashBump(): void {
    this.playOneShot('sfx_splash_bump', 0.65);
  }

  public playDockBell(): void {
    this.playOneShot('sfx_dock_bell', 0.72);
  }

  public playUpgrade(): void {
    this.playOneShot('sfx_upgrade', 0.62);
  }

  public playFail(): void {
    this.playOneShot('sfx_fail', 0.58);
  }

  public playClick(): void {
    this.playOneShot('sfx_click', 0.45);
  }

  private playOneShot(key: string, volume: number): void {
    if (!this.unlocked || this.muted) return;
    if (!this.sound.game.cache.audio.exists(key)) return;
    try {
      this.sound.play(key, { volume });
    } catch {
      // Safe no-op
    }
  }

  public destroy(): void {
    this.bgm?.stop();
    this.waterLoop?.stop();
    this.engineLoop?.stop();
  }
}
