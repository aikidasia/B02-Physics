import Phaser from 'phaser';
import { MaterialType } from './types';

export class AudioManager {
  private sound: Phaser.Sound.BaseSoundManager;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted: boolean = false;
  private unlocked: boolean = false;

  constructor(sound: Phaser.Sound.BaseSoundManager, initialMuted: boolean) {
    this.sound = sound;
    this.muted = initialMuted;
    this.sound.mute = initialMuted;
  }

  public unlockAndStartBgm(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      if ((this.sound as Phaser.Sound.WebAudioSoundManager).context?.state === 'suspended') {
        (this.sound as Phaser.Sound.WebAudioSoundManager).context.resume().catch(() => {});
      }
    }
    this.ensureBgm();
  }

  public ensureBgm(): void {
    if (!this.unlocked) return;
    if (!this.sound.get('bgm_cozy')) {
      if (this.sound.game.cache.audio.exists('bgm_cozy')) {
        this.bgm = this.sound.add('bgm_cozy', { loop: true, volume: 0.28 });
        this.bgm.play();
      }
    } else {
      const existing = this.sound.get('bgm_cozy');
      if (existing && !existing.isPlaying) {
        existing.play({ loop: true, volume: 0.28 });
      }
      this.bgm = existing;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    this.sound.mute = m;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public playPlace(mat: MaterialType): void {
    const keyMap: Record<MaterialType, string> = {
      METAL: 'sfx_metal',
      INSULATION: 'sfx_foam',
      VENT: 'sfx_vent',
      FOIL: 'sfx_foil',
      EMPTY: 'sfx_erase',
    };
    this.playSfx(keyMap[mat], 0.55, 0.94 + Math.random() * 0.12);
  }

  public playClick(): void {
    this.playSfx('sfx_click', 0.45, 0.96 + Math.random() * 0.08);
  }

  public playFlare(): void {
    this.playSfx('sfx_flare', 0.55, 1.0);
  }

  public playWin(): void {
    this.playSfx('sfx_win', 0.7, 1.0);
  }

  private playSfx(key: string, volume: number, rate: number): void {
    if (this.muted || !this.unlocked) return;
    if (!this.sound.game.cache.audio.exists(key)) return;
    this.sound.play(key, { volume, rate });
  }
}
