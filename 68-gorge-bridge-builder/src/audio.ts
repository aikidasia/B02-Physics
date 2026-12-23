import { Howl, Howler } from 'howler';
import type { MaterialType } from './types';

export class AudioManager {
  private unlocked = false;
  private muted = false;
  private bgm: Howl | null = null;
  private river: Howl | null = null;
  private engine: Howl | null = null;
  private sfx: Record<string, Howl> = {};

  constructor(initialMuted = false) {
    this.muted = initialMuted;
    Howler.mute(this.muted);
  }

  public unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;

    this.bgm = new Howl({
      src: ['assets/audio/bgm_blueprint.mp3'],
      loop: true,
      volume: 0.34,
    });
    this.river = new Howl({
      src: ['assets/audio/river_ambience.wav'],
      loop: true,
      volume: 0.14,
    });
    this.engine = new Howl({
      src: ['assets/audio/truck_engine.wav'],
      loop: true,
      volume: 0.24,
    });

    const oneShots: Array<[string, string, number]> = [
      ['place_wood', 'assets/audio/place_wood.wav', 0.55],
      ['place_steel', 'assets/audio/place_steel.wav', 0.52],
      ['place_road', 'assets/audio/place_road.wav', 0.55],
      ['delete', 'assets/audio/delete.wav', 0.45],
      ['snap_steel', 'assets/audio/snap_steel.wav', 0.85],
      ['snap_wood', 'assets/audio/snap_wood.wav', 0.82],
      ['splash', 'assets/audio/splash.wav', 0.72],
      ['victory', 'assets/audio/victory.wav', 0.70],
      ['ui_click', 'assets/audio/ui_click.wav', 0.40],
    ];

    for (const [key, src, volume] of oneShots) {
      this.sfx[key] = new Howl({ src: [src], volume });
    }

    if (!this.muted) {
      this.bgm.play();
      this.river.play();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(this.muted);
    if (!this.muted && this.unlocked) {
      if (this.bgm && !this.bgm.playing()) this.bgm.play();
      if (this.river && !this.river.playing()) this.river.play();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public playPlace(material: MaterialType): void {
    this.play(`place_${material}`);
  }

  public playSnap(material: MaterialType): void {
    const key = material === 'wood' ? 'snap_wood' : 'snap_steel';
    this.play(key);
  }

  public play(key: string): void {
    if (!this.unlocked || this.muted) return;
    const h = this.sfx[key];
    if (h) h.play();
  }

  public setEngineRunning(running: boolean): void {
    if (!this.unlocked || !this.engine) return;
    if (running) {
      if (!this.engine.playing()) this.engine.play();
    } else {
      if (this.engine.playing()) this.engine.stop();
    }
  }

  public setFloodIntensity(intensity01: number): void {
    if (!this.river) return;
    const clamped = Math.max(0, Math.min(1, intensity01));
    this.river.volume(0.12 + clamped * 0.24);
  }
}
