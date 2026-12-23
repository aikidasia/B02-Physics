export type SfxKey =
  | 'ui_click'
  | 'dock_chime'
  | 'alarm_klaxon'
  | 'bulkhead_seal'
  | 'tether_snap'
  | 'level_clear';

const SFX_PATHS: Record<SfxKey, string> = {
  ui_click: 'assets/audio/ui_click.wav',
  dock_chime: 'assets/audio/dock_chime.wav',
  alarm_klaxon: 'assets/audio/alarm_klaxon.wav',
  bulkhead_seal: 'assets/audio/bulkhead_seal.wav',
  tether_snap: 'assets/audio/tether_snap.wav',
  level_clear: 'assets/audio/level_clear.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgm: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private lastAlarmMs = 0;

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.bgm && this.bgm.paused && !this.muted) {
        void this.bgm.play().catch(() => {});
      }
      return;
    }
    this.unlocked = true;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      this.ctx = new AudioCtx();
      void this.ctx.resume().catch(() => {});
      void this.preloadSfx();
    }

    this.bgm = new Audio('assets/audio/station_ambient.mp3');
    this.bgm.loop = true;
    this.bgm.volume = 0.28;
    if (!this.muted) {
      void this.bgm.play().catch(() => {});
    }
  }

  private async preloadSfx(): Promise<void> {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_PATHS) as Array<[SfxKey, string]>;
    await Promise.all(
      entries.map(async ([key, url]) => {
        try {
          const resp = await fetch(url);
          if (!resp.ok) return;
          const arr = await resp.arrayBuffer();
          if (this.ctx) {
            const decoded = await this.ctx.decodeAudioData(arr);
            this.buffers.set(key, decoded);
          }
        } catch {
          // Ignore individual audio load errors in headless environments
        }
      }),
    );
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.bgm) {
      if (this.muted) {
        this.bgm.pause();
      } else if (this.unlocked) {
        void this.bgm.play().catch(() => {});
      }
    }
    return this.muted;
  }

  public playSfx(key: SfxKey, volume = 0.65): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    const buf = this.buffers.get(key);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Ignore playback errors
    }
  }

  public playAlarmPulse(): void {
    const now = performance.now();
    if (now - this.lastAlarmMs < 1150) return;
    this.lastAlarmMs = now;
    this.playSfx('alarm_klaxon', 0.45);
  }
}
