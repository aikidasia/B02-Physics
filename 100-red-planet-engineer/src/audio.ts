export type SfxName = 'ui' | 'gear' | 'warn' | 'scan_lock' | 'success' | 'bump';

export class AudioController {
  private ctx: AudioContext | null = null;
  private bgm: HTMLAudioElement | null = null;
  private buffers = new Map<SfxName, AudioBuffer>();
  private motorOsc: OscillatorNode | null = null;
  private motorGain: GainNode | null = null;
  private motorFilter: BiquadFilterNode | null = null;
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;
  private lastWarnTime = 0;

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.setupMotorHum();
        if (!this.loadingStarted) {
          this.loadingStarted = true;
          this.loadSfxBuffers();
        }
      }
    } catch {
      // AudioContext unavailable in headless environment
    }

    try {
      this.bgm = new Audio('assets/audio/mars_bgm.mp3');
      this.bgm.loop = true;
      this.bgm.volume = this.muted ? 0 : 0.34;
      this.bgm.play().catch(() => {});
    } catch {
      // Ignore autoplay errors
    }
  }

  private setupMotorHum(): void {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.value = 65;

      filter.type = 'lowpass';
      filter.frequency.value = 180;
      filter.Q.value = 2.5;

      gain.gain.value = 0;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();

      this.motorOsc = osc;
      this.motorFilter = filter;
      this.motorGain = gain;
    } catch {
      // Ignore
    }
  }

  private async loadSfxBuffers(): Promise<void> {
    if (!this.ctx) return;
    const files: Record<SfxName, string> = {
      ui: 'assets/audio/sfx_ui.wav',
      gear: 'assets/audio/sfx_gear.wav',
      warn: 'assets/audio/sfx_warn.wav',
      scan_lock: 'assets/audio/sfx_scan_lock.wav',
      success: 'assets/audio/sfx_success.wav',
      bump: 'assets/audio/sfx_bump.wav',
    };

    for (const [name, url] of Object.entries(files) as [SfxName, string][]) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const arr = await res.arrayBuffer();
        const decoded = await this.ctx.decodeAudioData(arr);
        this.buffers.set(name, decoded);
      } catch {
        // Fallback silently if offline/decoded fails
      }
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.bgm) {
      this.bgm.volume = this.muted ? 0 : 0.34;
    }
    if (this.motorGain && this.ctx) {
      this.motorGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public play(name: SfxName, volume = 0.55): void {
    if (this.muted || !this.ctx) return;
    if (name === 'warn') {
      const now = performance.now();
      if (now - this.lastWarnTime < 2200) return;
      this.lastWarnTime = now;
    }
    const buf = this.buffers.get(name);
    if (!buf) return;
    try {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buf;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    } catch {
      // Ignore
    }
  }

  public updateMotor(speedAbs: number, isLowGear: boolean, active: boolean): void {
    if (!this.ctx || !this.motorOsc || !this.motorGain || !this.motorFilter) return;
    const now = this.ctx.currentTime;
    if (this.muted || !active || speedAbs < 3) {
      this.motorGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }
    const norm = Math.min(1, speedAbs / 140);
    const targetFreq = isLowGear ? 52 + norm * 65 : 74 + norm * 95;
    const targetFilter = isLowGear ? 160 + norm * 240 : 210 + norm * 320;
    const targetGain = 0.025 + norm * 0.045;
    this.motorOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);
    this.motorFilter.frequency.setTargetAtTime(targetFilter, now, 0.08);
    this.motorGain.gain.setTargetAtTime(targetGain, now, 0.08);
  }
}
