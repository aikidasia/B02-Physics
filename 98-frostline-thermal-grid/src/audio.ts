import { Howl, Howler } from 'howler';

export class AudioManager {
  private bgm: Howl | null = null;
  private pumpHum: Howl | null = null;
  private sfx: Record<string, Howl> = {};
  private unlocked = false;
  private muted = false;
  private pumpId: number | null = null;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
    Howler.mute(initialMuted);
  }

  public init(): void {
    if (this.bgm) return;

    this.bgm = new Howl({
      src: ['assets/audio/bgm_frostline.mp3'],
      loop: true,
      volume: 0.32,
      preload: true,
    });

    this.pumpHum = new Howl({
      src: ['assets/audio/pump_hum.wav'],
      loop: true,
      volume: 0.08,
      preload: true,
    });

    const sfxFiles: Record<string, { path: string; volume: number }> = {
      sonar: { path: 'assets/audio/sonar_ping.wav', volume: 0.55 },
      repair: { path: 'assets/audio/clamp_repair.wav', volume: 0.65 },
      tremor: { path: 'assets/audio/tremor_rumble.wav', volume: 0.65 },
      alert: { path: 'assets/audio/alert_chime.wav', volume: 0.45 },
      valve: { path: 'assets/audio/valve_click.wav', volume: 0.5 },
      overclock: { path: 'assets/audio/overclock_on.wav', volume: 0.55 },
    };

    for (const [key, cfg] of Object.entries(sfxFiles)) {
      this.sfx[key] = new Howl({
        src: [cfg.path],
        volume: cfg.volume,
        preload: true,
      });
    }
  }

  public unlockAndStart(): void {
    this.init();
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().catch(() => {});
      }
    } catch {
      // ignore autoplay errors in headless
    }
    if (this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
    if (this.pumpHum && !this.pumpHum.playing()) {
      this.pumpId = this.pumpHum.play();
    }
  }

  public updatePumpHum(active: boolean, pumpFlow: number, overclock: boolean): void {
    if (!this.unlocked || !this.pumpHum || this.pumpId === null) return;
    if (!active) {
      this.pumpHum.volume(0.03, this.pumpId);
      this.pumpHum.rate(0.85, this.pumpId);
      return;
    }
    const targetVol = overclock ? 0.16 : 0.06 + pumpFlow * 0.06;
    const targetRate = overclock ? 1.42 : 0.78 + pumpFlow * 0.38;
    this.pumpHum.volume(targetVol, this.pumpId);
    this.pumpHum.rate(targetRate, this.pumpId);
  }

  public play(name: 'sonar' | 'repair' | 'tremor' | 'alert' | 'valve' | 'overclock'): void {
    if (!this.unlocked || this.muted) return;
    const sound = this.sfx[name];
    if (sound) {
      sound.play();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    Howler.mute(mute);
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }
}
