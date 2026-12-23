import Phaser from 'phaser';
import { getSave, setSave } from './platform';

class AudioController {
  private soundMgr: Phaser.Sound.BaseSoundManager | null = null;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;
  private lastSparkTime = 0;
  private lastRotateTime = 0;
  private lastTideTime = 0;

  init(soundMgr: Phaser.Sound.BaseSoundManager): void {
    this.soundMgr = soundMgr;
    this.muted = getSave().muted;
    this.soundMgr.mute = this.muted;
  }

  unlockAndPlayBgm(): void {
    if (!this.soundMgr) return;
    this.unlocked = true;
    const ctx = (this.soundMgr as unknown as { context?: AudioContext }).context;
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!this.bgm && this.soundMgr.game.cache.audio.exists('harbor_bgm')) {
      this.bgm = this.soundMgr.add('harbor_bgm', {
        loop: true,
        volume: 0.34,
      });
    }
    if (this.bgm && !this.bgm.isPlaying && !this.muted) {
      try {
        this.bgm.play();
      } catch {
        // Autoplay may wait for next gesture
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
    if (!this.muted && this.unlocked) {
      this.unlockAndPlayBgm();
    }
    const save = getSave();
    setSave({ ...save, muted: this.muted });
    return this.muted;
  }

  playSfx(key: string, volume = 0.55, rate = 1): void {
    if (!this.soundMgr || this.muted || !this.unlocked) return;
    if (!this.soundMgr.game.cache.audio.exists(key)) return;
    try {
      this.soundMgr.play(key, { volume, rate });
    } catch {
      // Ignore audio decode edge cases
    }
  }

  playRotate(): void {
    const now = performance.now();
    if (now - this.lastRotateTime < 90) return;
    this.lastRotateTime = now;
    this.playSfx('magnet_rotate', 0.3, 0.92 + Math.random() * 0.16);
  }

  playFlip(): void {
    this.playSfx('magnet_flip', 0.55, 0.96 + Math.random() * 0.08);
  }

  playSpark(): void {
    const now = performance.now();
    if (now - this.lastSparkTime < 340) return;
    this.lastSparkTime = now;
    this.playSfx('spark_chime', 0.36, 0.9 + Math.random() * 0.22);
  }

  playBuoy(): void {
    this.playSfx('buoy_spring', 0.62, 1.0);
  }

  playBumper(): void {
    this.playSfx('bumper_bounce', 0.55, 0.95 + Math.random() * 0.1);
  }

  playCrate(): void {
    this.playSfx('crate_clink', 0.5, 0.92 + Math.random() * 0.16);
  }

  playTide(): void {
    const now = performance.now();
    if (now - this.lastTideTime < 1400) return;
    this.lastTideTime = now;
    this.playSfx('tide_whoosh', 0.25, 0.95 + Math.random() * 0.1);
  }

  playVictory(): void {
    this.playSfx('victory_fanfare', 0.65, 1.0);
  }

  playClick(): void {
    this.playSfx('ui_click', 0.45, 1.0);
  }
}

export const audio = new AudioController();
