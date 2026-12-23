import Phaser from 'phaser';
import { EngineMode, SaveData } from '../types';
import {
  DEFAULT_SAVE,
  isTouchPrimary,
  loadSaveData,
  persistSaveData,
  registerAutoSave,
} from '../platform';
import { AudioManager } from '../systems/AudioManager';
import { MODE_CONFIGS, ThermoSim } from '../systems/ThermoSim';
import { EngineRoomRenderer } from '../systems/EngineRoomRenderer';
import { PVMonitor } from '../systems/PVMonitor';

interface ActionButton {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  subLabel: Phaser.GameObjects.Text;
  width: number;
  height: number;
  baseColor: number;
  borderColor: number;
  onPress: () => void;
}

export class GameScene extends Phaser.Scene {
  private sim!: ThermoSim;
  private audio!: AudioManager;
  private engineRenderer!: EngineRoomRenderer;
  private pvMonitor!: PVMonitor;

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private paused = false;
  private saveData: SaveData = { ...DEFAULT_SAVE };
  private unsubscribeAutoSave: (() => void) | null = null;

  // Backdrop
  private bgImage!: Phaser.GameObjects.Image;

  // Top HUD elements
  private hudGfx!: Phaser.GameObjects.Graphics;
  private hudModeText!: Phaser.GameObjects.Text;
  private hudWorkPerFuelText!: Phaser.GameObjects.Text;
  private hudTotalWorkText!: Phaser.GameObjects.Text;
  private hudTimerText!: Phaser.GameObjects.Text;
  private hudSwitchBtn!: Phaser.GameObjects.Text;
  private hudMuteBtn!: Phaser.GameObjects.Text;

  // Alert banner
  private alertBg!: Phaser.GameObjects.Graphics;
  private alertText!: Phaser.GameObjects.Text;

  // Bottom 3 control buttons (Shovel Coal, Pump Coolant, Vent Steam)
  private actionButtons: ActionButton[] = [];

  // Title overlay
  private titleContainer!: Phaser.GameObjects.Container;
  private titleScrim!: Phaser.GameObjects.Rectangle;
  private titlePanelGfx!: Phaser.GameObjects.Graphics;
  private titleEngineer!: Phaser.GameObjects.Image;
  private titleHeading!: Phaser.GameObjects.Text;
  private titleSub!: Phaser.GameObjects.Text;
  private titleDesc!: Phaser.GameObjects.Text;
  private titleModeLocoBtn!: Phaser.GameObjects.Container;
  private titleModeGeoBtn!: Phaser.GameObjects.Container;
  private titleStartBtn!: Phaser.GameObjects.Container;
  private titleBestText!: Phaser.GameObjects.Text;
  private selectedTitleMode: EngineMode = 'locomotive';

  // Game Over / Shift Summary overlay
  private overContainer!: Phaser.GameObjects.Container;
  private overScrim!: Phaser.GameObjects.Rectangle;
  private overPanelGfx!: Phaser.GameObjects.Graphics;
  private overTitle!: Phaser.GameObjects.Text;
  private overGrade!: Phaser.GameObjects.Text;
  private overStats!: Phaser.GameObjects.Text;
  private overInsight!: Phaser.GameObjects.Text;
  private overReplayBtn!: Phaser.GameObjects.Container;
  private overSwitchBtn!: Phaser.GameObjects.Container;

  // Bound resize handler reference for clean teardown
  private boundResizeHandler: (() => void) | null = null;
  private keyHandlersBound = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  public preload(): void {
    this.load.image('bg_locomotive', 'assets/backgrounds/locomotive_room.png');
    this.load.image('bg_geothermal', 'assets/backgrounds/geothermal_room.png');
    this.load.image('engineer_portrait', 'assets/sprites/engineer_portrait.png');
    this.load.image('coal_chunk', 'assets/sprites/coal_chunk.png');
    this.load.image('brass_gauge', 'assets/sprites/brass_gauge.png');

    this.load.audio('bgm', 'assets/audio/engine_bgm.mp3');
    this.load.audio('sfx_coal', 'assets/audio/coal_shovel.wav');
    this.load.audio('sfx_chug', 'assets/audio/piston_chug.wav');
    this.load.audio('sfx_vent', 'assets/audio/steam_vent.wav');
    this.load.audio('sfx_pump', 'assets/audio/water_pump.wav');
    this.load.audio('sfx_lock', 'assets/audio/thermal_lock.wav');
    this.load.audio('sfx_click', 'assets/audio/ui_click.wav');
  }

