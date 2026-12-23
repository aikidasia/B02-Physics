import { Howl, Howler } from 'howler';

export type SfxKey =
  | 'click'
  | 'magnet'
  | 'log_clear'
  | 'breaker_trip'
  | 'breaker_reset'
  | 'alarm'
  | 'victory';

export class GridAudio {
  private bgm: Howl | null = null;
  private hum: Howl | null = null;
  private sfx = new Map<SfxKey, Howl>();
  private unlocked = false;
  private muted = false;
  private bgmStarted = false;
  private lastAlarmTime = 0;

  constructor() {
    this.bgm = new Howl({
      src: ['assets/audio/bgm_grid.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    this.hum = new Howl({
      src: ['assets/audio/sfx_hum.wav'],
      loop: true,
      volume: 0.0,
      preload: true,
    });

    const entries: Array<[SfxKey, string, number]> = [
      ['click', 'assets/audio/sfx_click.wav', 0.48],
      ['magnet', 'assets/audio/sfx_magnet.wav', 0.55],
      ['log_clear', 'assets/audio/sfx_log_clear.wav', 0.6],
      ['breaker_trip', 'assets/audio/sfx_breaker_trip.wav', 0.65],
      ['breaker_reset', 'assets/audio/sfx_breaker_reset.wav', 0.62],
      ['alarm', 'assets/audio/sfx_alarm.wav', 0.42],
      ['victory', 'assets/audio/sfx_victory.wav', 0.65],
    ];

    for (const [key, src, volume] of entries) {
      this.sfx.set(
        key,
        new Howl({
          src: [src],
          volume,
          preload: true,
        })
      );
    }
  }

  public unlockAndStart(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume();
      }
    } catch {
      // Ignore autoplay errors
    }
    if (!this.bgmStarted && this.bgm) {
      this.bgmStarted = true;
      this.bgm.play();
    }
    if (this.hum && !this.hum.playing()) {
      this.hum.play();
    }
  }

  public play(key: SfxKey): void {
    if (!this.unlocked || this.muted) return;
    if (key === 'alarm') {
      const now = performance.now();
      if (now - this.lastAlarmTime < 1400) return;
      this.lastAlarmTime = now;
    }
    const sound = this.sfx.get(key);
    if (sound) {
      sound.play();
    }
  }

  public updateTurbineHum(avgRpmNorm: number, active: boolean): void {
    if (!this.unlocked || !this.hum) return;
    const targetVol = active && !this.muted ? Math.min(0.22, avgRpmNorm * 0.2) : 0;
    this.hum.volume(targetVol);
    const rate = 0.72 + avgRpmNorm * 0.55;
    this.hum.rate(rate);
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }
}
