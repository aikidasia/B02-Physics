import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_place'
  | 'sfx_remove'
  | 'sfx_rotate'
  | 'sfx_ui'
  | 'sfx_test_sweep'
  | 'sfx_resonance_clear'
  | 'sfx_win'
  | 'sfx_fail';

class AudioController {
  private soundMgr: Phaser.Sound.BaseSoundManager | null = null;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;

  attach(scene: Phaser.Scene, muted: boolean): void {
    this.soundMgr = scene.sound;
    this.muted = muted;
    this.soundMgr.mute = muted;
  }

  unlockAndStartBgm(): void {
    this.unlocked = true;
    if (!this.soundMgr) return;
    if (this.soundMgr.locked) {
      this.soundMgr.once(Phaser.Sound.Events.UNLOCKED, () => {
        this.ensureBgmPlaying();
      });
    } else {
      this.ensureBgmPlaying();
    }
  }

  private ensureBgmPlaying(): void {
    if (!this.soundMgr || !this.unlocked) return;
    if (!this.bgm && this.soundMgr.game.cache.audio.exists('studio_bgm')) {
      this.bgm = this.soundMgr.add('studio_bgm', {
        loop: true,
        volume: 0.28,
      });
    }
    if (this.bgm && !this.bgm.isPlaying) {
      try {
        this.bgm.play();
      } catch {
        // Autoplay policy will retry on next gesture
      }
    }
  }

  play(key: SfxKey, volume = 0.55): void {
    if (this.muted || !this.soundMgr) return;
    if (!this.soundMgr.game.cache.audio.exists(key)) return;
    try {
      this.soundMgr.play(key, { volume });
    } catch {
      // Ignore if audio context not yet unlocked
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.soundMgr) {
      this.soundMgr.mute = muted;
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.unlockAndStartBgm();
      this.play('sfx_ui', 0.4);
    }
    return this.muted;
  }
}

export const audio = new AudioController();