  public create(): void {
    // Reset per-run state cleanly
    this.screen = 'title';
    this.paused = false;
    this.selectedTitleMode = 'locomotive';
    this.actionButtons = [];
    this.keyHandlersBound = false;

    this.sim = new ThermoSim('locomotive');
    this.audio = new AudioManager(this, this.saveData.muted);

    // Wire simulation audio/VFX callbacks
    this.sim.onCycleStroke = () => {
      if (this.screen === 'playing') {
        const norm = Phaser.Math.Clamp(this.sim.rpm / this.sim.config.maxRpm, 0, 1);
        this.audio.playPistonChug(norm, this.sim.mode === 'geothermal');
      }
    };
    this.sim.onThermalLockStart = () => {
      if (this.screen === 'playing') {
        this.audio.playThermalLockAlarm();
        this.cameras.main.shake(180, 0.004);
      }
    };
    this.sim.onEmergencyBlowoff = () => {
      if (this.screen === 'playing') {
        this.audio.playSteamVent();
        this.engineRenderer.spawnSteamVentBurst();
        this.cameras.main.shake(220, 0.006);
      }
    };

    // Hydrate saved records asynchronously without blocking first frame
    loadSaveData().then((loaded) => {
      if (!this.scene || !this.scene.isActive()) return;
      this.saveData = loaded;
      this.audio.setMuted(loaded.muted);
      this.refreshMuteLabel();
      this.refreshTitleBestText();
    });

    this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);

    // Backdrop image
    this.bgImage = this.add.image(0, 0, 'bg_locomotive').setDepth(0);

    // Main cutaway machinery & P-V diagram renderers
    this.engineRenderer = new EngineRoomRenderer(this);
    this.pvMonitor = new PVMonitor(this);

    // Build HUD, action bar, title overlay, and shift-summary overlay
    this.createTopHud();
    this.createAlertBanner();
    this.createActionBar();
    this.createTitleOverlay();
    this.createGameOverOverlay();
    this.bindInputs();

    // First layout pass + resize subscription
    this.layoutAll();
    this.boundResizeHandler = () => this.layoutAll();
    this.scale.on('resize', this.boundResizeHandler);

    // Unlock audio on first pointer or key press
    this.input.once('pointerdown', () => this.audio.unlockAndStartBgm());
    this.input.keyboard?.once('keydown', () => this.audio.unlockAndStartBgm());

    // Expose deterministic window.game handle
    this.registerGameHandle();

    // Cleanup on shutdown
    this.events.once('shutdown', () => {
      if (this.boundResizeHandler) {
        this.scale.off('resize', this.boundResizeHandler);
        this.boundResizeHandler = null;
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
      this.audio.destroy();
      this.engineRenderer.destroy();
      this.pvMonitor.destroy();
    });
  }

  private createTopHud(): void {
    this.hudGfx = this.add.graphics().setDepth(20);

    this.hudModeText = this.add
      .text(0, 0, 'LOCOMOTIVE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        color: '#fbbf24',
      })
      .setOrigin(0, 0.5)
      .setDepth(22);

    this.hudWorkPerFuelText = this.add
      .text(0, 0, 'WORK/FUEL: 0.0 kJ', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#4ade80',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(22);

    this.hudTotalWorkText = this.add
      .text(0, 0, 'WORK: 0 kJ | FUEL: 1', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#e2e8f0',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(22);

    this.hudTimerText = this.add
      .text(0, 0, '01:30', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        color: '#fef08a',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(22);

    this.hudSwitchBtn = this.add
      .text(0, 0, 'SWITCH ENGINE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#e0f2fe',
        backgroundColor: '#1e3a5f',
        padding: { x: 10, y: 6 },
      })
      .setOrigin(1, 0.5)
      .setDepth(22)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        const next: EngineMode =
          this.sim.mode === 'locomotive' ? 'geothermal' : 'locomotive';
        this.switchEngineMode(next);
      });

