import Phaser from 'phaser';
import { getCachedSave, persistSaveData } from '../platform';

class AudioManagerClass {
  private soundMgr?: Phaser.Sound.BaseSoundManager;
  private bgm?: Phaser.Sound.BaseSound;
  private winchLoop?: Phaser.Sound.BaseSound;
  private unlocked = false;
  private muted = false;

  public init(scene: Phaser.Scene): void {
    this.soundMgr = scene.sound;
    this.muted = getCachedSave().muted;
    this.soundMgr.mute = this.muted;
  }

  public unlockAndStartBgm(scene: Phaser.Scene): void {
    this.soundMgr = scene.sound;
    this.soundMgr.mute = this.muted;

    if (!this.unlocked) {
      this.unlocked = true;
      const webAudio = this.soundMgr as Phaser.Sound.WebAudioSoundManager;
      if (webAudio.context && webAudio.context.state === 'suspended') {
        void webAudio.context.resume().catch(() => {});
      }
    }

    if (!this.bgm && scene.cache.audio.exists('bgm_skyline')) {
      this.bgm = scene.sound.add('bgm_skyline', { loop: true, volume: 0.28 });
    }
    if (this.bgm && !this.bgm.isPlaying) {
      try {
        this.bgm.play();
      } catch {
        // Autoplay policy will retry on next gesture
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.soundMgr) {
      this.soundMgr.mute = this.muted;
    }
    const save = getCachedSave();
    persistSaveData({ ...save, muted: this.muted });
    return this.muted;
  }

  public playSfx(
    scene: Phaser.Scene,
    key: string,
    volume = 0.55,
    rate = 1.0
  ): void {
    if (this.muted || !scene.cache.audio.exists(key)) return;
    try {
      scene.sound.play(key, { volume, rate });
    } catch {
      // ignore audio context errors before gesture
    }
  }

  public updateWinchHum(
    scene: Phaser.Scene,
    active: boolean,
    loadRatio: number
  ): void {
    if (!scene.cache.audio.exists('sfx_winch_loop')) return;
    if (!this.winchLoop) {
      this.winchLoop = scene.sound.add('sfx_winch_loop', {
        loop: true,
        volume: 0,
      });
    }

    if (active && !this.muted && this.unlocked) {
      if (!this.winchLoop.isPlaying) {
        try {
          this.winchLoop.play();
        } catch {
          return;
        }
      }
      const clamped = Math.max(0, Math.min(1.6, loadRatio));
      const webSound = this.winchLoop as Phaser.Sound.WebAudioSound;
      if (typeof webSound.setVolume === 'function') {
        webSound.setVolume(0.08 + clamped * 0.16);
      }
      if (typeof webSound.setRate === 'function') {
        webSound.setRate(0.85 + clamped * 0.55);
      }
    } else if (this.winchLoop.isPlaying) {
      this.winchLoop.stop();
    }
  }

  public stopWinchHum(): void {
    if (this.winchLoop && this.winchLoop.isPlaying) {
      this.winchLoop.stop();
    }
  }
}

export const AudioManager = new AudioManagerClass();
