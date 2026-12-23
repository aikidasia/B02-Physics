import Phaser from 'phaser';
import { platform } from './platform';

class SoundManager {
  private soundMgr: Phaser.Sound.BaseSoundManager | null = null;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;
  private lastSplashTime = 0;
  private lastClickTime = 0;

  init(scene: Phaser.Scene): void {
    this.soundMgr = scene.sound;
    this.muted = platform.save.muted;
    if (this.soundMgr) {
      this.soundMgr.mute = this.muted;
    }
  }

  unlockAndStartBgm(scene: Phaser.Scene): void {
    if (!scene.sound) return;
    this.soundMgr = scene.sound;
    this.soundMgr.mute = this.muted;
    this.unlocked = true;

    try {
      const ctx = (scene.sound as unknown as { context?: AudioContext }).context;
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume();
      }
    } catch {
      // Ignore audio context resume errors
    }

    if (!this.bgm && scene.cache.audio.exists('bgm_lab')) {
      try {
        this.bgm = scene.sound.add('bgm_lab', { loop: true, volume: 0.28 });
        this.bgm.play();
      } catch {
        this.bgm = null;
      }
    } else if (this.bgm && !this.bgm.isPlaying) {
      try {
        this.bgm.play();
      } catch {
        // Ignore
      }
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.soundMgr) {
      this.soundMgr.mute = this.muted;
    }
    platform.setMuted(this.muted);
    return this.muted;
  }

  playClick(): void {
    if (!this.unlocked || this.muted || !this.soundMgr) return;
    const now = performance.now();
    if (now - this.lastClickTime < 55) return;
    this.lastClickTime = now;
    this.safePlay('sfx_click', 0.35);
  }

  playGatePing(): void {
    if (!this.unlocked || this.muted || !this.soundMgr) return;
    this.safePlay('sfx_gate_ping', 0.45);
  }

  playTuningFork(): void {
    if (!this.unlocked || this.muted || !this.soundMgr) return;
    this.safePlay('sfx_tuning_fork', 0.62);
  }

  playLevelWin(): void {
    if (!this.unlocked || this.muted || !this.soundMgr) return;
    this.safePlay('sfx_level_win', 0.68);
  }

  playSplash(): void {
    if (!this.unlocked || this.muted || !this.soundMgr) return;
    const now = performance.now();
    if (now - this.lastSplashTime < 420) return;
    this.lastSplashTime = now;
    this.safePlay('sfx_splash', 0.42);
  }

  private safePlay(key: string, volume: number): void {
    if (!this.soundMgr) return;
    try {
      this.soundMgr.play(key, { volume });
    } catch {
      // Ignore playback errors in restricted contexts
    }
  }
}

export const audio = new SoundManager();