    this.hudMuteBtn = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#f8fafc',
        backgroundColor: '#334155',
        padding: { x: 10, y: 6 },
      })
      .setOrigin(1, 0.5)
      .setDepth(22)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        persistSaveData(this.saveData);
        this.refreshMuteLabel();
        if (!muted) this.audio.playUiClick();
      });
  }

  private refreshMuteLabel(): void {
    if (!this.hudMuteBtn) return;
    this.hudMuteBtn.setText(this.audio.isMuted() ? 'MUTED' : 'SFX ON');
    this.hudMuteBtn.setBackgroundColor(this.audio.isMuted() ? '#7f1d1d' : '#334155');
  }

  private createAlertBanner(): void {
    this.alertBg = this.add.graphics().setDepth(28).setVisible(false);
    this.alertText = this.add
      .text(0, 0, 'THERMAL LOCK — PUMP COOLING WATER!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        color: '#fef2f2',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(29)
      .setVisible(false);
  }

  private createActionBar(): void {
    const touch = isTouchPrimary();
    const specs = [
      {
        label: 'SHOVEL COAL',
        sub: touch ? 'Tap to heat boiler' : '[SPACE / F] Raise T_hot',
        baseColor: 0x9a3412,
        borderColor: 0xf97316,
        onPress: () => this.handleShovelCoal(),
      },
      {
        label: 'PUMP COOLANT',
        sub: touch ? 'Tap to cool condenser' : '[C / W] Lower T_cold',
        baseColor: 0x075985,
        borderColor: 0x38bdf8,
        onPress: () => this.handlePumpCoolant(),
      },
      {
        label: 'VENT STEAM',
        sub: touch ? 'Tap to drop pressure' : '[V / S] Safe relief (-RPM)',
        baseColor: 0x3f3f46,
        borderColor: 0xe2e8f0,
        onPress: () => this.handleVentSteam(),
      },
    ];

    for (const s of specs) {
      const container = this.add.container(0, 0).setDepth(24);
      const bg = this.add.graphics();
      const label = this.add
        .text(0, -8, s.label, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '17px',
          color: '#ffffff',
        })
        .setOrigin(0.5, 0.5);
      const subLabel = this.add
        .text(0, 12, s.sub, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: '#e2e8f0',
        })
        .setOrigin(0.5, 0.5);

      container.add([bg, label, subLabel]);

      const btn: ActionButton = {
        container,
        bg,
        label,
        subLabel,
        width: 220,
        height: 54,
        baseColor: s.baseColor,
        borderColor: s.borderColor,
        onPress: s.onPress,
      };
      this.actionButtons.push(btn);
    }
  }

  private drawActionButton(btn: ActionButton, hovered = false, pressed = false): void {
    const w = btn.width;
    const h = btn.height;
    btn.bg.clear();
    btn.bg.fillStyle(btn.baseColor, pressed ? 1 : hovered ? 0.96 : 0.88);
    btn.bg.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 10);
    btn.bg.lineStyle(2.5, btn.borderColor, 1);
    btn.bg.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 10);
  }

  private createTitleOverlay(): void {
    this.titleContainer = this.add.container(0, 0).setDepth(50);

    this.titleScrim = this.add
      .rectangle(0, 0, 1280, 720, 0x06090f, 0.72)
      .setOrigin(0.5, 0.5)
      .setInteractive();
    this.titlePanelGfx = this.add.graphics();

    this.titleEngineer = this.add.image(0, 0, 'engineer_portrait').setOrigin(0.5, 0.5);

    this.titleHeading = this.add
      .text(0, 0, 'PISTON PRESSURE PEAK', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '36px',
        color: '#fef08a',
        stroke: '#1c1208',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5);

    this.titleSub = this.add
      .text(0, 0, 'THERMODYNAMICS HEAT ENGINE SIMULATOR', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#38bdf8',
      })
      .setOrigin(0.5, 0.5);

    this.titleDesc = this.add
      .text(
        0,
        0,
        'Maximize mechanical Work per Fuel unit on the live P-V loop.\nKeep T_hot high, pump cooling water to avoid Thermal Lock, and vent excess steam!',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '14px',
          color: '#e2e8f0',
          align: 'center',
          wordWrap: { width: 520 },
        }
      )
      .setOrigin(0.5, 0.5);

    // Mode selector buttons
    this.titleModeLocoBtn = this.makePillButton(
      'VINTAGE LOCOMOTIVE',
      0x92400e,
      0xf59e0b,
      210,
      44,
      () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.selectTitleMode('locomotive');
      }
    );

    this.titleModeGeoBtn = this.makePillButton(
      'GEOTHERMAL TURBINE',
      0x0c4a6e,
      0x38bdf8,
      210,
      44,
      () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.selectTitleMode('geothermal');
      }
    );

    this.titleStartBtn = this.makePillButton(
      'START SHIFT',
      0x15803d,
      0x4ade80,
      240,
      52,
      () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        this.startShift(this.selectedTitleMode);
      }
    );

    this.titleBestText = this.add
      .text(0, 0, 'BEST WORK/FUEL: --', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#cbd5e1',
      })
      .setOrigin(0.5, 0.5);

    this.titleContainer.add([
      this.titleScrim,
      this.titlePanelGfx,
      this.titleEngineer,
      this.titleHeading,
      this.titleSub,
      this.titleDesc,
      this.titleModeLocoBtn,
      this.titleModeGeoBtn,
      this.titleStartBtn,
      this.titleBestText,
    ]);

    this.selectTitleMode('locomotive');
  }

  private selectTitleMode(mode: EngineMode): void {
    this.selectedTitleMode = mode;
    this.sim.reset(mode);
    this.bgImage.setTexture(MODE_CONFIGS[mode].bgKey);
    this.titleModeLocoBtn.setAlpha(mode === 'locomotive' ? 1 : 0.58);
    this.titleModeGeoBtn.setAlpha(mode === 'geothermal' ? 1 : 0.58);
    this.refreshTitleBestText();
  }

  private refreshTitleBestText(): void {
    if (!this.titleBestText) return;
    const bestWpf =
      this.selectedTitleMode === 'locomotive'
        ? this.saveData.bestWorkPerFuelLocomotive
        : this.saveData.bestWorkPerFuelGeothermal;
    const bestScore =
      this.selectedTitleMode === 'locomotive'
        ? this.saveData.bestScoreLocomotive
        : this.saveData.bestScoreGeothermal;
    this.titleBestText.setText(
      bestScore > 0
        ? `RECORD: ${bestWpf.toFixed(1)} kJ/FUEL  |  SCORE ${bestScore}`
        : `Carnot Limit: η_max = 1 - T_cold / T_hot`
    );
  }

  private createGameOverOverlay(): void {
    this.overContainer = this.add.container(0, 0).setDepth(55).setVisible(false);
    this.overScrim = this.add
      .rectangle(0, 0, 1280, 720, 0x05080e, 0.8)
      .setOrigin(0.5, 0.5)
      .setInteractive();
    this.overPanelGfx = this.add.graphics();

    this.overTitle = this.add
      .text(0, 0, 'SHIFT COMPLETE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '30px',
        color: '#fef08a',
      })
      .setOrigin(0.5, 0.5);

    this.overGrade = this.add
      .text(0, 0, 'GRADE A', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '26px',
        color: '#4ade80',
      })
      .setOrigin(0.5, 0.5);

    this.overStats = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#f1f5f9',
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5, 0.5);

    this.overInsight = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#7dd3fc',
        align: 'center',
        wordWrap: { width: 460 },
      })
      .setOrigin(0.5, 0.5);

    this.overReplayBtn = this.makePillButton(
      'RUN AGAIN',
      0x15803d,
      0x4ade80,
      190,
      46,
      () => {
        this.audio.playUiClick();
        this.startShift(this.sim.mode);
      }
    );

    this.overSwitchBtn = this.makePillButton(
      'SWITCH ENGINE',
      0x0369a1,
      0x38bdf8,
      200,
      46,
      () => {
        this.audio.playUiClick();
        const other: EngineMode =
          this.sim.mode === 'locomotive' ? 'geothermal' : 'locomotive';
        this.startShift(other);
      }
    );

    this.overContainer.add([
      this.overScrim,
      this.overPanelGfx,
      this.overTitle,
      this.overGrade,
      this.overStats,
      this.overInsight,
      this.overReplayBtn,
      this.overSwitchBtn,
    ]);
  }

  private makePillButton(
    text: string,
    fillColor: number,
    strokeColor: number,
    w: number,
    h: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const g = this.add.graphics();
    const redraw = (hover: boolean) => {
      g.clear();
      g.fillStyle(fillColor, hover ? 1 : 0.9);
      g.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 10);
      g.lineStyle(2.5, strokeColor, 1);
      g.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 10);
    };
    redraw(false);

    const lbl = this.add
      .text(0, 0, text, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0.5);

    const hit = this.add
      .rectangle(0, 0, w, h, 0xffffff, 0.001)
      .setInteractive({ useHandCursor: true })
      .on('pointerover', () => redraw(true))
      .on('pointerout', () => redraw(false))
      .on('pointerdown', onClick);

    c.add([g, lbl, hit]);
    return c;
  }

  private bindInputs(): void {
    if (this.keyHandlersBound) return;
    this.keyHandlersBound = true;

    const kb = this.input.keyboard;
    if (!kb) return;

    kb.on('keydown-SPACE', (ev: KeyboardEvent) => {
      ev.preventDefault();
      if (this.screen === 'title') {
        this.audio.unlockAndStartBgm();
        this.startShift(this.selectedTitleMode);
      } else if (this.screen === 'playing') {
        this.handleShovelCoal();
      } else if (this.screen === 'gameover') {
        this.startShift(this.sim.mode);
      }
    });
    kb.on('keydown-ENTER', () => {
      if (this.screen === 'title') {
        this.audio.unlockAndStartBgm();
        this.startShift(this.selectedTitleMode);
      } else if (this.screen === 'gameover') {
        this.startShift(this.sim.mode);
      }
    });
    kb.on('keydown-F', () => {
      if (this.screen === 'playing') this.handleShovelCoal();
    });
    kb.on('keydown-C', () => {
      if (this.screen === 'playing') this.handlePumpCoolant();
    });
    kb.on('keydown-W', () => {
      if (this.screen === 'playing') this.handlePumpCoolant();
    });
    kb.on('keydown-V', () => {
      if (this.screen === 'playing') this.handleVentSteam();
    });
    kb.on('keydown-S', () => {
      if (this.screen === 'playing') this.handleVentSteam();
    });
    kb.on('keydown-M', () => {
      if (this.screen === 'playing') {
        const next: EngineMode =
          this.sim.mode === 'locomotive' ? 'geothermal' : 'locomotive';
        this.switchEngineMode(next);
      }
    });
    kb.on('keydown-ONE', () => {
      if (this.screen === 'title') this.selectTitleMode('locomotive');
      else if (this.screen === 'playing') this.switchEngineMode('locomotive');
    });
    kb.on('keydown-TWO', () => {
      if (this.screen === 'title') this.selectTitleMode('geothermal');
      else if (this.screen === 'playing') this.switchEngineMode('geothermal');
    });
    kb.on('keydown-R', () => {
      if (this.screen === 'playing' || this.screen === 'gameover') {
        this.startShift(this.sim.mode);
      }
    });
  }

  public startShift(mode: EngineMode): void {
    this.screen = 'playing';
    this.paused = false;
    this.sim.reset(mode);
    this.bgImage.setTexture(MODE_CONFIGS[mode].bgKey);
    this.titleContainer.setVisible(false);
    this.overContainer.setVisible(false);
    this.updateActionLabelsForMode();
    this.syncWindowState();
  }

  public switchEngineMode(mode: EngineMode): void {
    if (this.sim.mode === mode && this.screen === 'playing') return;
    this.startShift(mode);
  }

  private updateActionLabelsForMode(): void {
    if (this.actionButtons.length < 3) return;
    const cfg = MODE_CONFIGS[this.sim.mode];
    this.actionButtons[0].label.setText(cfg.fuelActionLabel);
    this.hudModeText
      .setText(cfg.shortName)
      .setColor(cfg.accentHex);
  }

  private handleShovelCoal(): void {
    if (this.screen !== 'playing' || this.paused) return;
    this.audio.unlockAndStartBgm();
    this.sim.shovelCoal();
    this.audio.playCoalShovel();
    const btn = this.actionButtons[0];
    this.engineRenderer.spawnCoalThrow(btn?.container.x, btn?.container.y - 16);
    if (navigator.vibrate) navigator.vibrate(12);
    this.pulseButton(0);
    this.syncWindowState();
  }

  private handlePumpCoolant(): void {
    if (this.screen !== 'playing' || this.paused) return;
    this.audio.unlockAndStartBgm();
    this.sim.pumpCoolant();
    this.audio.playWaterPump();
    this.engineRenderer.spawnCoolantSplash();
    if (navigator.vibrate) navigator.vibrate(10);
    this.pulseButton(1);
    this.syncWindowState();
  }

  private handleVentSteam(): void {
    if (this.screen !== 'playing' || this.paused) return;
    this.audio.unlockAndStartBgm();
    if (this.sim.ventSteam()) {
      this.audio.playSteamVent();
      this.engineRenderer.spawnSteamVentBurst();
      if (navigator.vibrate) navigator.vibrate(15);
      this.pulseButton(2);
      this.syncWindowState();
    }
  }

  private pulseButton(idx: number): void {
    const btn = this.actionButtons[idx];
    if (!btn) return;
    this.tweens.killTweensOf(btn.container);
    btn.container.setScale(0.95);
    this.tweens.add({
      targets: btn.container,
      scaleX: 1,
      scaleY: 1,
      duration: 120,
      ease: 'Back.easeOut',
    });
  }

  private finishShift(): void {
    this.screen = 'gameover';
    const snap = this.sim.getSnapshot();

    // Update lifetime best records
    if (snap.mode === 'locomotive') {
      this.saveData.bestScoreLocomotive = Math.max(
        this.saveData.bestScoreLocomotive,
        snap.score
      );
      this.saveData.bestWorkPerFuelLocomotive = Math.max(
        this.saveData.bestWorkPerFuelLocomotive,
        snap.workPerFuel
      );
    } else {
      this.saveData.bestScoreGeothermal = Math.max(
        this.saveData.bestScoreGeothermal,
        snap.score
      );
      this.saveData.bestWorkPerFuelGeothermal = Math.max(
        this.saveData.bestWorkPerFuelGeothermal,
        snap.workPerFuel
      );
    }
    persistSaveData(this.saveData);

    // Compute engineering grade
    const wpf = snap.workPerFuel;
    let grade = 'C — APPRENTICE STOKER';
    let gradeColor = '#f59e0b';
    if (wpf >= 48 && snap.totalWorkKJ >= 420) {
      grade = 'S — MASTER THERMODYNAMICIST';
      gradeColor = '#4ade80';
    } else if (wpf >= 34 && snap.totalWorkKJ >= 280) {
      grade = 'A — CHIEF ENGINEER';
      gradeColor = '#38bdf8';
    } else if (wpf >= 22 && snap.totalWorkKJ >= 160) {
      grade = 'B — SKILLED OPERATOR';
      gradeColor = '#fde047';
    }

    this.overTitle.setText(`${MODE_CONFIGS[snap.mode].shortName} SHIFT COMPLETE`);
    this.overGrade.setText(grade).setColor(gradeColor);
    this.overStats.setText(
      `WORK PER FUEL: ${wpf.toFixed(1)} kJ / unit\n` +
        `TOTAL WORK: ${Math.round(snap.totalWorkKJ)} kJ   |   FUEL USED: ${snap.fuelUnits}\n` +
        `CYCLES: ${snap.cycleCount}   |   LOCKS: ${snap.lockCount}   |   SCORE: ${snap.score}`
    );

    const insight =
      snap.lockCount > 0
        ? 'Tip: Waste heat warms the cold condenser. Pump cooling water early to keep T_cold low and prevent Thermal Lock!'
        : snap.ventCount > 4
          ? 'Tip: Frequent steam venting drops momentum. Pace coal shoveling to stay right inside the optimal pressure zone!'
          : 'Great control! Keeping a wide ΔT = T_hot - T_cold maximizes the Carnot ceiling and enclosed P-V work area.';
    this.overInsight.setText(insight);

    this.overContainer.setVisible(true);
    this.syncWindowState();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);

    if (!this.paused) {
      if (this.screen === 'playing') {
        const finished = this.sim.step(dt, true);
        if (finished) {
          this.finishShift();
        }
      } else if (this.screen === 'title') {
        // Gentle idle engine animation behind the title overlay
        this.sim.step(dt, false);
        if (this.sim.tHot < this.sim.config.tHotStart) {
          this.sim.tHot = this.sim.config.tHotStart;
        }
        if (this.sim.tCold > this.sim.config.tColdStart + 18) {
          this.sim.tCold = this.sim.config.tColdStart;
        }
      }
    }

    const snap = this.sim.getSnapshot();
    this.engineRenderer.updateAndDraw(snap, dt);
    this.pvMonitor.draw(snap);
    this.updateTopHud(snap);
    this.updateAlertBanner(snap);
    this.syncWindowState();
  }

  private updateTopHud(snap: ReturnType<ThermoSim['getSnapshot']>): void {
    const mins = Math.floor(snap.timeRemaining / 60);
    const secs = Math.floor(snap.timeRemaining % 60);
    const mmss = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    this.hudWorkPerFuelText.setText(`WORK/FUEL: ${snap.workPerFuel.toFixed(1)} kJ`);
    this.hudTotalWorkText.setText(
      `WORK: ${Math.round(snap.totalWorkKJ)} kJ | ${MODE_CONFIGS[snap.mode].fuelLabel.toUpperCase()}: ${snap.fuelUnits}`
    );
    this.hudTimerText
      .setText(mmss)
      .setColor(snap.timeRemaining <= 15 ? '#f87171' : '#fef08a');
  }

  private updateAlertBanner(snap: ReturnType<ThermoSim['getSnapshot']>): void {
    const showLock = this.screen === 'playing' && snap.thermalLock;
    const showOver = this.screen === 'playing' && !snap.thermalLock && snap.overpressure;
    const visible = showLock || showOver;

    this.alertBg.setVisible(visible);
    this.alertText.setVisible(visible);
    if (!visible) return;

    const w = this.scale.width;
    const barW = Math.min(w - 40, 440);
    const barH = 34;
    const cx = w * 0.5;
    const cy = 66;
    const pulse = 0.72 + 0.28 * Math.sin(this.time.now * 0.012);

    this.alertBg.clear();
    this.alertBg.fillStyle(showLock ? 0x991b1b : 0x9a3412, pulse);
    this.alertBg.fillRoundedRect(cx - barW * 0.5, cy - barH * 0.5, barW, barH, 8);
    this.alertBg.lineStyle(2, showLock ? 0xfca5a5 : 0xfdba74, 1);
    this.alertBg.strokeRoundedRect(cx - barW * 0.5, cy - barH * 0.5, barW, barH, 8);

    this.alertText
      .setText(
        showLock
          ? 'THERMAL LOCK! PUMP COOLING WATER!'
          : 'HIGH PRESSURE! VENT STEAM OR EASE FUEL!'
      )
      .setPosition(cx, cy);
  }

  private layoutAll(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 460 || w < 860;

    // Cover-fit backdrop image cleanly
    const scaleX = w / 2048;
    const scaleY = h / 1024;
    const bgScale = Math.max(scaleX, scaleY);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Top HUD bar (safe top margin & breathing room)
    const hudH = compact ? 42 : 48;
    this.hudGfx.clear();
    this.hudGfx.fillStyle(0x090d14, 0.88);
    this.hudGfx.fillRect(0, 0, w, hudH);
    this.hudGfx.lineStyle(2, 0xb47b38, 0.85);
    this.hudGfx.lineBetween(0, hudH, w, hudH);

    const hudY = hudH * 0.5;
    // Leave top-left clearance on mobile/host menu (~46px)
    const leftPad = compact ? 52 : 18;
    this.hudModeText
      .setFontSize(compact ? '13px' : '16px')
      .setPosition(leftPad, hudY);

    this.hudWorkPerFuelText
      .setFontSize(compact ? '12px' : '14px')
      .setPosition(w * (compact ? 0.36 : 0.34), hudY);

    this.hudTotalWorkText
      .setVisible(w >= 760)
      .setFontSize(compact ? '11px' : '13px')
      .setPosition(w * 0.56, hudY);

    this.hudTimerText
      .setFontSize(compact ? '14px' : '16px')
      .setPosition(w * (w >= 760 ? 0.72 : 0.62), hudY);

    this.hudMuteBtn
      .setFontSize(compact ? '11px' : '13px')
      .setPosition(w - 14, hudY);

    const muteW = this.hudMuteBtn.width;
    this.hudSwitchBtn
      .setFontSize(compact ? '11px' : '13px')
      .setText(compact ? 'SWITCH' : 'SWITCH ENGINE')
      .setPosition(w - 14 - muteW - 8, hudY);

    // Bottom Action Bar (44px+ comfortable tap targets)
    const btnH = compact ? 48 : 58;
    const bottomPad = compact ? 10 : 14;
    const gap = compact ? 10 : 16;
    const sidePad = compact ? 14 : 20;
    const totalBtnW = Math.min(w - sidePad * 2, 920);
    const btnW = (totalBtnW - gap * 2) / 3;
    const btnY = h - bottomPad - btnH * 0.5;
    const startX = (w - totalBtnW) * 0.5 + btnW * 0.5;

    for (let i = 0; i < this.actionButtons.length; i++) {
      const btn = this.actionButtons[i];
      btn.width = btnW;
      btn.height = btnH;
      btn.container.setPosition(startX + i * (btnW + gap), btnY);
      btn.label.setFontSize(compact ? '13px' : '16px').setPosition(0, compact ? -6 : -8);
      btn.subLabel.setFontSize(compact ? '9px' : '11px').setPosition(0, compact ? 10 : 12);
      this.drawActionButton(btn, false, false);

      // Refresh interactive hitArea cleanly
      btn.container.removeInteractive();
      btn.container.setInteractive(
        new Phaser.Geom.Rectangle(-btnW * 0.5, -btnH * 0.5, btnW, btnH),
        Phaser.Geom.Rectangle.Contains
      );
      btn.container.removeAllListeners();
      btn.container
        .on('pointerover', () => this.drawActionButton(btn, true, false))
        .on('pointerout', () => this.drawActionButton(btn, false, false))
        .on('pointerdown', () => {
          this.drawActionButton(btn, true, true);
          btn.onPress();
        })
        .on('pointerup', () => this.drawActionButton(btn, true, false));
    }

    // Main content band between Top HUD and Bottom Action Bar
    const contentTop = hudH + (compact ? 10 : 16);
    const contentBottom = h - bottomPad - btnH - (compact ? 10 : 16);
    const contentH = Math.max(180, contentBottom - contentTop);
    const contentW = w - sidePad * 2;
    const splitGap = compact ? 10 : 16;

    // 62% left for Cutaway Engine Room, 38% right for Live P-V Monitor
    const engineW = Math.floor((contentW - splitGap) * 0.62);
    const pvW = contentW - splitGap - engineW;

    this.engineRenderer.setBounds({
      x: sidePad,
      y: contentTop,
      w: engineW,
      h: contentH,
    });
    this.pvMonitor.setBounds({
      x: sidePad + engineW + splitGap,
      y: contentTop,
      w: pvW,
      h: contentH,
    });

    // Layout Title Overlay
    this.titleContainer.setPosition(w * 0.5, h * 0.5);
    this.titleScrim.setSize(w, h);
    const panelW = Math.min(w - 32, 620);
    const panelH = Math.min(h - 24, compact ? 340 : 450);

    this.titlePanelGfx.clear();
    this.titlePanelGfx.fillStyle(0x0c121d, 0.94);
    this.titlePanelGfx.fillRoundedRect(-panelW * 0.5, -panelH * 0.5, panelW, panelH, 16);
    this.titlePanelGfx.lineStyle(3, 0xd99b43, 1);
    this.titlePanelGfx.strokeRoundedRect(-panelW * 0.5, -panelH * 0.5, panelW, panelH, 16);

    const engScale = compact ? 0.34 : 0.48;
    this.titleEngineer
      .setScale(engScale)
      .setPosition(0, -panelH * 0.5 + (compact ? 52 : 76));

    this.titleHeading
      .setFontSize(compact ? '24px' : '34px')
      .setPosition(0, -panelH * 0.5 + (compact ? 108 : 154));

    this.titleSub
      .setFontSize(compact ? '10px' : '12px')
      .setPosition(0, -panelH * 0.5 + (compact ? 132 : 184));

    this.titleDesc
      .setFontSize(compact ? '11px' : '14px')
      .setWordWrapWidth(panelW - 44)
      .setPosition(0, -panelH * 0.5 + (compact ? 168 : 230));

    const modeBtnY = panelH * 0.5 - (compact ? 114 : 148);
    const modeOffset = Math.min(115, panelW * 0.22);
    const modeBtnScale = compact ? 0.85 : 1;
    this.titleModeLocoBtn.setScale(modeBtnScale).setPosition(-modeOffset, modeBtnY);
    this.titleModeGeoBtn.setScale(modeBtnScale).setPosition(modeOffset, modeBtnY);

    this.titleStartBtn
      .setScale(compact ? 0.9 : 1)
      .setPosition(0, panelH * 0.5 - (compact ? 56 : 74));

    this.titleBestText
      .setFontSize(compact ? '10px' : '12px')
      .setPosition(0, panelH * 0.5 - (compact ? 18 : 22));

    // Layout Game Over / Shift Summary Overlay
    this.overContainer.setPosition(w * 0.5, h * 0.5);
    this.overScrim.setSize(w, h);
    const overW = Math.min(w - 32, 540);
    const overH = Math.min(h - 24, compact ? 310 : 370);

    this.overPanelGfx.clear();
    this.overPanelGfx.fillStyle(0x0c121d, 0.96);
    this.overPanelGfx.fillRoundedRect(-overW * 0.5, -overH * 0.5, overW, overH, 16);
    this.overPanelGfx.lineStyle(3, 0x38bdf8, 1);
    this.overPanelGfx.strokeRoundedRect(-overW * 0.5, -overH * 0.5, overW, overH, 16);

    this.overTitle
      .setFontSize(compact ? '22px' : '28px')
      .setPosition(0, -overH * 0.5 + 38);
    this.overGrade
      .setFontSize(compact ? '18px' : '22px')
      .setPosition(0, -overH * 0.5 + 76);
    this.overStats
      .setFontSize(compact ? '12px' : '14px')
      .setPosition(0, -overH * 0.5 + (compact ? 136 : 156));
    this.overInsight
      .setFontSize(compact ? '11px' : '13px')
      .setWordWrapWidth(overW - 44)
      .setPosition(0, overH * 0.5 - (compact ? 96 : 112));

    const overBtnY = overH * 0.5 - 42;
    const overOff = Math.min(106, overW * 0.22);
    this.overReplayBtn.setScale(compact ? 0.85 : 1).setPosition(-overOff, overBtnY);
    this.overSwitchBtn.setScale(compact ? 0.85 : 1).setPosition(overOff, overBtnY);
  }

  private registerGameHandle(): void {
    const self = this;
    window.game = {
      state: {
        screen: this.screen,
        mode: this.sim.mode,
        score: 0,
        lives: 1,
        tHot: this.sim.tHot,
        tCold: this.sim.tCold,
        pressure: this.sim.pressure,
        rpm: this.sim.rpm,
        carnotEfficiency: this.sim.carnotEfficiency,
        actualEfficiency: this.sim.actualEfficiency,
        workPerFuel: this.sim.getWorkPerFuel(),
        totalWorkKJ: this.sim.totalWorkKJ,
        fuelUnits: this.sim.fuelUnits,
        thermalLock: this.sim.thermalLock,
        timeRemaining: this.sim.timeRemaining,
        player: { x: 0, y: 0 },
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          if (self.screen === 'playing' && !self.paused) {
            const done = self.sim.step(dt, true);
            if (done) {
              self.finishShift();
              break;
            }
          }
        }
        const snap = self.sim.getSnapshot();
        self.engineRenderer.updateAndDraw(snap, 0.016);
        self.pvMonitor.draw(snap);
        self.updateTopHud(snap);
        self.updateAlertBanner(snap);
        self.syncWindowState();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      shovelCoal() {
        self.handleShovelCoal();
      },
      pumpCoolant() {
        self.handlePumpCoolant();
      },
      ventSteam() {
        self.handleVentSteam();
      },
      switchMode(mode: EngineMode) {
        self.switchEngineMode(mode);
      },
      startGame(mode?: EngineMode) {
        self.startShift(mode ?? self.selectedTitleMode);
      },
    };
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const s = window.game.state;
    s.screen = this.screen;
    s.mode = this.sim.mode;
    s.score = this.sim.score;
    s.tHot = Math.round(this.sim.tHot * 10) / 10;
    s.tCold = Math.round(this.sim.tCold * 10) / 10;
    s.pressure = Math.round(this.sim.pressure * 100) / 100;
    s.rpm = Math.round(this.sim.rpm * 10) / 10;
    s.carnotEfficiency = Math.round(this.sim.carnotEfficiency * 1000) / 1000;
    s.actualEfficiency = Math.round(this.sim.actualEfficiency * 1000) / 1000;
    s.workPerFuel = Math.round(this.sim.getWorkPerFuel() * 100) / 100;
    s.totalWorkKJ = Math.round(this.sim.totalWorkKJ * 10) / 10;
    s.fuelUnits = this.sim.fuelUnits;
    s.thermalLock = this.sim.thermalLock;
    s.timeRemaining = Math.round(this.sim.timeRemaining * 10) / 10;
  }
}
