import Phaser from 'phaser';
import { TerrainId } from '../types';
import { getSave, persistSave } from '../platform';

/**
 * Manages BGM, layered WAV sound effects, and a live WebAudio engine + surface-slip synth.
 * Audio starts strictly after the first user gesture so browser autoplay policies never block it.
 */
class SoundManager {
  private bgm: Phaser.Sound.BaseSound | null = null;
  private unlocked = false;
  private muted = false;

  // Live procedural WebAudio nodes for engine hum & tire slip
  private ctx: AudioContext | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private slipNoise: AudioBufferSourceNode | null = null;
  private slipFilter: BiquadFilterNode | null = null;
  private slipGain: GainNode | null = null;
  private engineRunning = false;

  public initFromSave(): void {
    this.muted = getSave().muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(scene: Phaser.Scene): boolean {
    this.muted = !this.muted;
    getSave().muted = this.muted;
    persistSave();
    scene.sound.mute = this.muted;
    if (this.engineGain && this.ctx) {
      this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
    if (this.slipGain && this.ctx) {
      this.slipGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
    return this.muted;
  }

  public unlockAndStartBgm(scene: Phaser.Scene): void {
    scene.sound.mute = this.muted;
    if (!this.unlocked) {
      this.unlocked = true;
      const webAudioSound = scene.sound as Phaser.Sound.WebAudioSoundManager;
      if (webAudioSound.context && webAudioSound.context.state === 'suspended') {
        void webAudioSound.context.resume().catch(() => {});
      }
    }
    if (!this.bgm && scene.cache.audio.exists('bgm_rally')) {
      this.bgm = scene.sound.add('bgm_rally', { loop: true, volume: 0.34 });
    }
    if (this.bgm && !this.bgm.isPlaying) {
      try {
        this.bgm.play();
      } catch {
        // Will retry on next gesture
      }
    }
  }

  public playSfx(scene: Phaser.Scene, key: string, volume = 0.55, rate = 1.0): void {
    if (this.muted) return;
    if (!scene.cache.audio.exists(key)) return;
    try {
      scene.sound.play(key, { volume, rate });
    } catch {
      // Ignore autoplay blocks before first gesture
    }
  }

  public startEngineLoop(scene: Phaser.Scene): void {
    if (this.engineRunning) return;
    const webAudioSound = scene.sound as Phaser.Sound.WebAudioSoundManager;
    const ctx = webAudioSound.context;
    if (!ctx) return;

    try {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
      this.ctx = ctx;

      const engineGain = ctx.createGain();
      engineGain.gain.value = 0;

      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 420;

      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.value = 62;

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.value = 124;

      osc1.connect(engineFilter);
      osc2.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(ctx.destination);

      osc1.start();
      osc2.start();

      // Surface slip / tire skid noise
      const bufLen = ctx.sampleRate * 1.5;
      const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const slipNoise = ctx.createBufferSource();
      slipNoise.buffer = noiseBuf;
      slipNoise.loop = true;

      const slipFilter = ctx.createBiquadFilter();
      slipFilter.type = 'bandpass';
      slipFilter.frequency.value = 1200;
      slipFilter.Q.value = 1.5;

      const slipGain = ctx.createGain();
      slipGain.gain.value = 0;

      slipNoise.connect(slipFilter);
      slipFilter.connect(slipGain);
      slipGain.connect(ctx.destination);
      slipNoise.start();

      this.engineOsc = osc1;
      this.engineSubOsc = osc2;
      this.engineGain = engineGain;
      this.slipNoise = slipNoise;
      this.slipFilter = slipFilter;
      this.slipGain = slipGain;
      this.engineRunning = true;
    } catch {
      this.engineRunning = false;
    }
  }

  public updateEngine(
    speedRatio: number,
    throttle: number,
    slip: number,
    terrain: TerrainId,
    active: boolean
  ): void {
    if (!this.engineRunning || !this.ctx || !this.engineOsc || !this.engineSubOsc || !this.engineGain || !this.slipGain || !this.slipFilter) {
      return;
    }
    const now = this.ctx.currentTime;
    if (this.muted || !active) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.06);
      this.slipGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }

    const rpmFreq = 58 + speedRatio * 110 + throttle * 32 + slip * 48;
    this.engineOsc.frequency.setTargetAtTime(rpmFreq, now, 0.05);
    this.engineSubOsc.frequency.setTargetAtTime(rpmFreq * 2.01, now, 0.05);
    const vol = 0.032 + throttle * 0.028 + speedRatio * 0.022;
    this.engineGain.gain.setTargetAtTime(vol, now, 0.05);

    // Terrain-specific surface slip texture
    let freq = 1100;
    let q = 1.4;
    if (terrain === 'ice') {
      freq = 2400;
      q = 2.6;
    } else if (terrain === 'mud') {
      freq = 520;
      q = 1.1;
    } else if (terrain === 'gravel') {
      freq = 950;
      q = 0.8;
    } else {
      // rubber screech
      freq = 1650;
      q = 4.2;
    }
    this.slipFilter.frequency.setTargetAtTime(freq, now, 0.06);
    this.slipFilter.Q.setTargetAtTime(q, now, 0.06);
    const slipVol = Math.min(0.11, slip * 0.095 + speedRatio * 0.012);
    this.slipGain.gain.setTargetAtTime(slipVol, now, 0.05);
  }

  public stopEngineLoop(): void {
    if (!this.engineRunning) return;
    try {
      this.engineOsc?.stop();
      this.engineSubOsc?.stop();
      this.slipNoise?.stop();
      this.engineOsc?.disconnect();
      this.engineSubOsc?.disconnect();
      this.engineGain?.disconnect();
      this.slipNoise?.disconnect();
      this.slipFilter?.disconnect();
      this.slipGain?.disconnect();
    } catch {
      // Ignore
    }
    this.engineOsc = null;
    this.engineSubOsc = null;
    this.engineGain = null;
    this.slipNoise = null;
    this.slipFilter = null;
    this.slipGain = null;
    this.engineRunning = false;
  }
}

export const soundManager = new SoundManager();
