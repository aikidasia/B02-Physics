import Phaser from 'phaser';
import { getSaveData, persistSaveData } from './platform';

export type SfxKey =
  | 'sfx_thruster'
  | 'sfx_brake'
  | 'sfx_bumper'
  | 'sfx_wall'
  | 'sfx_puck_hit'
  | 'sfx_deliver'
  | 'sfx_warning'
  | 'sfx_too_fast'
  | 'sfx_ui_click'
  | 'sfx_level_clear'
  | 'sfx_fail';

class SoundManager {
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;
  private activeManager: Phaser.Sound.BaseSoundManager | null = null;

  public init(scene: Phaser.Scene): void {
    this.activeManager = scene.sound;
    this.muted = getSaveData().muted;
    scene.sound.mute = this.muted;
  }

  public unlockAndStartBgm(scene: Phaser.Scene): void {
    this.activeManager = scene.sound;
    this.unlocked = true;
    const webSound = scene.sound as Phaser.Sound.WebAudioSoundManager;
    if (webSound.context && webSound.context.state === 'suspended') {
      void webSound.context.resume().catch(() => {});
    }
    if (!this.bgm && scene.cache.audio.exists('bgm_zero_g')) {
      this.bgm = scene.sound.add('bgm_zero_g', {
        loop: true,
        volume: 0.3,
      });
    }
    if (this.bgm && !this.bgm.isPlaying) {
      try {
        this.bgm.play();
      } catch {
        // Autoplay policy will retry on next gesture
      }
    }
    scene.sound.mute = this.muted;
  }

  public playSfx(
    scene: Phaser.Scene,
    key: SfxKey,
    volume = 0.65,
    detuneRange = 0,
  ): void {
    if (this.muted || !this.unlocked) return;
    if (!scene.cache.audio.exists(key)) return;
    const detune =
      detuneRange > 0 ? Math.round((Math.random() * 2 - 1) * detuneRange) : 0;
    try {
      scene.sound.play(key, { volume, detune });
    } catch {
      // Ignore if audio context not yet unlocked
    }
  }

  public toggleMute(scene: Phaser.Scene): boolean {
    this.muted = !this.muted;
    scene.sound.mute = this.muted;
    persistSaveData({ muted: this.muted });
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public syncMute(): void {
    if (this.activeManager) {
      this.activeManager.mute = this.muted;
    }
  }
}

export const soundManager = new SoundManager();
