(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-oT6Xnd/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-oT6Xnd/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_PATHS = {
    click: "assets/audio/sfx_click.wav",
    launch: "assets/audio/sfx_launch.wav",
    screech: "assets/audio/sfx_screech.wav",
    crash: "assets/audio/sfx_crash.wav",
    medal: "assets/audio/sfx_medal.wav",
    upgrade: "assets/audio/sfx_upgrade.wav"
  };
  var AudioEngine = class {
    ctx = null;
    masterGain = null;
    bgmEl = null;
    buffers = /* @__PURE__ */ new Map();
    loadingPromise = null;
    unlocked = false;
    muted = false;
    // Continuous EV motor whine nodes
    motorOsc1 = null;
    motorOsc2 = null;
    motorGain = null;
    // Continuous rain ambience nodes
    rainSource = null;
    rainGain = null;
    // Cooldown for heavy-deceleration tire screech bursts
    lastScreechAt = 0;
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.03);
      }
      if (this.bgmEl) {
        this.bgmEl.muted = muted;
        if (!muted && this.unlocked && this.bgmEl.paused) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
    }
    unlock() {
      if (this.unlocked) {
        if (this.ctx?.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        if (this.bgmEl && !this.muted && this.bgmEl.paused) {
          this.bgmEl.play().catch(() => {
          });
        }
        return;
      }
      this.unlocked = true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = this.muted ? 0 : 0.85;
          this.masterGain.connect(this.ctx.destination);
          this.setupMotorNodes();
          this.setupRainNodes();
          this.preloadSfx();
        } catch {
          this.ctx = null;
        }
      }
      try {
        this.bgmEl = new Audio("assets/audio/bgm_telemetry.mp3");
        this.bgmEl.loop = true;
        this.bgmEl.volume = 0.28;
        this.bgmEl.muted = this.muted;
        if (!this.muted) {
          this.bgmEl.play().catch(() => {
          });
        }
      } catch {
        this.bgmEl = null;
      }
    }
    preloadSfx() {
      if (!this.ctx || this.loadingPromise) return;
      const ctx = this.ctx;
      this.loadingPromise = Promise.all(
        Object.keys(SFX_PATHS).map(async (key) => {
          try {
            const resp = await fetch(SFX_PATHS[key]);
            if (!resp.ok) return;
            const arr = await resp.arrayBuffer();
            const buf = await ctx.decodeAudioData(arr);
            this.buffers.set(key, buf);
          } catch {
          }
        })
      ).then(() => {
      });
    }
    setupMotorNodes() {
      if (!this.ctx || !this.masterGain) return;
      const ctx = this.ctx;
      this.motorGain = ctx.createGain();
      this.motorGain.gain.value = 0;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 820;
      filter.Q.value = 2.2;
      this.motorOsc1 = ctx.createOscillator();
      this.motorOsc1.type = "sawtooth";
      this.motorOsc1.frequency.value = 140;
      this.motorOsc2 = ctx.createOscillator();
      this.motorOsc2.type = "triangle";
      this.motorOsc2.frequency.value = 280;
      const g1 = ctx.createGain();
      g1.gain.value = 0.35;
      const g2 = ctx.createGain();
      g2.gain.value = 0.65;
      this.motorOsc1.connect(g1).connect(filter);
      this.motorOsc2.connect(g2).connect(filter);
      filter.connect(this.motorGain).connect(this.masterGain);
      this.motorOsc1.start();
      this.motorOsc2.start();
    }
    setupRainNodes() {
      if (!this.ctx || !this.masterGain) return;
      const ctx = this.ctx;
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.45;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const hp = ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.value = 2400;
      hp.Q.value = 0.7;
      this.rainGain = ctx.createGain();
      this.rainGain.gain.value = 0;
      src.connect(hp).connect(this.rainGain).connect(this.masterGain);
      src.start();
      this.rainSource = src;
    }
    setRainAmbience(active) {
      if (!this.ctx || !this.rainGain) return;
      const target = active ? 0.14 : 0;
      this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    }
    updateMotorTelemetry(velocity, accel, running, wet) {
      if (!this.ctx || !this.motorGain || !this.motorOsc1 || !this.motorOsc2) return;
      const now = this.ctx.currentTime;
      if (!running || velocity <= 0.15) {
        this.motorGain.gain.setTargetAtTime(0, now, 0.06);
        return;
      }
      const vNorm = Math.min(1, velocity / 75);
      const braking = accel < -0.5;
      const baseFreq = 160 + vNorm * 680 + (braking ? 90 : 0);
      this.motorOsc1.frequency.setTargetAtTime(baseFreq, now, 0.04);
      this.motorOsc2.frequency.setTargetAtTime(baseFreq * (braking ? 2.5 : 2), now, 0.04);
      const targetGain = 0.06 + vNorm * 0.11 + (braking ? 0.04 : 0);
      this.motorGain.gain.setTargetAtTime(targetGain, now, 0.05);
      const screechThreshold = wet ? -4.2 : -5.6;
      if (braking && accel <= screechThreshold && velocity > 6.5) {
        const msNow = performance.now();
        if (msNow - this.lastScreechAt > 1100) {
          this.lastScreechAt = msNow;
          this.play("screech", wet ? 0.42 : 0.56);
        }
      }
    }
    play(key, volume = 0.7) {
      if (this.muted || !this.ctx || !this.masterGain) return;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      const buf = this.buffers.get(key);
      if (!buf) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const g = this.ctx.createGain();
      g.gain.value = volume;
      src.connect(g).connect(this.masterGain);
      src.start();
    }
    destroy() {
      try {
        this.motorOsc1?.stop();
        this.motorOsc2?.stop();
        this.rainSource?.stop();
        this.bgmEl?.pause();
      } catch {
      }
    }
  };

  // src/graphRenderer.ts
  var TelemetryGraphRenderer = class {
    vtCanvas;
    jerkCanvas;
    vtCtx;
    jerkCtx;
    dragging = false;
    callbacks;
    lastStage = null;
    lastTuning = null;
    lastPlan = null;
    interactive = true;
    // Cached plot bounds for pointer hit-testing
    vtPad = { left: 46, right: 18, top: 14, bottom: 26 };
    constructor(vtCanvas, jerkCanvas, callbacks) {
      this.vtCanvas = vtCanvas;
      this.jerkCanvas = jerkCanvas;
      const vtCtx = vtCanvas.getContext("2d");
      const jerkCtx = jerkCanvas.getContext("2d");
      if (!vtCtx || !jerkCtx) {
        throw new Error("Could not initialize 2D graph contexts");
      }
      this.vtCtx = vtCtx;
      this.jerkCtx = jerkCtx;
      this.callbacks = callbacks;
      this.bindPointerEvents();
    }
    setInteractive(enabled) {
      this.interactive = enabled;
      if (!enabled) this.dragging = false;
      this.vtCanvas.style.cursor = enabled ? "crosshair" : "default";
    }
    bindPointerEvents() {
      const updateFromPointer = (clientX, clientY) => {
        if (!this.lastStage || !this.interactive) return;
        const rect = this.vtCanvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;
        const plotW = Math.max(10, rect.width - this.vtPad.left - this.vtPad.right);
        const plotH = Math.max(10, rect.height - this.vtPad.top - this.vtPad.bottom);
        const tNorm = Math.max(0.08, Math.min(0.88, (x - this.vtPad.left) / plotW));
        const vNorm = Math.max(0.12, Math.min(0.95, 1 - (y - this.vtPad.top) / plotH));
        const tBrake = Math.max(1.5, Math.min(12, Number((tNorm * this.lastStage.maxGraphTime).toFixed(1))));
        const targetV = vNorm * this.lastStage.maxGraphVel;
        const impliedAccel = Math.max(2, Math.min(14, Number((targetV / tBrake).toFixed(1))));
        this.callbacks.onDragNode(tBrake, impliedAccel);
      };
      this.vtCanvas.addEventListener("pointerdown", (e) => {
        if (!this.interactive) return;
        this.dragging = true;
        this.vtCanvas.setPointerCapture?.(e.pointerId);
        updateFromPointer(e.clientX, e.clientY);
      });
      this.vtCanvas.addEventListener("pointermove", (e) => {
        if (!this.dragging || !this.interactive) return;
        updateFromPointer(e.clientX, e.clientY);
      });
      const endDrag = () => {
        this.dragging = false;
      };
      this.vtCanvas.addEventListener("pointerup", endDrag);
      this.vtCanvas.addEventListener("pointercancel", endDrag);
    }
    syncCanvasSize(canvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(120, Math.floor(rect.width));
      const h = Math.max(54, Math.floor(rect.height));
      const targetW = Math.floor(w * dpr);
      const targetH = Math.floor(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      return { w, h, dpr };
    }
    render(stage, tuning, plan, playheadTime, isRunning, nowMs) {
      this.lastStage = stage;
      this.lastTuning = tuning;
      this.lastPlan = plan;
      this.renderVelocityGraph(stage, tuning, plan, playheadTime, isRunning, nowMs);
      this.renderJerkGraph(stage, plan, playheadTime, isRunning);
    }
    renderVelocityGraph(stage, tuning, plan, playheadTime, isRunning, nowMs) {
      const { w, h, dpr } = this.syncCanvasSize(this.vtCanvas);
      const ctx = this.vtCtx;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#080e19";
      ctx.fillRect(0, 0, w, h);
      const pad = this.vtPad;
      const plotW = Math.max(40, w - pad.left - pad.right);
      const plotH = Math.max(40, h - pad.top - pad.bottom);
      const maxT = stage.maxGraphTime;
      const maxV = stage.maxGraphVel;
      const toX = (t) => pad.left + Math.min(t, maxT) / maxT * plotW;
      const toY = (v) => pad.top + (1 - Math.min(Math.max(v, 0), maxV) / maxV) * plotH;
      ctx.strokeStyle = "rgba(0, 229, 255, 0.11)";
      ctx.lineWidth = 1;
      const tStep = maxT <= 14 ? 2 : 3;
      ctx.font = '10px "Space Mono", monospace';
      ctx.fillStyle = "#738ca8";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let t = 0; t <= maxT; t += tStep) {
        const gx = toX(t);
        ctx.beginPath();
        ctx.moveTo(gx, pad.top);
        ctx.lineTo(gx, pad.top + plotH);
        ctx.stroke();
        ctx.fillText(`${t}s`, gx, pad.top + plotH + 6);
      }
      const vStep = maxV <= 60 ? 15 : 20;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let v = 0; v <= maxV; v += vStep) {
        const gy = toY(v);
        ctx.beginPath();
        ctx.moveTo(pad.left, gy);
        ctx.lineTo(pad.left + plotW, gy);
        ctx.stroke();
        ctx.fillText(`${v}`, pad.left - 6, gy);
      }
      ctx.save();
      ctx.fillStyle = "#5c7794";
      ctx.font = '9px "Space Mono", monospace';
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("v (m/s)", pad.left + 4, pad.top + 2);
      ctx.restore();
      const slopeLow = Math.max(0.5, stage.targetAccel - stage.accelTolerance);
      const slopeHigh = stage.targetAccel + stage.accelTolerance;
      const tCorridor = Math.min(maxT * 0.65, maxV / slopeLow);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(0));
      ctx.lineTo(toX(Math.min(tCorridor, maxV / slopeHigh)), toY(Math.min(maxV, slopeHigh * tCorridor)));
      ctx.lineTo(toX(tCorridor), toY(Math.min(maxV, slopeLow * tCorridor)));
      ctx.closePath();
      ctx.fillStyle = "rgba(0, 230, 118, 0.08)";
      ctx.fill();
      const tIdealEnd = Math.min(maxT * 0.65, maxV / stage.targetAccel);
      ctx.strokeStyle = "rgba(0, 230, 118, 0.55)";
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(toX(0), toY(0));
      ctx.lineTo(toX(tIdealEnd), toY(stage.targetAccel * tIdealEnd));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      if (stage.wet && plan.optimalBrakeTime > 0 && plan.optimalBrakeTime < maxT) {
        const optX = toX(plan.optimalBrakeTime);
        const pulse = 0.55 + 0.45 * Math.sin(nowMs * 75e-4);
        ctx.save();
        ctx.fillStyle = `rgba(255, 179, 0, ${0.07 + pulse * 0.09})`;
        ctx.fillRect(optX - 9, pad.top, 18, plotH);
        ctx.strokeStyle = `rgba(255, 179, 0, ${0.55 + pulse * 0.45})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(optX, pad.top);
        ctx.lineTo(optX, pad.top + plotH);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "#ffb300";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(optX - 10, pad.top + 5);
        ctx.lineTo(optX - 10, pad.top);
        ctx.lineTo(optX + 10, pad.top);
        ctx.lineTo(optX + 10, pad.top + 5);
        ctx.stroke();
        ctx.fillStyle = "rgba(14, 18, 28, 0.9)";
        ctx.fillRect(optX - 42, pad.top + 6, 84, 15);
        ctx.fillStyle = "#ffb300";
        ctx.font = 'bold 9px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`OPT BRAKE ${plan.optimalBrakeTime.toFixed(1)}s`, optX, pad.top + 13.5);
        ctx.restore();
      }
      const glowPulse = 0.5 + 0.5 * Math.sin(nowMs * 45e-4);
      const samples = plan.samples;
      if (samples.length > 1) {
        const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
        grad.addColorStop(0, `rgba(0, 229, 255, ${0.24 + glowPulse * 0.14})`);
        grad.addColorStop(1, `rgba(0, 110, 255, ${0.05 + glowPulse * 0.05})`);
        ctx.beginPath();
        ctx.moveTo(toX(0), toY(0));
        for (let i = 0; i < samples.length; i++) {
          ctx.lineTo(toX(samples[i].t), toY(samples[i].v));
        }
        const lastS = samples[samples.length - 1];
        ctx.lineTo(toX(lastS.t), toY(0));
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
        if (playheadTime > 0) {
          const activeGrad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
          activeGrad.addColorStop(0, "rgba(0, 229, 255, 0.48)");
          activeGrad.addColorStop(1, "rgba(0, 145, 255, 0.14)");
          ctx.beginPath();
          ctx.moveTo(toX(0), toY(0));
          let lastDrawnT = 0;
          for (let i = 0; i < samples.length; i++) {
            if (samples[i].t > playheadTime) break;
            ctx.lineTo(toX(samples[i].t), toY(samples[i].v));
            lastDrawnT = samples[i].t;
          }
          ctx.lineTo(toX(lastDrawnT), toY(0));
          ctx.closePath();
          ctx.fillStyle = activeGrad;
          ctx.fill();
        }
        ctx.save();
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 8 + glowPulse * 6;
        ctx.strokeStyle = "#00e5ff";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i < samples.length; i++) {
          const sx = toX(samples[i].t);
          const sy = toY(samples[i].v);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.restore();
      }
      const peakSample = samples.reduce((best, s) => s.v > best.v ? s : best, samples[0]);
      if (peakSample) {
        const px = toX(tuning.brakeTime);
        const py = toY(peakSample.v);
        ctx.save();
        ctx.strokeStyle = "rgba(255, 179, 0, 0.5)";
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, toY(0));
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(px, py, this.dragging ? 8 : 6.5, 0, Math.PI * 2);
        ctx.fillStyle = "#060b14";
        ctx.fill();
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = this.interactive ? "#ffb300" : "#00e5ff";
        ctx.stroke();
        ctx.restore();
      }
      if (isRunning && playheadTime > 0) {
        const cx = toX(playheadTime);
        ctx.save();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx, pad.top);
        ctx.lineTo(cx, pad.top + plotH);
        ctx.stroke();
        ctx.restore();
      }
      const distDiff = plan.totalDistance - stage.targetDistance;
      const inPad = Math.abs(distDiff) <= stage.padHalfWidth;
      const areaColor = inPad ? "#00e676" : distDiff > 0 ? "#ff3d57" : "#ffb300";
      ctx.save();
      ctx.font = 'bold 11px "Space Mono", monospace';
      ctx.fillStyle = areaColor;
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      const statusTxt = inPad ? "PAD WINDOW OK" : distDiff > 0 ? `OVERSHOOT +${distDiff.toFixed(1)}m` : `SHORT ${distDiff.toFixed(1)}m`;
      ctx.fillText(statusTxt, pad.left + plotW - 4, pad.top + 3);
      ctx.restore();
      ctx.strokeStyle = "rgba(0, 229, 255, 0.4)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pad.left, pad.top);
      ctx.lineTo(pad.left, pad.top + plotH);
      ctx.lineTo(pad.left + plotW, pad.top + plotH);
      ctx.stroke();
      ctx.restore();
    }
    renderJerkGraph(stage, plan, playheadTime, isRunning) {
      const { w, h, dpr } = this.syncCanvasSize(this.jerkCanvas);
      const ctx = this.jerkCtx;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#080e19";
      ctx.fillRect(0, 0, w, h);
      const pad = { left: 46, right: 18, top: 8, bottom: 14 };
      const plotW = Math.max(40, w - pad.left - pad.right);
      const plotH = Math.max(24, h - pad.top - pad.bottom);
      const midY = pad.top + plotH * 0.5;
      const maxT = stage.maxGraphTime;
      const maxJ = Math.max(45, plan.peakJerk * 1.15);
      const maxA = 16;
      const toX = (t) => pad.left + Math.min(t, maxT) / maxT * plotW;
      const toYJ = (j) => midY - Math.max(-maxJ, Math.min(maxJ, j)) / maxJ * (plotH * 0.45);
      const toYA = (a) => midY - Math.max(-maxA, Math.min(maxA, a)) / maxA * (plotH * 0.42);
      ctx.strokeStyle = "rgba(143, 166, 194, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left, midY);
      ctx.lineTo(pad.left + plotW, midY);
      ctx.stroke();
      ctx.font = '9px "Space Mono", monospace';
      ctx.fillStyle = "#738ca8";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText("+j", pad.left - 6, pad.top + 6);
      ctx.fillText("0", pad.left - 6, midY);
      ctx.fillText("\u2212j", pad.left - 6, pad.top + plotH - 4);
      const samples = plan.samples;
      if (samples.length > 1) {
        ctx.save();
        ctx.strokeStyle = "rgba(0, 229, 255, 0.45)";
        ctx.lineWidth = 1.3;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        for (let i = 0; i < samples.length; i++) {
          const sx = toX(samples[i].t);
          const sy = toYA(samples[i].a);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        ctx.save();
        ctx.shadowColor = "#f500b8";
        ctx.shadowBlur = 6;
        ctx.strokeStyle = "#ff2ad4";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < samples.length; i++) {
          const sx = toX(samples[i].t);
          const sy = toYJ(samples[i].j);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.restore();
      }
      if (isRunning && playheadTime > 0) {
        const cx = toX(playheadTime);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, pad.top);
        ctx.lineTo(cx, pad.top + plotH);
        ctx.stroke();
      }
      ctx.font = '9px "Space Mono", monospace';
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#ff2ad4";
      ctx.fillText("\u2501 JERK da/dt", pad.left + plotW - 86, pad.top);
      ctx.fillStyle = "rgba(0, 229, 255, 0.78)";
      ctx.fillText("\u2504 ACCEL a(t)", pad.left + plotW - 2, pad.top);
      ctx.restore();
    }
  };

  // src/stages.ts
  var STAGES = [
    {
      id: 1,
      code: "RUN 01",
      name: "DRY CALIBRATION",
      subtitle: "Match the +6.0 m/s\xB2 slope and brake so \u222Bv(t) dt lands on 180 m.",
      targetDistance: 180,
      padHalfWidth: 12,
      barrierDistance: 225,
      targetAccel: 6,
      accelTolerance: 1,
      baseMaxBrake: 8,
      wet: false,
      frictionMultiplier: 1,
      maxGraphTime: 14,
      maxGraphVel: 50,
      goldTimeLimit: 11.5,
      initialTuning: { accel: 5, brakeTime: 4, brakeDecel: 6 }
    },
    {
      id: 2,
      code: "RUN 02",
      name: "HIGH-SPEED SPRINT",
      subtitle: "Steeper launch slope (+9.0 m/s\xB2). Control the larger area under v(t).",
      targetDistance: 320,
      padHalfWidth: 12,
      barrierDistance: 375,
      targetAccel: 9,
      accelTolerance: 1.2,
      baseMaxBrake: 8.5,
      wet: false,
      frictionMultiplier: 1,
      maxGraphTime: 16,
      maxGraphVel: 75,
      goldTimeLimit: 12.2,
      initialTuning: { accel: 7.4, brakeTime: 4.8, brakeDecel: 7 }
    },
    {
      id: 3,
      code: "RUN 03",
      name: "WET TARMAC",
      subtitle: "Rain reduces grip (0.62\xD7). Use the pulsing amber optimal brake bracket!",
      targetDistance: 260,
      padHalfWidth: 12,
      barrierDistance: 318,
      targetAccel: 6.5,
      accelTolerance: 1,
      baseMaxBrake: 8.5,
      wet: true,
      frictionMultiplier: 0.62,
      maxGraphTime: 18,
      maxGraphVel: 60,
      goldTimeLimit: 15,
      initialTuning: { accel: 6.5, brakeTime: 6.4, brakeDecel: 8.5 }
    },
    {
      id: 4,
      code: "RUN 04",
      name: "PRECISION STOP",
      subtitle: "Narrow \xB16 m finish pad. Fine-tune throttle slope and regen braking.",
      targetDistance: 220,
      padHalfWidth: 6,
      barrierDistance: 262,
      targetAccel: 8,
      accelTolerance: 0.8,
      baseMaxBrake: 9,
      wet: false,
      frictionMultiplier: 1,
      maxGraphTime: 14,
      maxGraphVel: 65,
      goldTimeLimit: 10.6,
      initialTuning: { accel: 6.8, brakeTime: 4.2, brakeDecel: 7.6 }
    },
    {
      id: 5,
      code: "RUN 05",
      name: "MONSOON DRAG",
      subtitle: "Heavy downpour (0.55\xD7 grip). Regen Boost upgrades sharpen stopping slopes.",
      targetDistance: 360,
      padHalfWidth: 10,
      barrierDistance: 425,
      targetAccel: 7.5,
      accelTolerance: 1,
      baseMaxBrake: 9,
      wet: true,
      frictionMultiplier: 0.55,
      maxGraphTime: 20,
      maxGraphVel: 75,
      goldTimeLimit: 16.2,
      initialTuning: { accel: 7.5, brakeTime: 6.8, brakeDecel: 9 }
    },
    {
      id: 6,
      code: "RUN 06",
      name: "APEX TELEMETRY FINAL",
      subtitle: "Max-velocity EV sprint into wet braking zone. Hit +10.5 m/s\xB2 & stick 420 m.",
      targetDistance: 420,
      padHalfWidth: 8,
      barrierDistance: 480,
      targetAccel: 10.5,
      accelTolerance: 1,
      baseMaxBrake: 9.5,
      wet: true,
      frictionMultiplier: 0.68,
      maxGraphTime: 18,
      maxGraphVel: 90,
      goldTimeLimit: 14,
      initialTuning: { accel: 9, brakeTime: 5.5, brakeDecel: 9.5 }
    }
  ];
  var UPGRADES = [
    {
      id: "regen_mk2",
      name: "Regen Torque Mk II",
      description: "+2.0 m/s\xB2 max regenerative braking slope for steeper deceleration curves.",
      cost: 80,
      regenBonus: 2,
      wetGripBonus: 0,
      jerkSmoothBonus: 0
    },
    {
      id: "wet_grip",
      name: "Wet-Grip Inverter",
      description: "+14% tire traction on Wet Tarmac rain stages, shortening stopping area.",
      cost: 110,
      regenBonus: 0.5,
      wetGripBonus: 0.14,
      jerkSmoothBonus: 0
    },
    {
      id: "regen_mk3",
      name: "Regen Torque Mk III",
      description: "+2.5 m/s\xB2 additional regenerative braking torque for aggressive late braking.",
      cost: 160,
      regenBonus: 2.5,
      wetGripBonus: 0,
      jerkSmoothBonus: 0
    },
    {
      id: "jerk_dampener",
      name: "Active Jerk Dampener",
      description: "Smooths da/dt torque transitions for cleaner curves & +10% precision score.",
      cost: 140,
      regenBonus: 0.5,
      wetGripBonus: 0,
      jerkSmoothBonus: 0.1
    }
  ];
  function getUpgradeBonuses(purchased) {
    let regenBonus = 0;
    let wetGripBonus = 0;
    let jerkSmoothBonus = 0;
    for (const upg of UPGRADES) {
      if (purchased.includes(upg.id)) {
        regenBonus += upg.regenBonus;
        wetGripBonus += upg.wetGripBonus;
        jerkSmoothBonus += upg.jerkSmoothBonus;
      }
    }
    return { regenBonus, wetGripBonus, jerkSmoothBonus };
  }

  // src/physics.ts
  function getEffectiveLimits(stage, purchasedUpgrades) {
    const bonuses = getUpgradeBonuses(purchasedUpgrades);
    const friction = stage.wet ? Math.min(0.95, stage.frictionMultiplier + bonuses.wetGripBonus) : 1;
    const maxBrake = Number(((stage.baseMaxBrake + bonuses.regenBonus) * friction).toFixed(2));
    const rampTau = bonuses.jerkSmoothBonus > 0 ? 0.34 : 0.22;
    const scoreMult = 1 + bonuses.jerkSmoothBonus;
    return { maxBrake, friction, rampTau, scoreMult };
  }
  function computeOptimalBrakeTime(targetDistance, accel, effectiveBrakeDecel) {
    const a1 = Math.max(0.5, accel);
    const a2 = Math.max(0.5, effectiveBrakeDecel);
    const denom = 0.5 * a1 * (1 + a1 / a2);
    return Math.sqrt(Math.max(0, targetDistance) / denom);
  }
  function simulateTrajectory(stage, tuning, purchasedUpgrades, dt = 0.02) {
    const { maxBrake, rampTau } = getEffectiveLimits(stage, purchasedUpgrades);
    const aAccel = Math.max(1, tuning.accel);
    const aBrake = Math.min(Math.max(1, tuning.brakeDecel), maxBrake);
    const tBrake = Math.max(0.6, tuning.brakeTime);
    const samples = [];
    let t = 0;
    let v = 0;
    let a = 0;
    let x = 0;
    let peakVelocity = 0;
    let peakJerk = 0;
    const maxTime = Math.max(stage.maxGraphTime * 1.6, tBrake + aAccel * tBrake / aBrake + 3);
    samples.push({ t: 0, v: 0, a: 0, j: 0, x: 0, braking: false });
    while (t < maxTime) {
      const braking = t >= tBrake;
      const targetA = braking ? -aBrake : aAccel;
      const prevA = a;
      const prevV = v;
      const alpha = Math.min(1, dt / rampTau);
      a = prevA + (targetA - prevA) * alpha;
      const j = (a - prevA) / dt;
      let nextV = prevV + 0.5 * (prevA + a) * dt;
      let stepDt = dt;
      if (braking && nextV <= 0) {
        if (prevV > 0 && Math.abs(prevV - nextV) > 1e-6) {
          const frac = prevV / (prevV - nextV);
          stepDt = dt * Math.max(0, Math.min(1, frac));
        } else {
          stepDt = 0;
        }
        nextV = 0;
        const dx2 = 0.5 * prevV * stepDt;
        x += dx2;
        t += stepDt;
        const stopJerk = -a / Math.max(rampTau * 0.75, 0.16);
        peakJerk = Math.max(peakJerk, Math.abs(stopJerk));
        samples.push({ t, v: 0, a: 0, j: stopJerk, x, braking: true });
        break;
      }
      const dx = 0.5 * (prevV + nextV) * stepDt;
      v = nextV;
      x += dx;
      t += stepDt;
      if (v > peakVelocity) peakVelocity = v;
      if (Math.abs(j) > peakJerk) peakJerk = Math.abs(j);
      samples.push({ t, v, a, j, x, braking });
    }
    const optimalBrakeTime = computeOptimalBrakeTime(stage.targetDistance, aAccel, aBrake);
    return {
      samples,
      effectiveBrakeDecel: aBrake,
      peakVelocity,
      stopTime: t,
      totalDistance: x,
      peakJerk,
      optimalBrakeTime
    };
  }
  function samplePlanAtTime(plan, t) {
    const arr = plan.samples;
    if (arr.length === 0) {
      return { t: 0, v: 0, a: 0, j: 0, x: 0, braking: false };
    }
    if (t <= 0) return arr[0];
    const last = arr[arr.length - 1];
    if (t >= last.t) return last;
    let lo = 0;
    let hi = arr.length - 1;
    while (lo + 1 < hi) {
      const mid = lo + hi >> 1;
      if (arr[mid].t <= t) lo = mid;
      else hi = mid;
    }
    const s0 = arr[lo];
    const s1 = arr[hi];
    const span = Math.max(1e-6, s1.t - s0.t);
    const f = (t - s0.t) / span;
    return {
      t,
      v: s0.v + (s1.v - s0.v) * f,
      a: s0.a + (s1.a - s0.a) * f,
      j: s0.j + (s1.j - s0.j) * f,
      x: s0.x + (s1.x - s0.x) * f,
      braking: f < 0.5 ? s0.braking : s1.braking
    };
  }
  function evaluateRun(stage, tuning, plan, purchasedUpgrades, impactedBarrier, finalDistOverride) {
    const { scoreMult } = getEffectiveLimits(stage, purchasedUpgrades);
    const finalDistance = finalDistOverride ?? plan.totalDistance;
    const distanceError = finalDistance - stage.targetDistance;
    const absErr = Math.abs(distanceError);
    const slopeError = tuning.accel - stage.targetAccel;
    const absSlopeErr = Math.abs(slopeError);
    let outcome = "clean_stop";
    if (impactedBarrier || finalDistance > stage.targetDistance + stage.padHalfWidth) {
      outcome = "overshoot";
    } else if (finalDistance < stage.targetDistance - stage.padHalfWidth) {
      outcome = "undershoot";
    }
    let medal = "NONE";
    let score = 0;
    let telemetryDataEarned = 0;
    let note = "";
    if (outcome === "overshoot") {
      note = impactedBarrier ? `Excess integral area (+${distanceError.toFixed(1)} m) sent the dragster into the foam barrier! Brake earlier or increase Regen Brake.` : `Braked too late\u2014area under v(t) exceeded the finish pad by +${distanceError.toFixed(1)} m.`;
      telemetryDataEarned = 10;
    } else if (outcome === "undershoot") {
      note = `Stopped ${Math.abs(distanceError).toFixed(1)} m short of the finish pad. Extend your brake point t_b to add displacement area.`;
      telemetryDataEarned = 10;
    } else {
      const distPrecision = Math.max(0, 1 - absErr / stage.padHalfWidth);
      const slopePrecision = Math.max(0, 1 - absSlopeErr / (stage.accelTolerance * 2));
      const speedBonus = plan.stopTime <= stage.goldTimeLimit ? 1 : 0.75;
      const rawScore = (500 * distPrecision + 350 * slopePrecision + 150 * speedBonus) * scoreMult;
      score = Math.round(rawScore);
      if (absErr <= stage.padHalfWidth * 0.38 && absSlopeErr <= stage.accelTolerance && plan.stopTime <= stage.goldTimeLimit + 1) {
        medal = "GOLD";
        telemetryDataEarned = 120;
        note = `Precision Gold! Area \u222Bv(t) dt hit ${finalDistance.toFixed(1)} m with target slope mastery.`;
      } else if (absErr <= stage.padHalfWidth * 0.72 && absSlopeErr <= stage.accelTolerance * 1.6) {
        medal = "SILVER";
        telemetryDataEarned = 75;
        note = `Clean Silver stop on the pad! Tighten your acceleration slope toward +${stage.targetAccel.toFixed(1)} m/s\xB2 for Gold.`;
      } else {
        medal = "BRONZE";
        telemetryDataEarned = 45;
        note = `Bronze Pad Lock! Stopped safely on the pad\u2014refine slope (+${stage.targetAccel.toFixed(1)} m/s\xB2) and center distance for higher medals.`;
      }
    }
    return {
      outcome,
      medal,
      finalDistance,
      distanceError,
      accelSlope: tuning.accel,
      slopeError,
      stopTime: plan.stopTime,
      peakVelocity: plan.peakVelocity,
      peakJerk: plan.peakJerk,
      score,
      telemetryDataEarned,
      note
    };
  }

  // src/platform.ts
  var SAVE_KEY = "vsc_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    telemetryData: 0,
    totalScore: 0,
    unlockedStage: 1,
    stageMedals: {},
    purchasedUpgrades: [],
    muted: false
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const medals = {};
    if (obj.stageMedals && typeof obj.stageMedals === "object") {
      for (const [k, v] of Object.entries(obj.stageMedals)) {
        const id = Number(k);
        if (Number.isFinite(id) && (v === "GOLD" || v === "SILVER" || v === "BRONZE" || v === "NONE")) {
          medals[id] = v;
        }
      }
    }
    return {
      schemaVersion: 1,
      telemetryData: Number.isFinite(obj.telemetryData) ? Math.max(0, Number(obj.telemetryData)) : 0,
      totalScore: Number.isFinite(obj.totalScore) ? Math.max(0, Number(obj.totalScore)) : 0,
      unlockedStage: Number.isFinite(obj.unlockedStage) ? Math.max(1, Math.min(6, Math.floor(Number(obj.unlockedStage)))) : 1,
      stageMedals: medals,
      purchasedUpgrades: Array.isArray(obj.purchasedUpgrades) ? obj.purchasedUpgrades.filter((x) => typeof x === "string") : [],
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage?.get) {
      try {
        const raw = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 800))
        ]);
        return sanitizeSave(raw);
      } catch {
        return structuredClone(DEFAULT_SAVE);
      }
    }
    try {
      const rawStr = window.localStorage.getItem(SAVE_KEY);
      if (rawStr) return sanitizeSave(JSON.parse(rawStr));
    } catch {
      const mem = memoryFallback.get(SAVE_KEY);
      if (mem) return sanitizeSave(JSON.parse(mem));
    }
    return structuredClone(DEFAULT_SAVE);
  }
  async function persistSaveData(data) {
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      try {
        await storage.set(SAVE_KEY, data);
        return;
      } catch {
      }
    }
    const serialized = JSON.stringify(data);
    try {
      window.localStorage.setItem(SAVE_KEY, serialized);
    } catch {
      memoryFallback.set(SAVE_KEY, serialized);
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      try {
        return storage.onAutoSave(
          () => ({
            [SAVE_KEY]: getSnapshot(),
            high_score: getSnapshot().totalScore
          }),
          { intervalMs: 1e4 }
        );
      } catch {
        return () => {
        };
      }
    }
    return () => {
    };
  }

  // src/TrackScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var PIXELS_PER_METER = 14;
  var START_LINE_X = 210;
  var TrackScene = class extends import_phaser.default.Scene {
    skyTile;
    tarmacTile;
    trackMarkings;
    fxGraphics;
    rainGraphics;
    dragster;
    barrier;
    distanceLabels = [];
    padLabel;
    barrierLabel;
    currentStage = null;
    carMeters = 0;
    carVelocity = 0;
    carAccel = 0;
    isWet = false;
    barrierCrashed = false;
    cameraScrollMeters = 0;
    rainDrops = [];
    particles = [];
    onReadyCallback;
    constructor(onReady) {
      super({ key: "TrackScene" });
      this.onReadyCallback = onReady;
    }
    preload() {
      this.load.image("bg_track_sky", "assets/backgrounds/bg_track_sky.png");
      this.load.image("bg_tarmac", "assets/backgrounds/bg_tarmac.png");
      this.load.image("ev_dragster", "assets/sprites/ev_dragster.png");
      this.load.image("foam_barrier", "assets/sprites/foam_barrier.png");
    }
    create() {
      this.distanceLabels = [];
      this.particles = [];
      this.rainDrops = [];
      this.barrierCrashed = false;
      const w = this.scale.width;
      const h = this.scale.height;
      this.skyTile = this.add.tileSprite(0, 0, w, Math.floor(h * 0.68), "bg_track_sky").setOrigin(0, 0);
      this.tarmacTile = this.add.tileSprite(0, Math.floor(h * 0.62), w, Math.ceil(h * 0.38), "bg_tarmac").setOrigin(0, 0);
      this.trackMarkings = this.add.graphics();
      this.trackMarkings.setDepth(4);
      this.barrier = this.add.image(0, 0, "foam_barrier").setOrigin(0.5, 1);
      this.barrier.setDepth(6);
      this.dragster = this.add.image(START_LINE_X, 0, "ev_dragster").setOrigin(0.5, 0.94);
      this.dragster.setDepth(8);
      this.fxGraphics = this.add.graphics();
      this.fxGraphics.setDepth(9);
      this.rainGraphics = this.add.graphics();
      this.rainGraphics.setDepth(12);
      this.padLabel = this.add.text(0, 0, "FINISH PAD", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#00e676",
        backgroundColor: "rgba(6, 11, 20, 0.85)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5, 1).setDepth(10);
      this.barrierLabel = this.add.text(0, 0, "FOAM BARRIER", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "10px",
        color: "#ff6e40",
        backgroundColor: "rgba(6, 11, 20, 0.85)",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5, 1).setDepth(10);
      this.initRainDrops(w, h);
      this.applyLayout(w, h);
      const handleResize = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", handleResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", handleResize);
      });
      if (this.currentStage) {
        this.configureStage(this.currentStage);
      }
      this.onReadyCallback?.();
    }
    initRainDrops(w, h) {
      this.rainDrops = [];
      for (let i = 0; i < 95; i++) {
        this.rainDrops.push({
          x: Math.random() * (w + 160),
          y: Math.random() * h,
          len: 12 + Math.random() * 14,
          speed: 440 + Math.random() * 260
        });
      }
    }
    getRoadY() {
      return Math.floor(this.scale.height * 0.82);
    }
    applyLayout(w, h) {
      if (!this.skyTile || !this.tarmacTile) return;
      const skyH = Math.floor(h * 0.68);
      const tarmacTop = Math.floor(h * 0.62);
      const tarmacH = Math.max(40, h - tarmacTop);
      this.skyTile.setPosition(0, 0).setSize(w, skyH);
      const skyScale = skyH / 1024;
      this.skyTile.setTileScale(skyScale, skyScale);
      this.tarmacTile.setPosition(0, tarmacTop).setSize(w, tarmacH);
      const tarmacScale = tarmacH / 1024;
      this.tarmacTile.setTileScale(Math.max(0.25, tarmacScale * 1.4), tarmacScale);
      const carScale = Math.max(0.22, Math.min(0.42, h * 0.34 / 130));
      this.dragster.setScale(carScale);
      const barrierScale = Math.max(0.24, Math.min(0.46, h * 0.32 / 220));
      this.barrier.setScale(barrierScale);
      this.initRainDrops(w, h);
      this.redrawTrackWorld();
    }
    configureStage(stage) {
      this.currentStage = stage;
      this.isWet = stage.wet;
      this.carMeters = 0;
      this.carVelocity = 0;
      this.carAccel = 0;
      this.cameraScrollMeters = 0;
      this.barrierCrashed = false;
      this.particles = [];
      if (!this.scene || !this.sys.isActive()) return;
      for (const lbl of this.distanceLabels) lbl.destroy();
      this.distanceLabels = [];
      const maxMeters = stage.barrierDistance + 80;
      for (let m = 0; m <= maxMeters; m += 50) {
        const lbl = this.add.text(0, 0, `${m}m`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "10px",
          color: "#8fa6c2"
        }).setOrigin(0.5, 0).setDepth(5);
        lbl.setData("meters", m);
        this.distanceLabels.push(lbl);
      }
      if (this.barrier) {
        this.barrier.setAngle(0).setAlpha(1);
      }
      this.redrawTrackWorld();
    }
    setTelemetry(meters, velocity, accel) {
      this.carMeters = meters;
      this.carVelocity = velocity;
      this.carAccel = accel;
    }
    triggerBarrierImpact() {
      if (this.barrierCrashed) return;
      this.barrierCrashed = true;
      this.cameras.main.shake(260, 0.012);
      const roadY = this.getRoadY();
      const barrierScreenX = this.metersToScreenX(this.currentStage?.barrierDistance ?? 220);
      for (let i = 0; i < 32; i++) {
        this.particles.push({
          x: barrierScreenX + (Math.random() - 0.5) * 18,
          y: roadY - 12 - Math.random() * 48,
          vx: 90 + Math.random() * 260,
          vy: -80 - Math.random() * 240,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.65,
          size: 4 + Math.random() * 6,
          color: i % 2 === 0 ? 16739584 : 16777215
        });
      }
      if (this.barrier) {
        this.tweens.add({
          targets: this.barrier,
          angle: 26,
          x: this.barrier.x + 22,
          duration: 240,
          ease: "Cubic.easeOut"
        });
      }
    }
    metersToScreenX(meters) {
      return START_LINE_X + (meters - this.cameraScrollMeters) * PIXELS_PER_METER;
    }
    redrawTrackWorld() {
      if (!this.currentStage || !this.trackMarkings) return;
      const stage = this.currentStage;
      const w = this.scale.width;
      const h = this.scale.height;
      const roadY = this.getRoadY();
      const tarmacTop = Math.floor(h * 0.62);
      const targetScroll = Math.max(0, this.carMeters - w * 0.22 / PIXELS_PER_METER);
      this.cameraScrollMeters += (targetScroll - this.cameraScrollMeters) * 0.16;
      this.skyTile.tilePositionX = this.cameraScrollMeters * 2.2;
      this.tarmacTile.tilePositionX = this.cameraScrollMeters * PIXELS_PER_METER;
      const g = this.trackMarkings;
      g.clear();
      if (this.isWet) {
        g.fillStyle(43263, 0.08);
        g.fillRect(0, tarmacTop, w, h - tarmacTop);
      }
      const startX = this.metersToScreenX(0);
      if (startX > -20 && startX < w + 20) {
        g.lineStyle(3, 58879, 0.9);
        g.lineBetween(startX, tarmacTop + 4, startX, h - 6);
      }
      const maxM = stage.barrierDistance + 80;
      for (let m = 0; m <= maxM; m += 25) {
        const sx = this.metersToScreenX(m);
        if (sx < -20 || sx > w + 20) continue;
        const major = m % 50 === 0;
        g.lineStyle(major ? 2 : 1, 6059924, major ? 0.55 : 0.25);
        g.lineBetween(sx, roadY + 8, sx, roadY + (major ? 20 : 14));
      }
      for (const lbl of this.distanceLabels) {
        const m = lbl.getData("meters");
        const sx = this.metersToScreenX(m);
        lbl.setPosition(sx, roadY + 21);
        lbl.setVisible(sx > -30 && sx < w + 30);
      }
      const padStart = this.metersToScreenX(stage.targetDistance - stage.padHalfWidth);
      const padEnd = this.metersToScreenX(stage.targetDistance + stage.padHalfWidth);
      const padCenter = this.metersToScreenX(stage.targetDistance);
      const padW = Math.max(8, padEnd - padStart);
      if (padEnd > -40 && padStart < w + 40) {
        g.fillStyle(58998, 0.22);
        g.fillRect(padStart, tarmacTop + 6, padW, h - tarmacTop - 12);
        g.lineStyle(2, 58998, 0.9);
        g.strokeRect(padStart, tarmacTop + 6, padW, h - tarmacTop - 12);
        g.lineStyle(2, 16777215, 0.85);
        g.lineBetween(padCenter, tarmacTop + 6, padCenter, h - 6);
      }
      this.padLabel.setText(`PAD ${stage.targetDistance}m \xB1${stage.padHalfWidth}m`);
      this.padLabel.setPosition(padCenter, tarmacTop - 4);
      this.padLabel.setVisible(padCenter > -80 && padCenter < w + 80);
      const barrierX = this.metersToScreenX(stage.barrierDistance);
      if (!this.barrierCrashed) {
        this.barrier.setPosition(barrierX, roadY + 10);
      } else {
        this.barrier.setY(roadY + 10);
      }
      this.barrierLabel.setPosition(barrierX, roadY - this.barrier.displayHeight - 2);
      this.barrierLabel.setVisible(barrierX > -80 && barrierX < w + 80);
      const carHalfW = (this.dragster.displayWidth || 160) * 0.45;
      const carX = this.metersToScreenX(this.carMeters) - carHalfW;
      const suspensionOffset = import_phaser.default.Math.Clamp(this.carAccel * 0.25, -2.5, 2.5);
      this.dragster.setPosition(carX, roadY + 8 + suspensionOffset);
      this.dragster.setAngle(0);
      const barMargin = 20;
      const barW = Math.max(120, w - barMargin * 2);
      const barY = h - 7;
      const totalTrackM = stage.barrierDistance + 15;
      const toBarX = (m) => barMargin + Math.min(m, totalTrackM) / totalTrackM * barW;
      g.fillStyle(396052, 0.72);
      g.fillRect(barMargin, barY - 4, barW, 8);
      const padBarStart = toBarX(stage.targetDistance - stage.padHalfWidth);
      const padBarEnd = toBarX(stage.targetDistance + stage.padHalfWidth);
      g.fillStyle(58998, 0.85);
      g.fillRect(padBarStart, barY - 4, Math.max(4, padBarEnd - padBarStart), 8);
      const barBarrierX = toBarX(stage.barrierDistance);
      g.fillStyle(16739584, 0.95);
      g.fillRect(barBarrierX - 2, barY - 5, 4, 10);
      const carBarX = toBarX(this.carMeters);
      g.fillStyle(58879, 0.55);
      g.fillRect(barMargin, barY - 2, Math.max(2, carBarX - barMargin), 4);
      g.fillStyle(16777215, 1);
      g.fillCircle(carBarX, barY, 3.5);
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      const w = this.scale.width;
      const h = this.scale.height;
      this.redrawTrackWorld();
      const carX = this.dragster.x;
      const roadY = this.getRoadY();
      if (this.carVelocity > 2) {
        if (this.carAccel > 2.5 && Math.random() < 0.65) {
          this.particles.push({
            x: carX - this.dragster.displayWidth * 0.42,
            y: roadY - 4 - Math.random() * 10,
            vx: -60 - this.carVelocity * 3,
            vy: (Math.random() - 0.5) * 20,
            life: 0,
            maxLife: 0.25 + Math.random() * 0.18,
            size: 2.2 + Math.random() * 2,
            color: 58879
          });
        } else if (this.carAccel < -3 && Math.random() < 0.85) {
          const isSpark = Math.random() < 0.35;
          this.particles.push({
            x: carX - this.dragster.displayWidth * 0.28 + (Math.random() - 0.5) * 35,
            y: roadY + 2,
            vx: -40 - this.carVelocity * 1.6,
            vy: -15 - Math.random() * 45,
            life: 0,
            maxLife: isSpark ? 0.28 : 0.55,
            size: isSpark ? 2.5 : 4 + Math.random() * 4.5,
            color: isSpark ? 16757504 : 9479342
          });
        }
      }
      const fx = this.fxGraphics;
      fx.clear();
      if (this.carAccel < -1 && this.carVelocity > 0.5) {
        const rearX = carX - this.dragster.displayWidth * 0.44;
        const rearY = roadY - this.dragster.displayHeight * 0.34;
        fx.fillStyle(16717636, 0.72);
        fx.fillCircle(rearX, rearY, 8);
        fx.fillStyle(58879, 0.24);
        fx.fillEllipse(carX, roadY + 2, this.dragster.displayWidth * 0.9, 14);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (this.barrierCrashed) p.vy += 480 * dt;
        const alpha = 1 - p.life / p.maxLife;
        fx.fillStyle(p.color, alpha * 0.85);
        fx.fillCircle(p.x, p.y, p.size);
      }
      const rg = this.rainGraphics;
      rg.clear();
      if (this.isWet) {
        rg.lineStyle(1.2, 8444159, 0.42);
        for (const drop of this.rainDrops) {
          drop.x -= (140 + this.carVelocity * 3.5) * dt;
          drop.y += drop.speed * dt;
          if (drop.y > h) {
            drop.y = -drop.len;
            drop.x = Math.random() * (w + 180);
          }
          if (drop.x < -40) {
            drop.x = w + Math.random() * 80;
          }
          rg.lineBetween(drop.x, drop.y, drop.x - 5, drop.y + drop.len);
        }
      }
    }
  };
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }

  // src/main.ts
  var MEDAL_RANK = {
    NONE: 0,
    BRONZE: 1,
    SILVER: 2,
    GOLD: 3
  };
  var VelocitySlopeCircuitApp = class {
    audio = new AudioEngine();
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    runStatus = "planning";
    paused = false;
    stageIndex = 0;
    tuning = { ...STAGES[0].initialTuning };
    plan;
    runTime = 0;
    liveState = { x: 0, v: 0, a: 0, j: 0, t: 0 };
    lastSummary = null;
    lastRafMs = 0;
    sceneReady = false;
    trackScene;
    phaserGame;
    graphRenderer;
    unsubscribeAutoSave = () => {
    };
    // DOM References
    elHudVel = document.getElementById("hud-vel");
    elHudDist = document.getElementById("hud-dist");
    elHudAccel = document.getElementById("hud-accel");
    elHudWeather = document.getElementById("hud-weather");
    elHudTd = document.getElementById("hud-td");
    elBtnMute = document.getElementById("btn-mute");
    elBtnUpgrades = document.getElementById("btn-upgrades");
    elReadoutArea = document.getElementById("readout-area");
    elReadoutTarget = document.getElementById("readout-target");
    elReadoutPeak = document.getElementById("readout-peak");
    elReadoutLiveA = document.getElementById("readout-live-a");
    elReadoutJerk = document.getElementById("readout-jerk");
    elStageKicker = document.getElementById("stage-kicker");
    elStageName = document.getElementById("stage-name");
    elTargetSlopeHint = document.getElementById("target-slope-hint");
    elTargetBrakeHint = document.getElementById("target-brake-hint");
    elTargetRegenHint = document.getElementById("target-regen-hint");
    elValAccel = document.getElementById("val-accel");
    elValBrakeTime = document.getElementById("val-brake-time");
    elValBrakeDecel = document.getElementById("val-brake-decel");
    sliderAccel = document.getElementById("slider-accel");
    sliderBrakeTime = document.getElementById("slider-brake-time");
    sliderBrakeDecel = document.getElementById("slider-brake-decel");
    btnLaunch = document.getElementById("btn-launch");
    btnReset = document.getElementById("btn-reset");
    btnStagePrev = document.getElementById("btn-stage-prev");
    btnStageNext = document.getElementById("btn-stage-next");
    overlayTitle = document.getElementById("overlay-title");
    btnStartGame = document.getElementById("btn-start-game");
    overlayResult = document.getElementById("overlay-result");
    resultCard = document.getElementById("result-card");
    resultTitle = document.getElementById("result-title");
    resultMedal = document.getElementById("result-medal");
    resDist = document.getElementById("res-dist");
    resErr = document.getElementById("res-err");
    resSlope = document.getElementById("res-slope");
    resReward = document.getElementById("res-reward");
    resultNote = document.getElementById("result-note");
    btnResRetry = document.getElementById("btn-res-retry");
    btnResNext = document.getElementById("btn-res-next");
    overlayUpgrades = document.getElementById("overlay-upgrades");
    upgBalance = document.getElementById("upg-balance");
    upgradeList = document.getElementById("upgrade-list");
    btnUpgClose = document.getElementById("btn-upg-close");
    constructor() {
      this.plan = simulateTrajectory(this.currentStage(), this.tuning, this.save.purchasedUpgrades);
      this.graphRenderer = new TelemetryGraphRenderer(
        document.getElementById("canvas-vt"),
        document.getElementById("canvas-jerk"),
        {
          onDragNode: (newBrakeTime, newAccel) => {
            if (this.runStatus !== "planning") return;
            this.tuning.brakeTime = newBrakeTime;
            this.tuning.accel = newAccel;
            this.recomputePlan();
          }
        }
      );
      this.trackScene = new TrackScene(() => {
        this.sceneReady = true;
        this.trackScene.configureStage(this.currentStage());
      });
      const container = document.getElementById("track-stage");
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: container,
        width: container.clientWidth || 960,
        height: container.clientHeight || 300,
        backgroundColor: "#070d18",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        callbacks: {
          postBoot: enableTileSpriteHardwareRepeat
        },
        scene: [this.trackScene]
      });
      this.phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      this.bindUI();
      this.registerWindowHandle();
      this.hydrateSave();
      this.syncStageUI();
      this.startLoop();
    }
    currentStage() {
      return STAGES[this.stageIndex];
    }
    async hydrateSave() {
      this.save = await loadSaveData();
      this.audio.setMuted(this.save.muted);
      this.updateMuteButton();
      this.recomputePlan();
      this.syncStageUI();
      this.unsubscribeAutoSave = registerAutoSave(() => this.save);
    }
    bindUI() {
      const unlockOnce = () => this.audio.unlock();
      this.btnStartGame.addEventListener("click", () => {
        unlockOnce();
        this.audio.play("click", 0.6);
        this.startFromTitle();
      });
      this.overlayTitle.addEventListener("click", (e) => {
        if (e.target === this.overlayTitle) {
          unlockOnce();
          this.audio.play("click", 0.6);
          this.startFromTitle();
        }
      });
      this.btnLaunch.addEventListener("click", () => {
        unlockOnce();
        if (this.runStatus === "running") {
          this.audio.play("click", 0.5);
          this.resetRun();
        } else {
          this.launchRun();
        }
      });
      this.btnReset.addEventListener("click", () => {
        unlockOnce();
        this.audio.play("click", 0.5);
        this.resetRun();
      });
      this.btnStagePrev.addEventListener("click", () => {
        unlockOnce();
        this.audio.play("click", 0.5);
        const next = (this.stageIndex - 1 + STAGES.length) % STAGES.length;
        this.selectStage(STAGES[next].id);
      });
      this.btnStageNext.addEventListener("click", () => {
        unlockOnce();
        this.audio.play("click", 0.5);
        const next = (this.stageIndex + 1) % STAGES.length;
        this.selectStage(STAGES[next].id);
      });
      this.sliderAccel.addEventListener("input", () => {
        unlockOnce();
        if (this.runStatus !== "planning") this.resetRun();
        this.tuning.accel = Number(this.sliderAccel.value);
        this.recomputePlan();
      });
      this.sliderBrakeTime.addEventListener("input", () => {
        unlockOnce();
        if (this.runStatus !== "planning") this.resetRun();
        this.tuning.brakeTime = Number(this.sliderBrakeTime.value);
        this.recomputePlan();
      });
      this.sliderBrakeDecel.addEventListener("input", () => {
        unlockOnce();
        if (this.runStatus !== "planning") this.resetRun();
        this.tuning.brakeDecel = Number(this.sliderBrakeDecel.value);
        this.recomputePlan();
      });
      document.querySelectorAll(".step-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          unlockOnce();
          this.audio.play("click", 0.45);
          if (this.runStatus !== "planning") this.resetRun();
          const key = btn.dataset.step;
          const dir = Number(btn.dataset.dir || "1");
          const { maxBrake } = getEffectiveLimits(this.currentStage(), this.save.purchasedUpgrades);
          if (key === "accel") {
            this.tuning.accel = Math.max(2, Math.min(14, Number((this.tuning.accel + dir * 0.2).toFixed(1))));
          } else if (key === "brakeTime") {
            this.tuning.brakeTime = Math.max(1.5, Math.min(12, Number((this.tuning.brakeTime + dir * 0.1).toFixed(1))));
          } else if (key === "brakeDecel") {
            this.tuning.brakeDecel = Math.max(2, Math.min(maxBrake, Number((this.tuning.brakeDecel + dir * 0.2).toFixed(1))));
          }
          this.recomputePlan();
        });
      });
      this.btnResRetry.addEventListener("click", () => {
        unlockOnce();
        this.audio.play("click", 0.5);
        this.overlayResult.classList.add("hidden");
        this.resetRun();
      });
      this.btnResNext.addEventListener("click", () => {
        unlockOnce();
        this.audio.play("click", 0.6);
        this.overlayResult.classList.add("hidden");
        const nextIdx = (this.stageIndex + 1) % STAGES.length;
        this.selectStage(STAGES[nextIdx].id);
      });
      this.elBtnUpgrades.addEventListener("click", () => {
        unlockOnce();
        this.audio.play("click", 0.55);
        this.renderUpgradesModal();
        this.overlayUpgrades.classList.remove("hidden");
      });
      this.btnUpgClose.addEventListener("click", () => {
        this.audio.play("click", 0.5);
        this.overlayUpgrades.classList.add("hidden");
      });
      this.elBtnMute.addEventListener("click", () => {
        unlockOnce();
        this.save.muted = !this.save.muted;
        this.audio.setMuted(this.save.muted);
        this.updateMuteButton();
        persistSaveData(this.save);
      });
      window.addEventListener("keydown", (e) => {
        if (e.code === "Space" || e.code === "Enter") {
          if (this.screen === "title") {
            e.preventDefault();
            unlockOnce();
            this.startFromTitle();
            return;
          }
          if (!this.overlayResult.classList.contains("hidden")) {
            e.preventDefault();
            this.overlayResult.classList.add("hidden");
            this.resetRun();
            return;
          }
          if (this.overlayUpgrades.classList.contains("hidden")) {
            e.preventDefault();
            unlockOnce();
            if (this.runStatus === "running") this.resetRun();
            else this.launchRun();
          }
        } else if (e.code === "KeyR" && this.screen === "playing") {
          this.resetRun();
        } else if (e.code === "KeyM") {
          this.elBtnMute.click();
        } else if (this.screen === "playing" && this.runStatus === "planning") {
          if (e.code === "ArrowRight") {
            this.tuning.brakeTime = Math.min(12, Number((this.tuning.brakeTime + 0.1).toFixed(1)));
            this.recomputePlan();
          } else if (e.code === "ArrowLeft") {
            this.tuning.brakeTime = Math.max(1.5, Number((this.tuning.brakeTime - 0.1).toFixed(1)));
            this.recomputePlan();
          } else if (e.code === "ArrowUp") {
            this.tuning.accel = Math.min(14, Number((this.tuning.accel + 0.2).toFixed(1)));
            this.recomputePlan();
          } else if (e.code === "ArrowDown") {
            this.tuning.accel = Math.max(2, Number((this.tuning.accel - 0.2).toFixed(1)));
            this.recomputePlan();
          }
        }
      });
    }
    updateMuteButton() {
      this.elBtnMute.textContent = this.save.muted ? "SFX OFF" : "SFX ON";
    }
    startFromTitle() {
      this.screen = "playing";
      document.getElementById("app")?.classList.remove("title-active");
      this.overlayTitle.classList.add("hidden");
      this.audio.setRainAmbience(this.currentStage().wet);
      this.syncStageUI();
    }
    selectStage(stageId) {
      const idx = STAGES.findIndex((s) => s.id === stageId);
      if (idx < 0) return;
      this.stageIndex = idx;
      const stage = this.currentStage();
      this.tuning = { ...stage.initialTuning };
      this.overlayResult.classList.add("hidden");
      this.resetRun();
      this.audio.setRainAmbience(stage.wet);
      if (this.sceneReady) {
        this.trackScene.configureStage(stage);
      }
      this.syncStageUI();
    }
    recomputePlan() {
      const stage = this.currentStage();
      const { maxBrake } = getEffectiveLimits(stage, this.save.purchasedUpgrades);
      this.tuning.brakeDecel = Math.min(this.tuning.brakeDecel, maxBrake);
      this.plan = simulateTrajectory(stage, this.tuning, this.save.purchasedUpgrades);
      this.syncTuningInputs();
    }
    syncStageUI() {
      const stage = this.currentStage();
      const medal = this.save.stageMedals[stage.id];
      const medalTag = medal && medal !== "NONE" ? ` \xB7 ${medal}` : "";
      this.elStageKicker.textContent = `${stage.code} / 0${STAGES.length} \xB7 ${stage.wet ? "WET" : "DRY"}${medalTag}`;
      this.elStageName.textContent = stage.name;
      this.elHudWeather.textContent = stage.wet ? `WET TARMAC (${Math.round(getEffectiveLimits(stage, this.save.purchasedUpgrades).friction * 100)}% GRIP)` : "DRY TARMAC (100% GRIP)";
      this.elHudWeather.classList.toggle("wet", stage.wet);
      this.elHudTd.textContent = String(this.save.telemetryData);
      this.elReadoutTarget.textContent = `${stage.targetDistance} m`;
      this.elTargetSlopeHint.textContent = `TGT +${stage.targetAccel.toFixed(1)} m/s\xB2`;
      this.elTargetBrakeHint.textContent = stage.wet ? `OPT ${this.plan.optimalBrakeTime.toFixed(1)}s BRACKET` : "DRAG PEAK NODE";
      const { maxBrake } = getEffectiveLimits(stage, this.save.purchasedUpgrades);
      this.sliderBrakeDecel.max = String(maxBrake);
      this.elTargetRegenHint.textContent = `MAX \u2212${maxBrake.toFixed(1)} m/s\xB2`;
      this.syncTuningInputs();
      this.updateLiveHudReadouts();
    }
    syncTuningInputs() {
      this.sliderAccel.value = String(this.tuning.accel);
      this.sliderBrakeTime.value = String(this.tuning.brakeTime);
      this.sliderBrakeDecel.value = String(this.tuning.brakeDecel);
      this.elValAccel.textContent = `+${this.tuning.accel.toFixed(1)} m/s\xB2`;
      this.elValBrakeTime.textContent = `${this.tuning.brakeTime.toFixed(1)} s`;
      this.elValBrakeDecel.textContent = `\u2212${this.plan.effectiveBrakeDecel.toFixed(1)} m/s\xB2`;
      this.elReadoutArea.textContent = `${this.plan.totalDistance.toFixed(1)} m`;
      this.elReadoutPeak.textContent = `${this.plan.peakVelocity.toFixed(1)} m/s`;
      this.elReadoutJerk.textContent = `${this.plan.peakJerk.toFixed(1)} m/s\xB3`;
      if (this.currentStage().wet) {
        this.elTargetBrakeHint.textContent = `OPT ${this.plan.optimalBrakeTime.toFixed(1)}s BRACKET`;
      }
    }
    updateLiveHudReadouts() {
      const stage = this.currentStage();
      this.elHudVel.textContent = `${this.liveState.v.toFixed(1)} m/s`;
      this.elHudDist.textContent = `${this.liveState.x.toFixed(1)} / ${stage.targetDistance} m`;
      const sign = this.liveState.a >= 0 ? "+" : "\u2212";
      this.elHudAccel.textContent = `${sign}${Math.abs(this.liveState.a).toFixed(1)} m/s\xB2`;
      this.elReadoutLiveA.textContent = `${sign}${Math.abs(this.liveState.a).toFixed(1)} m/s\xB2`;
    }
    launchRun() {
      if (this.screen === "title") this.startFromTitle();
      this.overlayResult.classList.add("hidden");
      this.recomputePlan();
      this.runStatus = "running";
      this.runTime = 0;
      this.liveState = { x: 0, v: 0, a: 0, j: 0, t: 0 };
      this.lastSummary = null;
      this.graphRenderer.setInteractive(false);
      if (this.sceneReady) {
        this.trackScene.configureStage(this.currentStage());
      }
      this.btnLaunch.textContent = "ABORT RUN";
      this.btnLaunch.classList.add("running");
      this.audio.play("launch", 0.72);
    }
    resetRun() {
      this.runStatus = "planning";
      this.runTime = 0;
      this.liveState = { x: 0, v: 0, a: 0, j: 0, t: 0 };
      this.graphRenderer.setInteractive(true);
      this.btnLaunch.textContent = "LAUNCH RUN";
      this.btnLaunch.classList.remove("running");
      this.audio.updateMotorTelemetry(0, 0, false, this.currentStage().wet);
      if (this.sceneReady) {
        this.trackScene.configureStage(this.currentStage());
      }
      this.recomputePlan();
      this.updateLiveHudReadouts();
    }
    stepSimulation(dt) {
      if (this.paused || this.runStatus !== "running") return;
      const stage = this.currentStage();
      this.runTime += dt * 1.45;
      const sample = samplePlanAtTime(this.plan, this.runTime);
      this.liveState = {
        x: sample.x,
        v: sample.v,
        a: sample.a,
        j: sample.j,
        t: sample.t
      };
      if (sample.x >= stage.barrierDistance) {
        this.liveState.x = stage.barrierDistance;
        this.liveState.v = 0;
        if (this.sceneReady) {
          this.trackScene.setTelemetry(stage.barrierDistance, 0, 0);
          this.trackScene.triggerBarrierImpact();
        }
        this.audio.updateMotorTelemetry(0, 0, false, stage.wet);
        this.audio.play("crash", 0.85);
        this.finishRun(true, stage.barrierDistance);
        return;
      }
      if (this.sceneReady) {
        this.trackScene.setTelemetry(sample.x, sample.v, sample.a);
      }
      this.audio.updateMotorTelemetry(sample.v, sample.a, true, stage.wet);
      this.updateLiveHudReadouts();
      if (this.runTime >= this.plan.stopTime) {
        this.audio.updateMotorTelemetry(0, 0, false, stage.wet);
        this.finishRun(false, this.plan.totalDistance);
      }
    }
    finishRun(impactedBarrier, finalDist) {
      this.runStatus = "finished";
      this.btnLaunch.textContent = "LAUNCH RUN";
      this.btnLaunch.classList.remove("running");
      this.graphRenderer.setInteractive(true);
      const stage = this.currentStage();
      const summary = evaluateRun(
        stage,
        this.tuning,
        this.plan,
        this.save.purchasedUpgrades,
        impactedBarrier,
        finalDist
      );
      this.lastSummary = summary;
      this.save.telemetryData += summary.telemetryDataEarned;
      this.save.totalScore += summary.score;
      const prevMedal = this.save.stageMedals[stage.id] ?? "NONE";
      if (MEDAL_RANK[summary.medal] > MEDAL_RANK[prevMedal]) {
        this.save.stageMedals[stage.id] = summary.medal;
      }
      if (summary.outcome === "clean_stop" && stage.id >= this.save.unlockedStage) {
        this.save.unlockedStage = Math.min(STAGES.length, stage.id + 1);
      }
      persistSaveData(this.save);
      this.syncStageUI();
      if (summary.outcome === "clean_stop") {
        this.audio.play("medal", 0.78);
      }
      this.resultCard.classList.remove("fail", "gold");
      if (summary.outcome !== "clean_stop") {
        this.resultCard.classList.add("fail");
        this.resultTitle.textContent = impactedBarrier ? "BARRIER IMPACT!" : summary.outcome === "overshoot" ? "PAD OVERSHOOT" : "STOPPED SHORT";
        this.resultMedal.textContent = impactedBarrier ? "CRASH" : summary.outcome === "overshoot" ? "OVER" : "SHORT";
        this.resultMedal.className = `medal-badge ${impactedBarrier ? "CRASH" : "SHORT"}`;
      } else {
        if (summary.medal === "GOLD") this.resultCard.classList.add("gold");
        this.resultTitle.textContent = "FINISH PAD LOCKED";
        this.resultMedal.textContent = summary.medal;
        this.resultMedal.className = `medal-badge ${summary.medal}`;
      }
      this.resDist.textContent = `${summary.finalDistance.toFixed(1)} m / ${stage.targetDistance} m`;
      const errSign = summary.distanceError >= 0 ? "+" : "\u2212";
      this.resErr.textContent = `${errSign}${Math.abs(summary.distanceError).toFixed(1)} m`;
      this.resSlope.textContent = `+${summary.accelSlope.toFixed(1)} / +${stage.targetAccel.toFixed(1)} m/s\xB2`;
      this.resReward.textContent = `${summary.stopTime.toFixed(1)}s \xB7 +${summary.telemetryDataEarned} TD`;
      this.resultNote.textContent = summary.note;
      this.btnResNext.textContent = this.stageIndex < STAGES.length - 1 ? "NEXT STAGE" : "REPLAY CIRCUIT";
      this.overlayResult.classList.remove("hidden");
    }
    renderUpgradesModal() {
      this.upgBalance.textContent = `${this.save.telemetryData} TD`;
      this.upgradeList.innerHTML = "";
      for (const upg of UPGRADES) {
        const owned = this.save.purchasedUpgrades.includes(upg.id);
        const canAfford = this.save.telemetryData >= upg.cost;
        const row = document.createElement("div");
        row.className = "upgrade-item";
        const info = document.createElement("div");
        info.className = "upgrade-info";
        const h4 = document.createElement("h4");
        h4.textContent = upg.name;
        const p = document.createElement("p");
        p.textContent = upg.description;
        info.appendChild(h4);
        info.appendChild(p);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `btn-buy${owned ? " owned" : ""}`;
        btn.textContent = owned ? "INSTALLED" : `${upg.cost} TD`;
        btn.disabled = owned || !canAfford;
        btn.addEventListener("click", () => {
          if (owned || this.save.telemetryData < upg.cost) return;
          this.save.telemetryData -= upg.cost;
          this.save.purchasedUpgrades.push(upg.id);
          this.audio.play("upgrade", 0.8);
          persistSaveData(this.save);
          this.recomputePlan();
          this.syncStageUI();
          this.renderUpgradesModal();
        });
        row.appendChild(info);
        row.appendChild(btn);
        this.upgradeList.appendChild(row);
      }
    }
    pollHardwareGamepad(dt) {
      if (this.screen !== "playing" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      if (this.runStatus === "planning") {
        const lx = pad.axes[0] ?? 0;
        const ly = pad.axes[1] ?? 0;
        let changed = false;
        if (Math.abs(lx) > 0.25) {
          this.tuning.brakeTime = Math.max(1.5, Math.min(12, Number((this.tuning.brakeTime + lx * dt * 2.5).toFixed(1))));
          changed = true;
        }
        if (Math.abs(ly) > 0.25) {
          this.tuning.accel = Math.max(2, Math.min(14, Number((this.tuning.accel - ly * dt * 3).toFixed(1))));
          changed = true;
        }
        if (changed) this.recomputePlan();
        if (pad.buttons[0]?.pressed) {
          this.launchRun();
        }
      }
    }
    startLoop() {
      const tick = (nowMs) => {
        const dt = this.lastRafMs > 0 ? Math.min(0.05, (nowMs - this.lastRafMs) / 1e3) : 1 / 60;
        this.lastRafMs = nowMs;
        this.pollHardwareGamepad(dt);
        this.stepSimulation(dt);
        this.graphRenderer.render(
          this.currentStage(),
          this.tuning,
          this.plan,
          this.runStatus === "planning" ? 0 : this.runTime,
          this.runStatus === "running",
          nowMs
        );
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    registerWindowHandle() {
      const app = this;
      window.game = {
        get state() {
          return {
            screen: app.screen,
            score: app.save.totalScore,
            lives: 1,
            stageId: app.currentStage().id,
            runStatus: app.runStatus,
            telemetryData: app.save.telemetryData,
            player: { ...app.liveState }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            app.stepSimulation(stepDt);
          }
        },
        pause() {
          app.paused = true;
        },
        resume() {
          app.paused = false;
        },
        startFromTitle() {
          app.startFromTitle();
        },
        launchRun() {
          app.launchRun();
        },
        resetRun() {
          app.resetRun();
        },
        selectStage(stageId) {
          app.selectStage(stageId);
        },
        setTuning(partial) {
          if (partial.accel !== void 0) app.tuning.accel = partial.accel;
          if (partial.brakeTime !== void 0) app.tuning.brakeTime = partial.brakeTime;
          if (partial.brakeDecel !== void 0) app.tuning.brakeDecel = partial.brakeDecel;
          app.recomputePlan();
          app.syncStageUI();
        }
      };
    }
  };
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 600))]);
      } catch {
      }
    }
    new VelocitySlopeCircuitApp();
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW9UNlhuZC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZ3JhcGhSZW5kZXJlci50cyIsICIuLi9zcmMvc3RhZ2VzLnRzIiwgIi4uL3NyYy9waHlzaWNzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvVHJhY2tTY2VuZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb0VuZ2luZSB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgVGVsZW1ldHJ5R3JhcGhSZW5kZXJlciB9IGZyb20gJy4vZ3JhcGhSZW5kZXJlcic7XG5pbXBvcnQge1xuICBldmFsdWF0ZVJ1bixcbiAgZ2V0RWZmZWN0aXZlTGltaXRzLFxuICBzYW1wbGVQbGFuQXRUaW1lLFxuICBzaW11bGF0ZVRyYWplY3RvcnksXG59IGZyb20gJy4vcGh5c2ljcyc7XG5pbXBvcnQge1xuICBERUZBVUxUX1NBVkUsXG4gIGxvYWRTYXZlRGF0YSxcbiAgcGVyc2lzdFNhdmVEYXRhLFxuICByZWdpc3RlckF1dG9TYXZlLFxufSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IFNUQUdFUywgVVBHUkFERVMgfSBmcm9tICcuL3N0YWdlcyc7XG5pbXBvcnQgeyBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsIFRyYWNrU2NlbmUgfSBmcm9tICcuL1RyYWNrU2NlbmUnO1xuaW1wb3J0IHtcbiAgTWVkYWxUaWVyLFxuICBSdW5TdGF0dXMsXG4gIFJ1blN1bW1hcnksXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbiAgU3RhZ2VDb25maWcsXG4gIFRyYWplY3RvcnlQbGFuLFxuICBUdW5pbmdQYXJhbXMsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBNRURBTF9SQU5LOiBSZWNvcmQ8TWVkYWxUaWVyLCBudW1iZXI+ID0ge1xuICBOT05FOiAwLFxuICBCUk9OWkU6IDEsXG4gIFNJTFZFUjogMixcbiAgR09MRDogMyxcbn07XG5cbmNsYXNzIFZlbG9jaXR5U2xvcGVDaXJjdWl0QXBwIHtcbiAgcHJpdmF0ZSBhdWRpbyA9IG5ldyBBdWRpb0VuZ2luZSgpO1xuICBwcml2YXRlIHNhdmU6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcnVuU3RhdHVzOiBSdW5TdGF0dXMgPSAncGxhbm5pbmcnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgc3RhZ2VJbmRleCA9IDA7XG4gIHByaXZhdGUgdHVuaW5nOiBUdW5pbmdQYXJhbXMgPSB7IC4uLlNUQUdFU1swXS5pbml0aWFsVHVuaW5nIH07XG4gIHByaXZhdGUgcGxhbjogVHJhamVjdG9yeVBsYW47XG4gIHByaXZhdGUgcnVuVGltZSA9IDA7XG4gIHByaXZhdGUgbGl2ZVN0YXRlID0geyB4OiAwLCB2OiAwLCBhOiAwLCBqOiAwLCB0OiAwIH07XG4gIHByaXZhdGUgbGFzdFN1bW1hcnk6IFJ1blN1bW1hcnkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0UmFmTXMgPSAwO1xuICBwcml2YXRlIHNjZW5lUmVhZHkgPSBmYWxzZTtcblxuICBwcml2YXRlIHRyYWNrU2NlbmU6IFRyYWNrU2NlbmU7XG4gIHByaXZhdGUgcGhhc2VyR2FtZTogUGhhc2VyLkdhbWU7XG4gIHByaXZhdGUgZ3JhcGhSZW5kZXJlcjogVGVsZW1ldHJ5R3JhcGhSZW5kZXJlcjtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKSA9PiB2b2lkID0gKCkgPT4ge307XG5cbiAgLy8gRE9NIFJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBlbEh1ZFZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdmVsJykhO1xuICBwcml2YXRlIGVsSHVkRGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGlzdCcpITtcbiAgcHJpdmF0ZSBlbEh1ZEFjY2VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hY2NlbCcpITtcbiAgcHJpdmF0ZSBlbEh1ZFdlYXRoZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXdlYXRoZXInKSE7XG4gIHByaXZhdGUgZWxIdWRUZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGQnKSE7XG4gIHByaXZhdGUgZWxCdG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5VcGdyYWRlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdXBncmFkZXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsUmVhZG91dEFyZWEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhZG91dC1hcmVhJykhO1xuICBwcml2YXRlIGVsUmVhZG91dFRhcmdldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWFkb3V0LXRhcmdldCcpITtcbiAgcHJpdmF0ZSBlbFJlYWRvdXRQZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRvdXQtcGVhaycpITtcbiAgcHJpdmF0ZSBlbFJlYWRvdXRMaXZlQSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZWFkb3V0LWxpdmUtYScpITtcbiAgcHJpdmF0ZSBlbFJlYWRvdXRKZXJrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRvdXQtamVyaycpITtcblxuICBwcml2YXRlIGVsU3RhZ2VLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2Uta2lja2VyJykhO1xuICBwcml2YXRlIGVsU3RhZ2VOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlLW5hbWUnKSE7XG4gIHByaXZhdGUgZWxUYXJnZXRTbG9wZUhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFyZ2V0LXNsb3BlLWhpbnQnKSE7XG4gIHByaXZhdGUgZWxUYXJnZXRCcmFrZUhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFyZ2V0LWJyYWtlLWhpbnQnKSE7XG4gIHByaXZhdGUgZWxUYXJnZXRSZWdlbkhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFyZ2V0LXJlZ2VuLWhpbnQnKSE7XG5cbiAgcHJpdmF0ZSBlbFZhbEFjY2VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1hY2NlbCcpITtcbiAgcHJpdmF0ZSBlbFZhbEJyYWtlVGltZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtYnJha2UtdGltZScpITtcbiAgcHJpdmF0ZSBlbFZhbEJyYWtlRGVjZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWJyYWtlLWRlY2VsJykhO1xuXG4gIHByaXZhdGUgc2xpZGVyQWNjZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWFjY2VsJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJCcmFrZVRpbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWJyYWtlLXRpbWUnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHNsaWRlckJyYWtlRGVjZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2xpZGVyLWJyYWtlLWRlY2VsJykgYXMgSFRNTElucHV0RWxlbWVudDtcblxuICBwcml2YXRlIGJ0bkxhdW5jaCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGF1bmNoJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhZ2VQcmV2ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFnZS1wcmV2JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhZ2VOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFnZS1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBvdmVybGF5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS10aXRsZScpITtcbiAgcHJpdmF0ZSBidG5TdGFydEdhbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0LWdhbWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG92ZXJsYXlSZXN1bHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1yZXN1bHQnKSE7XG4gIHByaXZhdGUgcmVzdWx0Q2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtY2FyZCcpITtcbiAgcHJpdmF0ZSByZXN1bHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVzdWx0TWVkYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LW1lZGFsJykhO1xuICBwcml2YXRlIHJlc0Rpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLWRpc3QnKSE7XG4gIHByaXZhdGUgcmVzRXJyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlcy1lcnInKSE7XG4gIHByaXZhdGUgcmVzU2xvcGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXNsb3BlJykhO1xuICBwcml2YXRlIHJlc1Jld2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXMtcmV3YXJkJykhO1xuICBwcml2YXRlIHJlc3VsdE5vdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LW5vdGUnKSE7XG4gIHByaXZhdGUgYnRuUmVzUmV0cnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcy1yZXRyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc05leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcy1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBvdmVybGF5VXBncmFkZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS11cGdyYWRlcycpITtcbiAgcHJpdmF0ZSB1cGdCYWxhbmNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZy1iYWxhbmNlJykhO1xuICBwcml2YXRlIHVwZ3JhZGVMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtbGlzdCcpITtcbiAgcHJpdmF0ZSBidG5VcGdDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdXBnLWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5wbGFuID0gc2ltdWxhdGVUcmFqZWN0b3J5KHRoaXMuY3VycmVudFN0YWdlKCksIHRoaXMudHVuaW5nLCB0aGlzLnNhdmUucHVyY2hhc2VkVXBncmFkZXMpO1xuXG4gICAgdGhpcy5ncmFwaFJlbmRlcmVyID0gbmV3IFRlbGVtZXRyeUdyYXBoUmVuZGVyZXIoXG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FudmFzLXZ0JykgYXMgSFRNTENhbnZhc0VsZW1lbnQsXG4gICAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FudmFzLWplcmsnKSBhcyBIVE1MQ2FudmFzRWxlbWVudCxcbiAgICAgIHtcbiAgICAgICAgb25EcmFnTm9kZTogKG5ld0JyYWtlVGltZSwgbmV3QWNjZWwpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5ydW5TdGF0dXMgIT09ICdwbGFubmluZycpIHJldHVybjtcbiAgICAgICAgICB0aGlzLnR1bmluZy5icmFrZVRpbWUgPSBuZXdCcmFrZVRpbWU7XG4gICAgICAgICAgdGhpcy50dW5pbmcuYWNjZWwgPSBuZXdBY2NlbDtcbiAgICAgICAgICB0aGlzLnJlY29tcHV0ZVBsYW4oKTtcbiAgICAgICAgfSxcbiAgICAgIH1cbiAgICApO1xuXG4gICAgdGhpcy50cmFja1NjZW5lID0gbmV3IFRyYWNrU2NlbmUoKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZVJlYWR5ID0gdHJ1ZTtcbiAgICAgIHRoaXMudHJhY2tTY2VuZS5jb25maWd1cmVTdGFnZSh0aGlzLmN1cnJlbnRTdGFnZSgpKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmFjay1zdGFnZScpITtcbiAgICB0aGlzLnBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgICBwYXJlbnQ6IGNvbnRhaW5lcixcbiAgICAgIHdpZHRoOiBjb250YWluZXIuY2xpZW50V2lkdGggfHwgOTYwLFxuICAgICAgaGVpZ2h0OiBjb250YWluZXIuY2xpZW50SGVpZ2h0IHx8IDMwMCxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzBkMTgnLFxuICAgICAgc2NhbGU6IHtcbiAgICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICAgIH0sXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICB9LFxuICAgICAgY2FsbGJhY2tzOiB7XG4gICAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgICB9LFxuICAgICAgc2NlbmU6IFt0aGlzLnRyYWNrU2NlbmVdLFxuICAgIH0pO1xuXG4gICAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBzYWZlbHlcbiAgICB0aGlzLnBoYXNlckdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYmluZFVJKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuaHlkcmF0ZVNhdmUoKTtcbiAgICB0aGlzLnN5bmNTdGFnZVVJKCk7XG4gICAgdGhpcy5zdGFydExvb3AoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudFN0YWdlKCk6IFN0YWdlQ29uZmlnIHtcbiAgICByZXR1cm4gU1RBR0VTW3RoaXMuc3RhZ2VJbmRleF07XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuc2F2ZSA9IGF3YWl0IGxvYWRTYXZlRGF0YSgpO1xuICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQodGhpcy5zYXZlLm11dGVkKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB0aGlzLnJlY29tcHV0ZVBsYW4oKTtcbiAgICB0aGlzLnN5bmNTdGFnZVVJKCk7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kVUkoKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrT25jZSA9ICgpID0+IHRoaXMuYXVkaW8udW5sb2NrKCk7XG5cbiAgICAvLyBTdGFydCBDVEEgKHRhcHBpbmcgYnV0dG9uIG9yIHByZXNzaW5nIEVudGVyL1NwYWNlIG9uIHRpdGxlIGVudGVycyBjb2NrcGl0KVxuICAgIHRoaXMuYnRuU3RhcnRHYW1lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrT25jZSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNik7XG4gICAgICB0aGlzLnN0YXJ0RnJvbVRpdGxlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBUb3VjaC1mcmllbmRseTogdGFwcGluZyBhbnl3aGVyZSBvbiB0aGUgdGl0bGUgYmFja2Ryb3AgYWxzbyBzdGFydHNcbiAgICB0aGlzLm92ZXJsYXlUaXRsZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMub3ZlcmxheVRpdGxlKSB7XG4gICAgICAgIHVubG9ja09uY2UoKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNik7XG4gICAgICAgIHRoaXMuc3RhcnRGcm9tVGl0bGUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTGF1bmNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrT25jZSgpO1xuICAgICAgaWYgKHRoaXMucnVuU3RhdHVzID09PSAncnVubmluZycpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNSk7XG4gICAgICAgIHRoaXMucmVzZXRSdW4oKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubGF1bmNoUnVuKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc2V0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrT25jZSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNSk7XG4gICAgICB0aGlzLnJlc2V0UnVuKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blN0YWdlUHJldi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHVubG9ja09uY2UoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjUpO1xuICAgICAgY29uc3QgbmV4dCA9ICh0aGlzLnN0YWdlSW5kZXggLSAxICsgU1RBR0VTLmxlbmd0aCkgJSBTVEFHRVMubGVuZ3RoO1xuICAgICAgdGhpcy5zZWxlY3RTdGFnZShTVEFHRVNbbmV4dF0uaWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TdGFnZU5leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2tPbmNlKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC41KTtcbiAgICAgIGNvbnN0IG5leHQgPSAodGhpcy5zdGFnZUluZGV4ICsgMSkgJSBTVEFHRVMubGVuZ3RoO1xuICAgICAgdGhpcy5zZWxlY3RTdGFnZShTVEFHRVNbbmV4dF0uaWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJBY2NlbC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHVubG9ja09uY2UoKTtcbiAgICAgIGlmICh0aGlzLnJ1blN0YXR1cyAhPT0gJ3BsYW5uaW5nJykgdGhpcy5yZXNldFJ1bigpO1xuICAgICAgdGhpcy50dW5pbmcuYWNjZWwgPSBOdW1iZXIodGhpcy5zbGlkZXJBY2NlbC52YWx1ZSk7XG4gICAgICB0aGlzLnJlY29tcHV0ZVBsYW4oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2xpZGVyQnJha2VUaW1lLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdW5sb2NrT25jZSgpO1xuICAgICAgaWYgKHRoaXMucnVuU3RhdHVzICE9PSAncGxhbm5pbmcnKSB0aGlzLnJlc2V0UnVuKCk7XG4gICAgICB0aGlzLnR1bmluZy5icmFrZVRpbWUgPSBOdW1iZXIodGhpcy5zbGlkZXJCcmFrZVRpbWUudmFsdWUpO1xuICAgICAgdGhpcy5yZWNvbXB1dGVQbGFuKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlckJyYWtlRGVjZWwuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB1bmxvY2tPbmNlKCk7XG4gICAgICBpZiAodGhpcy5ydW5TdGF0dXMgIT09ICdwbGFubmluZycpIHRoaXMucmVzZXRSdW4oKTtcbiAgICAgIHRoaXMudHVuaW5nLmJyYWtlRGVjZWwgPSBOdW1iZXIodGhpcy5zbGlkZXJCcmFrZURlY2VsLnZhbHVlKTtcbiAgICAgIHRoaXMucmVjb21wdXRlUGxhbigpO1xuICAgIH0pO1xuXG4gICAgLy8gRmluZSArLy0gc3RlcCBidXR0b25zXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zdGVwLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB1bmxvY2tPbmNlKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjQ1KTtcbiAgICAgICAgaWYgKHRoaXMucnVuU3RhdHVzICE9PSAncGxhbm5pbmcnKSB0aGlzLnJlc2V0UnVuKCk7XG4gICAgICAgIGNvbnN0IGtleSA9IGJ0bi5kYXRhc2V0LnN0ZXAgYXMga2V5b2YgVHVuaW5nUGFyYW1zO1xuICAgICAgICBjb25zdCBkaXIgPSBOdW1iZXIoYnRuLmRhdGFzZXQuZGlyIHx8ICcxJyk7XG4gICAgICAgIGNvbnN0IHsgbWF4QnJha2UgfSA9IGdldEVmZmVjdGl2ZUxpbWl0cyh0aGlzLmN1cnJlbnRTdGFnZSgpLCB0aGlzLnNhdmUucHVyY2hhc2VkVXBncmFkZXMpO1xuICAgICAgICBpZiAoa2V5ID09PSAnYWNjZWwnKSB7XG4gICAgICAgICAgdGhpcy50dW5pbmcuYWNjZWwgPSBNYXRoLm1heCgyLCBNYXRoLm1pbigxNCwgTnVtYmVyKCh0aGlzLnR1bmluZy5hY2NlbCArIGRpciAqIDAuMikudG9GaXhlZCgxKSkpKTtcbiAgICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdicmFrZVRpbWUnKSB7XG4gICAgICAgICAgdGhpcy50dW5pbmcuYnJha2VUaW1lID0gTWF0aC5tYXgoMS41LCBNYXRoLm1pbigxMiwgTnVtYmVyKCh0aGlzLnR1bmluZy5icmFrZVRpbWUgKyBkaXIgKiAwLjEpLnRvRml4ZWQoMSkpKSk7XG4gICAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnYnJha2VEZWNlbCcpIHtcbiAgICAgICAgICB0aGlzLnR1bmluZy5icmFrZURlY2VsID0gTWF0aC5tYXgoMiwgTWF0aC5taW4obWF4QnJha2UsIE51bWJlcigodGhpcy50dW5pbmcuYnJha2VEZWNlbCArIGRpciAqIDAuMikudG9GaXhlZCgxKSkpKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlY29tcHV0ZVBsYW4oKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzdWx0IG1vZGFsIGFjdGlvbnNcbiAgICB0aGlzLmJ0blJlc1JldHJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrT25jZSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNSk7XG4gICAgICB0aGlzLm92ZXJsYXlSZXN1bHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlc2V0UnVuKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc05leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2tPbmNlKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC42KTtcbiAgICAgIHRoaXMub3ZlcmxheVJlc3VsdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAodGhpcy5zdGFnZUluZGV4ICsgMSkgJSBTVEFHRVMubGVuZ3RoO1xuICAgICAgdGhpcy5zZWxlY3RTdGFnZShTVEFHRVNbbmV4dElkeF0uaWQpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVnZW4gQm9vc3QgVXBncmFkZSBMYWJcbiAgICB0aGlzLmVsQnRuVXBncmFkZXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB1bmxvY2tPbmNlKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC41NSk7XG4gICAgICB0aGlzLnJlbmRlclVwZ3JhZGVzTW9kYWwoKTtcbiAgICAgIHRoaXMub3ZlcmxheVVwZ3JhZGVzLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5VcGdDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjUpO1xuICAgICAgdGhpcy5vdmVybGF5VXBncmFkZXMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICAvLyBNdXRlIHRvZ2dsZVxuICAgIHRoaXMuZWxCdG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdW5sb2NrT25jZSgpO1xuICAgICAgdGhpcy5zYXZlLm11dGVkID0gIXRoaXMuc2F2ZS5tdXRlZDtcbiAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQodGhpcy5zYXZlLm11dGVkKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdW5sb2NrT25jZSgpO1xuICAgICAgICAgIHRoaXMuc3RhcnRGcm9tVGl0bGUoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKCF0aGlzLm92ZXJsYXlSZXN1bHQuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLm92ZXJsYXlSZXN1bHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgdGhpcy5yZXNldFJ1bigpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5vdmVybGF5VXBncmFkZXMuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB1bmxvY2tPbmNlKCk7XG4gICAgICAgICAgaWYgKHRoaXMucnVuU3RhdHVzID09PSAncnVubmluZycpIHRoaXMucmVzZXRSdW4oKTtcbiAgICAgICAgICBlbHNlIHRoaXMubGF1bmNoUnVuKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5UicgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnJlc2V0UnVuKCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICAgIHRoaXMuZWxCdG5NdXRlLmNsaWNrKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy5ydW5TdGF0dXMgPT09ICdwbGFubmluZycpIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ0Fycm93UmlnaHQnKSB7XG4gICAgICAgICAgdGhpcy50dW5pbmcuYnJha2VUaW1lID0gTWF0aC5taW4oMTIsIE51bWJlcigodGhpcy50dW5pbmcuYnJha2VUaW1lICsgMC4xKS50b0ZpeGVkKDEpKSk7XG4gICAgICAgICAgdGhpcy5yZWNvbXB1dGVQbGFuKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dMZWZ0Jykge1xuICAgICAgICAgIHRoaXMudHVuaW5nLmJyYWtlVGltZSA9IE1hdGgubWF4KDEuNSwgTnVtYmVyKCh0aGlzLnR1bmluZy5icmFrZVRpbWUgLSAwLjEpLnRvRml4ZWQoMSkpKTtcbiAgICAgICAgICB0aGlzLnJlY29tcHV0ZVBsYW4oKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd1VwJykge1xuICAgICAgICAgIHRoaXMudHVuaW5nLmFjY2VsID0gTWF0aC5taW4oMTQsIE51bWJlcigodGhpcy50dW5pbmcuYWNjZWwgKyAwLjIpLnRvRml4ZWQoMSkpKTtcbiAgICAgICAgICB0aGlzLnJlY29tcHV0ZVBsYW4oKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd0Rvd24nKSB7XG4gICAgICAgICAgdGhpcy50dW5pbmcuYWNjZWwgPSBNYXRoLm1heCgyLCBOdW1iZXIoKHRoaXMudHVuaW5nLmFjY2VsIC0gMC4yKS50b0ZpeGVkKDEpKSk7XG4gICAgICAgICAgdGhpcy5yZWNvbXB1dGVQbGFuKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLmVsQnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuc2F2ZS5tdXRlZCA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0RnJvbVRpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhcHAnKT8uY2xhc3NMaXN0LnJlbW92ZSgndGl0bGUtYWN0aXZlJyk7XG4gICAgdGhpcy5vdmVybGF5VGl0bGUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5hdWRpby5zZXRSYWluQW1iaWVuY2UodGhpcy5jdXJyZW50U3RhZ2UoKS53ZXQpO1xuICAgIHRoaXMuc3luY1N0YWdlVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RTdGFnZShzdGFnZUlkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBpZHggPSBTVEFHRVMuZmluZEluZGV4KChzKSA9PiBzLmlkID09PSBzdGFnZUlkKTtcbiAgICBpZiAoaWR4IDwgMCkgcmV0dXJuO1xuICAgIHRoaXMuc3RhZ2VJbmRleCA9IGlkeDtcbiAgICBjb25zdCBzdGFnZSA9IHRoaXMuY3VycmVudFN0YWdlKCk7XG4gICAgdGhpcy50dW5pbmcgPSB7IC4uLnN0YWdlLmluaXRpYWxUdW5pbmcgfTtcbiAgICB0aGlzLm92ZXJsYXlSZXN1bHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZXNldFJ1bigpO1xuICAgIHRoaXMuYXVkaW8uc2V0UmFpbkFtYmllbmNlKHN0YWdlLndldCk7XG4gICAgaWYgKHRoaXMuc2NlbmVSZWFkeSkge1xuICAgICAgdGhpcy50cmFja1NjZW5lLmNvbmZpZ3VyZVN0YWdlKHN0YWdlKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jU3RhZ2VVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVQbGFuKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5jdXJyZW50U3RhZ2UoKTtcbiAgICBjb25zdCB7IG1heEJyYWtlIH0gPSBnZXRFZmZlY3RpdmVMaW1pdHMoc3RhZ2UsIHRoaXMuc2F2ZS5wdXJjaGFzZWRVcGdyYWRlcyk7XG4gICAgdGhpcy50dW5pbmcuYnJha2VEZWNlbCA9IE1hdGgubWluKHRoaXMudHVuaW5nLmJyYWtlRGVjZWwsIG1heEJyYWtlKTtcbiAgICB0aGlzLnBsYW4gPSBzaW11bGF0ZVRyYWplY3Rvcnkoc3RhZ2UsIHRoaXMudHVuaW5nLCB0aGlzLnNhdmUucHVyY2hhc2VkVXBncmFkZXMpO1xuICAgIHRoaXMuc3luY1R1bmluZ0lucHV0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU3RhZ2VVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFnZSA9IHRoaXMuY3VycmVudFN0YWdlKCk7XG4gICAgY29uc3QgbWVkYWwgPSB0aGlzLnNhdmUuc3RhZ2VNZWRhbHNbc3RhZ2UuaWRdO1xuICAgIGNvbnN0IG1lZGFsVGFnID0gbWVkYWwgJiYgbWVkYWwgIT09ICdOT05FJyA/IGAgXHUwMEI3ICR7bWVkYWx9YCA6ICcnO1xuICAgIHRoaXMuZWxTdGFnZUtpY2tlci50ZXh0Q29udGVudCA9IGAke3N0YWdlLmNvZGV9IC8gMCR7U1RBR0VTLmxlbmd0aH0gXHUwMEI3ICR7c3RhZ2Uud2V0ID8gJ1dFVCcgOiAnRFJZJ30ke21lZGFsVGFnfWA7XG4gICAgdGhpcy5lbFN0YWdlTmFtZS50ZXh0Q29udGVudCA9IHN0YWdlLm5hbWU7XG5cbiAgICB0aGlzLmVsSHVkV2VhdGhlci50ZXh0Q29udGVudCA9IHN0YWdlLndldFxuICAgICAgPyBgV0VUIFRBUk1BQyAoJHtNYXRoLnJvdW5kKGdldEVmZmVjdGl2ZUxpbWl0cyhzdGFnZSwgdGhpcy5zYXZlLnB1cmNoYXNlZFVwZ3JhZGVzKS5mcmljdGlvbiAqIDEwMCl9JSBHUklQKWBcbiAgICAgIDogJ0RSWSBUQVJNQUMgKDEwMCUgR1JJUCknO1xuICAgIHRoaXMuZWxIdWRXZWF0aGVyLmNsYXNzTGlzdC50b2dnbGUoJ3dldCcsIHN0YWdlLndldCk7XG5cbiAgICB0aGlzLmVsSHVkVGQudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zYXZlLnRlbGVtZXRyeURhdGEpO1xuICAgIHRoaXMuZWxSZWFkb3V0VGFyZ2V0LnRleHRDb250ZW50ID0gYCR7c3RhZ2UudGFyZ2V0RGlzdGFuY2V9IG1gO1xuICAgIHRoaXMuZWxUYXJnZXRTbG9wZUhpbnQudGV4dENvbnRlbnQgPSBgVEdUICske3N0YWdlLnRhcmdldEFjY2VsLnRvRml4ZWQoMSl9IG0vc1x1MDBCMmA7XG4gICAgdGhpcy5lbFRhcmdldEJyYWtlSGludC50ZXh0Q29udGVudCA9IHN0YWdlLndldFxuICAgICAgPyBgT1BUICR7dGhpcy5wbGFuLm9wdGltYWxCcmFrZVRpbWUudG9GaXhlZCgxKX1zIEJSQUNLRVRgXG4gICAgICA6ICdEUkFHIFBFQUsgTk9ERSc7XG5cbiAgICBjb25zdCB7IG1heEJyYWtlIH0gPSBnZXRFZmZlY3RpdmVMaW1pdHMoc3RhZ2UsIHRoaXMuc2F2ZS5wdXJjaGFzZWRVcGdyYWRlcyk7XG4gICAgdGhpcy5zbGlkZXJCcmFrZURlY2VsLm1heCA9IFN0cmluZyhtYXhCcmFrZSk7XG4gICAgdGhpcy5lbFRhcmdldFJlZ2VuSGludC50ZXh0Q29udGVudCA9IGBNQVggXHUyMjEyJHttYXhCcmFrZS50b0ZpeGVkKDEpfSBtL3NcdTAwQjJgO1xuXG4gICAgdGhpcy5zeW5jVHVuaW5nSW5wdXRzKCk7XG4gICAgdGhpcy51cGRhdGVMaXZlSHVkUmVhZG91dHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1R1bmluZ0lucHV0cygpOiB2b2lkIHtcbiAgICB0aGlzLnNsaWRlckFjY2VsLnZhbHVlID0gU3RyaW5nKHRoaXMudHVuaW5nLmFjY2VsKTtcbiAgICB0aGlzLnNsaWRlckJyYWtlVGltZS52YWx1ZSA9IFN0cmluZyh0aGlzLnR1bmluZy5icmFrZVRpbWUpO1xuICAgIHRoaXMuc2xpZGVyQnJha2VEZWNlbC52YWx1ZSA9IFN0cmluZyh0aGlzLnR1bmluZy5icmFrZURlY2VsKTtcblxuICAgIHRoaXMuZWxWYWxBY2NlbC50ZXh0Q29udGVudCA9IGArJHt0aGlzLnR1bmluZy5hY2NlbC50b0ZpeGVkKDEpfSBtL3NcdTAwQjJgO1xuICAgIHRoaXMuZWxWYWxCcmFrZVRpbWUudGV4dENvbnRlbnQgPSBgJHt0aGlzLnR1bmluZy5icmFrZVRpbWUudG9GaXhlZCgxKX0gc2A7XG4gICAgdGhpcy5lbFZhbEJyYWtlRGVjZWwudGV4dENvbnRlbnQgPSBgXHUyMjEyJHt0aGlzLnBsYW4uZWZmZWN0aXZlQnJha2VEZWNlbC50b0ZpeGVkKDEpfSBtL3NcdTAwQjJgO1xuXG4gICAgdGhpcy5lbFJlYWRvdXRBcmVhLnRleHRDb250ZW50ID0gYCR7dGhpcy5wbGFuLnRvdGFsRGlzdGFuY2UudG9GaXhlZCgxKX0gbWA7XG4gICAgdGhpcy5lbFJlYWRvdXRQZWFrLnRleHRDb250ZW50ID0gYCR7dGhpcy5wbGFuLnBlYWtWZWxvY2l0eS50b0ZpeGVkKDEpfSBtL3NgO1xuICAgIHRoaXMuZWxSZWFkb3V0SmVyay50ZXh0Q29udGVudCA9IGAke3RoaXMucGxhbi5wZWFrSmVyay50b0ZpeGVkKDEpfSBtL3NcdTAwQjNgO1xuXG4gICAgaWYgKHRoaXMuY3VycmVudFN0YWdlKCkud2V0KSB7XG4gICAgICB0aGlzLmVsVGFyZ2V0QnJha2VIaW50LnRleHRDb250ZW50ID0gYE9QVCAke3RoaXMucGxhbi5vcHRpbWFsQnJha2VUaW1lLnRvRml4ZWQoMSl9cyBCUkFDS0VUYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxpdmVIdWRSZWFkb3V0cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFnZSA9IHRoaXMuY3VycmVudFN0YWdlKCk7XG4gICAgdGhpcy5lbEh1ZFZlbC50ZXh0Q29udGVudCA9IGAke3RoaXMubGl2ZVN0YXRlLnYudG9GaXhlZCgxKX0gbS9zYDtcbiAgICB0aGlzLmVsSHVkRGlzdC50ZXh0Q29udGVudCA9IGAke3RoaXMubGl2ZVN0YXRlLngudG9GaXhlZCgxKX0gLyAke3N0YWdlLnRhcmdldERpc3RhbmNlfSBtYDtcbiAgICBjb25zdCBzaWduID0gdGhpcy5saXZlU3RhdGUuYSA+PSAwID8gJysnIDogJ1x1MjIxMic7XG4gICAgdGhpcy5lbEh1ZEFjY2VsLnRleHRDb250ZW50ID0gYCR7c2lnbn0ke01hdGguYWJzKHRoaXMubGl2ZVN0YXRlLmEpLnRvRml4ZWQoMSl9IG0vc1x1MDBCMmA7XG4gICAgdGhpcy5lbFJlYWRvdXRMaXZlQS50ZXh0Q29udGVudCA9IGAke3NpZ259JHtNYXRoLmFicyh0aGlzLmxpdmVTdGF0ZS5hKS50b0ZpeGVkKDEpfSBtL3NcdTAwQjJgO1xuICB9XG5cbiAgcHVibGljIGxhdW5jaFJ1bigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHRoaXMuc3RhcnRGcm9tVGl0bGUoKTtcbiAgICB0aGlzLm92ZXJsYXlSZXN1bHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZWNvbXB1dGVQbGFuKCk7XG4gICAgdGhpcy5ydW5TdGF0dXMgPSAncnVubmluZyc7XG4gICAgdGhpcy5ydW5UaW1lID0gMDtcbiAgICB0aGlzLmxpdmVTdGF0ZSA9IHsgeDogMCwgdjogMCwgYTogMCwgajogMCwgdDogMCB9O1xuICAgIHRoaXMubGFzdFN1bW1hcnkgPSBudWxsO1xuICAgIHRoaXMuZ3JhcGhSZW5kZXJlci5zZXRJbnRlcmFjdGl2ZShmYWxzZSk7XG4gICAgaWYgKHRoaXMuc2NlbmVSZWFkeSkge1xuICAgICAgdGhpcy50cmFja1NjZW5lLmNvbmZpZ3VyZVN0YWdlKHRoaXMuY3VycmVudFN0YWdlKCkpO1xuICAgIH1cbiAgICB0aGlzLmJ0bkxhdW5jaC50ZXh0Q29udGVudCA9ICdBQk9SVCBSVU4nO1xuICAgIHRoaXMuYnRuTGF1bmNoLmNsYXNzTGlzdC5hZGQoJ3J1bm5pbmcnKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2xhdW5jaCcsIDAuNzIpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0UnVuKCk6IHZvaWQge1xuICAgIHRoaXMucnVuU3RhdHVzID0gJ3BsYW5uaW5nJztcbiAgICB0aGlzLnJ1blRpbWUgPSAwO1xuICAgIHRoaXMubGl2ZVN0YXRlID0geyB4OiAwLCB2OiAwLCBhOiAwLCBqOiAwLCB0OiAwIH07XG4gICAgdGhpcy5ncmFwaFJlbmRlcmVyLnNldEludGVyYWN0aXZlKHRydWUpO1xuICAgIHRoaXMuYnRuTGF1bmNoLnRleHRDb250ZW50ID0gJ0xBVU5DSCBSVU4nO1xuICAgIHRoaXMuYnRuTGF1bmNoLmNsYXNzTGlzdC5yZW1vdmUoJ3J1bm5pbmcnKTtcbiAgICB0aGlzLmF1ZGlvLnVwZGF0ZU1vdG9yVGVsZW1ldHJ5KDAsIDAsIGZhbHNlLCB0aGlzLmN1cnJlbnRTdGFnZSgpLndldCk7XG4gICAgaWYgKHRoaXMuc2NlbmVSZWFkeSkge1xuICAgICAgdGhpcy50cmFja1NjZW5lLmNvbmZpZ3VyZVN0YWdlKHRoaXMuY3VycmVudFN0YWdlKCkpO1xuICAgIH1cbiAgICB0aGlzLnJlY29tcHV0ZVBsYW4oKTtcbiAgICB0aGlzLnVwZGF0ZUxpdmVIdWRSZWFkb3V0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkIHx8IHRoaXMucnVuU3RhdHVzICE9PSAncnVubmluZycpIHJldHVybjtcblxuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5jdXJyZW50U3RhZ2UoKTtcbiAgICAvLyBQbGF5IGJhY2sgYXQgMS40NXggcmVhbC10aW1lIHNvIGRyYWcgcnVucyBmZWVsIHB1bmNoeSBhbmQgcmVzcG9uc2l2ZVxuICAgIHRoaXMucnVuVGltZSArPSBkdCAqIDEuNDU7XG4gICAgY29uc3Qgc2FtcGxlID0gc2FtcGxlUGxhbkF0VGltZSh0aGlzLnBsYW4sIHRoaXMucnVuVGltZSk7XG4gICAgdGhpcy5saXZlU3RhdGUgPSB7XG4gICAgICB4OiBzYW1wbGUueCxcbiAgICAgIHY6IHNhbXBsZS52LFxuICAgICAgYTogc2FtcGxlLmEsXG4gICAgICBqOiBzYW1wbGUuaixcbiAgICAgIHQ6IHNhbXBsZS50LFxuICAgIH07XG5cbiAgICAvLyBDaGVjayBmb2FtIGJhcnJpZXIgaW1wYWN0IVxuICAgIGlmIChzYW1wbGUueCA+PSBzdGFnZS5iYXJyaWVyRGlzdGFuY2UpIHtcbiAgICAgIHRoaXMubGl2ZVN0YXRlLnggPSBzdGFnZS5iYXJyaWVyRGlzdGFuY2U7XG4gICAgICB0aGlzLmxpdmVTdGF0ZS52ID0gMDtcbiAgICAgIGlmICh0aGlzLnNjZW5lUmVhZHkpIHtcbiAgICAgICAgdGhpcy50cmFja1NjZW5lLnNldFRlbGVtZXRyeShzdGFnZS5iYXJyaWVyRGlzdGFuY2UsIDAsIDApO1xuICAgICAgICB0aGlzLnRyYWNrU2NlbmUudHJpZ2dlckJhcnJpZXJJbXBhY3QoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYXVkaW8udXBkYXRlTW90b3JUZWxlbWV0cnkoMCwgMCwgZmFsc2UsIHN0YWdlLndldCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NyYXNoJywgMC44NSk7XG4gICAgICB0aGlzLmZpbmlzaFJ1bih0cnVlLCBzdGFnZS5iYXJyaWVyRGlzdGFuY2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjZW5lUmVhZHkpIHtcbiAgICAgIHRoaXMudHJhY2tTY2VuZS5zZXRUZWxlbWV0cnkoc2FtcGxlLngsIHNhbXBsZS52LCBzYW1wbGUuYSk7XG4gICAgfVxuICAgIHRoaXMuYXVkaW8udXBkYXRlTW90b3JUZWxlbWV0cnkoc2FtcGxlLnYsIHNhbXBsZS5hLCB0cnVlLCBzdGFnZS53ZXQpO1xuICAgIHRoaXMudXBkYXRlTGl2ZUh1ZFJlYWRvdXRzKCk7XG5cbiAgICBpZiAodGhpcy5ydW5UaW1lID49IHRoaXMucGxhbi5zdG9wVGltZSkge1xuICAgICAgdGhpcy5hdWRpby51cGRhdGVNb3RvclRlbGVtZXRyeSgwLCAwLCBmYWxzZSwgc3RhZ2Uud2V0KTtcbiAgICAgIHRoaXMuZmluaXNoUnVuKGZhbHNlLCB0aGlzLnBsYW4udG90YWxEaXN0YW5jZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hSdW4oaW1wYWN0ZWRCYXJyaWVyOiBib29sZWFuLCBmaW5hbERpc3Q6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucnVuU3RhdHVzID0gJ2ZpbmlzaGVkJztcbiAgICB0aGlzLmJ0bkxhdW5jaC50ZXh0Q29udGVudCA9ICdMQVVOQ0ggUlVOJztcbiAgICB0aGlzLmJ0bkxhdW5jaC5jbGFzc0xpc3QucmVtb3ZlKCdydW5uaW5nJyk7XG4gICAgdGhpcy5ncmFwaFJlbmRlcmVyLnNldEludGVyYWN0aXZlKHRydWUpO1xuXG4gICAgY29uc3Qgc3RhZ2UgPSB0aGlzLmN1cnJlbnRTdGFnZSgpO1xuICAgIGNvbnN0IHN1bW1hcnkgPSBldmFsdWF0ZVJ1bihcbiAgICAgIHN0YWdlLFxuICAgICAgdGhpcy50dW5pbmcsXG4gICAgICB0aGlzLnBsYW4sXG4gICAgICB0aGlzLnNhdmUucHVyY2hhc2VkVXBncmFkZXMsXG4gICAgICBpbXBhY3RlZEJhcnJpZXIsXG4gICAgICBmaW5hbERpc3RcbiAgICApO1xuICAgIHRoaXMubGFzdFN1bW1hcnkgPSBzdW1tYXJ5O1xuXG4gICAgLy8gVXBkYXRlIHBlcnNpc3RlbnQgcHJvZ3Jlc3Npb25cbiAgICB0aGlzLnNhdmUudGVsZW1ldHJ5RGF0YSArPSBzdW1tYXJ5LnRlbGVtZXRyeURhdGFFYXJuZWQ7XG4gICAgdGhpcy5zYXZlLnRvdGFsU2NvcmUgKz0gc3VtbWFyeS5zY29yZTtcbiAgICBjb25zdCBwcmV2TWVkYWwgPSB0aGlzLnNhdmUuc3RhZ2VNZWRhbHNbc3RhZ2UuaWRdID8/ICdOT05FJztcbiAgICBpZiAoTUVEQUxfUkFOS1tzdW1tYXJ5Lm1lZGFsXSA+IE1FREFMX1JBTktbcHJldk1lZGFsXSkge1xuICAgICAgdGhpcy5zYXZlLnN0YWdlTWVkYWxzW3N0YWdlLmlkXSA9IHN1bW1hcnkubWVkYWw7XG4gICAgfVxuICAgIGlmIChzdW1tYXJ5Lm91dGNvbWUgPT09ICdjbGVhbl9zdG9wJyAmJiBzdGFnZS5pZCA+PSB0aGlzLnNhdmUudW5sb2NrZWRTdGFnZSkge1xuICAgICAgdGhpcy5zYXZlLnVubG9ja2VkU3RhZ2UgPSBNYXRoLm1pbihTVEFHRVMubGVuZ3RoLCBzdGFnZS5pZCArIDEpO1xuICAgIH1cbiAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlKTtcbiAgICB0aGlzLnN5bmNTdGFnZVVJKCk7XG5cbiAgICBpZiAoc3VtbWFyeS5vdXRjb21lID09PSAnY2xlYW5fc3RvcCcpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnbWVkYWwnLCAwLjc4KTtcbiAgICB9XG5cbiAgICAvLyBQb3B1bGF0ZSByZXN1bHQgbW9kYWxcbiAgICB0aGlzLnJlc3VsdENhcmQuY2xhc3NMaXN0LnJlbW92ZSgnZmFpbCcsICdnb2xkJyk7XG4gICAgaWYgKHN1bW1hcnkub3V0Y29tZSAhPT0gJ2NsZWFuX3N0b3AnKSB7XG4gICAgICB0aGlzLnJlc3VsdENhcmQuY2xhc3NMaXN0LmFkZCgnZmFpbCcpO1xuICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9IGltcGFjdGVkQmFycmllciA/ICdCQVJSSUVSIElNUEFDVCEnIDogc3VtbWFyeS5vdXRjb21lID09PSAnb3ZlcnNob290JyA/ICdQQUQgT1ZFUlNIT09UJyA6ICdTVE9QUEVEIFNIT1JUJztcbiAgICAgIHRoaXMucmVzdWx0TWVkYWwudGV4dENvbnRlbnQgPSBpbXBhY3RlZEJhcnJpZXIgPyAnQ1JBU0gnIDogc3VtbWFyeS5vdXRjb21lID09PSAnb3ZlcnNob290JyA/ICdPVkVSJyA6ICdTSE9SVCc7XG4gICAgICB0aGlzLnJlc3VsdE1lZGFsLmNsYXNzTmFtZSA9IGBtZWRhbC1iYWRnZSAke2ltcGFjdGVkQmFycmllciA/ICdDUkFTSCcgOiAnU0hPUlQnfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmIChzdW1tYXJ5Lm1lZGFsID09PSAnR09MRCcpIHRoaXMucmVzdWx0Q2FyZC5jbGFzc0xpc3QuYWRkKCdnb2xkJyk7XG4gICAgICB0aGlzLnJlc3VsdFRpdGxlLnRleHRDb250ZW50ID0gJ0ZJTklTSCBQQUQgTE9DS0VEJztcbiAgICAgIHRoaXMucmVzdWx0TWVkYWwudGV4dENvbnRlbnQgPSBzdW1tYXJ5Lm1lZGFsO1xuICAgICAgdGhpcy5yZXN1bHRNZWRhbC5jbGFzc05hbWUgPSBgbWVkYWwtYmFkZ2UgJHtzdW1tYXJ5Lm1lZGFsfWA7XG4gICAgfVxuXG4gICAgdGhpcy5yZXNEaXN0LnRleHRDb250ZW50ID0gYCR7c3VtbWFyeS5maW5hbERpc3RhbmNlLnRvRml4ZWQoMSl9IG0gLyAke3N0YWdlLnRhcmdldERpc3RhbmNlfSBtYDtcbiAgICBjb25zdCBlcnJTaWduID0gc3VtbWFyeS5kaXN0YW5jZUVycm9yID49IDAgPyAnKycgOiAnXHUyMjEyJztcbiAgICB0aGlzLnJlc0Vyci50ZXh0Q29udGVudCA9IGAke2VyclNpZ259JHtNYXRoLmFicyhzdW1tYXJ5LmRpc3RhbmNlRXJyb3IpLnRvRml4ZWQoMSl9IG1gO1xuICAgIHRoaXMucmVzU2xvcGUudGV4dENvbnRlbnQgPSBgKyR7c3VtbWFyeS5hY2NlbFNsb3BlLnRvRml4ZWQoMSl9IC8gKyR7c3RhZ2UudGFyZ2V0QWNjZWwudG9GaXhlZCgxKX0gbS9zXHUwMEIyYDtcbiAgICB0aGlzLnJlc1Jld2FyZC50ZXh0Q29udGVudCA9IGAke3N1bW1hcnkuc3RvcFRpbWUudG9GaXhlZCgxKX1zIFx1MDBCNyArJHtzdW1tYXJ5LnRlbGVtZXRyeURhdGFFYXJuZWR9IFREYDtcbiAgICB0aGlzLnJlc3VsdE5vdGUudGV4dENvbnRlbnQgPSBzdW1tYXJ5Lm5vdGU7XG5cbiAgICB0aGlzLmJ0blJlc05leHQudGV4dENvbnRlbnQgPSB0aGlzLnN0YWdlSW5kZXggPCBTVEFHRVMubGVuZ3RoIC0gMSA/ICdORVhUIFNUQUdFJyA6ICdSRVBMQVkgQ0lSQ1VJVCc7XG4gICAgdGhpcy5vdmVybGF5UmVzdWx0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJVcGdyYWRlc01vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMudXBnQmFsYW5jZS50ZXh0Q29udGVudCA9IGAke3RoaXMuc2F2ZS50ZWxlbWV0cnlEYXRhfSBURGA7XG4gICAgdGhpcy51cGdyYWRlTGlzdC5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgdXBnIG9mIFVQR1JBREVTKSB7XG4gICAgICBjb25zdCBvd25lZCA9IHRoaXMuc2F2ZS5wdXJjaGFzZWRVcGdyYWRlcy5pbmNsdWRlcyh1cGcuaWQpO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gdGhpcy5zYXZlLnRlbGVtZXRyeURhdGEgPj0gdXBnLmNvc3Q7XG5cbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICd1cGdyYWRlLWl0ZW0nO1xuXG4gICAgICBjb25zdCBpbmZvID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpbmZvLmNsYXNzTmFtZSA9ICd1cGdyYWRlLWluZm8nO1xuICAgICAgY29uc3QgaDQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdoNCcpO1xuICAgICAgaDQudGV4dENvbnRlbnQgPSB1cGcubmFtZTtcbiAgICAgIGNvbnN0IHAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdwJyk7XG4gICAgICBwLnRleHRDb250ZW50ID0gdXBnLmRlc2NyaXB0aW9uO1xuICAgICAgaW5mby5hcHBlbmRDaGlsZChoNCk7XG4gICAgICBpbmZvLmFwcGVuZENoaWxkKHApO1xuXG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGJ0bi1idXkke293bmVkID8gJyBvd25lZCcgOiAnJ31gO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gb3duZWQgPyAnSU5TVEFMTEVEJyA6IGAke3VwZy5jb3N0fSBURGA7XG4gICAgICBidG4uZGlzYWJsZWQgPSBvd25lZCB8fCAhY2FuQWZmb3JkO1xuXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmIChvd25lZCB8fCB0aGlzLnNhdmUudGVsZW1ldHJ5RGF0YSA8IHVwZy5jb3N0KSByZXR1cm47XG4gICAgICAgIHRoaXMuc2F2ZS50ZWxlbWV0cnlEYXRhIC09IHVwZy5jb3N0O1xuICAgICAgICB0aGlzLnNhdmUucHVyY2hhc2VkVXBncmFkZXMucHVzaCh1cGcuaWQpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VwZ3JhZGUnLCAwLjgpO1xuICAgICAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlKTtcbiAgICAgICAgdGhpcy5yZWNvbXB1dGVQbGFuKCk7XG4gICAgICAgIHRoaXMuc3luY1N0YWdlVUkoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJVcGdyYWRlc01vZGFsKCk7XG4gICAgICB9KTtcblxuICAgICAgcm93LmFwcGVuZENoaWxkKGluZm8pO1xuICAgICAgcm93LmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnVwZ3JhZGVMaXN0LmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsSGFyZHdhcmVHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMucnVuU3RhdHVzID09PSAncGxhbm5pbmcnKSB7XG4gICAgICBjb25zdCBseCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICBjb25zdCBseSA9IHBhZC5heGVzWzFdID8/IDA7XG4gICAgICBsZXQgY2hhbmdlZCA9IGZhbHNlO1xuICAgICAgaWYgKE1hdGguYWJzKGx4KSA+IDAuMjUpIHtcbiAgICAgICAgdGhpcy50dW5pbmcuYnJha2VUaW1lID0gTWF0aC5tYXgoMS41LCBNYXRoLm1pbigxMiwgTnVtYmVyKCh0aGlzLnR1bmluZy5icmFrZVRpbWUgKyBseCAqIGR0ICogMi41KS50b0ZpeGVkKDEpKSkpO1xuICAgICAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmIChNYXRoLmFicyhseSkgPiAwLjI1KSB7XG4gICAgICAgIHRoaXMudHVuaW5nLmFjY2VsID0gTWF0aC5tYXgoMiwgTWF0aC5taW4oMTQsIE51bWJlcigodGhpcy50dW5pbmcuYWNjZWwgLSBseSAqIGR0ICogMy4wKS50b0ZpeGVkKDEpKSkpO1xuICAgICAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmIChjaGFuZ2VkKSB0aGlzLnJlY29tcHV0ZVBsYW4oKTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkge1xuICAgICAgICB0aGlzLmxhdW5jaFJ1bigpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRMb29wKCk6IHZvaWQge1xuICAgIGNvbnN0IHRpY2sgPSAobm93TXM6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgZHQgPSB0aGlzLmxhc3RSYWZNcyA+IDAgPyBNYXRoLm1pbigwLjA1LCAobm93TXMgLSB0aGlzLmxhc3RSYWZNcykgLyAxMDAwKSA6IDEgLyA2MDtcbiAgICAgIHRoaXMubGFzdFJhZk1zID0gbm93TXM7XG5cbiAgICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZChkdCk7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHRoaXMuZ3JhcGhSZW5kZXJlci5yZW5kZXIoXG4gICAgICAgIHRoaXMuY3VycmVudFN0YWdlKCksXG4gICAgICAgIHRoaXMudHVuaW5nLFxuICAgICAgICB0aGlzLnBsYW4sXG4gICAgICAgIHRoaXMucnVuU3RhdHVzID09PSAncGxhbm5pbmcnID8gMCA6IHRoaXMucnVuVGltZSxcbiAgICAgICAgdGhpcy5ydW5TdGF0dXMgPT09ICdydW5uaW5nJyxcbiAgICAgICAgbm93TXNcbiAgICAgICk7XG5cbiAgICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgICB9O1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgYXBwID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzY3JlZW46IGFwcC5zY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IGFwcC5zYXZlLnRvdGFsU2NvcmUsXG4gICAgICAgICAgbGl2ZXM6IDEsXG4gICAgICAgICAgc3RhZ2VJZDogYXBwLmN1cnJlbnRTdGFnZSgpLmlkLFxuICAgICAgICAgIHJ1blN0YXR1czogYXBwLnJ1blN0YXR1cyxcbiAgICAgICAgICB0ZWxlbWV0cnlEYXRhOiBhcHAuc2F2ZS50ZWxlbWV0cnlEYXRhLFxuICAgICAgICAgIHBsYXllcjogeyAuLi5hcHAubGl2ZVN0YXRlIH0sXG4gICAgICAgIH07XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IHN0ZXBEdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgYXBwLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgYXBwLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBhcHAucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRGcm9tVGl0bGUoKSB7XG4gICAgICAgIGFwcC5zdGFydEZyb21UaXRsZSgpO1xuICAgICAgfSxcbiAgICAgIGxhdW5jaFJ1bigpIHtcbiAgICAgICAgYXBwLmxhdW5jaFJ1bigpO1xuICAgICAgfSxcbiAgICAgIHJlc2V0UnVuKCkge1xuICAgICAgICBhcHAucmVzZXRSdW4oKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RTdGFnZShzdGFnZUlkOiBudW1iZXIpIHtcbiAgICAgICAgYXBwLnNlbGVjdFN0YWdlKHN0YWdlSWQpO1xuICAgICAgfSxcbiAgICAgIHNldFR1bmluZyhwYXJ0aWFsOiBQYXJ0aWFsPFR1bmluZ1BhcmFtcz4pIHtcbiAgICAgICAgaWYgKHBhcnRpYWwuYWNjZWwgIT09IHVuZGVmaW5lZCkgYXBwLnR1bmluZy5hY2NlbCA9IHBhcnRpYWwuYWNjZWw7XG4gICAgICAgIGlmIChwYXJ0aWFsLmJyYWtlVGltZSAhPT0gdW5kZWZpbmVkKSBhcHAudHVuaW5nLmJyYWtlVGltZSA9IHBhcnRpYWwuYnJha2VUaW1lO1xuICAgICAgICBpZiAocGFydGlhbC5icmFrZURlY2VsICE9PSB1bmRlZmluZWQpIGFwcC50dW5pbmcuYnJha2VEZWNlbCA9IHBhcnRpYWwuYnJha2VEZWNlbDtcbiAgICAgICAgYXBwLnJlY29tcHV0ZVBsYW4oKTtcbiAgICAgICAgYXBwLnN5bmNTdGFnZVVJKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW2RvY3VtZW50LmZvbnRzLnJlYWR5LCBuZXcgUHJvbWlzZSgocikgPT4gc2V0VGltZW91dChyLCA2MDApKV0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gcHJvY2VlZCBpbW1lZGlhdGVseVxuICAgIH1cbiAgfVxuICBuZXcgVmVsb2NpdHlTbG9wZUNpcmN1aXRBcHAoKTtcbn1cblxuYm9vdCgpO1xuIiwgInR5cGUgU2Z4S2V5ID0gJ2NsaWNrJyB8ICdsYXVuY2gnIHwgJ3NjcmVlY2gnIHwgJ2NyYXNoJyB8ICdtZWRhbCcgfCAndXBncmFkZSc7XG5cbmNvbnN0IFNGWF9QQVRIUzogUmVjb3JkPFNmeEtleSwgc3RyaW5nPiA9IHtcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIGxhdW5jaDogJ2Fzc2V0cy9hdWRpby9zZnhfbGF1bmNoLndhdicsXG4gIHNjcmVlY2g6ICdhc3NldHMvYXVkaW8vc2Z4X3NjcmVlY2gud2F2JyxcbiAgY3Jhc2g6ICdhc3NldHMvYXVkaW8vc2Z4X2NyYXNoLndhdicsXG4gIG1lZGFsOiAnYXNzZXRzL2F1ZGlvL3NmeF9tZWRhbC53YXYnLFxuICB1cGdyYWRlOiAnYXNzZXRzL2F1ZGlvL3NmeF91cGdyYWRlLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9FbmdpbmUge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21FbDogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeEtleSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG5cbiAgLy8gQ29udGludW91cyBFViBtb3RvciB3aGluZSBub2Rlc1xuICBwcml2YXRlIG1vdG9yT3NjMTogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtb3Rvck9zYzI6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbW90b3JHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIENvbnRpbnVvdXMgcmFpbiBhbWJpZW5jZSBub2Rlc1xuICBwcml2YXRlIHJhaW5Tb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJhaW5HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIENvb2xkb3duIGZvciBoZWF2eS1kZWNlbGVyYXRpb24gdGlyZSBzY3JlZWNoIGJ1cnN0c1xuICBwcml2YXRlIGxhc3RTY3JlZWNoQXQgPSAwO1xuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLm1hc3RlckdhaW4gJiYgdGhpcy5jdHgpIHtcbiAgICAgIHRoaXMubWFzdGVyR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZShtdXRlZCA/IDAgOiAwLjg1LCB0aGlzLmN0eC5jdXJyZW50VGltZSwgMC4wMyk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICB0aGlzLmJnbUVsLm11dGVkID0gbXV0ZWQ7XG4gICAgICBpZiAoIW11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ21FbC5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmN0eD8uc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJnbUVsICYmICF0aGlzLm11dGVkICYmIHRoaXMuYmdtRWwucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG5cbiAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICB0aGlzLm1hc3RlckdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHRoaXMubWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gdGhpcy5tdXRlZCA/IDAgOiAwLjg1O1xuICAgICAgICB0aGlzLm1hc3RlckdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICAgIHRoaXMuc2V0dXBNb3Rvck5vZGVzKCk7XG4gICAgICAgIHRoaXMuc2V0dXBSYWluTm9kZXMoKTtcbiAgICAgICAgdGhpcy5wcmVsb2FkU2Z4KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgdGhpcy5jdHggPSBudWxsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRyeSB7XG4gICAgICB0aGlzLmJnbUVsID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vYmdtX3RlbGVtZXRyeS5tcDMnKTtcbiAgICAgIHRoaXMuYmdtRWwubG9vcCA9IHRydWU7XG4gICAgICB0aGlzLmJnbUVsLnZvbHVtZSA9IDAuMjg7XG4gICAgICB0aGlzLmJnbUVsLm11dGVkID0gdGhpcy5tdXRlZDtcbiAgICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUVsID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHByZWxvYWRTZngoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCB0aGlzLmxvYWRpbmdQcm9taXNlKSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IFByb21pc2UuYWxsKFxuICAgICAgKE9iamVjdC5rZXlzKFNGWF9QQVRIUykgYXMgU2Z4S2V5W10pLm1hcChhc3luYyAoa2V5KSA9PiB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgY29uc3QgcmVzcCA9IGF3YWl0IGZldGNoKFNGWF9QQVRIU1trZXldKTtcbiAgICAgICAgICBpZiAoIXJlc3Aub2spIHJldHVybjtcbiAgICAgICAgICBjb25zdCBhcnIgPSBhd2FpdCByZXNwLmFycmF5QnVmZmVyKCk7XG4gICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShhcnIpO1xuICAgICAgICAgIHRoaXMuYnVmZmVycy5zZXQoa2V5LCBidWYpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAvLyBpZ25vcmUgb2ZmbGluZSBkZWNvZGUgaXNzdWVzXG4gICAgICAgIH1cbiAgICAgIH0pXG4gICAgKS50aGVuKCgpID0+IHt9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBNb3Rvck5vZGVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHggfHwgIXRoaXMubWFzdGVyR2FpbikgcmV0dXJuO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIHRoaXMubW90b3JHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICB0aGlzLm1vdG9yR2Fpbi5nYWluLnZhbHVlID0gMDtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDgyMDtcbiAgICBmaWx0ZXIuUS52YWx1ZSA9IDIuMjtcblxuICAgIHRoaXMubW90b3JPc2MxID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICB0aGlzLm1vdG9yT3NjMS50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICB0aGlzLm1vdG9yT3NjMS5mcmVxdWVuY3kudmFsdWUgPSAxNDA7XG5cbiAgICB0aGlzLm1vdG9yT3NjMiA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgdGhpcy5tb3Rvck9zYzIudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgdGhpcy5tb3Rvck9zYzIuZnJlcXVlbmN5LnZhbHVlID0gMjgwO1xuXG4gICAgY29uc3QgZzEgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGcxLmdhaW4udmFsdWUgPSAwLjM1O1xuICAgIGNvbnN0IGcyID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnMi5nYWluLnZhbHVlID0gMC42NTtcblxuICAgIHRoaXMubW90b3JPc2MxLmNvbm5lY3QoZzEpLmNvbm5lY3QoZmlsdGVyKTtcbiAgICB0aGlzLm1vdG9yT3NjMi5jb25uZWN0KGcyKS5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QodGhpcy5tb3RvckdhaW4pLmNvbm5lY3QodGhpcy5tYXN0ZXJHYWluKTtcblxuICAgIHRoaXMubW90b3JPc2MxLnN0YXJ0KCk7XG4gICAgdGhpcy5tb3Rvck9zYzIuc3RhcnQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBSYWluTm9kZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCAhdGhpcy5tYXN0ZXJHYWluKSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY29uc3QgbGVuID0gY3R4LnNhbXBsZVJhdGUgKiAyO1xuICAgIGNvbnN0IGJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgbGVuLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiAwLjQ1O1xuICAgIH1cblxuICAgIGNvbnN0IHNyYyA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgIHNyYy5sb29wID0gdHJ1ZTtcblxuICAgIGNvbnN0IGhwID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGhwLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGhwLmZyZXF1ZW5jeS52YWx1ZSA9IDI0MDA7XG4gICAgaHAuUS52YWx1ZSA9IDAuNztcblxuICAgIHRoaXMucmFpbkdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHRoaXMucmFpbkdhaW4uZ2Fpbi52YWx1ZSA9IDA7XG5cbiAgICBzcmMuY29ubmVjdChocCkuY29ubmVjdCh0aGlzLnJhaW5HYWluKS5jb25uZWN0KHRoaXMubWFzdGVyR2Fpbik7XG4gICAgc3JjLnN0YXJ0KCk7XG4gICAgdGhpcy5yYWluU291cmNlID0gc3JjO1xuICB9XG5cbiAgcHVibGljIHNldFJhaW5BbWJpZW5jZShhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLnJhaW5HYWluKSByZXR1cm47XG4gICAgY29uc3QgdGFyZ2V0ID0gYWN0aXZlID8gMC4xNCA6IDA7XG4gICAgdGhpcy5yYWluR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXQsIHRoaXMuY3R4LmN1cnJlbnRUaW1lLCAwLjI1KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVNb3RvclRlbGVtZXRyeSh2ZWxvY2l0eTogbnVtYmVyLCBhY2NlbDogbnVtYmVyLCBydW5uaW5nOiBib29sZWFuLCB3ZXQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLm1vdG9yR2FpbiB8fCAhdGhpcy5tb3Rvck9zYzEgfHwgIXRoaXMubW90b3JPc2MyKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG5cbiAgICBpZiAoIXJ1bm5pbmcgfHwgdmVsb2NpdHkgPD0gMC4xNSkge1xuICAgICAgdGhpcy5tb3RvckdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMCwgbm93LCAwLjA2KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB2Tm9ybSA9IE1hdGgubWluKDEsIHZlbG9jaXR5IC8gNzUpO1xuICAgIGNvbnN0IGJyYWtpbmcgPSBhY2NlbCA8IC0wLjU7XG4gICAgLy8gRnV0dXJpc3RpYyBFViBpbnZlcnRlciB3aGluZTogcmlzZXMgd2l0aCBzcGVlZCwgc2hpZnRzIGhhcm1vbmljIHRpbWJyZSBkdXJpbmcgcmVnZW4gYnJha2luZ1xuICAgIGNvbnN0IGJhc2VGcmVxID0gMTYwICsgdk5vcm0gKiA2ODAgKyAoYnJha2luZyA/IDkwIDogMCk7XG4gICAgdGhpcy5tb3Rvck9zYzEuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZShiYXNlRnJlcSwgbm93LCAwLjA0KTtcbiAgICB0aGlzLm1vdG9yT3NjMi5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKGJhc2VGcmVxICogKGJyYWtpbmcgPyAyLjUgOiAyLjApLCBub3csIDAuMDQpO1xuXG4gICAgY29uc3QgdGFyZ2V0R2FpbiA9IDAuMDYgKyB2Tm9ybSAqIDAuMTEgKyAoYnJha2luZyA/IDAuMDQgOiAwKTtcbiAgICB0aGlzLm1vdG9yR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXRHYWluLCBub3csIDAuMDUpO1xuXG4gICAgLy8gVHJpZ2dlciBzaGFycCBoaWdoLXBpdGNoIHJ1YmJlciB0aXJlIHNjcmVlY2ggb24gaGVhdnkgZGVjZWxlcmF0aW9uXG4gICAgY29uc3Qgc2NyZWVjaFRocmVzaG9sZCA9IHdldCA/IC00LjIgOiAtNS42O1xuICAgIGlmIChicmFraW5nICYmIGFjY2VsIDw9IHNjcmVlY2hUaHJlc2hvbGQgJiYgdmVsb2NpdHkgPiA2LjUpIHtcbiAgICAgIGNvbnN0IG1zTm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICBpZiAobXNOb3cgLSB0aGlzLmxhc3RTY3JlZWNoQXQgPiAxMTAwKSB7XG4gICAgICAgIHRoaXMubGFzdFNjcmVlY2hBdCA9IG1zTm93O1xuICAgICAgICB0aGlzLnBsYXkoJ3NjcmVlY2gnLCB3ZXQgPyAwLjQyIDogMC41Nik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNyk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCB8fCAhdGhpcy5tYXN0ZXJHYWluKSByZXR1cm47XG4gICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBjb25zdCBidWYgPSB0aGlzLmJ1ZmZlcnMuZ2V0KGtleSk7XG4gICAgaWYgKCFidWYpIHJldHVybjtcbiAgICBjb25zdCBzcmMgPSB0aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgIGNvbnN0IGcgPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgZy5nYWluLnZhbHVlID0gdm9sdW1lO1xuICAgIHNyYy5jb25uZWN0KGcpLmNvbm5lY3QodGhpcy5tYXN0ZXJHYWluKTtcbiAgICBzcmMuc3RhcnQoKTtcbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIHRyeSB7XG4gICAgICB0aGlzLm1vdG9yT3NjMT8uc3RvcCgpO1xuICAgICAgdGhpcy5tb3Rvck9zYzI/LnN0b3AoKTtcbiAgICAgIHRoaXMucmFpblNvdXJjZT8uc3RvcCgpO1xuICAgICAgdGhpcy5iZ21FbD8ucGF1c2UoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IFN0YWdlQ29uZmlnLCBUcmFqZWN0b3J5UGxhbiwgVHVuaW5nUGFyYW1zIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgR3JhcGhJbnRlcmFjdGlvbkNhbGxiYWNrcyB7XG4gIG9uRHJhZ05vZGU6IChuZXdCcmFrZVRpbWU6IG51bWJlciwgbmV3QWNjZWw6IG51bWJlcikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFRlbGVtZXRyeUdyYXBoUmVuZGVyZXIge1xuICBwcml2YXRlIHZ0Q2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBqZXJrQ2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSB2dEN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGplcmtDdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBkcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGNhbGxiYWNrczogR3JhcGhJbnRlcmFjdGlvbkNhbGxiYWNrcztcblxuICBwcml2YXRlIGxhc3RTdGFnZTogU3RhZ2VDb25maWcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0VHVuaW5nOiBUdW5pbmdQYXJhbXMgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0UGxhbjogVHJhamVjdG9yeVBsYW4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpbnRlcmFjdGl2ZSA9IHRydWU7XG5cbiAgLy8gQ2FjaGVkIHBsb3QgYm91bmRzIGZvciBwb2ludGVyIGhpdC10ZXN0aW5nXG4gIHByaXZhdGUgdnRQYWQgPSB7IGxlZnQ6IDQ2LCByaWdodDogMTgsIHRvcDogMTQsIGJvdHRvbTogMjYgfTtcblxuICBjb25zdHJ1Y3RvcihcbiAgICB2dENhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gICAgamVya0NhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsXG4gICAgY2FsbGJhY2tzOiBHcmFwaEludGVyYWN0aW9uQ2FsbGJhY2tzXG4gICkge1xuICAgIHRoaXMudnRDYW52YXMgPSB2dENhbnZhcztcbiAgICB0aGlzLmplcmtDYW52YXMgPSBqZXJrQ2FudmFzO1xuICAgIGNvbnN0IHZ0Q3R4ID0gdnRDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBjb25zdCBqZXJrQ3R4ID0gamVya0NhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghdnRDdHggfHwgIWplcmtDdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgZ3JhcGggY29udGV4dHMnKTtcbiAgICB9XG4gICAgdGhpcy52dEN0eCA9IHZ0Q3R4O1xuICAgIHRoaXMuamVya0N0eCA9IGplcmtDdHg7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG5cbiAgICB0aGlzLmJpbmRQb2ludGVyRXZlbnRzKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0SW50ZXJhY3RpdmUoZW5hYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaW50ZXJhY3RpdmUgPSBlbmFibGVkO1xuICAgIGlmICghZW5hYmxlZCkgdGhpcy5kcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMudnRDYW52YXMuc3R5bGUuY3Vyc29yID0gZW5hYmxlZCA/ICdjcm9zc2hhaXInIDogJ2RlZmF1bHQnO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kUG9pbnRlckV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCB1cGRhdGVGcm9tUG9pbnRlciA9IChjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmxhc3RTdGFnZSB8fCAhdGhpcy5pbnRlcmFjdGl2ZSkgcmV0dXJuO1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMudnRDYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCB4ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICAgIGNvbnN0IHkgPSBjbGllbnRZIC0gcmVjdC50b3A7XG4gICAgICBjb25zdCBwbG90VyA9IE1hdGgubWF4KDEwLCByZWN0LndpZHRoIC0gdGhpcy52dFBhZC5sZWZ0IC0gdGhpcy52dFBhZC5yaWdodCk7XG4gICAgICBjb25zdCBwbG90SCA9IE1hdGgubWF4KDEwLCByZWN0LmhlaWdodCAtIHRoaXMudnRQYWQudG9wIC0gdGhpcy52dFBhZC5ib3R0b20pO1xuXG4gICAgICBjb25zdCB0Tm9ybSA9IE1hdGgubWF4KDAuMDgsIE1hdGgubWluKDAuODgsICh4IC0gdGhpcy52dFBhZC5sZWZ0KSAvIHBsb3RXKSk7XG4gICAgICBjb25zdCB2Tm9ybSA9IE1hdGgubWF4KDAuMTIsIE1hdGgubWluKDAuOTUsIDEgLSAoeSAtIHRoaXMudnRQYWQudG9wKSAvIHBsb3RIKSk7XG5cbiAgICAgIGNvbnN0IHRCcmFrZSA9IE1hdGgubWF4KDEuNSwgTWF0aC5taW4oMTIsIE51bWJlcigodE5vcm0gKiB0aGlzLmxhc3RTdGFnZS5tYXhHcmFwaFRpbWUpLnRvRml4ZWQoMSkpKSk7XG4gICAgICBjb25zdCB0YXJnZXRWID0gdk5vcm0gKiB0aGlzLmxhc3RTdGFnZS5tYXhHcmFwaFZlbDtcbiAgICAgIGNvbnN0IGltcGxpZWRBY2NlbCA9IE1hdGgubWF4KDIuMCwgTWF0aC5taW4oMTQuMCwgTnVtYmVyKCh0YXJnZXRWIC8gdEJyYWtlKS50b0ZpeGVkKDEpKSkpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25EcmFnTm9kZSh0QnJha2UsIGltcGxpZWRBY2NlbCk7XG4gICAgfTtcblxuICAgIHRoaXMudnRDYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmludGVyYWN0aXZlKSByZXR1cm47XG4gICAgICB0aGlzLmRyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMudnRDYW52YXMuc2V0UG9pbnRlckNhcHR1cmU/LihlLnBvaW50ZXJJZCk7XG4gICAgICB1cGRhdGVGcm9tUG9pbnRlcihlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnZ0Q2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZyB8fCAhdGhpcy5pbnRlcmFjdGl2ZSkgcmV0dXJuO1xuICAgICAgdXBkYXRlRnJvbVBvaW50ZXIoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgZW5kRHJhZyA9ICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB9O1xuICAgIHRoaXMudnRDYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kRHJhZyk7XG4gICAgdGhpcy52dENhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kRHJhZyk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNDYW52YXNTaXplKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpOiB7IHc6IG51bWJlcjsgaDogbnVtYmVyOyBkcHI6IG51bWJlciB9IHtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICBjb25zdCByZWN0ID0gY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgxMjAsIE1hdGguZmxvb3IocmVjdC53aWR0aCkpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCg1NCwgTWF0aC5mbG9vcihyZWN0LmhlaWdodCkpO1xuICAgIGNvbnN0IHRhcmdldFcgPSBNYXRoLmZsb29yKHcgKiBkcHIpO1xuICAgIGNvbnN0IHRhcmdldEggPSBNYXRoLmZsb29yKGggKiBkcHIpO1xuICAgIGlmIChjYW52YXMud2lkdGggIT09IHRhcmdldFcgfHwgY2FudmFzLmhlaWdodCAhPT0gdGFyZ2V0SCkge1xuICAgICAgY2FudmFzLndpZHRoID0gdGFyZ2V0VztcbiAgICAgIGNhbnZhcy5oZWlnaHQgPSB0YXJnZXRIO1xuICAgIH1cbiAgICByZXR1cm4geyB3LCBoLCBkcHIgfTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoXG4gICAgc3RhZ2U6IFN0YWdlQ29uZmlnLFxuICAgIHR1bmluZzogVHVuaW5nUGFyYW1zLFxuICAgIHBsYW46IFRyYWplY3RvcnlQbGFuLFxuICAgIHBsYXloZWFkVGltZTogbnVtYmVyLFxuICAgIGlzUnVubmluZzogYm9vbGVhbixcbiAgICBub3dNczogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIHRoaXMubGFzdFN0YWdlID0gc3RhZ2U7XG4gICAgdGhpcy5sYXN0VHVuaW5nID0gdHVuaW5nO1xuICAgIHRoaXMubGFzdFBsYW4gPSBwbGFuO1xuXG4gICAgdGhpcy5yZW5kZXJWZWxvY2l0eUdyYXBoKHN0YWdlLCB0dW5pbmcsIHBsYW4sIHBsYXloZWFkVGltZSwgaXNSdW5uaW5nLCBub3dNcyk7XG4gICAgdGhpcy5yZW5kZXJKZXJrR3JhcGgoc3RhZ2UsIHBsYW4sIHBsYXloZWFkVGltZSwgaXNSdW5uaW5nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVmVsb2NpdHlHcmFwaChcbiAgICBzdGFnZTogU3RhZ2VDb25maWcsXG4gICAgdHVuaW5nOiBUdW5pbmdQYXJhbXMsXG4gICAgcGxhbjogVHJhamVjdG9yeVBsYW4sXG4gICAgcGxheWhlYWRUaW1lOiBudW1iZXIsXG4gICAgaXNSdW5uaW5nOiBib29sZWFuLFxuICAgIG5vd01zOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeyB3LCBoLCBkcHIgfSA9IHRoaXMuc3luY0NhbnZhc1NpemUodGhpcy52dENhbnZhcyk7XG4gICAgY29uc3QgY3R4ID0gdGhpcy52dEN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZShkcHIsIGRwcik7XG5cbiAgICAvLyBCYWNrZ3JvdW5kXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMDgwZTE5JztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBjb25zdCBwYWQgPSB0aGlzLnZ0UGFkO1xuICAgIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoNDAsIHcgLSBwYWQubGVmdCAtIHBhZC5yaWdodCk7XG4gICAgY29uc3QgcGxvdEggPSBNYXRoLm1heCg0MCwgaCAtIHBhZC50b3AgLSBwYWQuYm90dG9tKTtcblxuICAgIGNvbnN0IG1heFQgPSBzdGFnZS5tYXhHcmFwaFRpbWU7XG4gICAgY29uc3QgbWF4ViA9IHN0YWdlLm1heEdyYXBoVmVsO1xuICAgIGNvbnN0IHRvWCA9ICh0OiBudW1iZXIpID0+IHBhZC5sZWZ0ICsgKE1hdGgubWluKHQsIG1heFQpIC8gbWF4VCkgKiBwbG90VztcbiAgICBjb25zdCB0b1kgPSAodjogbnVtYmVyKSA9PiBwYWQudG9wICsgKDEgLSBNYXRoLm1pbihNYXRoLm1heCh2LCAwKSwgbWF4VikgLyBtYXhWKSAqIHBsb3RIO1xuXG4gICAgLy8gQ3Jpc3AgZ3JpZGxpbmVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMCwgMjI5LCAyNTUsIDAuMTEpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCB0U3RlcCA9IG1heFQgPD0gMTQgPyAyIDogMztcbiAgICBjdHguZm9udCA9ICcxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzczOGNhOCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcblxuICAgIGZvciAobGV0IHQgPSAwOyB0IDw9IG1heFQ7IHQgKz0gdFN0ZXApIHtcbiAgICAgIGNvbnN0IGd4ID0gdG9YKHQpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhneCwgcGFkLnRvcCk7XG4gICAgICBjdHgubGluZVRvKGd4LCBwYWQudG9wICsgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke3R9c2AsIGd4LCBwYWQudG9wICsgcGxvdEggKyA2KTtcbiAgICB9XG5cbiAgICBjb25zdCB2U3RlcCA9IG1heFYgPD0gNjAgPyAxNSA6IDIwO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBmb3IgKGxldCB2ID0gMDsgdiA8PSBtYXhWOyB2ICs9IHZTdGVwKSB7XG4gICAgICBjb25zdCBneSA9IHRvWSh2KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocGFkLmxlZnQsIGd5KTtcbiAgICAgIGN0eC5saW5lVG8ocGFkLmxlZnQgKyBwbG90VywgZ3kpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke3Z9YCwgcGFkLmxlZnQgLSA2LCBneSk7XG4gICAgfVxuXG4gICAgLy8gWS1heGlzIHVuaXQgbGFiZWxcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzVjNzc5NCc7XG4gICAgY3R4LmZvbnQgPSAnOXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsVGV4dCgndiAobS9zKScsIHBhZC5sZWZ0ICsgNCwgcGFkLnRvcCArIDIpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBUYXJnZXQgYWNjZWxlcmF0aW9uIHNsb3BlIGNvcnJpZG9yIChncmVlbiB0cmFuc2x1Y2VudCB3ZWRnZSBmcm9tIG9yaWdpbilcbiAgICBjb25zdCBzbG9wZUxvdyA9IE1hdGgubWF4KDAuNSwgc3RhZ2UudGFyZ2V0QWNjZWwgLSBzdGFnZS5hY2NlbFRvbGVyYW5jZSk7XG4gICAgY29uc3Qgc2xvcGVIaWdoID0gc3RhZ2UudGFyZ2V0QWNjZWwgKyBzdGFnZS5hY2NlbFRvbGVyYW5jZTtcbiAgICBjb25zdCB0Q29ycmlkb3IgPSBNYXRoLm1pbihtYXhUICogMC42NSwgbWF4ViAvIHNsb3BlTG93KTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHRvWCgwKSwgdG9ZKDApKTtcbiAgICBjdHgubGluZVRvKHRvWChNYXRoLm1pbih0Q29ycmlkb3IsIG1heFYgLyBzbG9wZUhpZ2gpKSwgdG9ZKE1hdGgubWluKG1heFYsIHNsb3BlSGlnaCAqIHRDb3JyaWRvcikpKTtcbiAgICBjdHgubGluZVRvKHRvWCh0Q29ycmlkb3IpLCB0b1koTWF0aC5taW4obWF4Viwgc2xvcGVMb3cgKiB0Q29ycmlkb3IpKSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgwLCAyMzAsIDExOCwgMC4wOCknO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBJZGVhbCB0YXJnZXQgc2xvcGUgZGFzaGVkIGxpbmVcbiAgICBjb25zdCB0SWRlYWxFbmQgPSBNYXRoLm1pbihtYXhUICogMC42NSwgbWF4ViAvIHN0YWdlLnRhcmdldEFjY2VsKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgwLCAyMzAsIDExOCwgMC41NSknO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNF0pO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8odG9YKDApLCB0b1koMCkpO1xuICAgIGN0eC5saW5lVG8odG9YKHRJZGVhbEVuZCksIHRvWShzdGFnZS50YXJnZXRBY2NlbCAqIHRJZGVhbEVuZCkpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBXZXQgVGFybWFjOiBQdWxzaW5nIEFtYmVyIFRhcmdldCBCcmFja2V0IG1hcmtpbmcgdGhlIG9wdGltYWwgYnJha2luZyBzdGFydCBwb2ludFxuICAgIGlmIChzdGFnZS53ZXQgJiYgcGxhbi5vcHRpbWFsQnJha2VUaW1lID4gMCAmJiBwbGFuLm9wdGltYWxCcmFrZVRpbWUgPCBtYXhUKSB7XG4gICAgICBjb25zdCBvcHRYID0gdG9YKHBsYW4ub3B0aW1hbEJyYWtlVGltZSk7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNTUgKyAwLjQ1ICogTWF0aC5zaW4obm93TXMgKiAwLjAwNzUpO1xuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgLy8gQnJhY2tldCBnbG93IGJhbmRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDE3OSwgMCwgJHswLjA3ICsgcHVsc2UgKiAwLjA5fSlgO1xuICAgICAgY3R4LmZpbGxSZWN0KG9wdFggLSA5LCBwYWQudG9wLCAxOCwgcGxvdEgpO1xuXG4gICAgICAvLyBQdWxzaW5nIGFtYmVyIHZlcnRpY2FsIGxpbmVcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1NSwgMTc5LCAwLCAkezAuNTUgKyBwdWxzZSAqIDAuNDV9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNF0pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhvcHRYLCBwYWQudG9wKTtcbiAgICAgIGN0eC5saW5lVG8ob3B0WCwgcGFkLnRvcCArIHBsb3RIKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAgIC8vIFRvcCBicmFja2V0IHRpY2tzXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmYjMwMCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ob3B0WCAtIDEwLCBwYWQudG9wICsgNSk7XG4gICAgICBjdHgubGluZVRvKG9wdFggLSAxMCwgcGFkLnRvcCk7XG4gICAgICBjdHgubGluZVRvKG9wdFggKyAxMCwgcGFkLnRvcCk7XG4gICAgICBjdHgubGluZVRvKG9wdFggKyAxMCwgcGFkLnRvcCArIDUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBMYWJlbCBwaWxsXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQsIDE4LCAyOCwgMC45KSc7XG4gICAgICBjdHguZmlsbFJlY3Qob3B0WCAtIDQyLCBwYWQudG9wICsgNiwgODQsIDE1KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmYjMwMCc7XG4gICAgICBjdHguZm9udCA9ICdib2xkIDlweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dChgT1BUIEJSQUtFICR7cGxhbi5vcHRpbWFsQnJha2VUaW1lLnRvRml4ZWQoMSl9c2AsIG9wdFgsIHBhZC50b3AgKyAxMy41KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gVHJhbnNsdWNlbnQgU2hhZGVkIEludGVncmFsIEFyZWEgdW5kZXIgdih0KSB3aXRoIHB1bHNpbmcgbmVvbiBibHVlIGdsb3dcbiAgICBjb25zdCBnbG93UHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihub3dNcyAqIDAuMDA0NSk7XG4gICAgY29uc3Qgc2FtcGxlcyA9IHBsYW4uc2FtcGxlcztcbiAgICBpZiAoc2FtcGxlcy5sZW5ndGggPiAxKSB7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHBhZC50b3AsIDAsIHBhZC50b3AgKyBwbG90SCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgwLCAyMjksIDI1NSwgJHswLjI0ICsgZ2xvd1B1bHNlICogMC4xNH0pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgwLCAxMTAsIDI1NSwgJHswLjA1ICsgZ2xvd1B1bHNlICogMC4wNX0pYCk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8odG9YKDApLCB0b1koMCkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzYW1wbGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGN0eC5saW5lVG8odG9YKHNhbXBsZXNbaV0udCksIHRvWShzYW1wbGVzW2ldLnYpKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGxhc3RTID0gc2FtcGxlc1tzYW1wbGVzLmxlbmd0aCAtIDFdO1xuICAgICAgY3R4LmxpbmVUbyh0b1gobGFzdFMudCksIHRvWSgwKSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIElmIHJ1bm5pbmcgb3IgZmluaXNoZWQsIGhpZ2hsaWdodCBjb3ZlcmVkIGludGVncmFsIGFyZWEgdXAgdG8gcGxheWhlYWRUaW1lXG4gICAgICBpZiAocGxheWhlYWRUaW1lID4gMCkge1xuICAgICAgICBjb25zdCBhY3RpdmVHcmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHBhZC50b3AsIDAsIHBhZC50b3AgKyBwbG90SCk7XG4gICAgICAgIGFjdGl2ZUdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDAsIDIyOSwgMjU1LCAwLjQ4KScpO1xuICAgICAgICBhY3RpdmVHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgwLCAxNDUsIDI1NSwgMC4xNCknKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHRvWCgwKSwgdG9ZKDApKTtcbiAgICAgICAgbGV0IGxhc3REcmF3blQgPSAwO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNhbXBsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoc2FtcGxlc1tpXS50ID4gcGxheWhlYWRUaW1lKSBicmVhaztcbiAgICAgICAgICBjdHgubGluZVRvKHRvWChzYW1wbGVzW2ldLnQpLCB0b1koc2FtcGxlc1tpXS52KSk7XG4gICAgICAgICAgbGFzdERyYXduVCA9IHNhbXBsZXNbaV0udDtcbiAgICAgICAgfVxuICAgICAgICBjdHgubGluZVRvKHRvWChsYXN0RHJhd25UKSwgdG9ZKDApKTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gYWN0aXZlR3JhZDtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFpbiB2KHQpIGN1cnZlIHdpdGggbmVvbiBnbG93XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJyMwMGU1ZmYnO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSA4ICsgZ2xvd1B1bHNlICogNjtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMDBlNWZmJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNhbXBsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3Qgc3ggPSB0b1goc2FtcGxlc1tpXS50KTtcbiAgICAgICAgY29uc3Qgc3kgPSB0b1koc2FtcGxlc1tpXS52KTtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oc3gsIHN5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHN4LCBzeSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIEludGVyYWN0aXZlIFBlYWsgLyBCcmFrZS1TdGFydCBIYW5kbGUgKGRyYWdnYWJsZSBpbiBwbGFubmluZyBtb2RlKVxuICAgIGNvbnN0IHBlYWtTYW1wbGUgPSBzYW1wbGVzLnJlZHVjZSgoYmVzdCwgcykgPT4gKHMudiA+IGJlc3QudiA/IHMgOiBiZXN0KSwgc2FtcGxlc1swXSk7XG4gICAgaWYgKHBlYWtTYW1wbGUpIHtcbiAgICAgIGNvbnN0IHB4ID0gdG9YKHR1bmluZy5icmFrZVRpbWUpO1xuICAgICAgY29uc3QgcHkgPSB0b1kocGVha1NhbXBsZS52KTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAvLyBWZXJ0aWNhbCBicmFrZS1zdGFydCBkcm9wIGxpbmVcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTc5LCAwLCAwLjUpJztcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbMywgM10pO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGN0eC5saW5lVG8ocHgsIHRvWSgwKSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgICAvLyBEcmFnZ2FibGUgbm9kZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIHRoaXMuZHJhZ2dpbmcgPyA4IDogNi41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMwNjBiMTQnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB0aGlzLmludGVyYWN0aXZlID8gJyNmZmIzMDAnIDogJyMwMGU1ZmYnO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBMaXZlIFBsYXloZWFkIEN1cnNvclxuICAgIGlmIChpc1J1bm5pbmcgJiYgcGxheWhlYWRUaW1lID4gMCkge1xuICAgICAgY29uc3QgY3ggPSB0b1gocGxheWhlYWRUaW1lKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCwgcGFkLnRvcCk7XG4gICAgICBjdHgubGluZVRvKGN4LCBwYWQudG9wICsgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBBcmVhIEludGVncmFsIExhYmVsIGluc2lkZSBzaGFkZWQgcmVnaW9uXG4gICAgY29uc3QgZGlzdERpZmYgPSBwbGFuLnRvdGFsRGlzdGFuY2UgLSBzdGFnZS50YXJnZXREaXN0YW5jZTtcbiAgICBjb25zdCBpblBhZCA9IE1hdGguYWJzKGRpc3REaWZmKSA8PSBzdGFnZS5wYWRIYWxmV2lkdGg7XG4gICAgY29uc3QgYXJlYUNvbG9yID0gaW5QYWQgPyAnIzAwZTY3NicgOiBkaXN0RGlmZiA+IDAgPyAnI2ZmM2Q1NycgOiAnI2ZmYjMwMCc7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9ICdib2xkIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGFyZWFDb2xvcjtcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgY29uc3Qgc3RhdHVzVHh0ID0gaW5QYWRcbiAgICAgID8gJ1BBRCBXSU5ET1cgT0snXG4gICAgICA6IGRpc3REaWZmID4gMFxuICAgICAgPyBgT1ZFUlNIT09UICske2Rpc3REaWZmLnRvRml4ZWQoMSl9bWBcbiAgICAgIDogYFNIT1JUICR7ZGlzdERpZmYudG9GaXhlZCgxKX1tYDtcbiAgICBjdHguZmlsbFRleHQoc3RhdHVzVHh0LCBwYWQubGVmdCArIHBsb3RXIC0gNCwgcGFkLnRvcCArIDMpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBBeGVzIGJvcmRlclxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDAsIDIyOSwgMjU1LCAwLjQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBhZC5sZWZ0LCBwYWQudG9wKTtcbiAgICBjdHgubGluZVRvKHBhZC5sZWZ0LCBwYWQudG9wICsgcGxvdEgpO1xuICAgIGN0eC5saW5lVG8ocGFkLmxlZnQgKyBwbG90VywgcGFkLnRvcCArIHBsb3RIKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJKZXJrR3JhcGgoXG4gICAgc3RhZ2U6IFN0YWdlQ29uZmlnLFxuICAgIHBsYW46IFRyYWplY3RvcnlQbGFuLFxuICAgIHBsYXloZWFkVGltZTogbnVtYmVyLFxuICAgIGlzUnVubmluZzogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCB7IHcsIGgsIGRwciB9ID0gdGhpcy5zeW5jQ2FudmFzU2l6ZSh0aGlzLmplcmtDYW52YXMpO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuamVya0N0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZShkcHIsIGRwcik7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyMwODBlMTknO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGNvbnN0IHBhZCA9IHsgbGVmdDogNDYsIHJpZ2h0OiAxOCwgdG9wOiA4LCBib3R0b206IDE0IH07XG4gICAgY29uc3QgcGxvdFcgPSBNYXRoLm1heCg0MCwgdyAtIHBhZC5sZWZ0IC0gcGFkLnJpZ2h0KTtcbiAgICBjb25zdCBwbG90SCA9IE1hdGgubWF4KDI0LCBoIC0gcGFkLnRvcCAtIHBhZC5ib3R0b20pO1xuICAgIGNvbnN0IG1pZFkgPSBwYWQudG9wICsgcGxvdEggKiAwLjU7XG5cbiAgICBjb25zdCBtYXhUID0gc3RhZ2UubWF4R3JhcGhUaW1lO1xuICAgIGNvbnN0IG1heEogPSBNYXRoLm1heCg0NSwgcGxhbi5wZWFrSmVyayAqIDEuMTUpO1xuICAgIGNvbnN0IG1heEEgPSAxNjtcblxuICAgIGNvbnN0IHRvWCA9ICh0OiBudW1iZXIpID0+IHBhZC5sZWZ0ICsgKE1hdGgubWluKHQsIG1heFQpIC8gbWF4VCkgKiBwbG90VztcbiAgICBjb25zdCB0b1lKID0gKGo6IG51bWJlcikgPT4gbWlkWSAtIChNYXRoLm1heCgtbWF4SiwgTWF0aC5taW4obWF4SiwgaikpIC8gbWF4SikgKiAocGxvdEggKiAwLjQ1KTtcbiAgICBjb25zdCB0b1lBID0gKGE6IG51bWJlcikgPT4gbWlkWSAtIChNYXRoLm1heCgtbWF4QSwgTWF0aC5taW4obWF4QSwgYSkpIC8gbWF4QSkgKiAocGxvdEggKiAwLjQyKTtcblxuICAgIC8vIFplcm8gYmFzZWxpbmVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxNDMsIDE2NiwgMTk0LCAwLjM1KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocGFkLmxlZnQsIG1pZFkpO1xuICAgIGN0eC5saW5lVG8ocGFkLmxlZnQgKyBwbG90VywgbWlkWSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gTGVmdCBheGlzIGxhYmVsc1xuICAgIGN0eC5mb250ID0gJzlweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHguZmlsbFN0eWxlID0gJyM3MzhjYTgnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoJytqJywgcGFkLmxlZnQgLSA2LCBwYWQudG9wICsgNik7XG4gICAgY3R4LmZpbGxUZXh0KCcwJywgcGFkLmxlZnQgLSA2LCBtaWRZKTtcbiAgICBjdHguZmlsbFRleHQoJ1x1MjIxMmonLCBwYWQubGVmdCAtIDYsIHBhZC50b3AgKyBwbG90SCAtIDQpO1xuXG4gICAgY29uc3Qgc2FtcGxlcyA9IHBsYW4uc2FtcGxlcztcbiAgICBpZiAoc2FtcGxlcy5sZW5ndGggPiAxKSB7XG4gICAgICAvLyBTZWNvbmRhcnkgbGluZTogQWNjZWxlcmF0aW9uIGEodCkgaW4gc3VidGxlIGN5YW4gZGFzaGVkXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMCwgMjI5LCAyNTUsIDAuNDUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjM7XG4gICAgICBjdHguc2V0TGluZURhc2goWzQsIDNdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2FtcGxlcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBzeCA9IHRvWChzYW1wbGVzW2ldLnQpO1xuICAgICAgICBjb25zdCBzeSA9IHRvWUEoc2FtcGxlc1tpXS5hKTtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oc3gsIHN5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHN4LCBzeSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc2V0TGluZURhc2goW10pO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgLy8gUHJpbWFyeSBkZXJpdmF0aXZlIGxpbmU6IEV4YWN0IEplcmsgZGEvZHQgaW4gdmlicmFudCBtYWdlbnRhLW5lb25cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAnI2Y1MDBiOCc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDY7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmMmFkNCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc2FtcGxlcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBzeCA9IHRvWChzYW1wbGVzW2ldLnQpO1xuICAgICAgICBjb25zdCBzeSA9IHRvWUooc2FtcGxlc1tpXS5qKTtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oc3gsIHN5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHN4LCBzeSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFBsYXloZWFkXG4gICAgaWYgKGlzUnVubmluZyAmJiBwbGF5aGVhZFRpbWUgPiAwKSB7XG4gICAgICBjb25zdCBjeCA9IHRvWChwbGF5aGVhZFRpbWUpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oY3gsIHBhZC50b3ApO1xuICAgICAgY3R4LmxpbmVUbyhjeCwgcGFkLnRvcCArIHBsb3RIKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBMZWdlbmQgdGFnc1xuICAgIGN0eC5mb250ID0gJzlweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmYyYWQ0JztcbiAgICBjdHguZmlsbFRleHQoJ1x1MjUwMSBKRVJLIGRhL2R0JywgcGFkLmxlZnQgKyBwbG90VyAtIDg2LCBwYWQudG9wKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMCwgMjI5LCAyNTUsIDAuNzgpJztcbiAgICBjdHguZmlsbFRleHQoJ1x1MjUwNCBBQ0NFTCBhKHQpJywgcGFkLmxlZnQgKyBwbG90VyAtIDIsIHBhZC50b3ApO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFN0YWdlQ29uZmlnLCBVcGdyYWRlRGVmIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTVEFHRVM6IFN0YWdlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBjb2RlOiAnUlVOIDAxJyxcbiAgICBuYW1lOiAnRFJZIENBTElCUkFUSU9OJyxcbiAgICBzdWJ0aXRsZTogJ01hdGNoIHRoZSArNi4wIG0vc1x1MDBCMiBzbG9wZSBhbmQgYnJha2Ugc28gXHUyMjJCdih0KSBkdCBsYW5kcyBvbiAxODAgbS4nLFxuICAgIHRhcmdldERpc3RhbmNlOiAxODAsXG4gICAgcGFkSGFsZldpZHRoOiAxMixcbiAgICBiYXJyaWVyRGlzdGFuY2U6IDIyNSxcbiAgICB0YXJnZXRBY2NlbDogNi4wLFxuICAgIGFjY2VsVG9sZXJhbmNlOiAxLjAsXG4gICAgYmFzZU1heEJyYWtlOiA4LjAsXG4gICAgd2V0OiBmYWxzZSxcbiAgICBmcmljdGlvbk11bHRpcGxpZXI6IDEuMCxcbiAgICBtYXhHcmFwaFRpbWU6IDE0LFxuICAgIG1heEdyYXBoVmVsOiA1MCxcbiAgICBnb2xkVGltZUxpbWl0OiAxMS41LFxuICAgIGluaXRpYWxUdW5pbmc6IHsgYWNjZWw6IDUuMCwgYnJha2VUaW1lOiA0LjAsIGJyYWtlRGVjZWw6IDYuMCB9LFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgY29kZTogJ1JVTiAwMicsXG4gICAgbmFtZTogJ0hJR0gtU1BFRUQgU1BSSU5UJyxcbiAgICBzdWJ0aXRsZTogJ1N0ZWVwZXIgbGF1bmNoIHNsb3BlICgrOS4wIG0vc1x1MDBCMikuIENvbnRyb2wgdGhlIGxhcmdlciBhcmVhIHVuZGVyIHYodCkuJyxcbiAgICB0YXJnZXREaXN0YW5jZTogMzIwLFxuICAgIHBhZEhhbGZXaWR0aDogMTIsXG4gICAgYmFycmllckRpc3RhbmNlOiAzNzUsXG4gICAgdGFyZ2V0QWNjZWw6IDkuMCxcbiAgICBhY2NlbFRvbGVyYW5jZTogMS4yLFxuICAgIGJhc2VNYXhCcmFrZTogOC41LFxuICAgIHdldDogZmFsc2UsXG4gICAgZnJpY3Rpb25NdWx0aXBsaWVyOiAxLjAsXG4gICAgbWF4R3JhcGhUaW1lOiAxNixcbiAgICBtYXhHcmFwaFZlbDogNzUsXG4gICAgZ29sZFRpbWVMaW1pdDogMTIuMixcbiAgICBpbml0aWFsVHVuaW5nOiB7IGFjY2VsOiA3LjQsIGJyYWtlVGltZTogNC44LCBicmFrZURlY2VsOiA3LjAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIGNvZGU6ICdSVU4gMDMnLFxuICAgIG5hbWU6ICdXRVQgVEFSTUFDJyxcbiAgICBzdWJ0aXRsZTogJ1JhaW4gcmVkdWNlcyBncmlwICgwLjYyXHUwMEQ3KS4gVXNlIHRoZSBwdWxzaW5nIGFtYmVyIG9wdGltYWwgYnJha2UgYnJhY2tldCEnLFxuICAgIHRhcmdldERpc3RhbmNlOiAyNjAsXG4gICAgcGFkSGFsZldpZHRoOiAxMixcbiAgICBiYXJyaWVyRGlzdGFuY2U6IDMxOCxcbiAgICB0YXJnZXRBY2NlbDogNi41LFxuICAgIGFjY2VsVG9sZXJhbmNlOiAxLjAsXG4gICAgYmFzZU1heEJyYWtlOiA4LjUsXG4gICAgd2V0OiB0cnVlLFxuICAgIGZyaWN0aW9uTXVsdGlwbGllcjogMC42MixcbiAgICBtYXhHcmFwaFRpbWU6IDE4LFxuICAgIG1heEdyYXBoVmVsOiA2MCxcbiAgICBnb2xkVGltZUxpbWl0OiAxNS4wLFxuICAgIGluaXRpYWxUdW5pbmc6IHsgYWNjZWw6IDYuNSwgYnJha2VUaW1lOiA2LjQsIGJyYWtlRGVjZWw6IDguNSB9LFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgY29kZTogJ1JVTiAwNCcsXG4gICAgbmFtZTogJ1BSRUNJU0lPTiBTVE9QJyxcbiAgICBzdWJ0aXRsZTogJ05hcnJvdyBcdTAwQjE2IG0gZmluaXNoIHBhZC4gRmluZS10dW5lIHRocm90dGxlIHNsb3BlIGFuZCByZWdlbiBicmFraW5nLicsXG4gICAgdGFyZ2V0RGlzdGFuY2U6IDIyMCxcbiAgICBwYWRIYWxmV2lkdGg6IDYsXG4gICAgYmFycmllckRpc3RhbmNlOiAyNjIsXG4gICAgdGFyZ2V0QWNjZWw6IDguMCxcbiAgICBhY2NlbFRvbGVyYW5jZTogMC44LFxuICAgIGJhc2VNYXhCcmFrZTogOS4wLFxuICAgIHdldDogZmFsc2UsXG4gICAgZnJpY3Rpb25NdWx0aXBsaWVyOiAxLjAsXG4gICAgbWF4R3JhcGhUaW1lOiAxNCxcbiAgICBtYXhHcmFwaFZlbDogNjUsXG4gICAgZ29sZFRpbWVMaW1pdDogMTAuNixcbiAgICBpbml0aWFsVHVuaW5nOiB7IGFjY2VsOiA2LjgsIGJyYWtlVGltZTogNC4yLCBicmFrZURlY2VsOiA3LjYgfSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIGNvZGU6ICdSVU4gMDUnLFxuICAgIG5hbWU6ICdNT05TT09OIERSQUcnLFxuICAgIHN1YnRpdGxlOiAnSGVhdnkgZG93bnBvdXIgKDAuNTVcdTAwRDcgZ3JpcCkuIFJlZ2VuIEJvb3N0IHVwZ3JhZGVzIHNoYXJwZW4gc3RvcHBpbmcgc2xvcGVzLicsXG4gICAgdGFyZ2V0RGlzdGFuY2U6IDM2MCxcbiAgICBwYWRIYWxmV2lkdGg6IDEwLFxuICAgIGJhcnJpZXJEaXN0YW5jZTogNDI1LFxuICAgIHRhcmdldEFjY2VsOiA3LjUsXG4gICAgYWNjZWxUb2xlcmFuY2U6IDEuMCxcbiAgICBiYXNlTWF4QnJha2U6IDkuMCxcbiAgICB3ZXQ6IHRydWUsXG4gICAgZnJpY3Rpb25NdWx0aXBsaWVyOiAwLjU1LFxuICAgIG1heEdyYXBoVGltZTogMjAsXG4gICAgbWF4R3JhcGhWZWw6IDc1LFxuICAgIGdvbGRUaW1lTGltaXQ6IDE2LjIsXG4gICAgaW5pdGlhbFR1bmluZzogeyBhY2NlbDogNy41LCBicmFrZVRpbWU6IDYuOCwgYnJha2VEZWNlbDogOS4wIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBjb2RlOiAnUlVOIDA2JyxcbiAgICBuYW1lOiAnQVBFWCBURUxFTUVUUlkgRklOQUwnLFxuICAgIHN1YnRpdGxlOiAnTWF4LXZlbG9jaXR5IEVWIHNwcmludCBpbnRvIHdldCBicmFraW5nIHpvbmUuIEhpdCArMTAuNSBtL3NcdTAwQjIgJiBzdGljayA0MjAgbS4nLFxuICAgIHRhcmdldERpc3RhbmNlOiA0MjAsXG4gICAgcGFkSGFsZldpZHRoOiA4LFxuICAgIGJhcnJpZXJEaXN0YW5jZTogNDgwLFxuICAgIHRhcmdldEFjY2VsOiAxMC41LFxuICAgIGFjY2VsVG9sZXJhbmNlOiAxLjAsXG4gICAgYmFzZU1heEJyYWtlOiA5LjUsXG4gICAgd2V0OiB0cnVlLFxuICAgIGZyaWN0aW9uTXVsdGlwbGllcjogMC42OCxcbiAgICBtYXhHcmFwaFRpbWU6IDE4LFxuICAgIG1heEdyYXBoVmVsOiA5MCxcbiAgICBnb2xkVGltZUxpbWl0OiAxNC4wLFxuICAgIGluaXRpYWxUdW5pbmc6IHsgYWNjZWw6IDkuMCwgYnJha2VUaW1lOiA1LjUsIGJyYWtlRGVjZWw6IDkuNSB9LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFVQR1JBREVTOiBVcGdyYWRlRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ3JlZ2VuX21rMicsXG4gICAgbmFtZTogJ1JlZ2VuIFRvcnF1ZSBNayBJSScsXG4gICAgZGVzY3JpcHRpb246ICcrMi4wIG0vc1x1MDBCMiBtYXggcmVnZW5lcmF0aXZlIGJyYWtpbmcgc2xvcGUgZm9yIHN0ZWVwZXIgZGVjZWxlcmF0aW9uIGN1cnZlcy4nLFxuICAgIGNvc3Q6IDgwLFxuICAgIHJlZ2VuQm9udXM6IDIuMCxcbiAgICB3ZXRHcmlwQm9udXM6IDAsXG4gICAgamVya1Ntb290aEJvbnVzOiAwLFxuICB9LFxuICB7XG4gICAgaWQ6ICd3ZXRfZ3JpcCcsXG4gICAgbmFtZTogJ1dldC1HcmlwIEludmVydGVyJyxcbiAgICBkZXNjcmlwdGlvbjogJysxNCUgdGlyZSB0cmFjdGlvbiBvbiBXZXQgVGFybWFjIHJhaW4gc3RhZ2VzLCBzaG9ydGVuaW5nIHN0b3BwaW5nIGFyZWEuJyxcbiAgICBjb3N0OiAxMTAsXG4gICAgcmVnZW5Cb251czogMC41LFxuICAgIHdldEdyaXBCb251czogMC4xNCxcbiAgICBqZXJrU21vb3RoQm9udXM6IDAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3JlZ2VuX21rMycsXG4gICAgbmFtZTogJ1JlZ2VuIFRvcnF1ZSBNayBJSUknLFxuICAgIGRlc2NyaXB0aW9uOiAnKzIuNSBtL3NcdTAwQjIgYWRkaXRpb25hbCByZWdlbmVyYXRpdmUgYnJha2luZyB0b3JxdWUgZm9yIGFnZ3Jlc3NpdmUgbGF0ZSBicmFraW5nLicsXG4gICAgY29zdDogMTYwLFxuICAgIHJlZ2VuQm9udXM6IDIuNSxcbiAgICB3ZXRHcmlwQm9udXM6IDAsXG4gICAgamVya1Ntb290aEJvbnVzOiAwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdqZXJrX2RhbXBlbmVyJyxcbiAgICBuYW1lOiAnQWN0aXZlIEplcmsgRGFtcGVuZXInLFxuICAgIGRlc2NyaXB0aW9uOiAnU21vb3RocyBkYS9kdCB0b3JxdWUgdHJhbnNpdGlvbnMgZm9yIGNsZWFuZXIgY3VydmVzICYgKzEwJSBwcmVjaXNpb24gc2NvcmUuJyxcbiAgICBjb3N0OiAxNDAsXG4gICAgcmVnZW5Cb251czogMC41LFxuICAgIHdldEdyaXBCb251czogMCxcbiAgICBqZXJrU21vb3RoQm9udXM6IDAuMSxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRVcGdyYWRlQm9udXNlcyhwdXJjaGFzZWQ6IHN0cmluZ1tdKToge1xuICByZWdlbkJvbnVzOiBudW1iZXI7XG4gIHdldEdyaXBCb251czogbnVtYmVyO1xuICBqZXJrU21vb3RoQm9udXM6IG51bWJlcjtcbn0ge1xuICBsZXQgcmVnZW5Cb251cyA9IDA7XG4gIGxldCB3ZXRHcmlwQm9udXMgPSAwO1xuICBsZXQgamVya1Ntb290aEJvbnVzID0gMDtcbiAgZm9yIChjb25zdCB1cGcgb2YgVVBHUkFERVMpIHtcbiAgICBpZiAocHVyY2hhc2VkLmluY2x1ZGVzKHVwZy5pZCkpIHtcbiAgICAgIHJlZ2VuQm9udXMgKz0gdXBnLnJlZ2VuQm9udXM7XG4gICAgICB3ZXRHcmlwQm9udXMgKz0gdXBnLndldEdyaXBCb251cztcbiAgICAgIGplcmtTbW9vdGhCb251cyArPSB1cGcuamVya1Ntb290aEJvbnVzO1xuICAgIH1cbiAgfVxuICByZXR1cm4geyByZWdlbkJvbnVzLCB3ZXRHcmlwQm9udXMsIGplcmtTbW9vdGhCb251cyB9O1xufVxuIiwgImltcG9ydCB7XG4gIE1lZGFsVGllcixcbiAgUnVuT3V0Y29tZSxcbiAgUnVuU3VtbWFyeSxcbiAgU3RhZ2VDb25maWcsXG4gIFRlbGVtZXRyeVNhbXBsZSxcbiAgVHJhamVjdG9yeVBsYW4sXG4gIFR1bmluZ1BhcmFtcyxcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBnZXRVcGdyYWRlQm9udXNlcyB9IGZyb20gJy4vc3RhZ2VzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGdldEVmZmVjdGl2ZUxpbWl0cyhzdGFnZTogU3RhZ2VDb25maWcsIHB1cmNoYXNlZFVwZ3JhZGVzOiBzdHJpbmdbXSk6IHtcbiAgbWF4QnJha2U6IG51bWJlcjtcbiAgZnJpY3Rpb246IG51bWJlcjtcbiAgcmFtcFRhdTogbnVtYmVyO1xuICBzY29yZU11bHQ6IG51bWJlcjtcbn0ge1xuICBjb25zdCBib251c2VzID0gZ2V0VXBncmFkZUJvbnVzZXMocHVyY2hhc2VkVXBncmFkZXMpO1xuICBjb25zdCBmcmljdGlvbiA9IHN0YWdlLndldFxuICAgID8gTWF0aC5taW4oMC45NSwgc3RhZ2UuZnJpY3Rpb25NdWx0aXBsaWVyICsgYm9udXNlcy53ZXRHcmlwQm9udXMpXG4gICAgOiAxLjA7XG4gIGNvbnN0IG1heEJyYWtlID0gTnVtYmVyKCgoc3RhZ2UuYmFzZU1heEJyYWtlICsgYm9udXNlcy5yZWdlbkJvbnVzKSAqIGZyaWN0aW9uKS50b0ZpeGVkKDIpKTtcbiAgY29uc3QgcmFtcFRhdSA9IGJvbnVzZXMuamVya1Ntb290aEJvbnVzID4gMCA/IDAuMzQgOiAwLjIyO1xuICBjb25zdCBzY29yZU11bHQgPSAxICsgYm9udXNlcy5qZXJrU21vb3RoQm9udXM7XG4gIHJldHVybiB7IG1heEJyYWtlLCBmcmljdGlvbiwgcmFtcFRhdSwgc2NvcmVNdWx0IH07XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgdGhlIG9wdGltYWwgYnJha2luZyBzdGFydCB0aW1lIHRfYiBzbyB0aGF0IHRoZSB0cmlhbmd1bGFyIHYodCkgYXJlYVxuICogeCA9IDAuNSAqIGFfYWNjICogdF9iXjIgKiAoMSArIGFfYWNjIC8gYV9kZWMpIGVxdWFscyBzdGFnZS50YXJnZXREaXN0YW5jZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVPcHRpbWFsQnJha2VUaW1lKFxuICB0YXJnZXREaXN0YW5jZTogbnVtYmVyLFxuICBhY2NlbDogbnVtYmVyLFxuICBlZmZlY3RpdmVCcmFrZURlY2VsOiBudW1iZXJcbik6IG51bWJlciB7XG4gIGNvbnN0IGExID0gTWF0aC5tYXgoMC41LCBhY2NlbCk7XG4gIGNvbnN0IGEyID0gTWF0aC5tYXgoMC41LCBlZmZlY3RpdmVCcmFrZURlY2VsKTtcbiAgY29uc3QgZGVub20gPSAwLjUgKiBhMSAqICgxICsgYTEgLyBhMik7XG4gIHJldHVybiBNYXRoLnNxcnQoTWF0aC5tYXgoMCwgdGFyZ2V0RGlzdGFuY2UpIC8gZGVub20pO1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhIGhpZ2gtcmVzb2x1dGlvbiB2ZWxvY2l0eS10aW1lIHRyYWplY3Rvcnkgd2l0aCBzbW9vdGggZmluaXRlLWplcmtcbiAqIHRyYW5zaXRpb25zIHNvIGJvdGggdih0KSBpbnRlZ3JhbCBhcmVhIGFuZCBkYS9kdCBqZXJrIGRlcml2YXRpdmUgYXJlIHBoeXNpY2FsbHkgZXhhY3QuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzaW11bGF0ZVRyYWplY3RvcnkoXG4gIHN0YWdlOiBTdGFnZUNvbmZpZyxcbiAgdHVuaW5nOiBUdW5pbmdQYXJhbXMsXG4gIHB1cmNoYXNlZFVwZ3JhZGVzOiBzdHJpbmdbXSxcbiAgZHQgPSAwLjAyXG4pOiBUcmFqZWN0b3J5UGxhbiB7XG4gIGNvbnN0IHsgbWF4QnJha2UsIHJhbXBUYXUgfSA9IGdldEVmZmVjdGl2ZUxpbWl0cyhzdGFnZSwgcHVyY2hhc2VkVXBncmFkZXMpO1xuICBjb25zdCBhQWNjZWwgPSBNYXRoLm1heCgxLjAsIHR1bmluZy5hY2NlbCk7XG4gIGNvbnN0IGFCcmFrZSA9IE1hdGgubWluKE1hdGgubWF4KDEuMCwgdHVuaW5nLmJyYWtlRGVjZWwpLCBtYXhCcmFrZSk7XG4gIGNvbnN0IHRCcmFrZSA9IE1hdGgubWF4KDAuNiwgdHVuaW5nLmJyYWtlVGltZSk7XG5cbiAgY29uc3Qgc2FtcGxlczogVGVsZW1ldHJ5U2FtcGxlW10gPSBbXTtcbiAgbGV0IHQgPSAwO1xuICBsZXQgdiA9IDA7XG4gIGxldCBhID0gMDtcbiAgbGV0IHggPSAwO1xuICBsZXQgcGVha1ZlbG9jaXR5ID0gMDtcbiAgbGV0IHBlYWtKZXJrID0gMDtcblxuICBjb25zdCBtYXhUaW1lID0gTWF0aC5tYXgoc3RhZ2UubWF4R3JhcGhUaW1lICogMS42LCB0QnJha2UgKyAoYUFjY2VsICogdEJyYWtlKSAvIGFCcmFrZSArIDMuMCk7XG5cbiAgc2FtcGxlcy5wdXNoKHsgdDogMCwgdjogMCwgYTogMCwgajogMCwgeDogMCwgYnJha2luZzogZmFsc2UgfSk7XG5cbiAgd2hpbGUgKHQgPCBtYXhUaW1lKSB7XG4gICAgY29uc3QgYnJha2luZyA9IHQgPj0gdEJyYWtlO1xuICAgIGNvbnN0IHRhcmdldEEgPSBicmFraW5nID8gLWFCcmFrZSA6IGFBY2NlbDtcblxuICAgIC8vIEZpcnN0LW9yZGVyIHRvcnF1ZSBhY3R1YXRvciByZXNwb25zZSBmb3Igc21vb3RoLCBwaHlzaWNhbGx5IHJlYWxpc3RpYyBqZXJrIGRhL2R0XG4gICAgY29uc3QgcHJldkEgPSBhO1xuICAgIGNvbnN0IHByZXZWID0gdjtcbiAgICBjb25zdCBhbHBoYSA9IE1hdGgubWluKDEsIGR0IC8gcmFtcFRhdSk7XG4gICAgYSA9IHByZXZBICsgKHRhcmdldEEgLSBwcmV2QSkgKiBhbHBoYTtcbiAgICBjb25zdCBqID0gKGEgLSBwcmV2QSkgLyBkdDtcblxuICAgIC8vIFRyYXBlem9pZGFsIHZlbG9jaXR5ICYgZGlzcGxhY2VtZW50IGludGVncmF0aW9uXG4gICAgbGV0IG5leHRWID0gcHJldlYgKyAwLjUgKiAocHJldkEgKyBhKSAqIGR0O1xuICAgIGxldCBzdGVwRHQgPSBkdDtcblxuICAgIGlmIChicmFraW5nICYmIG5leHRWIDw9IDApIHtcbiAgICAgIC8vIEV4YWN0IHplcm8gY3Jvc3NpbmcgZm9yIGNsZWFuIHN0b3BcbiAgICAgIGlmIChwcmV2ViA+IDAgJiYgTWF0aC5hYnMocHJldlYgLSBuZXh0VikgPiAxZS02KSB7XG4gICAgICAgIGNvbnN0IGZyYWMgPSBwcmV2ViAvIChwcmV2ViAtIG5leHRWKTtcbiAgICAgICAgc3RlcER0ID0gZHQgKiBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBmcmFjKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzdGVwRHQgPSAwO1xuICAgICAgfVxuICAgICAgbmV4dFYgPSAwO1xuICAgICAgY29uc3QgZHggPSAwLjUgKiBwcmV2ViAqIHN0ZXBEdDtcbiAgICAgIHggKz0gZHg7XG4gICAgICB0ICs9IHN0ZXBEdDtcbiAgICAgIGNvbnN0IHN0b3BKZXJrID0gLWEgLyBNYXRoLm1heChyYW1wVGF1ICogMC43NSwgMC4xNik7XG4gICAgICBwZWFrSmVyayA9IE1hdGgubWF4KHBlYWtKZXJrLCBNYXRoLmFicyhzdG9wSmVyaykpO1xuICAgICAgc2FtcGxlcy5wdXNoKHsgdCwgdjogMCwgYTogMCwgajogc3RvcEplcmssIHgsIGJyYWtpbmc6IHRydWUgfSk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjb25zdCBkeCA9IDAuNSAqIChwcmV2ViArIG5leHRWKSAqIHN0ZXBEdDtcbiAgICB2ID0gbmV4dFY7XG4gICAgeCArPSBkeDtcbiAgICB0ICs9IHN0ZXBEdDtcblxuICAgIGlmICh2ID4gcGVha1ZlbG9jaXR5KSBwZWFrVmVsb2NpdHkgPSB2O1xuICAgIGlmIChNYXRoLmFicyhqKSA+IHBlYWtKZXJrKSBwZWFrSmVyayA9IE1hdGguYWJzKGopO1xuXG4gICAgc2FtcGxlcy5wdXNoKHsgdCwgdiwgYSwgaiwgeCwgYnJha2luZyB9KTtcbiAgfVxuXG4gIGNvbnN0IG9wdGltYWxCcmFrZVRpbWUgPSBjb21wdXRlT3B0aW1hbEJyYWtlVGltZShzdGFnZS50YXJnZXREaXN0YW5jZSwgYUFjY2VsLCBhQnJha2UpO1xuXG4gIHJldHVybiB7XG4gICAgc2FtcGxlcyxcbiAgICBlZmZlY3RpdmVCcmFrZURlY2VsOiBhQnJha2UsXG4gICAgcGVha1ZlbG9jaXR5LFxuICAgIHN0b3BUaW1lOiB0LFxuICAgIHRvdGFsRGlzdGFuY2U6IHgsXG4gICAgcGVha0plcmssXG4gICAgb3B0aW1hbEJyYWtlVGltZSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhbXBsZVBsYW5BdFRpbWUocGxhbjogVHJhamVjdG9yeVBsYW4sIHQ6IG51bWJlcik6IFRlbGVtZXRyeVNhbXBsZSB7XG4gIGNvbnN0IGFyciA9IHBsYW4uc2FtcGxlcztcbiAgaWYgKGFyci5sZW5ndGggPT09IDApIHtcbiAgICByZXR1cm4geyB0OiAwLCB2OiAwLCBhOiAwLCBqOiAwLCB4OiAwLCBicmFraW5nOiBmYWxzZSB9O1xuICB9XG4gIGlmICh0IDw9IDApIHJldHVybiBhcnJbMF07XG4gIGNvbnN0IGxhc3QgPSBhcnJbYXJyLmxlbmd0aCAtIDFdO1xuICBpZiAodCA+PSBsYXN0LnQpIHJldHVybiBsYXN0O1xuXG4gIC8vIEJpbmFyeSBzZWFyY2ggZm9yIGZhc3QgTyhsb2cgTikgbG9va3VwXG4gIGxldCBsbyA9IDA7XG4gIGxldCBoaSA9IGFyci5sZW5ndGggLSAxO1xuICB3aGlsZSAobG8gKyAxIDwgaGkpIHtcbiAgICBjb25zdCBtaWQgPSAobG8gKyBoaSkgPj4gMTtcbiAgICBpZiAoYXJyW21pZF0udCA8PSB0KSBsbyA9IG1pZDtcbiAgICBlbHNlIGhpID0gbWlkO1xuICB9XG4gIGNvbnN0IHMwID0gYXJyW2xvXTtcbiAgY29uc3QgczEgPSBhcnJbaGldO1xuICBjb25zdCBzcGFuID0gTWF0aC5tYXgoMWUtNiwgczEudCAtIHMwLnQpO1xuICBjb25zdCBmID0gKHQgLSBzMC50KSAvIHNwYW47XG4gIHJldHVybiB7XG4gICAgdCxcbiAgICB2OiBzMC52ICsgKHMxLnYgLSBzMC52KSAqIGYsXG4gICAgYTogczAuYSArIChzMS5hIC0gczAuYSkgKiBmLFxuICAgIGo6IHMwLmogKyAoczEuaiAtIHMwLmopICogZixcbiAgICB4OiBzMC54ICsgKHMxLnggLSBzMC54KSAqIGYsXG4gICAgYnJha2luZzogZiA8IDAuNSA/IHMwLmJyYWtpbmcgOiBzMS5icmFraW5nLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVSdW4oXG4gIHN0YWdlOiBTdGFnZUNvbmZpZyxcbiAgdHVuaW5nOiBUdW5pbmdQYXJhbXMsXG4gIHBsYW46IFRyYWplY3RvcnlQbGFuLFxuICBwdXJjaGFzZWRVcGdyYWRlczogc3RyaW5nW10sXG4gIGltcGFjdGVkQmFycmllcjogYm9vbGVhbixcbiAgZmluYWxEaXN0T3ZlcnJpZGU/OiBudW1iZXJcbik6IFJ1blN1bW1hcnkge1xuICBjb25zdCB7IHNjb3JlTXVsdCB9ID0gZ2V0RWZmZWN0aXZlTGltaXRzKHN0YWdlLCBwdXJjaGFzZWRVcGdyYWRlcyk7XG4gIGNvbnN0IGZpbmFsRGlzdGFuY2UgPSBmaW5hbERpc3RPdmVycmlkZSA/PyBwbGFuLnRvdGFsRGlzdGFuY2U7XG4gIGNvbnN0IGRpc3RhbmNlRXJyb3IgPSBmaW5hbERpc3RhbmNlIC0gc3RhZ2UudGFyZ2V0RGlzdGFuY2U7XG4gIGNvbnN0IGFic0VyciA9IE1hdGguYWJzKGRpc3RhbmNlRXJyb3IpO1xuICBjb25zdCBzbG9wZUVycm9yID0gdHVuaW5nLmFjY2VsIC0gc3RhZ2UudGFyZ2V0QWNjZWw7XG4gIGNvbnN0IGFic1Nsb3BlRXJyID0gTWF0aC5hYnMoc2xvcGVFcnJvcik7XG5cbiAgbGV0IG91dGNvbWU6IFJ1bk91dGNvbWUgPSAnY2xlYW5fc3RvcCc7XG4gIGlmIChpbXBhY3RlZEJhcnJpZXIgfHwgZmluYWxEaXN0YW5jZSA+IHN0YWdlLnRhcmdldERpc3RhbmNlICsgc3RhZ2UucGFkSGFsZldpZHRoKSB7XG4gICAgb3V0Y29tZSA9ICdvdmVyc2hvb3QnO1xuICB9IGVsc2UgaWYgKGZpbmFsRGlzdGFuY2UgPCBzdGFnZS50YXJnZXREaXN0YW5jZSAtIHN0YWdlLnBhZEhhbGZXaWR0aCkge1xuICAgIG91dGNvbWUgPSAndW5kZXJzaG9vdCc7XG4gIH1cblxuICBsZXQgbWVkYWw6IE1lZGFsVGllciA9ICdOT05FJztcbiAgbGV0IHNjb3JlID0gMDtcbiAgbGV0IHRlbGVtZXRyeURhdGFFYXJuZWQgPSAwO1xuICBsZXQgbm90ZSA9ICcnO1xuXG4gIGlmIChvdXRjb21lID09PSAnb3ZlcnNob290Jykge1xuICAgIG5vdGUgPSBpbXBhY3RlZEJhcnJpZXJcbiAgICAgID8gYEV4Y2VzcyBpbnRlZ3JhbCBhcmVhICgrJHtkaXN0YW5jZUVycm9yLnRvRml4ZWQoMSl9IG0pIHNlbnQgdGhlIGRyYWdzdGVyIGludG8gdGhlIGZvYW0gYmFycmllciEgQnJha2UgZWFybGllciBvciBpbmNyZWFzZSBSZWdlbiBCcmFrZS5gXG4gICAgICA6IGBCcmFrZWQgdG9vIGxhdGVcdTIwMTRhcmVhIHVuZGVyIHYodCkgZXhjZWVkZWQgdGhlIGZpbmlzaCBwYWQgYnkgKyR7ZGlzdGFuY2VFcnJvci50b0ZpeGVkKDEpfSBtLmA7XG4gICAgdGVsZW1ldHJ5RGF0YUVhcm5lZCA9IDEwO1xuICB9IGVsc2UgaWYgKG91dGNvbWUgPT09ICd1bmRlcnNob290Jykge1xuICAgIG5vdGUgPSBgU3RvcHBlZCAke01hdGguYWJzKGRpc3RhbmNlRXJyb3IpLnRvRml4ZWQoMSl9IG0gc2hvcnQgb2YgdGhlIGZpbmlzaCBwYWQuIEV4dGVuZCB5b3VyIGJyYWtlIHBvaW50IHRfYiB0byBhZGQgZGlzcGxhY2VtZW50IGFyZWEuYDtcbiAgICB0ZWxlbWV0cnlEYXRhRWFybmVkID0gMTA7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgZGlzdFByZWNpc2lvbiA9IE1hdGgubWF4KDAsIDEgLSBhYnNFcnIgLyBzdGFnZS5wYWRIYWxmV2lkdGgpO1xuICAgIGNvbnN0IHNsb3BlUHJlY2lzaW9uID0gTWF0aC5tYXgoMCwgMSAtIGFic1Nsb3BlRXJyIC8gKHN0YWdlLmFjY2VsVG9sZXJhbmNlICogMikpO1xuICAgIGNvbnN0IHNwZWVkQm9udXMgPSBwbGFuLnN0b3BUaW1lIDw9IHN0YWdlLmdvbGRUaW1lTGltaXQgPyAxIDogMC43NTtcblxuICAgIGNvbnN0IHJhd1Njb3JlID0gKDUwMCAqIGRpc3RQcmVjaXNpb24gKyAzNTAgKiBzbG9wZVByZWNpc2lvbiArIDE1MCAqIHNwZWVkQm9udXMpICogc2NvcmVNdWx0O1xuICAgIHNjb3JlID0gTWF0aC5yb3VuZChyYXdTY29yZSk7XG5cbiAgICBpZiAoYWJzRXJyIDw9IHN0YWdlLnBhZEhhbGZXaWR0aCAqIDAuMzggJiYgYWJzU2xvcGVFcnIgPD0gc3RhZ2UuYWNjZWxUb2xlcmFuY2UgJiYgcGxhbi5zdG9wVGltZSA8PSBzdGFnZS5nb2xkVGltZUxpbWl0ICsgMS4wKSB7XG4gICAgICBtZWRhbCA9ICdHT0xEJztcbiAgICAgIHRlbGVtZXRyeURhdGFFYXJuZWQgPSAxMjA7XG4gICAgICBub3RlID0gYFByZWNpc2lvbiBHb2xkISBBcmVhIFx1MjIyQnYodCkgZHQgaGl0ICR7ZmluYWxEaXN0YW5jZS50b0ZpeGVkKDEpfSBtIHdpdGggdGFyZ2V0IHNsb3BlIG1hc3RlcnkuYDtcbiAgICB9IGVsc2UgaWYgKGFic0VyciA8PSBzdGFnZS5wYWRIYWxmV2lkdGggKiAwLjcyICYmIGFic1Nsb3BlRXJyIDw9IHN0YWdlLmFjY2VsVG9sZXJhbmNlICogMS42KSB7XG4gICAgICBtZWRhbCA9ICdTSUxWRVInO1xuICAgICAgdGVsZW1ldHJ5RGF0YUVhcm5lZCA9IDc1O1xuICAgICAgbm90ZSA9IGBDbGVhbiBTaWx2ZXIgc3RvcCBvbiB0aGUgcGFkISBUaWdodGVuIHlvdXIgYWNjZWxlcmF0aW9uIHNsb3BlIHRvd2FyZCArJHtzdGFnZS50YXJnZXRBY2NlbC50b0ZpeGVkKDEpfSBtL3NcdTAwQjIgZm9yIEdvbGQuYDtcbiAgICB9IGVsc2Uge1xuICAgICAgbWVkYWwgPSAnQlJPTlpFJztcbiAgICAgIHRlbGVtZXRyeURhdGFFYXJuZWQgPSA0NTtcbiAgICAgIG5vdGUgPSBgQnJvbnplIFBhZCBMb2NrISBTdG9wcGVkIHNhZmVseSBvbiB0aGUgcGFkXHUyMDE0cmVmaW5lIHNsb3BlICgrJHtzdGFnZS50YXJnZXRBY2NlbC50b0ZpeGVkKDEpfSBtL3NcdTAwQjIpIGFuZCBjZW50ZXIgZGlzdGFuY2UgZm9yIGhpZ2hlciBtZWRhbHMuYDtcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIG91dGNvbWUsXG4gICAgbWVkYWwsXG4gICAgZmluYWxEaXN0YW5jZSxcbiAgICBkaXN0YW5jZUVycm9yLFxuICAgIGFjY2VsU2xvcGU6IHR1bmluZy5hY2NlbCxcbiAgICBzbG9wZUVycm9yLFxuICAgIHN0b3BUaW1lOiBwbGFuLnN0b3BUaW1lLFxuICAgIHBlYWtWZWxvY2l0eTogcGxhbi5wZWFrVmVsb2NpdHksXG4gICAgcGVha0plcms6IHBsYW4ucGVha0plcmssXG4gICAgc2NvcmUsXG4gICAgdGVsZW1ldHJ5RGF0YUVhcm5lZCxcbiAgICBub3RlLFxuICB9O1xufVxuIiwgImltcG9ydCB7IE1lZGFsVGllciwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAndnNjX3NhdmVfdjEnO1xuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdGVsZW1ldHJ5RGF0YTogMCxcbiAgdG90YWxTY29yZTogMCxcbiAgdW5sb2NrZWRTdGFnZTogMSxcbiAgc3RhZ2VNZWRhbHM6IHt9LFxuICBwdXJjaGFzZWRVcGdyYWRlczogW10sXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIHNhbml0aXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgY29uc3QgbWVkYWxzOiBSZWNvcmQ8bnVtYmVyLCBNZWRhbFRpZXI+ID0ge307XG4gIGlmIChvYmouc3RhZ2VNZWRhbHMgJiYgdHlwZW9mIG9iai5zdGFnZU1lZGFscyA9PT0gJ29iamVjdCcpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhvYmouc3RhZ2VNZWRhbHMgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBjb25zdCBpZCA9IE51bWJlcihrKTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUoaWQpICYmICh2ID09PSAnR09MRCcgfHwgdiA9PT0gJ1NJTFZFUicgfHwgdiA9PT0gJ0JST05aRScgfHwgdiA9PT0gJ05PTkUnKSkge1xuICAgICAgICBtZWRhbHNbaWRdID0gdjtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHRlbGVtZXRyeURhdGE6IE51bWJlci5pc0Zpbml0ZShvYmoudGVsZW1ldHJ5RGF0YSkgPyBNYXRoLm1heCgwLCBOdW1iZXIob2JqLnRlbGVtZXRyeURhdGEpKSA6IDAsXG4gICAgdG90YWxTY29yZTogTnVtYmVyLmlzRmluaXRlKG9iai50b3RhbFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihvYmoudG90YWxTY29yZSkpIDogMCxcbiAgICB1bmxvY2tlZFN0YWdlOiBOdW1iZXIuaXNGaW5pdGUob2JqLnVubG9ja2VkU3RhZ2UpXG4gICAgICA/IE1hdGgubWF4KDEsIE1hdGgubWluKDYsIE1hdGguZmxvb3IoTnVtYmVyKG9iai51bmxvY2tlZFN0YWdlKSkpKVxuICAgICAgOiAxLFxuICAgIHN0YWdlTWVkYWxzOiBtZWRhbHMsXG4gICAgcHVyY2hhc2VkVXBncmFkZXM6IEFycmF5LmlzQXJyYXkob2JqLnB1cmNoYXNlZFVwZ3JhZGVzKVxuICAgICAgPyBvYmoucHVyY2hhc2VkVXBncmFkZXMuZmlsdGVyKCh4KTogeCBpcyBzdHJpbmcgPT4gdHlwZW9mIHggPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXSxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0PHVua25vd24+KFNBVkVfS0VZLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgODAwKSksXG4gICAgICBdKTtcbiAgICAgIHJldHVybiBzYW5pdGl6ZVNhdmUocmF3KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICB9XG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHJhd1N0ciA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTQVZFX0tFWSk7XG4gICAgaWYgKHJhd1N0cikgcmV0dXJuIHNhbml0aXplU2F2ZShKU09OLnBhcnNlKHJhd1N0cikpO1xuICB9IGNhdGNoIHtcbiAgICBjb25zdCBtZW0gPSBtZW1vcnlGYWxsYmFjay5nZXQoU0FWRV9LRVkpO1xuICAgIGlmIChtZW0pIHJldHVybiBzYW5pdGl6ZVNhdmUoSlNPTi5wYXJzZShtZW0pKTtcbiAgfVxuICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoZGF0YTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KFNBVkVfS0VZLCBkYXRhKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGZhbGwgdGhyb3VnaFxuICAgIH1cbiAgfVxuICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkoZGF0YSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNBVkVfS0VZLCBzZXJpYWxpemVkKTtcbiAgfSBjYXRjaCB7XG4gICAgbWVtb3J5RmFsbGJhY2suc2V0KFNBVkVfS0VZLCBzZXJpYWxpemVkKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgICAoKSA9PiAoe1xuICAgICAgICAgIFtTQVZFX0tFWV06IGdldFNuYXBzaG90KCksXG4gICAgICAgICAgaGlnaF9zY29yZTogZ2V0U25hcHNob3QoKS50b3RhbFNjb3JlLFxuICAgICAgICB9KSxcbiAgICAgICAgeyBpbnRlcnZhbE1zOiAxMDAwMCB9XG4gICAgICApO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuICgpID0+IHt9O1xuICAgIH1cbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU3RhZ2VDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBJWEVMU19QRVJfTUVURVIgPSAxNDtcbmNvbnN0IFNUQVJUX0xJTkVfWCA9IDIxMDtcblxuaW50ZXJmYWNlIFJhaW5Ecm9wIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGxlbjogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUGFydGljbGVEb3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFRyYWNrU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNreVRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSB0YXJtYWNUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgdHJhY2tNYXJraW5ncyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJhaW5HcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkcmFnc3RlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiYXJyaWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRpc3RhbmNlTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgcGFkTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiYXJyaWVyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGN1cnJlbnRTdGFnZTogU3RhZ2VDb25maWcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjYXJNZXRlcnMgPSAwO1xuICBwcml2YXRlIGNhclZlbG9jaXR5ID0gMDtcbiAgcHJpdmF0ZSBjYXJBY2NlbCA9IDA7XG4gIHByaXZhdGUgaXNXZXQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiYXJyaWVyQ3Jhc2hlZCA9IGZhbHNlO1xuICBwcml2YXRlIGNhbWVyYVNjcm9sbE1ldGVycyA9IDA7XG5cbiAgcHJpdmF0ZSByYWluRHJvcHM6IFJhaW5Ecm9wW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFBhcnRpY2xlRG90W10gPSBbXTtcbiAgcHJpdmF0ZSBvblJlYWR5Q2FsbGJhY2s/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKG9uUmVhZHk/OiAoKSA9PiB2b2lkKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUcmFja1NjZW5lJyB9KTtcbiAgICB0aGlzLm9uUmVhZHlDYWxsYmFjayA9IG9uUmVhZHk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX3RyYWNrX3NreScsICdhc3NldHMvYmFja2dyb3VuZHMvYmdfdHJhY2tfc2t5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfdGFybWFjJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9iZ190YXJtYWMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdldl9kcmFnc3RlcicsICdhc3NldHMvc3ByaXRlcy9ldl9kcmFnc3Rlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZvYW1fYmFycmllcicsICdhc3NldHMvc3ByaXRlcy9mb2FtX2JhcnJpZXIucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZGlzdGFuY2VMYWJlbHMgPSBbXTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMucmFpbkRyb3BzID0gW107XG4gICAgdGhpcy5iYXJyaWVyQ3Jhc2hlZCA9IGZhbHNlO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gU2t5ICYgVGFybWFjIFRpbGVTcHJpdGVzICh2aWV3cG9ydC1sb2NrZWQsIHNjcm9sbGVkIHZpYSB0aWxlUG9zaXRpb25YKVxuICAgIHRoaXMuc2t5VGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgdywgTWF0aC5mbG9vcihoICogMC42OCksICdiZ190cmFja19za3knKS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy50YXJtYWNUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCBNYXRoLmZsb29yKGggKiAwLjYyKSwgdywgTWF0aC5jZWlsKGggKiAwLjM4KSwgJ2JnX3Rhcm1hYycpLnNldE9yaWdpbigwLCAwKTtcblxuICAgIC8vIFRyYWNrIG1hcmtpbmdzIChmaW5pc2ggcGFkLCBkaXN0YW5jZSB0aWNrcywgc3RhcnQgbGluZSlcbiAgICB0aGlzLnRyYWNrTWFya2luZ3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudHJhY2tNYXJraW5ncy5zZXREZXB0aCg0KTtcblxuICAgIC8vIEZvYW0gY3Jhc2ggYmFycmllciBzcHJpdGVcbiAgICB0aGlzLmJhcnJpZXIgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZm9hbV9iYXJyaWVyJykuc2V0T3JpZ2luKDAuNSwgMSk7XG4gICAgdGhpcy5iYXJyaWVyLnNldERlcHRoKDYpO1xuXG4gICAgLy8gU3RyZWFtbGluZWQgRVYgRHJhZ3N0ZXIgc3ByaXRlIChib3R0b20tY2VudGVyIGFsaWduZWQgdG8gdGFybWFjKVxuICAgIHRoaXMuZHJhZ3N0ZXIgPSB0aGlzLmFkZC5pbWFnZShTVEFSVF9MSU5FX1gsIDAsICdldl9kcmFnc3RlcicpLnNldE9yaWdpbigwLjUsIDAuOTQpO1xuICAgIHRoaXMuZHJhZ3N0ZXIuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyBQYXJ0aWNsZSAvIHJlZ2VuIGdsb3cgLyBza2lkIGdyYXBoaWNzXG4gICAgdGhpcy5meEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmZ4R3JhcGhpY3Muc2V0RGVwdGgoOSk7XG5cbiAgICAvLyBSYWluIG92ZXJsYXkgZ3JhcGhpY3MgKFdldCBUYXJtYWMpXG4gICAgdGhpcy5yYWluR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucmFpbkdyYXBoaWNzLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMucGFkTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0ZJTklTSCBQQUQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzAwZTY3NicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNiwgMTEsIDIwLCAwLjg1KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuYmFycmllckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdGT0FNIEJBUlJJRVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmY2ZTQwJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg2LCAxMSwgMjAsIDAuODUpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5pbml0UmFpbkRyb3BzKHcsIGgpO1xuICAgIHRoaXMuYXBwbHlMYXlvdXQodywgaCk7XG5cbiAgICBjb25zdCBoYW5kbGVSZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBoYW5kbGVSZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIGhhbmRsZVJlc2l6ZSk7XG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5jdXJyZW50U3RhZ2UpIHtcbiAgICAgIHRoaXMuY29uZmlndXJlU3RhZ2UodGhpcy5jdXJyZW50U3RhZ2UpO1xuICAgIH1cblxuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrPy4oKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFJhaW5Ecm9wcyh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmFpbkRyb3BzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA5NTsgaSsrKSB7XG4gICAgICB0aGlzLnJhaW5Ecm9wcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqICh3ICsgMTYwKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIGgsXG4gICAgICAgIGxlbjogMTIgKyBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICAgIHNwZWVkOiA0NDAgKyBNYXRoLnJhbmRvbSgpICogMjYwLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRSb2FkWSgpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLmZsb29yKHRoaXMuc2NhbGUuaGVpZ2h0ICogMC44Mik7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNreVRpbGUgfHwgIXRoaXMudGFybWFjVGlsZSkgcmV0dXJuO1xuICAgIGNvbnN0IHNreUggPSBNYXRoLmZsb29yKGggKiAwLjY4KTtcbiAgICBjb25zdCB0YXJtYWNUb3AgPSBNYXRoLmZsb29yKGggKiAwLjYyKTtcbiAgICBjb25zdCB0YXJtYWNIID0gTWF0aC5tYXgoNDAsIGggLSB0YXJtYWNUb3ApO1xuXG4gICAgdGhpcy5za3lUaWxlLnNldFBvc2l0aW9uKDAsIDApLnNldFNpemUodywgc2t5SCk7XG4gICAgY29uc3Qgc2t5U2NhbGUgPSBza3lIIC8gMTAyNDtcbiAgICB0aGlzLnNreVRpbGUuc2V0VGlsZVNjYWxlKHNreVNjYWxlLCBza3lTY2FsZSk7XG5cbiAgICB0aGlzLnRhcm1hY1RpbGUuc2V0UG9zaXRpb24oMCwgdGFybWFjVG9wKS5zZXRTaXplKHcsIHRhcm1hY0gpO1xuICAgIGNvbnN0IHRhcm1hY1NjYWxlID0gdGFybWFjSCAvIDEwMjQ7XG4gICAgdGhpcy50YXJtYWNUaWxlLnNldFRpbGVTY2FsZShNYXRoLm1heCgwLjI1LCB0YXJtYWNTY2FsZSAqIDEuNCksIHRhcm1hY1NjYWxlKTtcblxuICAgIGNvbnN0IGNhclNjYWxlID0gTWF0aC5tYXgoMC4yMiwgTWF0aC5taW4oMC40MiwgKGggKiAwLjM0KSAvIDEzMCkpO1xuICAgIHRoaXMuZHJhZ3N0ZXIuc2V0U2NhbGUoY2FyU2NhbGUpO1xuXG4gICAgY29uc3QgYmFycmllclNjYWxlID0gTWF0aC5tYXgoMC4yNCwgTWF0aC5taW4oMC40NiwgKGggKiAwLjMyKSAvIDIyMCkpO1xuICAgIHRoaXMuYmFycmllci5zZXRTY2FsZShiYXJyaWVyU2NhbGUpO1xuXG4gICAgdGhpcy5pbml0UmFpbkRyb3BzKHcsIGgpO1xuICAgIHRoaXMucmVkcmF3VHJhY2tXb3JsZCgpO1xuICB9XG5cbiAgcHVibGljIGNvbmZpZ3VyZVN0YWdlKHN0YWdlOiBTdGFnZUNvbmZpZyk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFN0YWdlID0gc3RhZ2U7XG4gICAgdGhpcy5pc1dldCA9IHN0YWdlLndldDtcbiAgICB0aGlzLmNhck1ldGVycyA9IDA7XG4gICAgdGhpcy5jYXJWZWxvY2l0eSA9IDA7XG4gICAgdGhpcy5jYXJBY2NlbCA9IDA7XG4gICAgdGhpcy5jYW1lcmFTY3JvbGxNZXRlcnMgPSAwO1xuICAgIHRoaXMuYmFycmllckNyYXNoZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuXG4gICAgaWYgKCF0aGlzLnNjZW5lIHx8ICF0aGlzLnN5cy5pc0FjdGl2ZSgpKSByZXR1cm47XG5cbiAgICAvLyBSZWJ1aWxkIGRpc3RhbmNlIG1hcmtlcnNcbiAgICBmb3IgKGNvbnN0IGxibCBvZiB0aGlzLmRpc3RhbmNlTGFiZWxzKSBsYmwuZGVzdHJveSgpO1xuICAgIHRoaXMuZGlzdGFuY2VMYWJlbHMgPSBbXTtcblxuICAgIGNvbnN0IG1heE1ldGVycyA9IHN0YWdlLmJhcnJpZXJEaXN0YW5jZSArIDgwO1xuICAgIGZvciAobGV0IG0gPSAwOyBtIDw9IG1heE1ldGVyczsgbSArPSA1MCkge1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYCR7bX1tYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzhmYTZjMicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgICAuc2V0RGVwdGgoNSk7XG4gICAgICBsYmwuc2V0RGF0YSgnbWV0ZXJzJywgbSk7XG4gICAgICB0aGlzLmRpc3RhbmNlTGFiZWxzLnB1c2gobGJsKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5iYXJyaWVyKSB7XG4gICAgICB0aGlzLmJhcnJpZXIuc2V0QW5nbGUoMCkuc2V0QWxwaGEoMSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWRyYXdUcmFja1dvcmxkKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VGVsZW1ldHJ5KG1ldGVyczogbnVtYmVyLCB2ZWxvY2l0eTogbnVtYmVyLCBhY2NlbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jYXJNZXRlcnMgPSBtZXRlcnM7XG4gICAgdGhpcy5jYXJWZWxvY2l0eSA9IHZlbG9jaXR5O1xuICAgIHRoaXMuY2FyQWNjZWwgPSBhY2NlbDtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQmFycmllckltcGFjdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iYXJyaWVyQ3Jhc2hlZCkgcmV0dXJuO1xuICAgIHRoaXMuYmFycmllckNyYXNoZWQgPSB0cnVlO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDI2MCwgMC4wMTIpO1xuXG4gICAgY29uc3Qgcm9hZFkgPSB0aGlzLmdldFJvYWRZKCk7XG4gICAgY29uc3QgYmFycmllclNjcmVlblggPSB0aGlzLm1ldGVyc1RvU2NyZWVuWCh0aGlzLmN1cnJlbnRTdGFnZT8uYmFycmllckRpc3RhbmNlID8/IDIyMCk7XG5cbiAgICAvLyBCdXJzdCBvZiBzYWZldHkgb3JhbmdlICYgd2hpdGUgZm9hbSBjaHVua3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDMyOyBpKyspIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBiYXJyaWVyU2NyZWVuWCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE4LFxuICAgICAgICB5OiByb2FkWSAtIDEyIC0gTWF0aC5yYW5kb20oKSAqIDQ4LFxuICAgICAgICB2eDogOTAgKyBNYXRoLnJhbmRvbSgpICogMjYwLFxuICAgICAgICB2eTogLTgwIC0gTWF0aC5yYW5kb20oKSAqIDI0MCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC43ICsgTWF0aC5yYW5kb20oKSAqIDAuNjUsXG4gICAgICAgIHNpemU6IDQgKyBNYXRoLnJhbmRvbSgpICogNixcbiAgICAgICAgY29sb3I6IGkgJSAyID09PSAwID8gMHhmZjZkMDAgOiAweGZmZmZmZixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmJhcnJpZXIpIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuYmFycmllcixcbiAgICAgICAgYW5nbGU6IDI2LFxuICAgICAgICB4OiB0aGlzLmJhcnJpZXIueCArIDIyLFxuICAgICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG1ldGVyc1RvU2NyZWVuWChtZXRlcnM6IG51bWJlcik6IG51bWJlciB7XG4gICAgcmV0dXJuIFNUQVJUX0xJTkVfWCArIChtZXRlcnMgLSB0aGlzLmNhbWVyYVNjcm9sbE1ldGVycykgKiBQSVhFTFNfUEVSX01FVEVSO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdUcmFja1dvcmxkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50U3RhZ2UgfHwgIXRoaXMudHJhY2tNYXJraW5ncykgcmV0dXJuO1xuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5jdXJyZW50U3RhZ2U7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IHJvYWRZID0gdGhpcy5nZXRSb2FkWSgpO1xuICAgIGNvbnN0IHRhcm1hY1RvcCA9IE1hdGguZmxvb3IoaCAqIDAuNjIpO1xuXG4gICAgLy8gU21vb3RoIGNhbWVyYSB0cmFja2luZzoga2VlcCBkcmFnc3RlciBhcm91bmQgfjI0JSBvZiB2aWV3cG9ydCB3aWR0aCBvbmNlIG1vdmluZ1xuICAgIGNvbnN0IHRhcmdldFNjcm9sbCA9IE1hdGgubWF4KDAsIHRoaXMuY2FyTWV0ZXJzIC0gKHcgKiAwLjIyKSAvIFBJWEVMU19QRVJfTUVURVIpO1xuICAgIHRoaXMuY2FtZXJhU2Nyb2xsTWV0ZXJzICs9ICh0YXJnZXRTY3JvbGwgLSB0aGlzLmNhbWVyYVNjcm9sbE1ldGVycykgKiAwLjE2O1xuXG4gICAgLy8gUGFyYWxsYXggc2Nyb2xsaW5nXG4gICAgdGhpcy5za3lUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLmNhbWVyYVNjcm9sbE1ldGVycyAqIDIuMjtcbiAgICB0aGlzLnRhcm1hY1RpbGUudGlsZVBvc2l0aW9uWCA9IHRoaXMuY2FtZXJhU2Nyb2xsTWV0ZXJzICogUElYRUxTX1BFUl9NRVRFUjtcblxuICAgIGNvbnN0IGcgPSB0aGlzLnRyYWNrTWFya2luZ3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gV2V0IHRhcm1hYyBzaGVlbiB0aW50XG4gICAgaWYgKHRoaXMuaXNXZXQpIHtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MDBhOGZmLCAwLjA4KTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgdGFybWFjVG9wLCB3LCBoIC0gdGFybWFjVG9wKTtcbiAgICB9XG5cbiAgICAvLyBTdGFydCBsaW5lXG4gICAgY29uc3Qgc3RhcnRYID0gdGhpcy5tZXRlcnNUb1NjcmVlblgoMCk7XG4gICAgaWYgKHN0YXJ0WCA+IC0yMCAmJiBzdGFydFggPCB3ICsgMjApIHtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4MDBlNWZmLCAwLjkpO1xuICAgICAgZy5saW5lQmV0d2VlbihzdGFydFgsIHRhcm1hY1RvcCArIDQsIHN0YXJ0WCwgaCAtIDYpO1xuICAgIH1cblxuICAgIC8vIERpc3RhbmNlIHRpY2tzIGV2ZXJ5IDI1bVxuICAgIGNvbnN0IG1heE0gPSBzdGFnZS5iYXJyaWVyRGlzdGFuY2UgKyA4MDtcbiAgICBmb3IgKGxldCBtID0gMDsgbSA8PSBtYXhNOyBtICs9IDI1KSB7XG4gICAgICBjb25zdCBzeCA9IHRoaXMubWV0ZXJzVG9TY3JlZW5YKG0pO1xuICAgICAgaWYgKHN4IDwgLTIwIHx8IHN4ID4gdyArIDIwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IG1ham9yID0gbSAlIDUwID09PSAwO1xuICAgICAgZy5saW5lU3R5bGUobWFqb3IgPyAyIDogMSwgMHg1Yzc3OTQsIG1ham9yID8gMC41NSA6IDAuMjUpO1xuICAgICAgZy5saW5lQmV0d2VlbihzeCwgcm9hZFkgKyA4LCBzeCwgcm9hZFkgKyAobWFqb3IgPyAyMCA6IDE0KSk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBsYmwgb2YgdGhpcy5kaXN0YW5jZUxhYmVscykge1xuICAgICAgY29uc3QgbSA9IGxibC5nZXREYXRhKCdtZXRlcnMnKSBhcyBudW1iZXI7XG4gICAgICBjb25zdCBzeCA9IHRoaXMubWV0ZXJzVG9TY3JlZW5YKG0pO1xuICAgICAgbGJsLnNldFBvc2l0aW9uKHN4LCByb2FkWSArIDIxKTtcbiAgICAgIGxibC5zZXRWaXNpYmxlKHN4ID4gLTMwICYmIHN4IDwgdyArIDMwKTtcbiAgICB9XG5cbiAgICAvLyBGaW5pc2ggUGFkIGlsbHVtaW5hdGVkIHpvbmVcbiAgICBjb25zdCBwYWRTdGFydCA9IHRoaXMubWV0ZXJzVG9TY3JlZW5YKHN0YWdlLnRhcmdldERpc3RhbmNlIC0gc3RhZ2UucGFkSGFsZldpZHRoKTtcbiAgICBjb25zdCBwYWRFbmQgPSB0aGlzLm1ldGVyc1RvU2NyZWVuWChzdGFnZS50YXJnZXREaXN0YW5jZSArIHN0YWdlLnBhZEhhbGZXaWR0aCk7XG4gICAgY29uc3QgcGFkQ2VudGVyID0gdGhpcy5tZXRlcnNUb1NjcmVlblgoc3RhZ2UudGFyZ2V0RGlzdGFuY2UpO1xuICAgIGNvbnN0IHBhZFcgPSBNYXRoLm1heCg4LCBwYWRFbmQgLSBwYWRTdGFydCk7XG5cbiAgICBpZiAocGFkRW5kID4gLTQwICYmIHBhZFN0YXJ0IDwgdyArIDQwKSB7XG4gICAgICAvLyBHbG93aW5nIGdyZWVuIGxhbmRpbmcgcGFkIHN0cmlwIG9uIHRhcm1hY1xuICAgICAgZy5maWxsU3R5bGUoMHgwMGU2NzYsIDAuMjIpO1xuICAgICAgZy5maWxsUmVjdChwYWRTdGFydCwgdGFybWFjVG9wICsgNiwgcGFkVywgaCAtIHRhcm1hY1RvcCAtIDEyKTtcblxuICAgICAgLy8gQ3Jpc3AgcGFkIGJvdW5kYXJ5IGxpbmVzXG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDAwZTY3NiwgMC45KTtcbiAgICAgIGcuc3Ryb2tlUmVjdChwYWRTdGFydCwgdGFybWFjVG9wICsgNiwgcGFkVywgaCAtIHRhcm1hY1RvcCAtIDEyKTtcblxuICAgICAgLy8gQ2VudGVyIHRhcmdldCBidWxsc2V5ZSBsaW5lXG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgMC44NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHBhZENlbnRlciwgdGFybWFjVG9wICsgNiwgcGFkQ2VudGVyLCBoIC0gNik7XG4gICAgfVxuXG4gICAgdGhpcy5wYWRMYWJlbC5zZXRUZXh0KGBQQUQgJHtzdGFnZS50YXJnZXREaXN0YW5jZX1tIFx1MDBCMSR7c3RhZ2UucGFkSGFsZldpZHRofW1gKTtcbiAgICB0aGlzLnBhZExhYmVsLnNldFBvc2l0aW9uKHBhZENlbnRlciwgdGFybWFjVG9wIC0gNCk7XG4gICAgdGhpcy5wYWRMYWJlbC5zZXRWaXNpYmxlKHBhZENlbnRlciA+IC04MCAmJiBwYWRDZW50ZXIgPCB3ICsgODApO1xuXG4gICAgLy8gRm9hbSBjcmFzaCBiYXJyaWVyIHBvc2l0aW9uXG4gICAgY29uc3QgYmFycmllclggPSB0aGlzLm1ldGVyc1RvU2NyZWVuWChzdGFnZS5iYXJyaWVyRGlzdGFuY2UpO1xuICAgIGlmICghdGhpcy5iYXJyaWVyQ3Jhc2hlZCkge1xuICAgICAgdGhpcy5iYXJyaWVyLnNldFBvc2l0aW9uKGJhcnJpZXJYLCByb2FkWSArIDEwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5iYXJyaWVyLnNldFkocm9hZFkgKyAxMCk7XG4gICAgfVxuICAgIHRoaXMuYmFycmllckxhYmVsLnNldFBvc2l0aW9uKGJhcnJpZXJYLCByb2FkWSAtIHRoaXMuYmFycmllci5kaXNwbGF5SGVpZ2h0IC0gMik7XG4gICAgdGhpcy5iYXJyaWVyTGFiZWwuc2V0VmlzaWJsZShiYXJyaWVyWCA+IC04MCAmJiBiYXJyaWVyWCA8IHcgKyA4MCk7XG5cbiAgICAvLyBEcmFnc3RlciBwb3NpdGlvbjogYXQgMG0sIGZyb250IG5vc2Ugc2l0cyBjbGVhbmx5IGF0IHRoZSBzdGFydCBsaW5lXG4gICAgY29uc3QgY2FySGFsZlcgPSAodGhpcy5kcmFnc3Rlci5kaXNwbGF5V2lkdGggfHwgMTYwKSAqIDAuNDU7XG4gICAgY29uc3QgY2FyWCA9IHRoaXMubWV0ZXJzVG9TY3JlZW5YKHRoaXMuY2FyTWV0ZXJzKSAtIGNhckhhbGZXO1xuICAgIGNvbnN0IHN1c3BlbnNpb25PZmZzZXQgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmNhckFjY2VsICogMC4yNSwgLTIuNSwgMi41KTtcbiAgICB0aGlzLmRyYWdzdGVyLnNldFBvc2l0aW9uKGNhclgsIHJvYWRZICsgOCArIHN1c3BlbnNpb25PZmZzZXQpO1xuICAgIHRoaXMuZHJhZ3N0ZXIuc2V0QW5nbGUoMCk7XG5cbiAgICAvLyBDb21wYWN0IGZ1bGwtdHJhY2sgcHJvZ3Jlc3Mgc3RyaXAgYWxvbmcgdmVyeSBib3R0b20gb2YgdHJhY2sgdmlld3BvcnRcbiAgICBjb25zdCBiYXJNYXJnaW4gPSAyMDtcbiAgICBjb25zdCBiYXJXID0gTWF0aC5tYXgoMTIwLCB3IC0gYmFyTWFyZ2luICogMik7XG4gICAgY29uc3QgYmFyWSA9IGggLSA3O1xuICAgIGNvbnN0IHRvdGFsVHJhY2tNID0gc3RhZ2UuYmFycmllckRpc3RhbmNlICsgMTU7XG4gICAgY29uc3QgdG9CYXJYID0gKG06IG51bWJlcikgPT4gYmFyTWFyZ2luICsgKE1hdGgubWluKG0sIHRvdGFsVHJhY2tNKSAvIHRvdGFsVHJhY2tNKSAqIGJhclc7XG5cbiAgICBnLmZpbGxTdHlsZSgweDA2MGIxNCwgMC43Mik7XG4gICAgZy5maWxsUmVjdChiYXJNYXJnaW4sIGJhclkgLSA0LCBiYXJXLCA4KTtcbiAgICAvLyBGaW5pc2ggcGFkIGdyZWVuIHNlZ21lbnQgb24gbWluaSBzdHJpcFxuICAgIGNvbnN0IHBhZEJhclN0YXJ0ID0gdG9CYXJYKHN0YWdlLnRhcmdldERpc3RhbmNlIC0gc3RhZ2UucGFkSGFsZldpZHRoKTtcbiAgICBjb25zdCBwYWRCYXJFbmQgPSB0b0Jhclgoc3RhZ2UudGFyZ2V0RGlzdGFuY2UgKyBzdGFnZS5wYWRIYWxmV2lkdGgpO1xuICAgIGcuZmlsbFN0eWxlKDB4MDBlNjc2LCAwLjg1KTtcbiAgICBnLmZpbGxSZWN0KHBhZEJhclN0YXJ0LCBiYXJZIC0gNCwgTWF0aC5tYXgoNCwgcGFkQmFyRW5kIC0gcGFkQmFyU3RhcnQpLCA4KTtcbiAgICAvLyBGb2FtIGJhcnJpZXIgb3JhbmdlIHRpY2tcbiAgICBjb25zdCBiYXJCYXJyaWVyWCA9IHRvQmFyWChzdGFnZS5iYXJyaWVyRGlzdGFuY2UpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmY2ZDAwLCAwLjk1KTtcbiAgICBnLmZpbGxSZWN0KGJhckJhcnJpZXJYIC0gMiwgYmFyWSAtIDUsIDQsIDEwKTtcbiAgICAvLyBDYXIgcHJvZ3Jlc3MgZmlsbCAmIG1hcmtlclxuICAgIGNvbnN0IGNhckJhclggPSB0b0JhclgodGhpcy5jYXJNZXRlcnMpO1xuICAgIGcuZmlsbFN0eWxlKDB4MDBlNWZmLCAwLjU1KTtcbiAgICBnLmZpbGxSZWN0KGJhck1hcmdpbiwgYmFyWSAtIDIsIE1hdGgubWF4KDIsIGNhckJhclggLSBiYXJNYXJnaW4pLCA0KTtcbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGNhckJhclgsIGJhclksIDMuNSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgdGhpcy5yZWRyYXdUcmFja1dvcmxkKCk7XG5cbiAgICAvLyBTcGF3biBsaXZlIEVWIHBhcnRpY2xlcyAoZWxlY3RyaWMgY3lhbiBzbGlwc3RyZWFtIG9uIGFjY2VsLCB0aXJlIHNtb2tlICYgcmVnZW4gc3BhcmtzIG9uIGhlYXZ5IGJyYWtlKVxuICAgIGNvbnN0IGNhclggPSB0aGlzLmRyYWdzdGVyLng7XG4gICAgY29uc3Qgcm9hZFkgPSB0aGlzLmdldFJvYWRZKCk7XG4gICAgaWYgKHRoaXMuY2FyVmVsb2NpdHkgPiAyKSB7XG4gICAgICBpZiAodGhpcy5jYXJBY2NlbCA+IDIuNSAmJiBNYXRoLnJhbmRvbSgpIDwgMC42NSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBjYXJYIC0gdGhpcy5kcmFnc3Rlci5kaXNwbGF5V2lkdGggKiAwLjQyLFxuICAgICAgICAgIHk6IHJvYWRZIC0gNCAtIE1hdGgucmFuZG9tKCkgKiAxMCxcbiAgICAgICAgICB2eDogLTYwIC0gdGhpcy5jYXJWZWxvY2l0eSAqIDMsXG4gICAgICAgICAgdnk6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIwLFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjE4LFxuICAgICAgICAgIHNpemU6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAyLFxuICAgICAgICAgIGNvbG9yOiAweDAwZTVmZixcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY2FyQWNjZWwgPCAtMy4wICYmIE1hdGgucmFuZG9tKCkgPCAwLjg1KSB7XG4gICAgICAgIC8vIFRpcmUgc21va2UgLyByZWdlbiBhcmNzIHVuZGVyIGJyYWtpbmdcbiAgICAgICAgY29uc3QgaXNTcGFyayA9IE1hdGgucmFuZG9tKCkgPCAwLjM1O1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBjYXJYIC0gdGhpcy5kcmFnc3Rlci5kaXNwbGF5V2lkdGggKiAwLjI4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzUsXG4gICAgICAgICAgeTogcm9hZFkgKyAyLFxuICAgICAgICAgIHZ4OiAtNDAgLSB0aGlzLmNhclZlbG9jaXR5ICogMS42LFxuICAgICAgICAgIHZ5OiAtMTUgLSBNYXRoLnJhbmRvbSgpICogNDUsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiBpc1NwYXJrID8gMC4yOCA6IDAuNTUsXG4gICAgICAgICAgc2l6ZTogaXNTcGFyayA/IDIuNSA6IDQgKyBNYXRoLnJhbmRvbSgpICogNC41LFxuICAgICAgICAgIGNvbG9yOiBpc1NwYXJrID8gMHhmZmIzMDAgOiAweDkwYTRhZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlICYgcmVuZGVyIHBhcnRpY2xlcyArIGJyYWtlIGxpZ2h0IC8gcmVnZW4gZ2xvd1xuICAgIGNvbnN0IGZ4ID0gdGhpcy5meEdyYXBoaWNzO1xuICAgIGZ4LmNsZWFyKCk7XG5cbiAgICBpZiAodGhpcy5jYXJBY2NlbCA8IC0xLjAgJiYgdGhpcy5jYXJWZWxvY2l0eSA+IDAuNSkge1xuICAgICAgLy8gR2xvd2luZyBjcmltc29uIGJyYWtlIHRhaWwgZmxhcmUgKyBjeWFuIHJlZ2VuIGF1cmFcbiAgICAgIGNvbnN0IHJlYXJYID0gY2FyWCAtIHRoaXMuZHJhZ3N0ZXIuZGlzcGxheVdpZHRoICogMC40NDtcbiAgICAgIGNvbnN0IHJlYXJZID0gcm9hZFkgLSB0aGlzLmRyYWdzdGVyLmRpc3BsYXlIZWlnaHQgKiAwLjM0O1xuICAgICAgZnguZmlsbFN0eWxlKDB4ZmYxNzQ0LCAwLjcyKTtcbiAgICAgIGZ4LmZpbGxDaXJjbGUocmVhclgsIHJlYXJZLCA4KTtcbiAgICAgIGZ4LmZpbGxTdHlsZSgweDAwZTVmZiwgMC4yNCk7XG4gICAgICBmeC5maWxsRWxsaXBzZShjYXJYLCByb2FkWSArIDIsIHRoaXMuZHJhZ3N0ZXIuZGlzcGxheVdpZHRoICogMC45LCAxNCk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBpZiAodGhpcy5iYXJyaWVyQ3Jhc2hlZCkgcC52eSArPSA0ODAgKiBkdDtcbiAgICAgIGNvbnN0IGFscGhhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIGZ4LmZpbGxTdHlsZShwLmNvbG9yLCBhbHBoYSAqIDAuODUpO1xuICAgICAgZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplKTtcbiAgICB9XG5cbiAgICAvLyBXZXQgVGFybWFjIFJhaW4gU2hvd2Vyc1xuICAgIGNvbnN0IHJnID0gdGhpcy5yYWluR3JhcGhpY3M7XG4gICAgcmcuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5pc1dldCkge1xuICAgICAgcmcubGluZVN0eWxlKDEuMiwgMHg4MGQ4ZmYsIDAuNDIpO1xuICAgICAgZm9yIChjb25zdCBkcm9wIG9mIHRoaXMucmFpbkRyb3BzKSB7XG4gICAgICAgIGRyb3AueCAtPSAoMTQwICsgdGhpcy5jYXJWZWxvY2l0eSAqIDMuNSkgKiBkdDtcbiAgICAgICAgZHJvcC55ICs9IGRyb3Auc3BlZWQgKiBkdDtcbiAgICAgICAgaWYgKGRyb3AueSA+IGgpIHtcbiAgICAgICAgICBkcm9wLnkgPSAtZHJvcC5sZW47XG4gICAgICAgICAgZHJvcC54ID0gTWF0aC5yYW5kb20oKSAqICh3ICsgMTgwKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoZHJvcC54IDwgLTQwKSB7XG4gICAgICAgICAgZHJvcC54ID0gdyArIE1hdGgucmFuZG9tKCkgKiA4MDtcbiAgICAgICAgfVxuICAgICAgICByZy5saW5lQmV0d2Vlbihkcm9wLngsIGRyb3AueSwgZHJvcC54IC0gNSwgZHJvcC55ICsgZHJvcC5sZW4pO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKG46IHN0cmluZykgPT4gYW55IH0gfSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0VuQixNQUFNLFlBQW9DO0FBQUEsSUFDeEMsT0FBTztBQUFBLElBQ1AsUUFBUTtBQUFBLElBQ1IsU0FBUztBQUFBLElBQ1QsT0FBTztBQUFBLElBQ1AsT0FBTztBQUFBLElBQ1AsU0FBUztBQUFBLEVBQ1g7QUFFTyxNQUFNLGNBQU4sTUFBa0I7QUFBQSxJQUNmLE1BQTJCO0FBQUEsSUFDM0IsYUFBOEI7QUFBQSxJQUM5QixRQUFpQztBQUFBLElBQ2pDLFVBQVUsb0JBQUksSUFBeUI7QUFBQSxJQUN2QyxpQkFBdUM7QUFBQSxJQUN2QyxXQUFXO0FBQUEsSUFDWCxRQUFRO0FBQUE7QUFBQSxJQUdSLFlBQW1DO0FBQUEsSUFDbkMsWUFBbUM7QUFBQSxJQUNuQyxZQUE2QjtBQUFBO0FBQUEsSUFHN0IsYUFBMkM7QUFBQSxJQUMzQyxXQUE0QjtBQUFBO0FBQUEsSUFHNUIsZ0JBQWdCO0FBQUEsSUFFakIsVUFBbUI7QUFDeEIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sU0FBUyxPQUFzQjtBQUNwQyxXQUFLLFFBQVE7QUFDYixVQUFJLEtBQUssY0FBYyxLQUFLLEtBQUs7QUFDL0IsYUFBSyxXQUFXLEtBQUssZ0JBQWdCLFFBQVEsSUFBSSxNQUFNLEtBQUssSUFBSSxhQUFhLElBQUk7QUFBQSxNQUNuRjtBQUNBLFVBQUksS0FBSyxPQUFPO0FBQ2QsYUFBSyxNQUFNLFFBQVE7QUFDbkIsWUFBSSxDQUFDLFNBQVMsS0FBSyxZQUFZLEtBQUssTUFBTSxRQUFRO0FBQ2hELGVBQUssTUFBTSxLQUFLLEVBQUUsTUFBTSxNQUFNO0FBQUEsVUFBQyxDQUFDO0FBQUEsUUFDbEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8sU0FBZTtBQUNwQixVQUFJLEtBQUssVUFBVTtBQUNqQixZQUFJLEtBQUssS0FBSyxVQUFVLGFBQWE7QUFDbkMsZUFBSyxJQUFJLE9BQU8sRUFBRSxNQUFNLE1BQU07QUFBQSxVQUFDLENBQUM7QUFBQSxRQUNsQztBQUNBLFlBQUksS0FBSyxTQUFTLENBQUMsS0FBSyxTQUFTLEtBQUssTUFBTSxRQUFRO0FBQ2xELGVBQUssTUFBTSxLQUFLLEVBQUUsTUFBTSxNQUFNO0FBQUEsVUFBQyxDQUFDO0FBQUEsUUFDbEM7QUFDQTtBQUFBLE1BQ0Y7QUFDQSxXQUFLLFdBQVc7QUFFaEIsWUFBTSxXQUFXLE9BQU8sZ0JBQWlCLE9BQW1FO0FBQzVHLFVBQUksVUFBVTtBQUNaLFlBQUk7QUFDRixlQUFLLE1BQU0sSUFBSSxTQUFTO0FBQ3hCLGVBQUssYUFBYSxLQUFLLElBQUksV0FBVztBQUN0QyxlQUFLLFdBQVcsS0FBSyxRQUFRLEtBQUssUUFBUSxJQUFJO0FBQzlDLGVBQUssV0FBVyxRQUFRLEtBQUssSUFBSSxXQUFXO0FBQzVDLGVBQUssZ0JBQWdCO0FBQ3JCLGVBQUssZUFBZTtBQUNwQixlQUFLLFdBQVc7QUFBQSxRQUNsQixRQUFRO0FBQ04sZUFBSyxNQUFNO0FBQUEsUUFDYjtBQUFBLE1BQ0Y7QUFFQSxVQUFJO0FBQ0YsYUFBSyxRQUFRLElBQUksTUFBTSxnQ0FBZ0M7QUFDdkQsYUFBSyxNQUFNLE9BQU87QUFDbEIsYUFBSyxNQUFNLFNBQVM7QUFDcEIsYUFBSyxNQUFNLFFBQVEsS0FBSztBQUN4QixZQUFJLENBQUMsS0FBSyxPQUFPO0FBQ2YsZUFBSyxNQUFNLEtBQUssRUFBRSxNQUFNLE1BQU07QUFBQSxVQUFDLENBQUM7QUFBQSxRQUNsQztBQUFBLE1BQ0YsUUFBUTtBQUNOLGFBQUssUUFBUTtBQUFBLE1BQ2Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixVQUFJLENBQUMsS0FBSyxPQUFPLEtBQUssZUFBZ0I7QUFDdEMsWUFBTSxNQUFNLEtBQUs7QUFDakIsV0FBSyxpQkFBaUIsUUFBUTtBQUFBLFFBQzNCLE9BQU8sS0FBSyxTQUFTLEVBQWUsSUFBSSxPQUFPLFFBQVE7QUFDdEQsY0FBSTtBQUNGLGtCQUFNLE9BQU8sTUFBTSxNQUFNLFVBQVUsR0FBRyxDQUFDO0FBQ3ZDLGdCQUFJLENBQUMsS0FBSyxHQUFJO0FBQ2Qsa0JBQU0sTUFBTSxNQUFNLEtBQUssWUFBWTtBQUNuQyxrQkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsR0FBRztBQUN6QyxpQkFBSyxRQUFRLElBQUksS0FBSyxHQUFHO0FBQUEsVUFDM0IsUUFBUTtBQUFBLFVBRVI7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNILEVBQUUsS0FBSyxNQUFNO0FBQUEsTUFBQyxDQUFDO0FBQUEsSUFDakI7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixVQUFJLENBQUMsS0FBSyxPQUFPLENBQUMsS0FBSyxXQUFZO0FBQ25DLFlBQU0sTUFBTSxLQUFLO0FBQ2pCLFdBQUssWUFBWSxJQUFJLFdBQVc7QUFDaEMsV0FBSyxVQUFVLEtBQUssUUFBUTtBQUU1QixZQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsYUFBTyxPQUFPO0FBQ2QsYUFBTyxVQUFVLFFBQVE7QUFDekIsYUFBTyxFQUFFLFFBQVE7QUFFakIsV0FBSyxZQUFZLElBQUksaUJBQWlCO0FBQ3RDLFdBQUssVUFBVSxPQUFPO0FBQ3RCLFdBQUssVUFBVSxVQUFVLFFBQVE7QUFFakMsV0FBSyxZQUFZLElBQUksaUJBQWlCO0FBQ3RDLFdBQUssVUFBVSxPQUFPO0FBQ3RCLFdBQUssVUFBVSxVQUFVLFFBQVE7QUFFakMsWUFBTSxLQUFLLElBQUksV0FBVztBQUMxQixTQUFHLEtBQUssUUFBUTtBQUNoQixZQUFNLEtBQUssSUFBSSxXQUFXO0FBQzFCLFNBQUcsS0FBSyxRQUFRO0FBRWhCLFdBQUssVUFBVSxRQUFRLEVBQUUsRUFBRSxRQUFRLE1BQU07QUFDekMsV0FBSyxVQUFVLFFBQVEsRUFBRSxFQUFFLFFBQVEsTUFBTTtBQUN6QyxhQUFPLFFBQVEsS0FBSyxTQUFTLEVBQUUsUUFBUSxLQUFLLFVBQVU7QUFFdEQsV0FBSyxVQUFVLE1BQU07QUFDckIsV0FBSyxVQUFVLE1BQU07QUFBQSxJQUN2QjtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFVBQUksQ0FBQyxLQUFLLE9BQU8sQ0FBQyxLQUFLLFdBQVk7QUFDbkMsWUFBTSxNQUFNLEtBQUs7QUFDakIsWUFBTSxNQUFNLElBQUksYUFBYTtBQUM3QixZQUFNLE1BQU0sSUFBSSxhQUFhLEdBQUcsS0FBSyxJQUFJLFVBQVU7QUFDbkQsWUFBTSxPQUFPLElBQUksZUFBZSxDQUFDO0FBQ2pDLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxLQUFLO0FBQzVCLGFBQUssQ0FBQyxLQUFLLEtBQUssT0FBTyxJQUFJLElBQUksS0FBSztBQUFBLE1BQ3RDO0FBRUEsWUFBTSxNQUFNLElBQUksbUJBQW1CO0FBQ25DLFVBQUksU0FBUztBQUNiLFVBQUksT0FBTztBQUVYLFlBQU0sS0FBSyxJQUFJLG1CQUFtQjtBQUNsQyxTQUFHLE9BQU87QUFDVixTQUFHLFVBQVUsUUFBUTtBQUNyQixTQUFHLEVBQUUsUUFBUTtBQUViLFdBQUssV0FBVyxJQUFJLFdBQVc7QUFDL0IsV0FBSyxTQUFTLEtBQUssUUFBUTtBQUUzQixVQUFJLFFBQVEsRUFBRSxFQUFFLFFBQVEsS0FBSyxRQUFRLEVBQUUsUUFBUSxLQUFLLFVBQVU7QUFDOUQsVUFBSSxNQUFNO0FBQ1YsV0FBSyxhQUFhO0FBQUEsSUFDcEI7QUFBQSxJQUVPLGdCQUFnQixRQUF1QjtBQUM1QyxVQUFJLENBQUMsS0FBSyxPQUFPLENBQUMsS0FBSyxTQUFVO0FBQ2pDLFlBQU0sU0FBUyxTQUFTLE9BQU87QUFDL0IsV0FBSyxTQUFTLEtBQUssZ0JBQWdCLFFBQVEsS0FBSyxJQUFJLGFBQWEsSUFBSTtBQUFBLElBQ3ZFO0FBQUEsSUFFTyxxQkFBcUIsVUFBa0IsT0FBZSxTQUFrQixLQUFvQjtBQUNqRyxVQUFJLENBQUMsS0FBSyxPQUFPLENBQUMsS0FBSyxhQUFhLENBQUMsS0FBSyxhQUFhLENBQUMsS0FBSyxVQUFXO0FBQ3hFLFlBQU0sTUFBTSxLQUFLLElBQUk7QUFFckIsVUFBSSxDQUFDLFdBQVcsWUFBWSxNQUFNO0FBQ2hDLGFBQUssVUFBVSxLQUFLLGdCQUFnQixHQUFHLEtBQUssSUFBSTtBQUNoRDtBQUFBLE1BQ0Y7QUFFQSxZQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsV0FBVyxFQUFFO0FBQ3ZDLFlBQU0sVUFBVSxRQUFRO0FBRXhCLFlBQU0sV0FBVyxNQUFNLFFBQVEsT0FBTyxVQUFVLEtBQUs7QUFDckQsV0FBSyxVQUFVLFVBQVUsZ0JBQWdCLFVBQVUsS0FBSyxJQUFJO0FBQzVELFdBQUssVUFBVSxVQUFVLGdCQUFnQixZQUFZLFVBQVUsTUFBTSxJQUFNLEtBQUssSUFBSTtBQUVwRixZQUFNLGFBQWEsT0FBTyxRQUFRLFFBQVEsVUFBVSxPQUFPO0FBQzNELFdBQUssVUFBVSxLQUFLLGdCQUFnQixZQUFZLEtBQUssSUFBSTtBQUd6RCxZQUFNLG1CQUFtQixNQUFNLE9BQU87QUFDdEMsVUFBSSxXQUFXLFNBQVMsb0JBQW9CLFdBQVcsS0FBSztBQUMxRCxjQUFNLFFBQVEsWUFBWSxJQUFJO0FBQzlCLFlBQUksUUFBUSxLQUFLLGdCQUFnQixNQUFNO0FBQ3JDLGVBQUssZ0JBQWdCO0FBQ3JCLGVBQUssS0FBSyxXQUFXLE1BQU0sT0FBTyxJQUFJO0FBQUEsUUFDeEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8sS0FBSyxLQUFhLFNBQVMsS0FBVztBQUMzQyxVQUFJLEtBQUssU0FBUyxDQUFDLEtBQUssT0FBTyxDQUFDLEtBQUssV0FBWTtBQUNqRCxVQUFJLEtBQUssSUFBSSxVQUFVLGFBQWE7QUFDbEMsYUFBSyxJQUFJLE9BQU8sRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFBQSxNQUNsQztBQUNBLFlBQU0sTUFBTSxLQUFLLFFBQVEsSUFBSSxHQUFHO0FBQ2hDLFVBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBTSxNQUFNLEtBQUssSUFBSSxtQkFBbUI7QUFDeEMsVUFBSSxTQUFTO0FBQ2IsWUFBTSxJQUFJLEtBQUssSUFBSSxXQUFXO0FBQzlCLFFBQUUsS0FBSyxRQUFRO0FBQ2YsVUFBSSxRQUFRLENBQUMsRUFBRSxRQUFRLEtBQUssVUFBVTtBQUN0QyxVQUFJLE1BQU07QUFBQSxJQUNaO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixVQUFJO0FBQ0YsYUFBSyxXQUFXLEtBQUs7QUFDckIsYUFBSyxXQUFXLEtBQUs7QUFDckIsYUFBSyxZQUFZLEtBQUs7QUFDdEIsYUFBSyxPQUFPLE1BQU07QUFBQSxNQUNwQixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUM3Tk8sTUFBTSx5QkFBTixNQUE2QjtBQUFBLElBQzFCO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQSxXQUFXO0FBQUEsSUFDWDtBQUFBLElBRUEsWUFBZ0M7QUFBQSxJQUNoQyxhQUFrQztBQUFBLElBQ2xDLFdBQWtDO0FBQUEsSUFDbEMsY0FBYztBQUFBO0FBQUEsSUFHZCxRQUFRLEVBQUUsTUFBTSxJQUFJLE9BQU8sSUFBSSxLQUFLLElBQUksUUFBUSxHQUFHO0FBQUEsSUFFM0QsWUFDRSxVQUNBLFlBQ0EsV0FDQTtBQUNBLFdBQUssV0FBVztBQUNoQixXQUFLLGFBQWE7QUFDbEIsWUFBTSxRQUFRLFNBQVMsV0FBVyxJQUFJO0FBQ3RDLFlBQU0sVUFBVSxXQUFXLFdBQVcsSUFBSTtBQUMxQyxVQUFJLENBQUMsU0FBUyxDQUFDLFNBQVM7QUFDdEIsY0FBTSxJQUFJLE1BQU0sd0NBQXdDO0FBQUEsTUFDMUQ7QUFDQSxXQUFLLFFBQVE7QUFDYixXQUFLLFVBQVU7QUFDZixXQUFLLFlBQVk7QUFFakIsV0FBSyxrQkFBa0I7QUFBQSxJQUN6QjtBQUFBLElBRU8sZUFBZSxTQUF3QjtBQUM1QyxXQUFLLGNBQWM7QUFDbkIsVUFBSSxDQUFDLFFBQVMsTUFBSyxXQUFXO0FBQzlCLFdBQUssU0FBUyxNQUFNLFNBQVMsVUFBVSxjQUFjO0FBQUEsSUFDdkQ7QUFBQSxJQUVRLG9CQUEwQjtBQUNoQyxZQUFNLG9CQUFvQixDQUFDLFNBQWlCLFlBQW9CO0FBQzlELFlBQUksQ0FBQyxLQUFLLGFBQWEsQ0FBQyxLQUFLLFlBQWE7QUFDMUMsY0FBTSxPQUFPLEtBQUssU0FBUyxzQkFBc0I7QUFDakQsY0FBTSxJQUFJLFVBQVUsS0FBSztBQUN6QixjQUFNLElBQUksVUFBVSxLQUFLO0FBQ3pCLGNBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxLQUFLLFFBQVEsS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLEtBQUs7QUFDMUUsY0FBTSxRQUFRLEtBQUssSUFBSSxJQUFJLEtBQUssU0FBUyxLQUFLLE1BQU0sTUFBTSxLQUFLLE1BQU0sTUFBTTtBQUUzRSxjQUFNLFFBQVEsS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLE9BQU8sSUFBSSxLQUFLLE1BQU0sUUFBUSxLQUFLLENBQUM7QUFDMUUsY0FBTSxRQUFRLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxLQUFLLE1BQU0sT0FBTyxLQUFLLENBQUM7QUFFN0UsY0FBTSxTQUFTLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLFFBQVEsUUFBUSxLQUFLLFVBQVUsY0FBYyxRQUFRLENBQUMsQ0FBQyxDQUFDLENBQUM7QUFDbkcsY0FBTSxVQUFVLFFBQVEsS0FBSyxVQUFVO0FBQ3ZDLGNBQU0sZUFBZSxLQUFLLElBQUksR0FBSyxLQUFLLElBQUksSUFBTSxRQUFRLFVBQVUsUUFBUSxRQUFRLENBQUMsQ0FBQyxDQUFDLENBQUM7QUFDeEYsYUFBSyxVQUFVLFdBQVcsUUFBUSxZQUFZO0FBQUEsTUFDaEQ7QUFFQSxXQUFLLFNBQVMsaUJBQWlCLGVBQWUsQ0FBQyxNQUFNO0FBQ25ELFlBQUksQ0FBQyxLQUFLLFlBQWE7QUFDdkIsYUFBSyxXQUFXO0FBQ2hCLGFBQUssU0FBUyxvQkFBb0IsRUFBRSxTQUFTO0FBQzdDLDBCQUFrQixFQUFFLFNBQVMsRUFBRSxPQUFPO0FBQUEsTUFDeEMsQ0FBQztBQUVELFdBQUssU0FBUyxpQkFBaUIsZUFBZSxDQUFDLE1BQU07QUFDbkQsWUFBSSxDQUFDLEtBQUssWUFBWSxDQUFDLEtBQUssWUFBYTtBQUN6QywwQkFBa0IsRUFBRSxTQUFTLEVBQUUsT0FBTztBQUFBLE1BQ3hDLENBQUM7QUFFRCxZQUFNLFVBQVUsTUFBTTtBQUNwQixhQUFLLFdBQVc7QUFBQSxNQUNsQjtBQUNBLFdBQUssU0FBUyxpQkFBaUIsYUFBYSxPQUFPO0FBQ25ELFdBQUssU0FBUyxpQkFBaUIsaUJBQWlCLE9BQU87QUFBQSxJQUN6RDtBQUFBLElBRVEsZUFBZSxRQUFrRTtBQUN2RixZQUFNLE1BQU0sS0FBSyxJQUFJLE9BQU8sb0JBQW9CLEdBQUcsQ0FBQztBQUNwRCxZQUFNLE9BQU8sT0FBTyxzQkFBc0I7QUFDMUMsWUFBTSxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxLQUFLLEtBQUssQ0FBQztBQUM5QyxZQUFNLElBQUksS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLEtBQUssTUFBTSxDQUFDO0FBQzlDLFlBQU0sVUFBVSxLQUFLLE1BQU0sSUFBSSxHQUFHO0FBQ2xDLFlBQU0sVUFBVSxLQUFLLE1BQU0sSUFBSSxHQUFHO0FBQ2xDLFVBQUksT0FBTyxVQUFVLFdBQVcsT0FBTyxXQUFXLFNBQVM7QUFDekQsZUFBTyxRQUFRO0FBQ2YsZUFBTyxTQUFTO0FBQUEsTUFDbEI7QUFDQSxhQUFPLEVBQUUsR0FBRyxHQUFHLElBQUk7QUFBQSxJQUNyQjtBQUFBLElBRU8sT0FDTCxPQUNBLFFBQ0EsTUFDQSxjQUNBLFdBQ0EsT0FDTTtBQUNOLFdBQUssWUFBWTtBQUNqQixXQUFLLGFBQWE7QUFDbEIsV0FBSyxXQUFXO0FBRWhCLFdBQUssb0JBQW9CLE9BQU8sUUFBUSxNQUFNLGNBQWMsV0FBVyxLQUFLO0FBQzVFLFdBQUssZ0JBQWdCLE9BQU8sTUFBTSxjQUFjLFNBQVM7QUFBQSxJQUMzRDtBQUFBLElBRVEsb0JBQ04sT0FDQSxRQUNBLE1BQ0EsY0FDQSxXQUNBLE9BQ007QUFDTixZQUFNLEVBQUUsR0FBRyxHQUFHLElBQUksSUFBSSxLQUFLLGVBQWUsS0FBSyxRQUFRO0FBQ3ZELFlBQU0sTUFBTSxLQUFLO0FBQ2pCLFVBQUksS0FBSztBQUNULFVBQUksTUFBTSxLQUFLLEdBQUc7QUFHbEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBRXZCLFlBQU0sTUFBTSxLQUFLO0FBQ2pCLFlBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxJQUFJLElBQUksT0FBTyxJQUFJLEtBQUs7QUFDbkQsWUFBTSxRQUFRLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxNQUFNLElBQUksTUFBTTtBQUVuRCxZQUFNLE9BQU8sTUFBTTtBQUNuQixZQUFNLE9BQU8sTUFBTTtBQUNuQixZQUFNLE1BQU0sQ0FBQyxNQUFjLElBQUksT0FBUSxLQUFLLElBQUksR0FBRyxJQUFJLElBQUksT0FBUTtBQUNuRSxZQUFNLE1BQU0sQ0FBQyxNQUFjLElBQUksT0FBTyxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksR0FBRyxDQUFDLEdBQUcsSUFBSSxJQUFJLFFBQVE7QUFHbkYsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixZQUFNLFFBQVEsUUFBUSxLQUFLLElBQUk7QUFDL0IsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWTtBQUNoQixVQUFJLGVBQWU7QUFFbkIsZUFBUyxJQUFJLEdBQUcsS0FBSyxNQUFNLEtBQUssT0FBTztBQUNyQyxjQUFNLEtBQUssSUFBSSxDQUFDO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxJQUFJLElBQUksR0FBRztBQUN0QixZQUFJLE9BQU8sSUFBSSxJQUFJLE1BQU0sS0FBSztBQUM5QixZQUFJLE9BQU87QUFDWCxZQUFJLFNBQVMsR0FBRyxDQUFDLEtBQUssSUFBSSxJQUFJLE1BQU0sUUFBUSxDQUFDO0FBQUEsTUFDL0M7QUFFQSxZQUFNLFFBQVEsUUFBUSxLQUFLLEtBQUs7QUFDaEMsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZUFBZTtBQUNuQixlQUFTLElBQUksR0FBRyxLQUFLLE1BQU0sS0FBSyxPQUFPO0FBQ3JDLGNBQU0sS0FBSyxJQUFJLENBQUM7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLElBQUksTUFBTSxFQUFFO0FBQ3ZCLFlBQUksT0FBTyxJQUFJLE9BQU8sT0FBTyxFQUFFO0FBQy9CLFlBQUksT0FBTztBQUNYLFlBQUksU0FBUyxHQUFHLENBQUMsSUFBSSxJQUFJLE9BQU8sR0FBRyxFQUFFO0FBQUEsTUFDdkM7QUFHQSxVQUFJLEtBQUs7QUFDVCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZUFBZTtBQUNuQixVQUFJLFNBQVMsV0FBVyxJQUFJLE9BQU8sR0FBRyxJQUFJLE1BQU0sQ0FBQztBQUNqRCxVQUFJLFFBQVE7QUFHWixZQUFNLFdBQVcsS0FBSyxJQUFJLEtBQUssTUFBTSxjQUFjLE1BQU0sY0FBYztBQUN2RSxZQUFNLFlBQVksTUFBTSxjQUFjLE1BQU07QUFDNUMsWUFBTSxZQUFZLEtBQUssSUFBSSxPQUFPLE1BQU0sT0FBTyxRQUFRO0FBQ3ZELFVBQUksS0FBSztBQUNULFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxJQUFJLENBQUMsR0FBRyxJQUFJLENBQUMsQ0FBQztBQUN6QixVQUFJLE9BQU8sSUFBSSxLQUFLLElBQUksV0FBVyxPQUFPLFNBQVMsQ0FBQyxHQUFHLElBQUksS0FBSyxJQUFJLE1BQU0sWUFBWSxTQUFTLENBQUMsQ0FBQztBQUNqRyxVQUFJLE9BQU8sSUFBSSxTQUFTLEdBQUcsSUFBSSxLQUFLLElBQUksTUFBTSxXQUFXLFNBQVMsQ0FBQyxDQUFDO0FBQ3BFLFVBQUksVUFBVTtBQUNkLFVBQUksWUFBWTtBQUNoQixVQUFJLEtBQUs7QUFHVCxZQUFNLFlBQVksS0FBSyxJQUFJLE9BQU8sTUFBTSxPQUFPLE1BQU0sV0FBVztBQUNoRSxVQUFJLGNBQWM7QUFDbEIsVUFBSSxZQUFZLENBQUMsR0FBRyxDQUFDLENBQUM7QUFDdEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksVUFBVTtBQUNkLFVBQUksT0FBTyxJQUFJLENBQUMsR0FBRyxJQUFJLENBQUMsQ0FBQztBQUN6QixVQUFJLE9BQU8sSUFBSSxTQUFTLEdBQUcsSUFBSSxNQUFNLGNBQWMsU0FBUyxDQUFDO0FBQzdELFVBQUksT0FBTztBQUNYLFVBQUksWUFBWSxDQUFDLENBQUM7QUFDbEIsVUFBSSxRQUFRO0FBR1osVUFBSSxNQUFNLE9BQU8sS0FBSyxtQkFBbUIsS0FBSyxLQUFLLG1CQUFtQixNQUFNO0FBQzFFLGNBQU0sT0FBTyxJQUFJLEtBQUssZ0JBQWdCO0FBQ3RDLGNBQU0sUUFBUSxPQUFPLE9BQU8sS0FBSyxJQUFJLFFBQVEsS0FBTTtBQUVuRCxZQUFJLEtBQUs7QUFFVCxZQUFJLFlBQVkscUJBQXFCLE9BQU8sUUFBUSxJQUFJO0FBQ3hELFlBQUksU0FBUyxPQUFPLEdBQUcsSUFBSSxLQUFLLElBQUksS0FBSztBQUd6QyxZQUFJLGNBQWMscUJBQXFCLE9BQU8sUUFBUSxJQUFJO0FBQzFELFlBQUksWUFBWTtBQUNoQixZQUFJLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN0QixZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sTUFBTSxJQUFJLEdBQUc7QUFDeEIsWUFBSSxPQUFPLE1BQU0sSUFBSSxNQUFNLEtBQUs7QUFDaEMsWUFBSSxPQUFPO0FBQ1gsWUFBSSxZQUFZLENBQUMsQ0FBQztBQUdsQixZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLFlBQUksT0FBTyxPQUFPLElBQUksSUFBSSxNQUFNLENBQUM7QUFDakMsWUFBSSxPQUFPLE9BQU8sSUFBSSxJQUFJLEdBQUc7QUFDN0IsWUFBSSxPQUFPLE9BQU8sSUFBSSxJQUFJLEdBQUc7QUFDN0IsWUFBSSxPQUFPLE9BQU8sSUFBSSxJQUFJLE1BQU0sQ0FBQztBQUNqQyxZQUFJLE9BQU87QUFHWCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxTQUFTLE9BQU8sSUFBSSxJQUFJLE1BQU0sR0FBRyxJQUFJLEVBQUU7QUFDM0MsWUFBSSxZQUFZO0FBQ2hCLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLGVBQWU7QUFDbkIsWUFBSSxTQUFTLGFBQWEsS0FBSyxpQkFBaUIsUUFBUSxDQUFDLENBQUMsS0FBSyxNQUFNLElBQUksTUFBTSxJQUFJO0FBQ25GLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFHQSxZQUFNLFlBQVksTUFBTSxNQUFNLEtBQUssSUFBSSxRQUFRLEtBQU07QUFDckQsWUFBTSxVQUFVLEtBQUs7QUFDckIsVUFBSSxRQUFRLFNBQVMsR0FBRztBQUN0QixjQUFNLE9BQU8sSUFBSSxxQkFBcUIsR0FBRyxJQUFJLEtBQUssR0FBRyxJQUFJLE1BQU0sS0FBSztBQUNwRSxhQUFLLGFBQWEsR0FBRyxxQkFBcUIsT0FBTyxZQUFZLElBQUksR0FBRztBQUNwRSxhQUFLLGFBQWEsR0FBRyxxQkFBcUIsT0FBTyxZQUFZLElBQUksR0FBRztBQUVwRSxZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sSUFBSSxDQUFDLEdBQUcsSUFBSSxDQUFDLENBQUM7QUFDekIsaUJBQVMsSUFBSSxHQUFHLElBQUksUUFBUSxRQUFRLEtBQUs7QUFDdkMsY0FBSSxPQUFPLElBQUksUUFBUSxDQUFDLEVBQUUsQ0FBQyxHQUFHLElBQUksUUFBUSxDQUFDLEVBQUUsQ0FBQyxDQUFDO0FBQUEsUUFDakQ7QUFDQSxjQUFNLFFBQVEsUUFBUSxRQUFRLFNBQVMsQ0FBQztBQUN4QyxZQUFJLE9BQU8sSUFBSSxNQUFNLENBQUMsR0FBRyxJQUFJLENBQUMsQ0FBQztBQUMvQixZQUFJLFVBQVU7QUFDZCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxLQUFLO0FBR1QsWUFBSSxlQUFlLEdBQUc7QUFDcEIsZ0JBQU0sYUFBYSxJQUFJLHFCQUFxQixHQUFHLElBQUksS0FBSyxHQUFHLElBQUksTUFBTSxLQUFLO0FBQzFFLHFCQUFXLGFBQWEsR0FBRyx5QkFBeUI7QUFDcEQscUJBQVcsYUFBYSxHQUFHLHlCQUF5QjtBQUNwRCxjQUFJLFVBQVU7QUFDZCxjQUFJLE9BQU8sSUFBSSxDQUFDLEdBQUcsSUFBSSxDQUFDLENBQUM7QUFDekIsY0FBSSxhQUFhO0FBQ2pCLG1CQUFTLElBQUksR0FBRyxJQUFJLFFBQVEsUUFBUSxLQUFLO0FBQ3ZDLGdCQUFJLFFBQVEsQ0FBQyxFQUFFLElBQUksYUFBYztBQUNqQyxnQkFBSSxPQUFPLElBQUksUUFBUSxDQUFDLEVBQUUsQ0FBQyxHQUFHLElBQUksUUFBUSxDQUFDLEVBQUUsQ0FBQyxDQUFDO0FBQy9DLHlCQUFhLFFBQVEsQ0FBQyxFQUFFO0FBQUEsVUFDMUI7QUFDQSxjQUFJLE9BQU8sSUFBSSxVQUFVLEdBQUcsSUFBSSxDQUFDLENBQUM7QUFDbEMsY0FBSSxVQUFVO0FBQ2QsY0FBSSxZQUFZO0FBQ2hCLGNBQUksS0FBSztBQUFBLFFBQ1g7QUFHQSxZQUFJLEtBQUs7QUFDVCxZQUFJLGNBQWM7QUFDbEIsWUFBSSxhQUFhLElBQUksWUFBWTtBQUNqQyxZQUFJLGNBQWM7QUFDbEIsWUFBSSxZQUFZO0FBQ2hCLFlBQUksVUFBVTtBQUNkLGlCQUFTLElBQUksR0FBRyxJQUFJLFFBQVEsUUFBUSxLQUFLO0FBQ3ZDLGdCQUFNLEtBQUssSUFBSSxRQUFRLENBQUMsRUFBRSxDQUFDO0FBQzNCLGdCQUFNLEtBQUssSUFBSSxRQUFRLENBQUMsRUFBRSxDQUFDO0FBQzNCLGNBQUksTUFBTSxFQUFHLEtBQUksT0FBTyxJQUFJLEVBQUU7QUFBQSxjQUN6QixLQUFJLE9BQU8sSUFBSSxFQUFFO0FBQUEsUUFDeEI7QUFDQSxZQUFJLE9BQU87QUFDWCxZQUFJLFFBQVE7QUFBQSxNQUNkO0FBR0EsWUFBTSxhQUFhLFFBQVEsT0FBTyxDQUFDLE1BQU0sTUFBTyxFQUFFLElBQUksS0FBSyxJQUFJLElBQUksTUFBTyxRQUFRLENBQUMsQ0FBQztBQUNwRixVQUFJLFlBQVk7QUFDZCxjQUFNLEtBQUssSUFBSSxPQUFPLFNBQVM7QUFDL0IsY0FBTSxLQUFLLElBQUksV0FBVyxDQUFDO0FBQzNCLFlBQUksS0FBSztBQUVULFlBQUksY0FBYztBQUNsQixZQUFJLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN0QixZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxPQUFPLElBQUksRUFBRTtBQUNqQixZQUFJLE9BQU8sSUFBSSxJQUFJLENBQUMsQ0FBQztBQUNyQixZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVksQ0FBQyxDQUFDO0FBR2xCLFlBQUksVUFBVTtBQUNkLFlBQUksSUFBSSxJQUFJLElBQUksS0FBSyxXQUFXLElBQUksS0FBSyxHQUFHLEtBQUssS0FBSyxDQUFDO0FBQ3ZELFlBQUksWUFBWTtBQUNoQixZQUFJLEtBQUs7QUFDVCxZQUFJLFlBQVk7QUFDaEIsWUFBSSxjQUFjLEtBQUssY0FBYyxZQUFZO0FBQ2pELFlBQUksT0FBTztBQUNYLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFHQSxVQUFJLGFBQWEsZUFBZSxHQUFHO0FBQ2pDLGNBQU0sS0FBSyxJQUFJLFlBQVk7QUFDM0IsWUFBSSxLQUFLO0FBQ1QsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sSUFBSSxJQUFJLEdBQUc7QUFDdEIsWUFBSSxPQUFPLElBQUksSUFBSSxNQUFNLEtBQUs7QUFDOUIsWUFBSSxPQUFPO0FBQ1gsWUFBSSxRQUFRO0FBQUEsTUFDZDtBQUdBLFlBQU0sV0FBVyxLQUFLLGdCQUFnQixNQUFNO0FBQzVDLFlBQU0sUUFBUSxLQUFLLElBQUksUUFBUSxLQUFLLE1BQU07QUFDMUMsWUFBTSxZQUFZLFFBQVEsWUFBWSxXQUFXLElBQUksWUFBWTtBQUNqRSxVQUFJLEtBQUs7QUFDVCxVQUFJLE9BQU87QUFDWCxVQUFJLFlBQVk7QUFDaEIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksZUFBZTtBQUNuQixZQUFNLFlBQVksUUFDZCxrQkFDQSxXQUFXLElBQ1gsY0FBYyxTQUFTLFFBQVEsQ0FBQyxDQUFDLE1BQ2pDLFNBQVMsU0FBUyxRQUFRLENBQUMsQ0FBQztBQUNoQyxVQUFJLFNBQVMsV0FBVyxJQUFJLE9BQU8sUUFBUSxHQUFHLElBQUksTUFBTSxDQUFDO0FBQ3pELFVBQUksUUFBUTtBQUdaLFVBQUksY0FBYztBQUNsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxVQUFVO0FBQ2QsVUFBSSxPQUFPLElBQUksTUFBTSxJQUFJLEdBQUc7QUFDNUIsVUFBSSxPQUFPLElBQUksTUFBTSxJQUFJLE1BQU0sS0FBSztBQUNwQyxVQUFJLE9BQU8sSUFBSSxPQUFPLE9BQU8sSUFBSSxNQUFNLEtBQUs7QUFDNUMsVUFBSSxPQUFPO0FBRVgsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLElBRVEsZ0JBQ04sT0FDQSxNQUNBLGNBQ0EsV0FDTTtBQUNOLFlBQU0sRUFBRSxHQUFHLEdBQUcsSUFBSSxJQUFJLEtBQUssZUFBZSxLQUFLLFVBQVU7QUFDekQsWUFBTSxNQUFNLEtBQUs7QUFDakIsVUFBSSxLQUFLO0FBQ1QsVUFBSSxNQUFNLEtBQUssR0FBRztBQUVsQixVQUFJLFlBQVk7QUFDaEIsVUFBSSxTQUFTLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFFdkIsWUFBTSxNQUFNLEVBQUUsTUFBTSxJQUFJLE9BQU8sSUFBSSxLQUFLLEdBQUcsUUFBUSxHQUFHO0FBQ3RELFlBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxJQUFJLElBQUksT0FBTyxJQUFJLEtBQUs7QUFDbkQsWUFBTSxRQUFRLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxNQUFNLElBQUksTUFBTTtBQUNuRCxZQUFNLE9BQU8sSUFBSSxNQUFNLFFBQVE7QUFFL0IsWUFBTSxPQUFPLE1BQU07QUFDbkIsWUFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLEtBQUssV0FBVyxJQUFJO0FBQzlDLFlBQU0sT0FBTztBQUViLFlBQU0sTUFBTSxDQUFDLE1BQWMsSUFBSSxPQUFRLEtBQUssSUFBSSxHQUFHLElBQUksSUFBSSxPQUFRO0FBQ25FLFlBQU0sT0FBTyxDQUFDLE1BQWMsT0FBUSxLQUFLLElBQUksQ0FBQyxNQUFNLEtBQUssSUFBSSxNQUFNLENBQUMsQ0FBQyxJQUFJLFFBQVMsUUFBUTtBQUMxRixZQUFNLE9BQU8sQ0FBQyxNQUFjLE9BQVEsS0FBSyxJQUFJLENBQUMsTUFBTSxLQUFLLElBQUksTUFBTSxDQUFDLENBQUMsSUFBSSxRQUFTLFFBQVE7QUFHMUYsVUFBSSxjQUFjO0FBQ2xCLFVBQUksWUFBWTtBQUNoQixVQUFJLFVBQVU7QUFDZCxVQUFJLE9BQU8sSUFBSSxNQUFNLElBQUk7QUFDekIsVUFBSSxPQUFPLElBQUksT0FBTyxPQUFPLElBQUk7QUFDakMsVUFBSSxPQUFPO0FBR1gsVUFBSSxPQUFPO0FBQ1gsVUFBSSxZQUFZO0FBQ2hCLFVBQUksWUFBWTtBQUNoQixVQUFJLGVBQWU7QUFDbkIsVUFBSSxTQUFTLE1BQU0sSUFBSSxPQUFPLEdBQUcsSUFBSSxNQUFNLENBQUM7QUFDNUMsVUFBSSxTQUFTLEtBQUssSUFBSSxPQUFPLEdBQUcsSUFBSTtBQUNwQyxVQUFJLFNBQVMsV0FBTSxJQUFJLE9BQU8sR0FBRyxJQUFJLE1BQU0sUUFBUSxDQUFDO0FBRXBELFlBQU0sVUFBVSxLQUFLO0FBQ3JCLFVBQUksUUFBUSxTQUFTLEdBQUc7QUFFdEIsWUFBSSxLQUFLO0FBQ1QsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixZQUFJLFlBQVksQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUN0QixZQUFJLFVBQVU7QUFDZCxpQkFBUyxJQUFJLEdBQUcsSUFBSSxRQUFRLFFBQVEsS0FBSztBQUN2QyxnQkFBTSxLQUFLLElBQUksUUFBUSxDQUFDLEVBQUUsQ0FBQztBQUMzQixnQkFBTSxLQUFLLEtBQUssUUFBUSxDQUFDLEVBQUUsQ0FBQztBQUM1QixjQUFJLE1BQU0sRUFBRyxLQUFJLE9BQU8sSUFBSSxFQUFFO0FBQUEsY0FDekIsS0FBSSxPQUFPLElBQUksRUFBRTtBQUFBLFFBQ3hCO0FBQ0EsWUFBSSxPQUFPO0FBQ1gsWUFBSSxZQUFZLENBQUMsQ0FBQztBQUNsQixZQUFJLFFBQVE7QUFHWixZQUFJLEtBQUs7QUFDVCxZQUFJLGNBQWM7QUFDbEIsWUFBSSxhQUFhO0FBQ2pCLFlBQUksY0FBYztBQUNsQixZQUFJLFlBQVk7QUFDaEIsWUFBSSxVQUFVO0FBQ2QsaUJBQVMsSUFBSSxHQUFHLElBQUksUUFBUSxRQUFRLEtBQUs7QUFDdkMsZ0JBQU0sS0FBSyxJQUFJLFFBQVEsQ0FBQyxFQUFFLENBQUM7QUFDM0IsZ0JBQU0sS0FBSyxLQUFLLFFBQVEsQ0FBQyxFQUFFLENBQUM7QUFDNUIsY0FBSSxNQUFNLEVBQUcsS0FBSSxPQUFPLElBQUksRUFBRTtBQUFBLGNBQ3pCLEtBQUksT0FBTyxJQUFJLEVBQUU7QUFBQSxRQUN4QjtBQUNBLFlBQUksT0FBTztBQUNYLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFHQSxVQUFJLGFBQWEsZUFBZSxHQUFHO0FBQ2pDLGNBQU0sS0FBSyxJQUFJLFlBQVk7QUFDM0IsWUFBSSxjQUFjO0FBQ2xCLFlBQUksWUFBWTtBQUNoQixZQUFJLFVBQVU7QUFDZCxZQUFJLE9BQU8sSUFBSSxJQUFJLEdBQUc7QUFDdEIsWUFBSSxPQUFPLElBQUksSUFBSSxNQUFNLEtBQUs7QUFDOUIsWUFBSSxPQUFPO0FBQUEsTUFDYjtBQUdBLFVBQUksT0FBTztBQUNYLFVBQUksWUFBWTtBQUNoQixVQUFJLGVBQWU7QUFDbkIsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxxQkFBZ0IsSUFBSSxPQUFPLFFBQVEsSUFBSSxJQUFJLEdBQUc7QUFDM0QsVUFBSSxZQUFZO0FBQ2hCLFVBQUksU0FBUyxxQkFBZ0IsSUFBSSxPQUFPLFFBQVEsR0FBRyxJQUFJLEdBQUc7QUFFMUQsVUFBSSxRQUFRO0FBQUEsSUFDZDtBQUFBLEVBQ0Y7OztBQ3BkTyxNQUFNLFNBQXdCO0FBQUEsSUFDbkM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLGlCQUFpQjtBQUFBLE1BQ2pCLGFBQWE7QUFBQSxNQUNiLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLEtBQUs7QUFBQSxNQUNMLG9CQUFvQjtBQUFBLE1BQ3BCLGNBQWM7QUFBQSxNQUNkLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLGVBQWUsRUFBRSxPQUFPLEdBQUssV0FBVyxHQUFLLFlBQVksRUFBSTtBQUFBLElBQy9EO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsZ0JBQWdCO0FBQUEsTUFDaEIsY0FBYztBQUFBLE1BQ2QsaUJBQWlCO0FBQUEsTUFDakIsYUFBYTtBQUFBLE1BQ2IsZ0JBQWdCO0FBQUEsTUFDaEIsY0FBYztBQUFBLE1BQ2QsS0FBSztBQUFBLE1BQ0wsb0JBQW9CO0FBQUEsTUFDcEIsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsZUFBZSxFQUFFLE9BQU8sS0FBSyxXQUFXLEtBQUssWUFBWSxFQUFJO0FBQUEsSUFDL0Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxNQUNqQixhQUFhO0FBQUEsTUFDYixnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxLQUFLO0FBQUEsTUFDTCxvQkFBb0I7QUFBQSxNQUNwQixjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixlQUFlLEVBQUUsT0FBTyxLQUFLLFdBQVcsS0FBSyxZQUFZLElBQUk7QUFBQSxJQUMvRDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLGlCQUFpQjtBQUFBLE1BQ2pCLGFBQWE7QUFBQSxNQUNiLGdCQUFnQjtBQUFBLE1BQ2hCLGNBQWM7QUFBQSxNQUNkLEtBQUs7QUFBQSxNQUNMLG9CQUFvQjtBQUFBLE1BQ3BCLGNBQWM7QUFBQSxNQUNkLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLGVBQWUsRUFBRSxPQUFPLEtBQUssV0FBVyxLQUFLLFlBQVksSUFBSTtBQUFBLElBQy9EO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsZ0JBQWdCO0FBQUEsTUFDaEIsY0FBYztBQUFBLE1BQ2QsaUJBQWlCO0FBQUEsTUFDakIsYUFBYTtBQUFBLE1BQ2IsZ0JBQWdCO0FBQUEsTUFDaEIsY0FBYztBQUFBLE1BQ2QsS0FBSztBQUFBLE1BQ0wsb0JBQW9CO0FBQUEsTUFDcEIsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsZUFBZSxFQUFFLE9BQU8sS0FBSyxXQUFXLEtBQUssWUFBWSxFQUFJO0FBQUEsSUFDL0Q7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxNQUNqQixhQUFhO0FBQUEsTUFDYixnQkFBZ0I7QUFBQSxNQUNoQixjQUFjO0FBQUEsTUFDZCxLQUFLO0FBQUEsTUFDTCxvQkFBb0I7QUFBQSxNQUNwQixjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsTUFDYixlQUFlO0FBQUEsTUFDZixlQUFlLEVBQUUsT0FBTyxHQUFLLFdBQVcsS0FBSyxZQUFZLElBQUk7QUFBQSxJQUMvRDtBQUFBLEVBQ0Y7QUFFTyxNQUFNLFdBQXlCO0FBQUEsSUFDcEM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxNQUNiLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGlCQUFpQjtBQUFBLElBQ25CO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osY0FBYztBQUFBLE1BQ2QsaUJBQWlCO0FBQUEsSUFDbkI7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixjQUFjO0FBQUEsTUFDZCxpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxNQUNiLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGlCQUFpQjtBQUFBLElBQ25CO0FBQUEsRUFDRjtBQUVPLFdBQVMsa0JBQWtCLFdBSWhDO0FBQ0EsUUFBSSxhQUFhO0FBQ2pCLFFBQUksZUFBZTtBQUNuQixRQUFJLGtCQUFrQjtBQUN0QixlQUFXLE9BQU8sVUFBVTtBQUMxQixVQUFJLFVBQVUsU0FBUyxJQUFJLEVBQUUsR0FBRztBQUM5QixzQkFBYyxJQUFJO0FBQ2xCLHdCQUFnQixJQUFJO0FBQ3BCLDJCQUFtQixJQUFJO0FBQUEsTUFDekI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxFQUFFLFlBQVksY0FBYyxnQkFBZ0I7QUFBQSxFQUNyRDs7O0FDN0pPLFdBQVMsbUJBQW1CLE9BQW9CLG1CQUtyRDtBQUNBLFVBQU0sVUFBVSxrQkFBa0IsaUJBQWlCO0FBQ25ELFVBQU0sV0FBVyxNQUFNLE1BQ25CLEtBQUssSUFBSSxNQUFNLE1BQU0scUJBQXFCLFFBQVEsWUFBWSxJQUM5RDtBQUNKLFVBQU0sV0FBVyxTQUFTLE1BQU0sZUFBZSxRQUFRLGNBQWMsVUFBVSxRQUFRLENBQUMsQ0FBQztBQUN6RixVQUFNLFVBQVUsUUFBUSxrQkFBa0IsSUFBSSxPQUFPO0FBQ3JELFVBQU0sWUFBWSxJQUFJLFFBQVE7QUFDOUIsV0FBTyxFQUFFLFVBQVUsVUFBVSxTQUFTLFVBQVU7QUFBQSxFQUNsRDtBQU1PLFdBQVMsd0JBQ2QsZ0JBQ0EsT0FDQSxxQkFDUTtBQUNSLFVBQU0sS0FBSyxLQUFLLElBQUksS0FBSyxLQUFLO0FBQzlCLFVBQU0sS0FBSyxLQUFLLElBQUksS0FBSyxtQkFBbUI7QUFDNUMsVUFBTSxRQUFRLE1BQU0sTUFBTSxJQUFJLEtBQUs7QUFDbkMsV0FBTyxLQUFLLEtBQUssS0FBSyxJQUFJLEdBQUcsY0FBYyxJQUFJLEtBQUs7QUFBQSxFQUN0RDtBQU1PLFdBQVMsbUJBQ2QsT0FDQSxRQUNBLG1CQUNBLEtBQUssTUFDVztBQUNoQixVQUFNLEVBQUUsVUFBVSxRQUFRLElBQUksbUJBQW1CLE9BQU8saUJBQWlCO0FBQ3pFLFVBQU0sU0FBUyxLQUFLLElBQUksR0FBSyxPQUFPLEtBQUs7QUFDekMsVUFBTSxTQUFTLEtBQUssSUFBSSxLQUFLLElBQUksR0FBSyxPQUFPLFVBQVUsR0FBRyxRQUFRO0FBQ2xFLFVBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxPQUFPLFNBQVM7QUFFN0MsVUFBTSxVQUE2QixDQUFDO0FBQ3BDLFFBQUksSUFBSTtBQUNSLFFBQUksSUFBSTtBQUNSLFFBQUksSUFBSTtBQUNSLFFBQUksSUFBSTtBQUNSLFFBQUksZUFBZTtBQUNuQixRQUFJLFdBQVc7QUFFZixVQUFNLFVBQVUsS0FBSyxJQUFJLE1BQU0sZUFBZSxLQUFLLFNBQVUsU0FBUyxTQUFVLFNBQVMsQ0FBRztBQUU1RixZQUFRLEtBQUssRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLFNBQVMsTUFBTSxDQUFDO0FBRTdELFdBQU8sSUFBSSxTQUFTO0FBQ2xCLFlBQU0sVUFBVSxLQUFLO0FBQ3JCLFlBQU0sVUFBVSxVQUFVLENBQUMsU0FBUztBQUdwQyxZQUFNLFFBQVE7QUFDZCxZQUFNLFFBQVE7QUFDZCxZQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxPQUFPO0FBQ3RDLFVBQUksU0FBUyxVQUFVLFNBQVM7QUFDaEMsWUFBTSxLQUFLLElBQUksU0FBUztBQUd4QixVQUFJLFFBQVEsUUFBUSxPQUFPLFFBQVEsS0FBSztBQUN4QyxVQUFJLFNBQVM7QUFFYixVQUFJLFdBQVcsU0FBUyxHQUFHO0FBRXpCLFlBQUksUUFBUSxLQUFLLEtBQUssSUFBSSxRQUFRLEtBQUssSUFBSSxNQUFNO0FBQy9DLGdCQUFNLE9BQU8sU0FBUyxRQUFRO0FBQzlCLG1CQUFTLEtBQUssS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsSUFBSSxDQUFDO0FBQUEsUUFDN0MsT0FBTztBQUNMLG1CQUFTO0FBQUEsUUFDWDtBQUNBLGdCQUFRO0FBQ1IsY0FBTUMsTUFBSyxNQUFNLFFBQVE7QUFDekIsYUFBS0E7QUFDTCxhQUFLO0FBQ0wsY0FBTSxXQUFXLENBQUMsSUFBSSxLQUFLLElBQUksVUFBVSxNQUFNLElBQUk7QUFDbkQsbUJBQVcsS0FBSyxJQUFJLFVBQVUsS0FBSyxJQUFJLFFBQVEsQ0FBQztBQUNoRCxnQkFBUSxLQUFLLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsVUFBVSxHQUFHLFNBQVMsS0FBSyxDQUFDO0FBQzdEO0FBQUEsTUFDRjtBQUVBLFlBQU0sS0FBSyxPQUFPLFFBQVEsU0FBUztBQUNuQyxVQUFJO0FBQ0osV0FBSztBQUNMLFdBQUs7QUFFTCxVQUFJLElBQUksYUFBYyxnQkFBZTtBQUNyQyxVQUFJLEtBQUssSUFBSSxDQUFDLElBQUksU0FBVSxZQUFXLEtBQUssSUFBSSxDQUFDO0FBRWpELGNBQVEsS0FBSyxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxRQUFRLENBQUM7QUFBQSxJQUN6QztBQUVBLFVBQU0sbUJBQW1CLHdCQUF3QixNQUFNLGdCQUFnQixRQUFRLE1BQU07QUFFckYsV0FBTztBQUFBLE1BQ0w7QUFBQSxNQUNBLHFCQUFxQjtBQUFBLE1BQ3JCO0FBQUEsTUFDQSxVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZjtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVPLFdBQVMsaUJBQWlCLE1BQXNCLEdBQTRCO0FBQ2pGLFVBQU0sTUFBTSxLQUFLO0FBQ2pCLFFBQUksSUFBSSxXQUFXLEdBQUc7QUFDcEIsYUFBTyxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsU0FBUyxNQUFNO0FBQUEsSUFDeEQ7QUFDQSxRQUFJLEtBQUssRUFBRyxRQUFPLElBQUksQ0FBQztBQUN4QixVQUFNLE9BQU8sSUFBSSxJQUFJLFNBQVMsQ0FBQztBQUMvQixRQUFJLEtBQUssS0FBSyxFQUFHLFFBQU87QUFHeEIsUUFBSSxLQUFLO0FBQ1QsUUFBSSxLQUFLLElBQUksU0FBUztBQUN0QixXQUFPLEtBQUssSUFBSSxJQUFJO0FBQ2xCLFlBQU0sTUFBTyxLQUFLLE1BQU87QUFDekIsVUFBSSxJQUFJLEdBQUcsRUFBRSxLQUFLLEVBQUcsTUFBSztBQUFBLFVBQ3JCLE1BQUs7QUFBQSxJQUNaO0FBQ0EsVUFBTSxLQUFLLElBQUksRUFBRTtBQUNqQixVQUFNLEtBQUssSUFBSSxFQUFFO0FBQ2pCLFVBQU0sT0FBTyxLQUFLLElBQUksTUFBTSxHQUFHLElBQUksR0FBRyxDQUFDO0FBQ3ZDLFVBQU0sS0FBSyxJQUFJLEdBQUcsS0FBSztBQUN2QixXQUFPO0FBQUEsTUFDTDtBQUFBLE1BQ0EsR0FBRyxHQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsS0FBSztBQUFBLE1BQzFCLEdBQUcsR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFBQSxNQUMxQixHQUFHLEdBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxLQUFLO0FBQUEsTUFDMUIsR0FBRyxHQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsS0FBSztBQUFBLE1BQzFCLFNBQVMsSUFBSSxNQUFNLEdBQUcsVUFBVSxHQUFHO0FBQUEsSUFDckM7QUFBQSxFQUNGO0FBRU8sV0FBUyxZQUNkLE9BQ0EsUUFDQSxNQUNBLG1CQUNBLGlCQUNBLG1CQUNZO0FBQ1osVUFBTSxFQUFFLFVBQVUsSUFBSSxtQkFBbUIsT0FBTyxpQkFBaUI7QUFDakUsVUFBTSxnQkFBZ0IscUJBQXFCLEtBQUs7QUFDaEQsVUFBTSxnQkFBZ0IsZ0JBQWdCLE1BQU07QUFDNUMsVUFBTSxTQUFTLEtBQUssSUFBSSxhQUFhO0FBQ3JDLFVBQU0sYUFBYSxPQUFPLFFBQVEsTUFBTTtBQUN4QyxVQUFNLGNBQWMsS0FBSyxJQUFJLFVBQVU7QUFFdkMsUUFBSSxVQUFzQjtBQUMxQixRQUFJLG1CQUFtQixnQkFBZ0IsTUFBTSxpQkFBaUIsTUFBTSxjQUFjO0FBQ2hGLGdCQUFVO0FBQUEsSUFDWixXQUFXLGdCQUFnQixNQUFNLGlCQUFpQixNQUFNLGNBQWM7QUFDcEUsZ0JBQVU7QUFBQSxJQUNaO0FBRUEsUUFBSSxRQUFtQjtBQUN2QixRQUFJLFFBQVE7QUFDWixRQUFJLHNCQUFzQjtBQUMxQixRQUFJLE9BQU87QUFFWCxRQUFJLFlBQVksYUFBYTtBQUMzQixhQUFPLGtCQUNILDBCQUEwQixjQUFjLFFBQVEsQ0FBQyxDQUFDLHdGQUNsRCxvRUFBK0QsY0FBYyxRQUFRLENBQUMsQ0FBQztBQUMzRiw0QkFBc0I7QUFBQSxJQUN4QixXQUFXLFlBQVksY0FBYztBQUNuQyxhQUFPLFdBQVcsS0FBSyxJQUFJLGFBQWEsRUFBRSxRQUFRLENBQUMsQ0FBQztBQUNwRCw0QkFBc0I7QUFBQSxJQUN4QixPQUFPO0FBQ0wsWUFBTSxnQkFBZ0IsS0FBSyxJQUFJLEdBQUcsSUFBSSxTQUFTLE1BQU0sWUFBWTtBQUNqRSxZQUFNLGlCQUFpQixLQUFLLElBQUksR0FBRyxJQUFJLGVBQWUsTUFBTSxpQkFBaUIsRUFBRTtBQUMvRSxZQUFNLGFBQWEsS0FBSyxZQUFZLE1BQU0sZ0JBQWdCLElBQUk7QUFFOUQsWUFBTSxZQUFZLE1BQU0sZ0JBQWdCLE1BQU0saUJBQWlCLE1BQU0sY0FBYztBQUNuRixjQUFRLEtBQUssTUFBTSxRQUFRO0FBRTNCLFVBQUksVUFBVSxNQUFNLGVBQWUsUUFBUSxlQUFlLE1BQU0sa0JBQWtCLEtBQUssWUFBWSxNQUFNLGdCQUFnQixHQUFLO0FBQzVILGdCQUFRO0FBQ1IsOEJBQXNCO0FBQ3RCLGVBQU8sMENBQXFDLGNBQWMsUUFBUSxDQUFDLENBQUM7QUFBQSxNQUN0RSxXQUFXLFVBQVUsTUFBTSxlQUFlLFFBQVEsZUFBZSxNQUFNLGlCQUFpQixLQUFLO0FBQzNGLGdCQUFRO0FBQ1IsOEJBQXNCO0FBQ3RCLGVBQU8seUVBQXlFLE1BQU0sWUFBWSxRQUFRLENBQUMsQ0FBQztBQUFBLE1BQzlHLE9BQU87QUFDTCxnQkFBUTtBQUNSLDhCQUFzQjtBQUN0QixlQUFPLGtFQUE2RCxNQUFNLFlBQVksUUFBUSxDQUFDLENBQUM7QUFBQSxNQUNsRztBQUFBLElBQ0Y7QUFFQSxXQUFPO0FBQUEsTUFDTDtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsWUFBWSxPQUFPO0FBQUEsTUFDbkI7QUFBQSxNQUNBLFVBQVUsS0FBSztBQUFBLE1BQ2YsY0FBYyxLQUFLO0FBQUEsTUFDbkIsVUFBVSxLQUFLO0FBQUEsTUFDZjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ25PQSxNQUFNLFdBQVc7QUFDakIsTUFBTSxpQkFBaUIsb0JBQUksSUFBb0I7QUFFeEMsTUFBTSxlQUF5QjtBQUFBLElBQ3BDLGVBQWU7QUFBQSxJQUNmLGVBQWU7QUFBQSxJQUNmLFlBQVk7QUFBQSxJQUNaLGVBQWU7QUFBQSxJQUNmLGFBQWEsQ0FBQztBQUFBLElBQ2QsbUJBQW1CLENBQUM7QUFBQSxJQUNwQixPQUFPO0FBQUEsRUFDVDtBQUVBLFdBQVMsYUFBYSxLQUF3QjtBQUM1QyxRQUFJLENBQUMsT0FBTyxPQUFPLFFBQVEsVUFBVTtBQUNuQyxhQUFPLGdCQUFnQixZQUFZO0FBQUEsSUFDckM7QUFDQSxVQUFNLE1BQU07QUFDWixVQUFNLFNBQW9DLENBQUM7QUFDM0MsUUFBSSxJQUFJLGVBQWUsT0FBTyxJQUFJLGdCQUFnQixVQUFVO0FBQzFELGlCQUFXLENBQUMsR0FBRyxDQUFDLEtBQUssT0FBTyxRQUFRLElBQUksV0FBc0MsR0FBRztBQUMvRSxjQUFNLEtBQUssT0FBTyxDQUFDO0FBQ25CLFlBQUksT0FBTyxTQUFTLEVBQUUsTUFBTSxNQUFNLFVBQVUsTUFBTSxZQUFZLE1BQU0sWUFBWSxNQUFNLFNBQVM7QUFDN0YsaUJBQU8sRUFBRSxJQUFJO0FBQUEsUUFDZjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQ0EsV0FBTztBQUFBLE1BQ0wsZUFBZTtBQUFBLE1BQ2YsZUFBZSxPQUFPLFNBQVMsSUFBSSxhQUFhLElBQUksS0FBSyxJQUFJLEdBQUcsT0FBTyxJQUFJLGFBQWEsQ0FBQyxJQUFJO0FBQUEsTUFDN0YsWUFBWSxPQUFPLFNBQVMsSUFBSSxVQUFVLElBQUksS0FBSyxJQUFJLEdBQUcsT0FBTyxJQUFJLFVBQVUsQ0FBQyxJQUFJO0FBQUEsTUFDcEYsZUFBZSxPQUFPLFNBQVMsSUFBSSxhQUFhLElBQzVDLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxPQUFPLElBQUksYUFBYSxDQUFDLENBQUMsQ0FBQyxJQUM5RDtBQUFBLE1BQ0osYUFBYTtBQUFBLE1BQ2IsbUJBQW1CLE1BQU0sUUFBUSxJQUFJLGlCQUFpQixJQUNsRCxJQUFJLGtCQUFrQixPQUFPLENBQUMsTUFBbUIsT0FBTyxNQUFNLFFBQVEsSUFDdEUsQ0FBQztBQUFBLE1BQ0wsT0FBTyxRQUFRLElBQUksS0FBSztBQUFBLElBQzFCO0FBQUEsRUFDRjtBQUVBLGlCQUFzQixlQUFrQztBQUN0RCxVQUFNLFVBQVUsT0FBTyxZQUFZO0FBQ25DLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixjQUFNLE1BQU0sTUFBTSxRQUFRLEtBQUs7QUFBQSxVQUM3QixRQUFRLElBQWEsVUFBVSxJQUFJO0FBQUEsVUFDbkMsSUFBSSxRQUFjLENBQUMsWUFBWSxXQUFXLE1BQU0sUUFBUSxJQUFJLEdBQUcsR0FBRyxDQUFDO0FBQUEsUUFDckUsQ0FBQztBQUNELGVBQU8sYUFBYSxHQUFHO0FBQUEsTUFDekIsUUFBUTtBQUNOLGVBQU8sZ0JBQWdCLFlBQVk7QUFBQSxNQUNyQztBQUFBLElBQ0Y7QUFFQSxRQUFJO0FBQ0YsWUFBTSxTQUFTLE9BQU8sYUFBYSxRQUFRLFFBQVE7QUFDbkQsVUFBSSxPQUFRLFFBQU8sYUFBYSxLQUFLLE1BQU0sTUFBTSxDQUFDO0FBQUEsSUFDcEQsUUFBUTtBQUNOLFlBQU0sTUFBTSxlQUFlLElBQUksUUFBUTtBQUN2QyxVQUFJLElBQUssUUFBTyxhQUFhLEtBQUssTUFBTSxHQUFHLENBQUM7QUFBQSxJQUM5QztBQUNBLFdBQU8sZ0JBQWdCLFlBQVk7QUFBQSxFQUNyQztBQUVBLGlCQUFzQixnQkFBZ0IsTUFBK0I7QUFDbkUsVUFBTSxVQUFVLE9BQU8sWUFBWTtBQUNuQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLElBQUksVUFBVSxJQUFJO0FBQ2hDO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxVQUFNLGFBQWEsS0FBSyxVQUFVLElBQUk7QUFDdEMsUUFBSTtBQUNGLGFBQU8sYUFBYSxRQUFRLFVBQVUsVUFBVTtBQUFBLElBQ2xELFFBQVE7QUFDTixxQkFBZSxJQUFJLFVBQVUsVUFBVTtBQUFBLElBQ3pDO0FBQUEsRUFDRjtBQUVPLFdBQVMsaUJBQWlCLGFBQXlDO0FBQ3hFLFVBQU0sVUFBVSxPQUFPLFlBQVk7QUFDbkMsUUFBSSxTQUFTLFlBQVk7QUFDdkIsVUFBSTtBQUNGLGVBQU8sUUFBUTtBQUFBLFVBQ2IsT0FBTztBQUFBLFlBQ0wsQ0FBQyxRQUFRLEdBQUcsWUFBWTtBQUFBLFlBQ3hCLFlBQVksWUFBWSxFQUFFO0FBQUEsVUFDNUI7QUFBQSxVQUNBLEVBQUUsWUFBWSxJQUFNO0FBQUEsUUFDdEI7QUFBQSxNQUNGLFFBQVE7QUFDTixlQUFPLE1BQU07QUFBQSxRQUFDO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxNQUFNO0FBQUEsSUFBQztBQUFBLEVBQ2hCOzs7QUN0R0Esc0JBQW1CO0FBR1osTUFBTSxtQkFBbUI7QUFDaEMsTUFBTSxlQUFlO0FBb0JkLE1BQU0sYUFBTixjQUF5QixjQUFBQyxRQUFPLE1BQU07QUFBQSxJQUNuQztBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsaUJBQTRDLENBQUM7QUFBQSxJQUM3QztBQUFBLElBQ0E7QUFBQSxJQUVBLGVBQW1DO0FBQUEsSUFDbkMsWUFBWTtBQUFBLElBQ1osY0FBYztBQUFBLElBQ2QsV0FBVztBQUFBLElBQ1gsUUFBUTtBQUFBLElBQ1IsaUJBQWlCO0FBQUEsSUFDakIscUJBQXFCO0FBQUEsSUFFckIsWUFBd0IsQ0FBQztBQUFBLElBQ3pCLFlBQTJCLENBQUM7QUFBQSxJQUM1QjtBQUFBLElBRVIsWUFBWSxTQUFzQjtBQUNoQyxZQUFNLEVBQUUsS0FBSyxhQUFhLENBQUM7QUFDM0IsV0FBSyxrQkFBa0I7QUFBQSxJQUN6QjtBQUFBLElBRU8sVUFBZ0I7QUFDckIsV0FBSyxLQUFLLE1BQU0sZ0JBQWdCLHFDQUFxQztBQUNyRSxXQUFLLEtBQUssTUFBTSxhQUFhLGtDQUFrQztBQUMvRCxXQUFLLEtBQUssTUFBTSxlQUFlLGdDQUFnQztBQUMvRCxXQUFLLEtBQUssTUFBTSxnQkFBZ0IsaUNBQWlDO0FBQUEsSUFDbkU7QUFBQSxJQUVPLFNBQWU7QUFDcEIsV0FBSyxpQkFBaUIsQ0FBQztBQUN2QixXQUFLLFlBQVksQ0FBQztBQUNsQixXQUFLLFlBQVksQ0FBQztBQUNsQixXQUFLLGlCQUFpQjtBQUV0QixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFHckIsV0FBSyxVQUFVLEtBQUssSUFBSSxXQUFXLEdBQUcsR0FBRyxHQUFHLEtBQUssTUFBTSxJQUFJLElBQUksR0FBRyxjQUFjLEVBQUUsVUFBVSxHQUFHLENBQUM7QUFDaEcsV0FBSyxhQUFhLEtBQUssSUFBSSxXQUFXLEdBQUcsS0FBSyxNQUFNLElBQUksSUFBSSxHQUFHLEdBQUcsS0FBSyxLQUFLLElBQUksSUFBSSxHQUFHLFdBQVcsRUFBRSxVQUFVLEdBQUcsQ0FBQztBQUdsSCxXQUFLLGdCQUFnQixLQUFLLElBQUksU0FBUztBQUN2QyxXQUFLLGNBQWMsU0FBUyxDQUFDO0FBRzdCLFdBQUssVUFBVSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsY0FBYyxFQUFFLFVBQVUsS0FBSyxDQUFDO0FBQ3BFLFdBQUssUUFBUSxTQUFTLENBQUM7QUFHdkIsV0FBSyxXQUFXLEtBQUssSUFBSSxNQUFNLGNBQWMsR0FBRyxhQUFhLEVBQUUsVUFBVSxLQUFLLElBQUk7QUFDbEYsV0FBSyxTQUFTLFNBQVMsQ0FBQztBQUd4QixXQUFLLGFBQWEsS0FBSyxJQUFJLFNBQVM7QUFDcEMsV0FBSyxXQUFXLFNBQVMsQ0FBQztBQUcxQixXQUFLLGVBQWUsS0FBSyxJQUFJLFNBQVM7QUFDdEMsV0FBSyxhQUFhLFNBQVMsRUFBRTtBQUU3QixXQUFLLFdBQVcsS0FBSyxJQUNsQixLQUFLLEdBQUcsR0FBRyxjQUFjO0FBQUEsUUFDeEIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsaUJBQWlCO0FBQUEsUUFDakIsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUN4QixDQUFDLEVBQ0EsVUFBVSxLQUFLLENBQUMsRUFDaEIsU0FBUyxFQUFFO0FBRWQsV0FBSyxlQUFlLEtBQUssSUFDdEIsS0FBSyxHQUFHLEdBQUcsZ0JBQWdCO0FBQUEsUUFDMUIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLFFBQ1AsaUJBQWlCO0FBQUEsUUFDakIsU0FBUyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUN4QixDQUFDLEVBQ0EsVUFBVSxLQUFLLENBQUMsRUFDaEIsU0FBUyxFQUFFO0FBRWQsV0FBSyxjQUFjLEdBQUcsQ0FBQztBQUN2QixXQUFLLFlBQVksR0FBRyxDQUFDO0FBRXJCLFlBQU0sZUFBZSxDQUFDLGFBQWtDO0FBQ3RELGFBQUssWUFBWSxTQUFTLE9BQU8sU0FBUyxNQUFNO0FBQUEsTUFDbEQ7QUFDQSxXQUFLLE1BQU0sR0FBRyxVQUFVLFlBQVk7QUFDcEMsV0FBSyxPQUFPLEtBQUssWUFBWSxNQUFNO0FBQ2pDLGFBQUssTUFBTSxJQUFJLFVBQVUsWUFBWTtBQUFBLE1BQ3ZDLENBQUM7QUFFRCxVQUFJLEtBQUssY0FBYztBQUNyQixhQUFLLGVBQWUsS0FBSyxZQUFZO0FBQUEsTUFDdkM7QUFFQSxXQUFLLGtCQUFrQjtBQUFBLElBQ3pCO0FBQUEsSUFFUSxjQUFjLEdBQVcsR0FBaUI7QUFDaEQsV0FBSyxZQUFZLENBQUM7QUFDbEIsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsYUFBSyxVQUFVLEtBQUs7QUFBQSxVQUNsQixHQUFHLEtBQUssT0FBTyxLQUFLLElBQUk7QUFBQSxVQUN4QixHQUFHLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDbkIsS0FBSyxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDMUIsT0FBTyxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsUUFDL0IsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxXQUFtQjtBQUN6QixhQUFPLEtBQUssTUFBTSxLQUFLLE1BQU0sU0FBUyxJQUFJO0FBQUEsSUFDNUM7QUFBQSxJQUVRLFlBQVksR0FBVyxHQUFpQjtBQUM5QyxVQUFJLENBQUMsS0FBSyxXQUFXLENBQUMsS0FBSyxXQUFZO0FBQ3ZDLFlBQU0sT0FBTyxLQUFLLE1BQU0sSUFBSSxJQUFJO0FBQ2hDLFlBQU0sWUFBWSxLQUFLLE1BQU0sSUFBSSxJQUFJO0FBQ3JDLFlBQU0sVUFBVSxLQUFLLElBQUksSUFBSSxJQUFJLFNBQVM7QUFFMUMsV0FBSyxRQUFRLFlBQVksR0FBRyxDQUFDLEVBQUUsUUFBUSxHQUFHLElBQUk7QUFDOUMsWUFBTSxXQUFXLE9BQU87QUFDeEIsV0FBSyxRQUFRLGFBQWEsVUFBVSxRQUFRO0FBRTVDLFdBQUssV0FBVyxZQUFZLEdBQUcsU0FBUyxFQUFFLFFBQVEsR0FBRyxPQUFPO0FBQzVELFlBQU0sY0FBYyxVQUFVO0FBQzlCLFdBQUssV0FBVyxhQUFhLEtBQUssSUFBSSxNQUFNLGNBQWMsR0FBRyxHQUFHLFdBQVc7QUFFM0UsWUFBTSxXQUFXLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxNQUFPLElBQUksT0FBUSxHQUFHLENBQUM7QUFDaEUsV0FBSyxTQUFTLFNBQVMsUUFBUTtBQUUvQixZQUFNLGVBQWUsS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLE1BQU8sSUFBSSxPQUFRLEdBQUcsQ0FBQztBQUNwRSxXQUFLLFFBQVEsU0FBUyxZQUFZO0FBRWxDLFdBQUssY0FBYyxHQUFHLENBQUM7QUFDdkIsV0FBSyxpQkFBaUI7QUFBQSxJQUN4QjtBQUFBLElBRU8sZUFBZSxPQUEwQjtBQUM5QyxXQUFLLGVBQWU7QUFDcEIsV0FBSyxRQUFRLE1BQU07QUFDbkIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssY0FBYztBQUNuQixXQUFLLFdBQVc7QUFDaEIsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxZQUFZLENBQUM7QUFFbEIsVUFBSSxDQUFDLEtBQUssU0FBUyxDQUFDLEtBQUssSUFBSSxTQUFTLEVBQUc7QUFHekMsaUJBQVcsT0FBTyxLQUFLLGVBQWdCLEtBQUksUUFBUTtBQUNuRCxXQUFLLGlCQUFpQixDQUFDO0FBRXZCLFlBQU0sWUFBWSxNQUFNLGtCQUFrQjtBQUMxQyxlQUFTLElBQUksR0FBRyxLQUFLLFdBQVcsS0FBSyxJQUFJO0FBQ3ZDLGNBQU0sTUFBTSxLQUFLLElBQ2QsS0FBSyxHQUFHLEdBQUcsR0FBRyxDQUFDLEtBQUs7QUFBQSxVQUNuQixZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsVUFBVSxLQUFLLENBQUMsRUFDaEIsU0FBUyxDQUFDO0FBQ2IsWUFBSSxRQUFRLFVBQVUsQ0FBQztBQUN2QixhQUFLLGVBQWUsS0FBSyxHQUFHO0FBQUEsTUFDOUI7QUFFQSxVQUFJLEtBQUssU0FBUztBQUNoQixhQUFLLFFBQVEsU0FBUyxDQUFDLEVBQUUsU0FBUyxDQUFDO0FBQUEsTUFDckM7QUFFQSxXQUFLLGlCQUFpQjtBQUFBLElBQ3hCO0FBQUEsSUFFTyxhQUFhLFFBQWdCLFVBQWtCLE9BQXFCO0FBQ3pFLFdBQUssWUFBWTtBQUNqQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxXQUFXO0FBQUEsSUFDbEI7QUFBQSxJQUVPLHVCQUE2QjtBQUNsQyxVQUFJLEtBQUssZUFBZ0I7QUFDekIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxRQUFRLEtBQUssTUFBTSxLQUFLLEtBQUs7QUFFbEMsWUFBTSxRQUFRLEtBQUssU0FBUztBQUM1QixZQUFNLGlCQUFpQixLQUFLLGdCQUFnQixLQUFLLGNBQWMsbUJBQW1CLEdBQUc7QUFHckYsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsYUFBSyxVQUFVLEtBQUs7QUFBQSxVQUNsQixHQUFHLGtCQUFrQixLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDNUMsR0FBRyxRQUFRLEtBQUssS0FBSyxPQUFPLElBQUk7QUFBQSxVQUNoQyxJQUFJLEtBQUssS0FBSyxPQUFPLElBQUk7QUFBQSxVQUN6QixJQUFJLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMxQixNQUFNO0FBQUEsVUFDTixTQUFTLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMvQixNQUFNLElBQUksS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMxQixPQUFPLElBQUksTUFBTSxJQUFJLFdBQVc7QUFBQSxRQUNsQyxDQUFDO0FBQUEsTUFDSDtBQUVBLFVBQUksS0FBSyxTQUFTO0FBQ2hCLGFBQUssT0FBTyxJQUFJO0FBQUEsVUFDZCxTQUFTLEtBQUs7QUFBQSxVQUNkLE9BQU87QUFBQSxVQUNQLEdBQUcsS0FBSyxRQUFRLElBQUk7QUFBQSxVQUNwQixVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsUUFDUixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFnQixRQUF3QjtBQUM5QyxhQUFPLGdCQUFnQixTQUFTLEtBQUssc0JBQXNCO0FBQUEsSUFDN0Q7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixVQUFJLENBQUMsS0FBSyxnQkFBZ0IsQ0FBQyxLQUFLLGNBQWU7QUFDL0MsWUFBTSxRQUFRLEtBQUs7QUFDbkIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUNyQixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFlBQU0sUUFBUSxLQUFLLFNBQVM7QUFDNUIsWUFBTSxZQUFZLEtBQUssTUFBTSxJQUFJLElBQUk7QUFHckMsWUFBTSxlQUFlLEtBQUssSUFBSSxHQUFHLEtBQUssWUFBYSxJQUFJLE9BQVEsZ0JBQWdCO0FBQy9FLFdBQUssdUJBQXVCLGVBQWUsS0FBSyxzQkFBc0I7QUFHdEUsV0FBSyxRQUFRLGdCQUFnQixLQUFLLHFCQUFxQjtBQUN2RCxXQUFLLFdBQVcsZ0JBQWdCLEtBQUsscUJBQXFCO0FBRTFELFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBR1IsVUFBSSxLQUFLLE9BQU87QUFDZCxVQUFFLFVBQVUsT0FBVSxJQUFJO0FBQzFCLFVBQUUsU0FBUyxHQUFHLFdBQVcsR0FBRyxJQUFJLFNBQVM7QUFBQSxNQUMzQztBQUdBLFlBQU0sU0FBUyxLQUFLLGdCQUFnQixDQUFDO0FBQ3JDLFVBQUksU0FBUyxPQUFPLFNBQVMsSUFBSSxJQUFJO0FBQ25DLFVBQUUsVUFBVSxHQUFHLE9BQVUsR0FBRztBQUM1QixVQUFFLFlBQVksUUFBUSxZQUFZLEdBQUcsUUFBUSxJQUFJLENBQUM7QUFBQSxNQUNwRDtBQUdBLFlBQU0sT0FBTyxNQUFNLGtCQUFrQjtBQUNyQyxlQUFTLElBQUksR0FBRyxLQUFLLE1BQU0sS0FBSyxJQUFJO0FBQ2xDLGNBQU0sS0FBSyxLQUFLLGdCQUFnQixDQUFDO0FBQ2pDLFlBQUksS0FBSyxPQUFPLEtBQUssSUFBSSxHQUFJO0FBQzdCLGNBQU0sUUFBUSxJQUFJLE9BQU87QUFDekIsVUFBRSxVQUFVLFFBQVEsSUFBSSxHQUFHLFNBQVUsUUFBUSxPQUFPLElBQUk7QUFDeEQsVUFBRSxZQUFZLElBQUksUUFBUSxHQUFHLElBQUksU0FBUyxRQUFRLEtBQUssR0FBRztBQUFBLE1BQzVEO0FBRUEsaUJBQVcsT0FBTyxLQUFLLGdCQUFnQjtBQUNyQyxjQUFNLElBQUksSUFBSSxRQUFRLFFBQVE7QUFDOUIsY0FBTSxLQUFLLEtBQUssZ0JBQWdCLENBQUM7QUFDakMsWUFBSSxZQUFZLElBQUksUUFBUSxFQUFFO0FBQzlCLFlBQUksV0FBVyxLQUFLLE9BQU8sS0FBSyxJQUFJLEVBQUU7QUFBQSxNQUN4QztBQUdBLFlBQU0sV0FBVyxLQUFLLGdCQUFnQixNQUFNLGlCQUFpQixNQUFNLFlBQVk7QUFDL0UsWUFBTSxTQUFTLEtBQUssZ0JBQWdCLE1BQU0saUJBQWlCLE1BQU0sWUFBWTtBQUM3RSxZQUFNLFlBQVksS0FBSyxnQkFBZ0IsTUFBTSxjQUFjO0FBQzNELFlBQU0sT0FBTyxLQUFLLElBQUksR0FBRyxTQUFTLFFBQVE7QUFFMUMsVUFBSSxTQUFTLE9BQU8sV0FBVyxJQUFJLElBQUk7QUFFckMsVUFBRSxVQUFVLE9BQVUsSUFBSTtBQUMxQixVQUFFLFNBQVMsVUFBVSxZQUFZLEdBQUcsTUFBTSxJQUFJLFlBQVksRUFBRTtBQUc1RCxVQUFFLFVBQVUsR0FBRyxPQUFVLEdBQUc7QUFDNUIsVUFBRSxXQUFXLFVBQVUsWUFBWSxHQUFHLE1BQU0sSUFBSSxZQUFZLEVBQUU7QUFHOUQsVUFBRSxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQzdCLFVBQUUsWUFBWSxXQUFXLFlBQVksR0FBRyxXQUFXLElBQUksQ0FBQztBQUFBLE1BQzFEO0FBRUEsV0FBSyxTQUFTLFFBQVEsT0FBTyxNQUFNLGNBQWMsU0FBTSxNQUFNLFlBQVksR0FBRztBQUM1RSxXQUFLLFNBQVMsWUFBWSxXQUFXLFlBQVksQ0FBQztBQUNsRCxXQUFLLFNBQVMsV0FBVyxZQUFZLE9BQU8sWUFBWSxJQUFJLEVBQUU7QUFHOUQsWUFBTSxXQUFXLEtBQUssZ0JBQWdCLE1BQU0sZUFBZTtBQUMzRCxVQUFJLENBQUMsS0FBSyxnQkFBZ0I7QUFDeEIsYUFBSyxRQUFRLFlBQVksVUFBVSxRQUFRLEVBQUU7QUFBQSxNQUMvQyxPQUFPO0FBQ0wsYUFBSyxRQUFRLEtBQUssUUFBUSxFQUFFO0FBQUEsTUFDOUI7QUFDQSxXQUFLLGFBQWEsWUFBWSxVQUFVLFFBQVEsS0FBSyxRQUFRLGdCQUFnQixDQUFDO0FBQzlFLFdBQUssYUFBYSxXQUFXLFdBQVcsT0FBTyxXQUFXLElBQUksRUFBRTtBQUdoRSxZQUFNLFlBQVksS0FBSyxTQUFTLGdCQUFnQixPQUFPO0FBQ3ZELFlBQU0sT0FBTyxLQUFLLGdCQUFnQixLQUFLLFNBQVMsSUFBSTtBQUNwRCxZQUFNLG1CQUFtQixjQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLFdBQVcsTUFBTSxNQUFNLEdBQUc7QUFDMUUsV0FBSyxTQUFTLFlBQVksTUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQzVELFdBQUssU0FBUyxTQUFTLENBQUM7QUFHeEIsWUFBTSxZQUFZO0FBQ2xCLFlBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxJQUFJLFlBQVksQ0FBQztBQUM1QyxZQUFNLE9BQU8sSUFBSTtBQUNqQixZQUFNLGNBQWMsTUFBTSxrQkFBa0I7QUFDNUMsWUFBTSxTQUFTLENBQUMsTUFBYyxZQUFhLEtBQUssSUFBSSxHQUFHLFdBQVcsSUFBSSxjQUFlO0FBRXJGLFFBQUUsVUFBVSxRQUFVLElBQUk7QUFDMUIsUUFBRSxTQUFTLFdBQVcsT0FBTyxHQUFHLE1BQU0sQ0FBQztBQUV2QyxZQUFNLGNBQWMsT0FBTyxNQUFNLGlCQUFpQixNQUFNLFlBQVk7QUFDcEUsWUFBTSxZQUFZLE9BQU8sTUFBTSxpQkFBaUIsTUFBTSxZQUFZO0FBQ2xFLFFBQUUsVUFBVSxPQUFVLElBQUk7QUFDMUIsUUFBRSxTQUFTLGFBQWEsT0FBTyxHQUFHLEtBQUssSUFBSSxHQUFHLFlBQVksV0FBVyxHQUFHLENBQUM7QUFFekUsWUFBTSxjQUFjLE9BQU8sTUFBTSxlQUFlO0FBQ2hELFFBQUUsVUFBVSxVQUFVLElBQUk7QUFDMUIsUUFBRSxTQUFTLGNBQWMsR0FBRyxPQUFPLEdBQUcsR0FBRyxFQUFFO0FBRTNDLFlBQU0sVUFBVSxPQUFPLEtBQUssU0FBUztBQUNyQyxRQUFFLFVBQVUsT0FBVSxJQUFJO0FBQzFCLFFBQUUsU0FBUyxXQUFXLE9BQU8sR0FBRyxLQUFLLElBQUksR0FBRyxVQUFVLFNBQVMsR0FBRyxDQUFDO0FBQ25FLFFBQUUsVUFBVSxVQUFVLENBQUM7QUFDdkIsUUFBRSxXQUFXLFNBQVMsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFBQSxJQUVPLE9BQU8sT0FBZSxPQUFxQjtBQUNoRCxZQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sUUFBUSxHQUFJO0FBQ3RDLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUVyQixXQUFLLGlCQUFpQjtBQUd0QixZQUFNLE9BQU8sS0FBSyxTQUFTO0FBQzNCLFlBQU0sUUFBUSxLQUFLLFNBQVM7QUFDNUIsVUFBSSxLQUFLLGNBQWMsR0FBRztBQUN4QixZQUFJLEtBQUssV0FBVyxPQUFPLEtBQUssT0FBTyxJQUFJLE1BQU07QUFDL0MsZUFBSyxVQUFVLEtBQUs7QUFBQSxZQUNsQixHQUFHLE9BQU8sS0FBSyxTQUFTLGVBQWU7QUFBQSxZQUN2QyxHQUFHLFFBQVEsSUFBSSxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQy9CLElBQUksTUFBTSxLQUFLLGNBQWM7QUFBQSxZQUM3QixLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxZQUM1QixNQUFNO0FBQUEsWUFDTixTQUFTLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxZQUNoQyxNQUFNLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxZQUM1QixPQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSCxXQUFXLEtBQUssV0FBVyxNQUFRLEtBQUssT0FBTyxJQUFJLE1BQU07QUFFdkQsZ0JBQU0sVUFBVSxLQUFLLE9BQU8sSUFBSTtBQUNoQyxlQUFLLFVBQVUsS0FBSztBQUFBLFlBQ2xCLEdBQUcsT0FBTyxLQUFLLFNBQVMsZUFBZSxRQUFRLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxZQUN0RSxHQUFHLFFBQVE7QUFBQSxZQUNYLElBQUksTUFBTSxLQUFLLGNBQWM7QUFBQSxZQUM3QixJQUFJLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxZQUMxQixNQUFNO0FBQUEsWUFDTixTQUFTLFVBQVUsT0FBTztBQUFBLFlBQzFCLE1BQU0sVUFBVSxNQUFNLElBQUksS0FBSyxPQUFPLElBQUk7QUFBQSxZQUMxQyxPQUFPLFVBQVUsV0FBVztBQUFBLFVBQzlCLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUdBLFlBQU0sS0FBSyxLQUFLO0FBQ2hCLFNBQUcsTUFBTTtBQUVULFVBQUksS0FBSyxXQUFXLE1BQVEsS0FBSyxjQUFjLEtBQUs7QUFFbEQsY0FBTSxRQUFRLE9BQU8sS0FBSyxTQUFTLGVBQWU7QUFDbEQsY0FBTSxRQUFRLFFBQVEsS0FBSyxTQUFTLGdCQUFnQjtBQUNwRCxXQUFHLFVBQVUsVUFBVSxJQUFJO0FBQzNCLFdBQUcsV0FBVyxPQUFPLE9BQU8sQ0FBQztBQUM3QixXQUFHLFVBQVUsT0FBVSxJQUFJO0FBQzNCLFdBQUcsWUFBWSxNQUFNLFFBQVEsR0FBRyxLQUFLLFNBQVMsZUFBZSxLQUFLLEVBQUU7QUFBQSxNQUN0RTtBQUVBLGVBQVMsSUFBSSxLQUFLLFVBQVUsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ25ELGNBQU0sSUFBSSxLQUFLLFVBQVUsQ0FBQztBQUMxQixVQUFFLFFBQVE7QUFDVixZQUFJLEVBQUUsUUFBUSxFQUFFLFNBQVM7QUFDdkIsZUFBSyxVQUFVLE9BQU8sR0FBRyxDQUFDO0FBQzFCO0FBQUEsUUFDRjtBQUNBLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsWUFBSSxLQUFLLGVBQWdCLEdBQUUsTUFBTSxNQUFNO0FBQ3ZDLGNBQU0sUUFBUSxJQUFJLEVBQUUsT0FBTyxFQUFFO0FBQzdCLFdBQUcsVUFBVSxFQUFFLE9BQU8sUUFBUSxJQUFJO0FBQ2xDLFdBQUcsV0FBVyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsSUFBSTtBQUFBLE1BQ2hDO0FBR0EsWUFBTSxLQUFLLEtBQUs7QUFDaEIsU0FBRyxNQUFNO0FBQ1QsVUFBSSxLQUFLLE9BQU87QUFDZCxXQUFHLFVBQVUsS0FBSyxTQUFVLElBQUk7QUFDaEMsbUJBQVcsUUFBUSxLQUFLLFdBQVc7QUFDakMsZUFBSyxNQUFNLE1BQU0sS0FBSyxjQUFjLE9BQU87QUFDM0MsZUFBSyxLQUFLLEtBQUssUUFBUTtBQUN2QixjQUFJLEtBQUssSUFBSSxHQUFHO0FBQ2QsaUJBQUssSUFBSSxDQUFDLEtBQUs7QUFDZixpQkFBSyxJQUFJLEtBQUssT0FBTyxLQUFLLElBQUk7QUFBQSxVQUNoQztBQUNBLGNBQUksS0FBSyxJQUFJLEtBQUs7QUFDaEIsaUJBQUssSUFBSSxJQUFJLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDL0I7QUFDQSxhQUFHLFlBQVksS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksS0FBSyxHQUFHO0FBQUEsUUFDOUQ7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFTyxXQUFTLCtCQUErQixNQUF5QjtBQUN0RSxVQUFNLFFBQVMsS0FBSyxVQUE0RTtBQUNoRyxVQUFNLFlBQVksT0FBTyxVQUFVLHFCQUFxQjtBQUN4RCxVQUFNLFdBQVcsT0FBTyxVQUFVLG9CQUFvQjtBQUN0RCxRQUFJLENBQUMsYUFBYSxDQUFDLFlBQVksU0FBUyxpQkFBa0I7QUFDMUQsYUFBUyxtQkFBbUI7QUFDNUIsVUFBTSxVQUFVLFNBQVM7QUFDekIsYUFBUyxNQUFNLFNBQXFCLEtBQVUsSUFBUyxJQUFTO0FBQzlELGNBQVEsS0FBSyxNQUFNLEtBQUssSUFBSSxFQUFFO0FBQzlCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxRQUFRLEdBQUcsUUFBUTtBQUN6QixZQUFNLFdBQ0osQ0FBQyxHQUFHLGFBQ0osT0FBTyxVQUFVLGNBQUFBLFFBQU8sU0FBUyxTQUFTLFVBQzFDLE9BQU8sVUFBVSxjQUFBQSxRQUFPLFNBQVMsU0FBUyxVQUMxQyxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU87QUFDWCxnQkFBVSxlQUFlLFlBQVksQ0FBQztBQUN0QyxVQUFJLFVBQVU7QUFDWixjQUFNLElBQUksS0FBSyxTQUFTO0FBQ3hCLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FOMWNBLE1BQU0sYUFBd0M7QUFBQSxJQUM1QyxNQUFNO0FBQUEsSUFDTixRQUFRO0FBQUEsSUFDUixRQUFRO0FBQUEsSUFDUixNQUFNO0FBQUEsRUFDUjtBQUVBLE1BQU0sMEJBQU4sTUFBOEI7QUFBQSxJQUNwQixRQUFRLElBQUksWUFBWTtBQUFBLElBQ3hCLE9BQWlCLGdCQUFnQixZQUFZO0FBQUEsSUFDN0MsU0FBc0I7QUFBQSxJQUN0QixZQUF1QjtBQUFBLElBQ3ZCLFNBQVM7QUFBQSxJQUVULGFBQWE7QUFBQSxJQUNiLFNBQXVCLEVBQUUsR0FBRyxPQUFPLENBQUMsRUFBRSxjQUFjO0FBQUEsSUFDcEQ7QUFBQSxJQUNBLFVBQVU7QUFBQSxJQUNWLFlBQVksRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsSUFDM0MsY0FBaUM7QUFBQSxJQUNqQyxZQUFZO0FBQUEsSUFDWixhQUFhO0FBQUEsSUFFYjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQSxzQkFBa0MsTUFBTTtBQUFBLElBQUM7QUFBQTtBQUFBLElBR3pDLFdBQVcsU0FBUyxlQUFlLFNBQVM7QUFBQSxJQUM1QyxZQUFZLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDOUMsYUFBYSxTQUFTLGVBQWUsV0FBVztBQUFBLElBQ2hELGVBQWUsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNwRCxVQUFVLFNBQVMsZUFBZSxRQUFRO0FBQUEsSUFDMUMsWUFBWSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzlDLGdCQUFnQixTQUFTLGVBQWUsY0FBYztBQUFBLElBRXRELGdCQUFnQixTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3RELGtCQUFrQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDMUQsZ0JBQWdCLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDdEQsaUJBQWlCLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUN6RCxnQkFBZ0IsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUV0RCxnQkFBZ0IsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUN0RCxjQUFjLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDbEQsb0JBQW9CLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUMvRCxvQkFBb0IsU0FBUyxlQUFlLG1CQUFtQjtBQUFBLElBQy9ELG9CQUFvQixTQUFTLGVBQWUsbUJBQW1CO0FBQUEsSUFFL0QsYUFBYSxTQUFTLGVBQWUsV0FBVztBQUFBLElBQ2hELGlCQUFpQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDekQsa0JBQWtCLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUUzRCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsa0JBQWtCLFNBQVMsZUFBZSxtQkFBbUI7QUFBQSxJQUM3RCxtQkFBbUIsU0FBUyxlQUFlLG9CQUFvQjtBQUFBLElBRS9ELFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsZUFBZSxTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDdkQsZUFBZSxTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFFdkQsZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUFBLElBQ3RELGVBQWUsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBRXZELGdCQUFnQixTQUFTLGVBQWUsZ0JBQWdCO0FBQUEsSUFDeEQsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2xELGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFBQSxJQUMxQyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxjQUFjLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDckQsYUFBYSxTQUFTLGVBQWUsY0FBYztBQUFBLElBRW5ELGtCQUFrQixTQUFTLGVBQWUsa0JBQWtCO0FBQUEsSUFDNUQsYUFBYSxTQUFTLGVBQWUsYUFBYTtBQUFBLElBQ2xELGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxjQUFjLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFFN0QsY0FBYztBQUNaLFdBQUssT0FBTyxtQkFBbUIsS0FBSyxhQUFhLEdBQUcsS0FBSyxRQUFRLEtBQUssS0FBSyxpQkFBaUI7QUFFNUYsV0FBSyxnQkFBZ0IsSUFBSTtBQUFBLFFBQ3ZCLFNBQVMsZUFBZSxXQUFXO0FBQUEsUUFDbkMsU0FBUyxlQUFlLGFBQWE7QUFBQSxRQUNyQztBQUFBLFVBQ0UsWUFBWSxDQUFDLGNBQWMsYUFBYTtBQUN0QyxnQkFBSSxLQUFLLGNBQWMsV0FBWTtBQUNuQyxpQkFBSyxPQUFPLFlBQVk7QUFDeEIsaUJBQUssT0FBTyxRQUFRO0FBQ3BCLGlCQUFLLGNBQWM7QUFBQSxVQUNyQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBRUEsV0FBSyxhQUFhLElBQUksV0FBVyxNQUFNO0FBQ3JDLGFBQUssYUFBYTtBQUNsQixhQUFLLFdBQVcsZUFBZSxLQUFLLGFBQWEsQ0FBQztBQUFBLE1BQ3BELENBQUM7QUFFRCxZQUFNLFlBQVksU0FBUyxlQUFlLGFBQWE7QUFDdkQsV0FBSyxhQUFhLElBQUksZUFBQUMsUUFBTyxLQUFLO0FBQUEsUUFDaEMsTUFBTSxlQUFBQSxRQUFPO0FBQUEsUUFDYixRQUFRO0FBQUEsUUFDUixPQUFPLFVBQVUsZUFBZTtBQUFBLFFBQ2hDLFFBQVEsVUFBVSxnQkFBZ0I7QUFBQSxRQUNsQyxpQkFBaUI7QUFBQSxRQUNqQixPQUFPO0FBQUEsVUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFVBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDM0I7QUFBQSxRQUNBLFFBQVE7QUFBQSxVQUNOLFdBQVc7QUFBQSxVQUNYLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsV0FBVztBQUFBLFVBQ1QsVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBLE9BQU8sQ0FBQyxLQUFLLFVBQVU7QUFBQSxNQUN6QixDQUFDO0FBR0QsV0FBSyxXQUFXLFFBQVEsaUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDbEUsVUFBRSxlQUFlO0FBQUEsTUFDbkIsQ0FBQztBQUVELFdBQUssT0FBTztBQUNaLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssWUFBWTtBQUNqQixXQUFLLFlBQVk7QUFDakIsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVRLGVBQTRCO0FBQ2xDLGFBQU8sT0FBTyxLQUFLLFVBQVU7QUFBQSxJQUMvQjtBQUFBLElBRUEsTUFBYyxjQUE2QjtBQUN6QyxXQUFLLE9BQU8sTUFBTSxhQUFhO0FBQy9CLFdBQUssTUFBTSxTQUFTLEtBQUssS0FBSyxLQUFLO0FBQ25DLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssY0FBYztBQUNuQixXQUFLLFlBQVk7QUFDakIsV0FBSyxzQkFBc0IsaUJBQWlCLE1BQU0sS0FBSyxJQUFJO0FBQUEsSUFDN0Q7QUFBQSxJQUVRLFNBQWU7QUFDckIsWUFBTSxhQUFhLE1BQU0sS0FBSyxNQUFNLE9BQU87QUFHM0MsV0FBSyxhQUFhLGlCQUFpQixTQUFTLE1BQU07QUFDaEQsbUJBQVc7QUFDWCxhQUFLLE1BQU0sS0FBSyxTQUFTLEdBQUc7QUFDNUIsYUFBSyxlQUFlO0FBQUEsTUFDdEIsQ0FBQztBQUdELFdBQUssYUFBYSxpQkFBaUIsU0FBUyxDQUFDLE1BQU07QUFDakQsWUFBSSxFQUFFLFdBQVcsS0FBSyxjQUFjO0FBQ2xDLHFCQUFXO0FBQ1gsZUFBSyxNQUFNLEtBQUssU0FBUyxHQUFHO0FBQzVCLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxVQUFVLGlCQUFpQixTQUFTLE1BQU07QUFDN0MsbUJBQVc7QUFDWCxZQUFJLEtBQUssY0FBYyxXQUFXO0FBQ2hDLGVBQUssTUFBTSxLQUFLLFNBQVMsR0FBRztBQUM1QixlQUFLLFNBQVM7QUFBQSxRQUNoQixPQUFPO0FBQ0wsZUFBSyxVQUFVO0FBQUEsUUFDakI7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLFNBQVMsaUJBQWlCLFNBQVMsTUFBTTtBQUM1QyxtQkFBVztBQUNYLGFBQUssTUFBTSxLQUFLLFNBQVMsR0FBRztBQUM1QixhQUFLLFNBQVM7QUFBQSxNQUNoQixDQUFDO0FBRUQsV0FBSyxhQUFhLGlCQUFpQixTQUFTLE1BQU07QUFDaEQsbUJBQVc7QUFDWCxhQUFLLE1BQU0sS0FBSyxTQUFTLEdBQUc7QUFDNUIsY0FBTSxRQUFRLEtBQUssYUFBYSxJQUFJLE9BQU8sVUFBVSxPQUFPO0FBQzVELGFBQUssWUFBWSxPQUFPLElBQUksRUFBRSxFQUFFO0FBQUEsTUFDbEMsQ0FBQztBQUVELFdBQUssYUFBYSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2hELG1CQUFXO0FBQ1gsYUFBSyxNQUFNLEtBQUssU0FBUyxHQUFHO0FBQzVCLGNBQU0sUUFBUSxLQUFLLGFBQWEsS0FBSyxPQUFPO0FBQzVDLGFBQUssWUFBWSxPQUFPLElBQUksRUFBRSxFQUFFO0FBQUEsTUFDbEMsQ0FBQztBQUVELFdBQUssWUFBWSxpQkFBaUIsU0FBUyxNQUFNO0FBQy9DLG1CQUFXO0FBQ1gsWUFBSSxLQUFLLGNBQWMsV0FBWSxNQUFLLFNBQVM7QUFDakQsYUFBSyxPQUFPLFFBQVEsT0FBTyxLQUFLLFlBQVksS0FBSztBQUNqRCxhQUFLLGNBQWM7QUFBQSxNQUNyQixDQUFDO0FBRUQsV0FBSyxnQkFBZ0IsaUJBQWlCLFNBQVMsTUFBTTtBQUNuRCxtQkFBVztBQUNYLFlBQUksS0FBSyxjQUFjLFdBQVksTUFBSyxTQUFTO0FBQ2pELGFBQUssT0FBTyxZQUFZLE9BQU8sS0FBSyxnQkFBZ0IsS0FBSztBQUN6RCxhQUFLLGNBQWM7QUFBQSxNQUNyQixDQUFDO0FBRUQsV0FBSyxpQkFBaUIsaUJBQWlCLFNBQVMsTUFBTTtBQUNwRCxtQkFBVztBQUNYLFlBQUksS0FBSyxjQUFjLFdBQVksTUFBSyxTQUFTO0FBQ2pELGFBQUssT0FBTyxhQUFhLE9BQU8sS0FBSyxpQkFBaUIsS0FBSztBQUMzRCxhQUFLLGNBQWM7QUFBQSxNQUNyQixDQUFDO0FBR0QsZUFBUyxpQkFBb0MsV0FBVyxFQUFFLFFBQVEsQ0FBQyxRQUFRO0FBQ3pFLFlBQUksaUJBQWlCLFNBQVMsTUFBTTtBQUNsQyxxQkFBVztBQUNYLGVBQUssTUFBTSxLQUFLLFNBQVMsSUFBSTtBQUM3QixjQUFJLEtBQUssY0FBYyxXQUFZLE1BQUssU0FBUztBQUNqRCxnQkFBTSxNQUFNLElBQUksUUFBUTtBQUN4QixnQkFBTSxNQUFNLE9BQU8sSUFBSSxRQUFRLE9BQU8sR0FBRztBQUN6QyxnQkFBTSxFQUFFLFNBQVMsSUFBSSxtQkFBbUIsS0FBSyxhQUFhLEdBQUcsS0FBSyxLQUFLLGlCQUFpQjtBQUN4RixjQUFJLFFBQVEsU0FBUztBQUNuQixpQkFBSyxPQUFPLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLElBQUksUUFBUSxLQUFLLE9BQU8sUUFBUSxNQUFNLEtBQUssUUFBUSxDQUFDLENBQUMsQ0FBQyxDQUFDO0FBQUEsVUFDbEcsV0FBVyxRQUFRLGFBQWE7QUFDOUIsaUJBQUssT0FBTyxZQUFZLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLFFBQVEsS0FBSyxPQUFPLFlBQVksTUFBTSxLQUFLLFFBQVEsQ0FBQyxDQUFDLENBQUMsQ0FBQztBQUFBLFVBQzVHLFdBQVcsUUFBUSxjQUFjO0FBQy9CLGlCQUFLLE9BQU8sYUFBYSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksVUFBVSxRQUFRLEtBQUssT0FBTyxhQUFhLE1BQU0sS0FBSyxRQUFRLENBQUMsQ0FBQyxDQUFDLENBQUM7QUFBQSxVQUNsSDtBQUNBLGVBQUssY0FBYztBQUFBLFFBQ3JCLENBQUM7QUFBQSxNQUNILENBQUM7QUFHRCxXQUFLLFlBQVksaUJBQWlCLFNBQVMsTUFBTTtBQUMvQyxtQkFBVztBQUNYLGFBQUssTUFBTSxLQUFLLFNBQVMsR0FBRztBQUM1QixhQUFLLGNBQWMsVUFBVSxJQUFJLFFBQVE7QUFDekMsYUFBSyxTQUFTO0FBQUEsTUFDaEIsQ0FBQztBQUVELFdBQUssV0FBVyxpQkFBaUIsU0FBUyxNQUFNO0FBQzlDLG1CQUFXO0FBQ1gsYUFBSyxNQUFNLEtBQUssU0FBUyxHQUFHO0FBQzVCLGFBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUN6QyxjQUFNLFdBQVcsS0FBSyxhQUFhLEtBQUssT0FBTztBQUMvQyxhQUFLLFlBQVksT0FBTyxPQUFPLEVBQUUsRUFBRTtBQUFBLE1BQ3JDLENBQUM7QUFHRCxXQUFLLGNBQWMsaUJBQWlCLFNBQVMsTUFBTTtBQUNqRCxtQkFBVztBQUNYLGFBQUssTUFBTSxLQUFLLFNBQVMsSUFBSTtBQUM3QixhQUFLLG9CQUFvQjtBQUN6QixhQUFLLGdCQUFnQixVQUFVLE9BQU8sUUFBUTtBQUFBLE1BQ2hELENBQUM7QUFFRCxXQUFLLFlBQVksaUJBQWlCLFNBQVMsTUFBTTtBQUMvQyxhQUFLLE1BQU0sS0FBSyxTQUFTLEdBQUc7QUFDNUIsYUFBSyxnQkFBZ0IsVUFBVSxJQUFJLFFBQVE7QUFBQSxNQUM3QyxDQUFDO0FBR0QsV0FBSyxVQUFVLGlCQUFpQixTQUFTLE1BQU07QUFDN0MsbUJBQVc7QUFDWCxhQUFLLEtBQUssUUFBUSxDQUFDLEtBQUssS0FBSztBQUM3QixhQUFLLE1BQU0sU0FBUyxLQUFLLEtBQUssS0FBSztBQUNuQyxhQUFLLGlCQUFpQjtBQUN0Qix3QkFBZ0IsS0FBSyxJQUFJO0FBQUEsTUFDM0IsQ0FBQztBQUdELGFBQU8saUJBQWlCLFdBQVcsQ0FBQyxNQUFNO0FBQ3hDLFlBQUksRUFBRSxTQUFTLFdBQVcsRUFBRSxTQUFTLFNBQVM7QUFDNUMsY0FBSSxLQUFLLFdBQVcsU0FBUztBQUMzQixjQUFFLGVBQWU7QUFDakIsdUJBQVc7QUFDWCxpQkFBSyxlQUFlO0FBQ3BCO0FBQUEsVUFDRjtBQUNBLGNBQUksQ0FBQyxLQUFLLGNBQWMsVUFBVSxTQUFTLFFBQVEsR0FBRztBQUNwRCxjQUFFLGVBQWU7QUFDakIsaUJBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUN6QyxpQkFBSyxTQUFTO0FBQ2Q7QUFBQSxVQUNGO0FBQ0EsY0FBSSxLQUFLLGdCQUFnQixVQUFVLFNBQVMsUUFBUSxHQUFHO0FBQ3JELGNBQUUsZUFBZTtBQUNqQix1QkFBVztBQUNYLGdCQUFJLEtBQUssY0FBYyxVQUFXLE1BQUssU0FBUztBQUFBLGdCQUMzQyxNQUFLLFVBQVU7QUFBQSxVQUN0QjtBQUFBLFFBQ0YsV0FBVyxFQUFFLFNBQVMsVUFBVSxLQUFLLFdBQVcsV0FBVztBQUN6RCxlQUFLLFNBQVM7QUFBQSxRQUNoQixXQUFXLEVBQUUsU0FBUyxRQUFRO0FBQzVCLGVBQUssVUFBVSxNQUFNO0FBQUEsUUFDdkIsV0FBVyxLQUFLLFdBQVcsYUFBYSxLQUFLLGNBQWMsWUFBWTtBQUNyRSxjQUFJLEVBQUUsU0FBUyxjQUFjO0FBQzNCLGlCQUFLLE9BQU8sWUFBWSxLQUFLLElBQUksSUFBSSxRQUFRLEtBQUssT0FBTyxZQUFZLEtBQUssUUFBUSxDQUFDLENBQUMsQ0FBQztBQUNyRixpQkFBSyxjQUFjO0FBQUEsVUFDckIsV0FBVyxFQUFFLFNBQVMsYUFBYTtBQUNqQyxpQkFBSyxPQUFPLFlBQVksS0FBSyxJQUFJLEtBQUssUUFBUSxLQUFLLE9BQU8sWUFBWSxLQUFLLFFBQVEsQ0FBQyxDQUFDLENBQUM7QUFDdEYsaUJBQUssY0FBYztBQUFBLFVBQ3JCLFdBQVcsRUFBRSxTQUFTLFdBQVc7QUFDL0IsaUJBQUssT0FBTyxRQUFRLEtBQUssSUFBSSxJQUFJLFFBQVEsS0FBSyxPQUFPLFFBQVEsS0FBSyxRQUFRLENBQUMsQ0FBQyxDQUFDO0FBQzdFLGlCQUFLLGNBQWM7QUFBQSxVQUNyQixXQUFXLEVBQUUsU0FBUyxhQUFhO0FBQ2pDLGlCQUFLLE9BQU8sUUFBUSxLQUFLLElBQUksR0FBRyxRQUFRLEtBQUssT0FBTyxRQUFRLEtBQUssUUFBUSxDQUFDLENBQUMsQ0FBQztBQUM1RSxpQkFBSyxjQUFjO0FBQUEsVUFDckI7QUFBQSxRQUNGO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLFdBQUssVUFBVSxjQUFjLEtBQUssS0FBSyxRQUFRLFlBQVk7QUFBQSxJQUM3RDtBQUFBLElBRU8saUJBQXVCO0FBQzVCLFdBQUssU0FBUztBQUNkLGVBQVMsZUFBZSxLQUFLLEdBQUcsVUFBVSxPQUFPLGNBQWM7QUFDL0QsV0FBSyxhQUFhLFVBQVUsSUFBSSxRQUFRO0FBQ3hDLFdBQUssTUFBTSxnQkFBZ0IsS0FBSyxhQUFhLEVBQUUsR0FBRztBQUNsRCxXQUFLLFlBQVk7QUFBQSxJQUNuQjtBQUFBLElBRU8sWUFBWSxTQUF1QjtBQUN4QyxZQUFNLE1BQU0sT0FBTyxVQUFVLENBQUMsTUFBTSxFQUFFLE9BQU8sT0FBTztBQUNwRCxVQUFJLE1BQU0sRUFBRztBQUNiLFdBQUssYUFBYTtBQUNsQixZQUFNLFFBQVEsS0FBSyxhQUFhO0FBQ2hDLFdBQUssU0FBUyxFQUFFLEdBQUcsTUFBTSxjQUFjO0FBQ3ZDLFdBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUN6QyxXQUFLLFNBQVM7QUFDZCxXQUFLLE1BQU0sZ0JBQWdCLE1BQU0sR0FBRztBQUNwQyxVQUFJLEtBQUssWUFBWTtBQUNuQixhQUFLLFdBQVcsZUFBZSxLQUFLO0FBQUEsTUFDdEM7QUFDQSxXQUFLLFlBQVk7QUFBQSxJQUNuQjtBQUFBLElBRVEsZ0JBQXNCO0FBQzVCLFlBQU0sUUFBUSxLQUFLLGFBQWE7QUFDaEMsWUFBTSxFQUFFLFNBQVMsSUFBSSxtQkFBbUIsT0FBTyxLQUFLLEtBQUssaUJBQWlCO0FBQzFFLFdBQUssT0FBTyxhQUFhLEtBQUssSUFBSSxLQUFLLE9BQU8sWUFBWSxRQUFRO0FBQ2xFLFdBQUssT0FBTyxtQkFBbUIsT0FBTyxLQUFLLFFBQVEsS0FBSyxLQUFLLGlCQUFpQjtBQUM5RSxXQUFLLGlCQUFpQjtBQUFBLElBQ3hCO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixZQUFNLFFBQVEsS0FBSyxhQUFhO0FBQ2hDLFlBQU0sUUFBUSxLQUFLLEtBQUssWUFBWSxNQUFNLEVBQUU7QUFDNUMsWUFBTSxXQUFXLFNBQVMsVUFBVSxTQUFTLFNBQU0sS0FBSyxLQUFLO0FBQzdELFdBQUssY0FBYyxjQUFjLEdBQUcsTUFBTSxJQUFJLE9BQU8sT0FBTyxNQUFNLFNBQU0sTUFBTSxNQUFNLFFBQVEsS0FBSyxHQUFHLFFBQVE7QUFDNUcsV0FBSyxZQUFZLGNBQWMsTUFBTTtBQUVyQyxXQUFLLGFBQWEsY0FBYyxNQUFNLE1BQ2xDLGVBQWUsS0FBSyxNQUFNLG1CQUFtQixPQUFPLEtBQUssS0FBSyxpQkFBaUIsRUFBRSxXQUFXLEdBQUcsQ0FBQyxZQUNoRztBQUNKLFdBQUssYUFBYSxVQUFVLE9BQU8sT0FBTyxNQUFNLEdBQUc7QUFFbkQsV0FBSyxRQUFRLGNBQWMsT0FBTyxLQUFLLEtBQUssYUFBYTtBQUN6RCxXQUFLLGdCQUFnQixjQUFjLEdBQUcsTUFBTSxjQUFjO0FBQzFELFdBQUssa0JBQWtCLGNBQWMsUUFBUSxNQUFNLFlBQVksUUFBUSxDQUFDLENBQUM7QUFDekUsV0FBSyxrQkFBa0IsY0FBYyxNQUFNLE1BQ3ZDLE9BQU8sS0FBSyxLQUFLLGlCQUFpQixRQUFRLENBQUMsQ0FBQyxjQUM1QztBQUVKLFlBQU0sRUFBRSxTQUFTLElBQUksbUJBQW1CLE9BQU8sS0FBSyxLQUFLLGlCQUFpQjtBQUMxRSxXQUFLLGlCQUFpQixNQUFNLE9BQU8sUUFBUTtBQUMzQyxXQUFLLGtCQUFrQixjQUFjLGFBQVEsU0FBUyxRQUFRLENBQUMsQ0FBQztBQUVoRSxXQUFLLGlCQUFpQjtBQUN0QixXQUFLLHNCQUFzQjtBQUFBLElBQzdCO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsV0FBSyxZQUFZLFFBQVEsT0FBTyxLQUFLLE9BQU8sS0FBSztBQUNqRCxXQUFLLGdCQUFnQixRQUFRLE9BQU8sS0FBSyxPQUFPLFNBQVM7QUFDekQsV0FBSyxpQkFBaUIsUUFBUSxPQUFPLEtBQUssT0FBTyxVQUFVO0FBRTNELFdBQUssV0FBVyxjQUFjLElBQUksS0FBSyxPQUFPLE1BQU0sUUFBUSxDQUFDLENBQUM7QUFDOUQsV0FBSyxlQUFlLGNBQWMsR0FBRyxLQUFLLE9BQU8sVUFBVSxRQUFRLENBQUMsQ0FBQztBQUNyRSxXQUFLLGdCQUFnQixjQUFjLFNBQUksS0FBSyxLQUFLLG9CQUFvQixRQUFRLENBQUMsQ0FBQztBQUUvRSxXQUFLLGNBQWMsY0FBYyxHQUFHLEtBQUssS0FBSyxjQUFjLFFBQVEsQ0FBQyxDQUFDO0FBQ3RFLFdBQUssY0FBYyxjQUFjLEdBQUcsS0FBSyxLQUFLLGFBQWEsUUFBUSxDQUFDLENBQUM7QUFDckUsV0FBSyxjQUFjLGNBQWMsR0FBRyxLQUFLLEtBQUssU0FBUyxRQUFRLENBQUMsQ0FBQztBQUVqRSxVQUFJLEtBQUssYUFBYSxFQUFFLEtBQUs7QUFDM0IsYUFBSyxrQkFBa0IsY0FBYyxPQUFPLEtBQUssS0FBSyxpQkFBaUIsUUFBUSxDQUFDLENBQUM7QUFBQSxNQUNuRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHdCQUE4QjtBQUNwQyxZQUFNLFFBQVEsS0FBSyxhQUFhO0FBQ2hDLFdBQUssU0FBUyxjQUFjLEdBQUcsS0FBSyxVQUFVLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFDMUQsV0FBSyxVQUFVLGNBQWMsR0FBRyxLQUFLLFVBQVUsRUFBRSxRQUFRLENBQUMsQ0FBQyxNQUFNLE1BQU0sY0FBYztBQUNyRixZQUFNLE9BQU8sS0FBSyxVQUFVLEtBQUssSUFBSSxNQUFNO0FBQzNDLFdBQUssV0FBVyxjQUFjLEdBQUcsSUFBSSxHQUFHLEtBQUssSUFBSSxLQUFLLFVBQVUsQ0FBQyxFQUFFLFFBQVEsQ0FBQyxDQUFDO0FBQzdFLFdBQUssZUFBZSxjQUFjLEdBQUcsSUFBSSxHQUFHLEtBQUssSUFBSSxLQUFLLFVBQVUsQ0FBQyxFQUFFLFFBQVEsQ0FBQyxDQUFDO0FBQUEsSUFDbkY7QUFBQSxJQUVPLFlBQWtCO0FBQ3ZCLFVBQUksS0FBSyxXQUFXLFFBQVMsTUFBSyxlQUFlO0FBQ2pELFdBQUssY0FBYyxVQUFVLElBQUksUUFBUTtBQUN6QyxXQUFLLGNBQWM7QUFDbkIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssVUFBVTtBQUNmLFdBQUssWUFBWSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFDaEQsV0FBSyxjQUFjO0FBQ25CLFdBQUssY0FBYyxlQUFlLEtBQUs7QUFDdkMsVUFBSSxLQUFLLFlBQVk7QUFDbkIsYUFBSyxXQUFXLGVBQWUsS0FBSyxhQUFhLENBQUM7QUFBQSxNQUNwRDtBQUNBLFdBQUssVUFBVSxjQUFjO0FBQzdCLFdBQUssVUFBVSxVQUFVLElBQUksU0FBUztBQUN0QyxXQUFLLE1BQU0sS0FBSyxVQUFVLElBQUk7QUFBQSxJQUNoQztBQUFBLElBRU8sV0FBaUI7QUFDdEIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssVUFBVTtBQUNmLFdBQUssWUFBWSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFDaEQsV0FBSyxjQUFjLGVBQWUsSUFBSTtBQUN0QyxXQUFLLFVBQVUsY0FBYztBQUM3QixXQUFLLFVBQVUsVUFBVSxPQUFPLFNBQVM7QUFDekMsV0FBSyxNQUFNLHFCQUFxQixHQUFHLEdBQUcsT0FBTyxLQUFLLGFBQWEsRUFBRSxHQUFHO0FBQ3BFLFVBQUksS0FBSyxZQUFZO0FBQ25CLGFBQUssV0FBVyxlQUFlLEtBQUssYUFBYSxDQUFDO0FBQUEsTUFDcEQ7QUFDQSxXQUFLLGNBQWM7QUFDbkIsV0FBSyxzQkFBc0I7QUFBQSxJQUM3QjtBQUFBLElBRVEsZUFBZSxJQUFrQjtBQUN2QyxVQUFJLEtBQUssVUFBVSxLQUFLLGNBQWMsVUFBVztBQUVqRCxZQUFNLFFBQVEsS0FBSyxhQUFhO0FBRWhDLFdBQUssV0FBVyxLQUFLO0FBQ3JCLFlBQU0sU0FBUyxpQkFBaUIsS0FBSyxNQUFNLEtBQUssT0FBTztBQUN2RCxXQUFLLFlBQVk7QUFBQSxRQUNmLEdBQUcsT0FBTztBQUFBLFFBQ1YsR0FBRyxPQUFPO0FBQUEsUUFDVixHQUFHLE9BQU87QUFBQSxRQUNWLEdBQUcsT0FBTztBQUFBLFFBQ1YsR0FBRyxPQUFPO0FBQUEsTUFDWjtBQUdBLFVBQUksT0FBTyxLQUFLLE1BQU0saUJBQWlCO0FBQ3JDLGFBQUssVUFBVSxJQUFJLE1BQU07QUFDekIsYUFBSyxVQUFVLElBQUk7QUFDbkIsWUFBSSxLQUFLLFlBQVk7QUFDbkIsZUFBSyxXQUFXLGFBQWEsTUFBTSxpQkFBaUIsR0FBRyxDQUFDO0FBQ3hELGVBQUssV0FBVyxxQkFBcUI7QUFBQSxRQUN2QztBQUNBLGFBQUssTUFBTSxxQkFBcUIsR0FBRyxHQUFHLE9BQU8sTUFBTSxHQUFHO0FBQ3RELGFBQUssTUFBTSxLQUFLLFNBQVMsSUFBSTtBQUM3QixhQUFLLFVBQVUsTUFBTSxNQUFNLGVBQWU7QUFDMUM7QUFBQSxNQUNGO0FBRUEsVUFBSSxLQUFLLFlBQVk7QUFDbkIsYUFBSyxXQUFXLGFBQWEsT0FBTyxHQUFHLE9BQU8sR0FBRyxPQUFPLENBQUM7QUFBQSxNQUMzRDtBQUNBLFdBQUssTUFBTSxxQkFBcUIsT0FBTyxHQUFHLE9BQU8sR0FBRyxNQUFNLE1BQU0sR0FBRztBQUNuRSxXQUFLLHNCQUFzQjtBQUUzQixVQUFJLEtBQUssV0FBVyxLQUFLLEtBQUssVUFBVTtBQUN0QyxhQUFLLE1BQU0scUJBQXFCLEdBQUcsR0FBRyxPQUFPLE1BQU0sR0FBRztBQUN0RCxhQUFLLFVBQVUsT0FBTyxLQUFLLEtBQUssYUFBYTtBQUFBLE1BQy9DO0FBQUEsSUFDRjtBQUFBLElBRVEsVUFBVSxpQkFBMEIsV0FBeUI7QUFDbkUsV0FBSyxZQUFZO0FBQ2pCLFdBQUssVUFBVSxjQUFjO0FBQzdCLFdBQUssVUFBVSxVQUFVLE9BQU8sU0FBUztBQUN6QyxXQUFLLGNBQWMsZUFBZSxJQUFJO0FBRXRDLFlBQU0sUUFBUSxLQUFLLGFBQWE7QUFDaEMsWUFBTSxVQUFVO0FBQUEsUUFDZDtBQUFBLFFBQ0EsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSyxLQUFLO0FBQUEsUUFDVjtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQ0EsV0FBSyxjQUFjO0FBR25CLFdBQUssS0FBSyxpQkFBaUIsUUFBUTtBQUNuQyxXQUFLLEtBQUssY0FBYyxRQUFRO0FBQ2hDLFlBQU0sWUFBWSxLQUFLLEtBQUssWUFBWSxNQUFNLEVBQUUsS0FBSztBQUNyRCxVQUFJLFdBQVcsUUFBUSxLQUFLLElBQUksV0FBVyxTQUFTLEdBQUc7QUFDckQsYUFBSyxLQUFLLFlBQVksTUFBTSxFQUFFLElBQUksUUFBUTtBQUFBLE1BQzVDO0FBQ0EsVUFBSSxRQUFRLFlBQVksZ0JBQWdCLE1BQU0sTUFBTSxLQUFLLEtBQUssZUFBZTtBQUMzRSxhQUFLLEtBQUssZ0JBQWdCLEtBQUssSUFBSSxPQUFPLFFBQVEsTUFBTSxLQUFLLENBQUM7QUFBQSxNQUNoRTtBQUNBLHNCQUFnQixLQUFLLElBQUk7QUFDekIsV0FBSyxZQUFZO0FBRWpCLFVBQUksUUFBUSxZQUFZLGNBQWM7QUFDcEMsYUFBSyxNQUFNLEtBQUssU0FBUyxJQUFJO0FBQUEsTUFDL0I7QUFHQSxXQUFLLFdBQVcsVUFBVSxPQUFPLFFBQVEsTUFBTTtBQUMvQyxVQUFJLFFBQVEsWUFBWSxjQUFjO0FBQ3BDLGFBQUssV0FBVyxVQUFVLElBQUksTUFBTTtBQUNwQyxhQUFLLFlBQVksY0FBYyxrQkFBa0Isb0JBQW9CLFFBQVEsWUFBWSxjQUFjLGtCQUFrQjtBQUN6SCxhQUFLLFlBQVksY0FBYyxrQkFBa0IsVUFBVSxRQUFRLFlBQVksY0FBYyxTQUFTO0FBQ3RHLGFBQUssWUFBWSxZQUFZLGVBQWUsa0JBQWtCLFVBQVUsT0FBTztBQUFBLE1BQ2pGLE9BQU87QUFDTCxZQUFJLFFBQVEsVUFBVSxPQUFRLE1BQUssV0FBVyxVQUFVLElBQUksTUFBTTtBQUNsRSxhQUFLLFlBQVksY0FBYztBQUMvQixhQUFLLFlBQVksY0FBYyxRQUFRO0FBQ3ZDLGFBQUssWUFBWSxZQUFZLGVBQWUsUUFBUSxLQUFLO0FBQUEsTUFDM0Q7QUFFQSxXQUFLLFFBQVEsY0FBYyxHQUFHLFFBQVEsY0FBYyxRQUFRLENBQUMsQ0FBQyxRQUFRLE1BQU0sY0FBYztBQUMxRixZQUFNLFVBQVUsUUFBUSxpQkFBaUIsSUFBSSxNQUFNO0FBQ25ELFdBQUssT0FBTyxjQUFjLEdBQUcsT0FBTyxHQUFHLEtBQUssSUFBSSxRQUFRLGFBQWEsRUFBRSxRQUFRLENBQUMsQ0FBQztBQUNqRixXQUFLLFNBQVMsY0FBYyxJQUFJLFFBQVEsV0FBVyxRQUFRLENBQUMsQ0FBQyxPQUFPLE1BQU0sWUFBWSxRQUFRLENBQUMsQ0FBQztBQUNoRyxXQUFLLFVBQVUsY0FBYyxHQUFHLFFBQVEsU0FBUyxRQUFRLENBQUMsQ0FBQyxXQUFRLFFBQVEsbUJBQW1CO0FBQzlGLFdBQUssV0FBVyxjQUFjLFFBQVE7QUFFdEMsV0FBSyxXQUFXLGNBQWMsS0FBSyxhQUFhLE9BQU8sU0FBUyxJQUFJLGVBQWU7QUFDbkYsV0FBSyxjQUFjLFVBQVUsT0FBTyxRQUFRO0FBQUEsSUFDOUM7QUFBQSxJQUVRLHNCQUE0QjtBQUNsQyxXQUFLLFdBQVcsY0FBYyxHQUFHLEtBQUssS0FBSyxhQUFhO0FBQ3hELFdBQUssWUFBWSxZQUFZO0FBRTdCLGlCQUFXLE9BQU8sVUFBVTtBQUMxQixjQUFNLFFBQVEsS0FBSyxLQUFLLGtCQUFrQixTQUFTLElBQUksRUFBRTtBQUN6RCxjQUFNLFlBQVksS0FBSyxLQUFLLGlCQUFpQixJQUFJO0FBRWpELGNBQU0sTUFBTSxTQUFTLGNBQWMsS0FBSztBQUN4QyxZQUFJLFlBQVk7QUFFaEIsY0FBTSxPQUFPLFNBQVMsY0FBYyxLQUFLO0FBQ3pDLGFBQUssWUFBWTtBQUNqQixjQUFNLEtBQUssU0FBUyxjQUFjLElBQUk7QUFDdEMsV0FBRyxjQUFjLElBQUk7QUFDckIsY0FBTSxJQUFJLFNBQVMsY0FBYyxHQUFHO0FBQ3BDLFVBQUUsY0FBYyxJQUFJO0FBQ3BCLGFBQUssWUFBWSxFQUFFO0FBQ25CLGFBQUssWUFBWSxDQUFDO0FBRWxCLGNBQU0sTUFBTSxTQUFTLGNBQWMsUUFBUTtBQUMzQyxZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVksVUFBVSxRQUFRLFdBQVcsRUFBRTtBQUMvQyxZQUFJLGNBQWMsUUFBUSxjQUFjLEdBQUcsSUFBSSxJQUFJO0FBQ25ELFlBQUksV0FBVyxTQUFTLENBQUM7QUFFekIsWUFBSSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2xDLGNBQUksU0FBUyxLQUFLLEtBQUssZ0JBQWdCLElBQUksS0FBTTtBQUNqRCxlQUFLLEtBQUssaUJBQWlCLElBQUk7QUFDL0IsZUFBSyxLQUFLLGtCQUFrQixLQUFLLElBQUksRUFBRTtBQUN2QyxlQUFLLE1BQU0sS0FBSyxXQUFXLEdBQUc7QUFDOUIsMEJBQWdCLEtBQUssSUFBSTtBQUN6QixlQUFLLGNBQWM7QUFDbkIsZUFBSyxZQUFZO0FBQ2pCLGVBQUssb0JBQW9CO0FBQUEsUUFDM0IsQ0FBQztBQUVELFlBQUksWUFBWSxJQUFJO0FBQ3BCLFlBQUksWUFBWSxHQUFHO0FBQ25CLGFBQUssWUFBWSxZQUFZLEdBQUc7QUFBQSxNQUNsQztBQUFBLElBQ0Y7QUFBQSxJQUVRLG9CQUFvQixJQUFrQjtBQUM1QyxVQUFJLEtBQUssV0FBVyxhQUFhLENBQUMsVUFBVSxZQUFhO0FBQ3pELFlBQU0sT0FBTyxVQUFVLFlBQVk7QUFDbkMsWUFBTSxNQUFNLE9BQU8sQ0FBQztBQUNwQixVQUFJLENBQUMsSUFBSztBQUVWLFVBQUksS0FBSyxjQUFjLFlBQVk7QUFDakMsY0FBTSxLQUFLLElBQUksS0FBSyxDQUFDLEtBQUs7QUFDMUIsY0FBTSxLQUFLLElBQUksS0FBSyxDQUFDLEtBQUs7QUFDMUIsWUFBSSxVQUFVO0FBQ2QsWUFBSSxLQUFLLElBQUksRUFBRSxJQUFJLE1BQU07QUFDdkIsZUFBSyxPQUFPLFlBQVksS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLElBQUksUUFBUSxLQUFLLE9BQU8sWUFBWSxLQUFLLEtBQUssS0FBSyxRQUFRLENBQUMsQ0FBQyxDQUFDLENBQUM7QUFDOUcsb0JBQVU7QUFBQSxRQUNaO0FBQ0EsWUFBSSxLQUFLLElBQUksRUFBRSxJQUFJLE1BQU07QUFDdkIsZUFBSyxPQUFPLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLElBQUksUUFBUSxLQUFLLE9BQU8sUUFBUSxLQUFLLEtBQUssR0FBSyxRQUFRLENBQUMsQ0FBQyxDQUFDLENBQUM7QUFDcEcsb0JBQVU7QUFBQSxRQUNaO0FBQ0EsWUFBSSxRQUFTLE1BQUssY0FBYztBQUNoQyxZQUFJLElBQUksUUFBUSxDQUFDLEdBQUcsU0FBUztBQUMzQixlQUFLLFVBQVU7QUFBQSxRQUNqQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxZQUFrQjtBQUN4QixZQUFNLE9BQU8sQ0FBQyxVQUFrQjtBQUM5QixjQUFNLEtBQUssS0FBSyxZQUFZLElBQUksS0FBSyxJQUFJLE9BQU8sUUFBUSxLQUFLLGFBQWEsR0FBSSxJQUFJLElBQUk7QUFDdEYsYUFBSyxZQUFZO0FBRWpCLGFBQUssb0JBQW9CLEVBQUU7QUFDM0IsYUFBSyxlQUFlLEVBQUU7QUFDdEIsYUFBSyxjQUFjO0FBQUEsVUFDakIsS0FBSyxhQUFhO0FBQUEsVUFDbEIsS0FBSztBQUFBLFVBQ0wsS0FBSztBQUFBLFVBQ0wsS0FBSyxjQUFjLGFBQWEsSUFBSSxLQUFLO0FBQUEsVUFDekMsS0FBSyxjQUFjO0FBQUEsVUFDbkI7QUFBQSxRQUNGO0FBRUEsOEJBQXNCLElBQUk7QUFBQSxNQUM1QjtBQUNBLDRCQUFzQixJQUFJO0FBQUEsSUFDNUI7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxZQUFNLE1BQU07QUFDWixhQUFPLE9BQU87QUFBQSxRQUNaLElBQUksUUFBUTtBQUNWLGlCQUFPO0FBQUEsWUFDTCxRQUFRLElBQUk7QUFBQSxZQUNaLE9BQU8sSUFBSSxLQUFLO0FBQUEsWUFDaEIsT0FBTztBQUFBLFlBQ1AsU0FBUyxJQUFJLGFBQWEsRUFBRTtBQUFBLFlBQzVCLFdBQVcsSUFBSTtBQUFBLFlBQ2YsZUFBZSxJQUFJLEtBQUs7QUFBQSxZQUN4QixRQUFRLEVBQUUsR0FBRyxJQUFJLFVBQVU7QUFBQSxVQUM3QjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLElBQUksU0FBaUI7QUFDbkIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsZ0JBQU0sU0FBUyxVQUFVO0FBQ3pCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixnQkFBSSxlQUFlLE1BQU07QUFBQSxVQUMzQjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLFFBQVE7QUFDTixjQUFJLFNBQVM7QUFBQSxRQUNmO0FBQUEsUUFDQSxTQUFTO0FBQ1AsY0FBSSxTQUFTO0FBQUEsUUFDZjtBQUFBLFFBQ0EsaUJBQWlCO0FBQ2YsY0FBSSxlQUFlO0FBQUEsUUFDckI7QUFBQSxRQUNBLFlBQVk7QUFDVixjQUFJLFVBQVU7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsV0FBVztBQUNULGNBQUksU0FBUztBQUFBLFFBQ2Y7QUFBQSxRQUNBLFlBQVksU0FBaUI7QUFDM0IsY0FBSSxZQUFZLE9BQU87QUFBQSxRQUN6QjtBQUFBLFFBQ0EsVUFBVSxTQUFnQztBQUN4QyxjQUFJLFFBQVEsVUFBVSxPQUFXLEtBQUksT0FBTyxRQUFRLFFBQVE7QUFDNUQsY0FBSSxRQUFRLGNBQWMsT0FBVyxLQUFJLE9BQU8sWUFBWSxRQUFRO0FBQ3BFLGNBQUksUUFBUSxlQUFlLE9BQVcsS0FBSSxPQUFPLGFBQWEsUUFBUTtBQUN0RSxjQUFJLGNBQWM7QUFDbEIsY0FBSSxZQUFZO0FBQUEsUUFDbEI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxPQUFzQjtBQUNuQyxRQUFJLFNBQVMsT0FBTyxPQUFPO0FBQ3pCLFVBQUk7QUFDRixjQUFNLFFBQVEsS0FBSyxDQUFDLFNBQVMsTUFBTSxPQUFPLElBQUksUUFBUSxDQUFDLE1BQU0sV0FBVyxHQUFHLEdBQUcsQ0FBQyxDQUFDLENBQUM7QUFBQSxNQUNuRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxRQUFJLHdCQUF3QjtBQUFBLEVBQzlCO0FBRUEsT0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJkeCIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
