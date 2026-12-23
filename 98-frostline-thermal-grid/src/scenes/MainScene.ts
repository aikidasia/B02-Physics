import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { loadSavedData, saveData } from '../platform';
import { GRID_COLS, GRID_ROWS, ThermalSimulation } from '../simulation';
import { SimEvent, ValveLevel } from '../types';

interface Snowflake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
}

interface FlowParticle {
  t: number; // [0..1] along its loop
  speed: number;
  branch: number; // 0..3 for cottage risers, -1 for deep evaporator
  hot: boolean;
}

interface SmokePuff {
  x: number;
  y: number;
  r: number;
  alpha: number;
  vy: number;
}

interface CottageVisual {
  sprite: Phaser.GameObjects.Sprite;
  glow: Phaser.GameObjects.Arc;
  tempBg: Phaser.GameObjects.Graphics;
  tempText: Phaser.GameObjects.Text;
  valveContainer: Phaser.GameObjects.Container;
  valveBg: Phaser.GameObjects.Arc;
  valveText: Phaser.GameObjects.Text;
}

interface JointVisual {
  container: Phaser.GameObjects.Container;
  ring: Phaser.GameObjects.Arc;
  core: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
}

interface LayoutMetrics {
  w: number;
  h: number;
  isCompact: boolean;
  topHudH: number;
  bottomDockH: number;
  groundY: number;
  ugTop: number;
  ugBottom: number;
  ugLeft: number;
  ugRight: number;
  cellW: number;
  cellH: number;
}

const VALVE_COLORS: Record<ValveLevel, { fill: number; stroke: number; label: string }> = {
  eco: { fill: 0x1b4f72, stroke: 0x5dade2, label: 'ECO' },
  normal: { fill: 0x1e6b52, stroke: 0x48c9b0, label: 'STD' },
  boost: { fill: 0x9c3d1a, stroke: 0xff8c42, label: 'MAX' },
};

export class MainScene extends Phaser.Scene {
  public sim!: ThermalSimulation;
  public audio!: AudioManager;
  private bestScore = 0;
  private paused = false;
  private isTouchDevice = false;

  // Layout
  private layout!: LayoutMetrics;

  // Background & World visuals
  private skyImage!: Phaser.GameObjects.Image;
  private rockTile!: Phaser.GameObjects.TileSprite;
  private worldBgGfx!: Phaser.GameObjects.Graphics;
  private pipeGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private windTurbine!: Phaser.GameObjects.Image;
  private hubSprite!: Phaser.GameObjects.Image;
  private botSprite!: Phaser.GameObjects.Image;

  private cottageVisuals: CottageVisual[] = [];
  private jointVisuals: JointVisual[] = [];

  // Particle arrays
  private snowflakes: Snowflake[] = [];
  private flowParticles: FlowParticle[] = [];
  private smokePuffs: SmokePuff[] = [];
  private smokeTimer = 0;

  // HUD
  private hudGfx!: Phaser.GameObjects.Graphics;
  private dayText!: Phaser.GameObjects.Text;
  private avgTempText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private gridText!: Phaser.GameObjects.Text;
  private copText!: Phaser.GameObjects.Text;
  private wearText!: Phaser.GameObjects.Text;
  private bannerBg!: Phaser.GameObjects.Graphics;
  private bannerText!: Phaser.GameObjects.Text;
  private bannerTimer = 0;

  // Bottom dock buttons
  private btnFlowMinus!: Phaser.GameObjects.Container;
  private btnFlowPlus!: Phaser.GameObjects.Container;
  private flowReadoutText!: Phaser.GameObjects.Text;
  private btnOverclock!: Phaser.GameObjects.Container;
  private overclockBg!: Phaser.GameObjects.Graphics;
  private overclockLabel!: Phaser.GameObjects.Text;
  private btnSonar!: Phaser.GameObjects.Container;
  private sonarBg!: Phaser.GameObjects.Graphics;
  private sonarLabel!: Phaser.GameObjects.Text;
  private btnMute!: Phaser.GameObjects.Container;
  private muteLabel!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;

  // Overlays (Title & End Screen)
  private overlayContainer!: Phaser.GameObjects.Container;
  private overlayPanelGfx!: Phaser.GameObjects.Graphics;
  private overlayTitle!: Phaser.GameObjects.Text;
  private overlaySubtitle!: Phaser.GameObjects.Text;
  private overlayBody!: Phaser.GameObjects.Text;
  private overlayBtn!: Phaser.GameObjects.Container;
  private overlayBtnBg!: Phaser.GameObjects.Graphics;
  private overlayBtnLabel!: Phaser.GameObjects.Text;

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    O: Phaser.Input.Keyboard.Key;
    Q: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    ENTER: Phaser.Input.Keyboard.Key;
  };

  private animTime = 0;
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super('MainScene');
  }

  public preload(): void {
    this.load.image('winter_sky', 'assets/backgrounds/winter_sky.png');
    this.load.image('rock_strata', 'assets/backgrounds/rock_strata.png');
    this.load.spritesheet('cottage_states', 'assets/sprites/cottage_states_2x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('wind_turbine', 'assets/sprites/wind_turbine.png');
    this.load.image('repair_bot', 'assets/sprites/repair_bot.png');
    this.load.image('heat_pump_hub', 'assets/sprites/heat_pump_hub.png');
  }

  public create(): void {
    this.paused = false;
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

    this.sim = new ThermalSimulation();
    this.audio = new AudioManager(false);
    this.audio.init();

    // Hydrate saved best score & mute asynchronously without blocking boot
    loadSavedData().then((saved) => {
      this.bestScore = saved.bestScore;
      this.audio.setMuted(saved.muted);
      this.refreshMuteLabel();
    });

    this.computeLayout(this.scale.width, this.scale.height);

    // 1. Background layers
    this.skyImage = this.add.image(0, 0, 'winter_sky').setOrigin(0.5, 0.5).setDepth(0);
    this.rockTile = this.add.tileSprite(0, 0, 100, 100, 'rock_strata').setOrigin(0, 0).setDepth(1);
    this.worldBgGfx = this.add.graphics().setDepth(2);

    // 2. Above-ground wind turbine
    this.windTurbine = this.add.image(0, 0, 'wind_turbine').setOrigin(0.5, 1).setDepth(4);

    // 3. Underground pipes & heat pump hub
    this.pipeGfx = this.add.graphics().setDepth(5);
    this.hubSprite = this.add.image(0, 0, 'heat_pump_hub').setOrigin(0.5, 0.5).setDepth(7);

    // 4. Cottages & Interactive Valves
    this.cottageVisuals = [];
    for (let i = 0; i < this.sim.cottages.length; i++) {
      const glow = this.add.circle(0, 0, 48, 0xffaa33, 0.22).setDepth(3);
      const sprite = this.add.sprite(0, 0, 'cottage_states', 0).setOrigin(0.5, 0.92).setDepth(4);
      const tempBg = this.add.graphics().setDepth(9);
      const tempText = this.add
        .text(0, 0, '20.5°C', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '13px',
          color: '#fff4d6',
        })
        .setOrigin(0.5, 0.5)
        .setDepth(10);

      // Valve interactive badge on each cottage's supply riser
      const valveBg = this.add.circle(0, 0, 20, 0x1e6b52, 0.95).setStrokeStyle(2.5, 0x48c9b0);
      const valveText = this.add
        .text(0, 0, 'STD', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: '#ffffff',
        })
        .setOrigin(0.5, 0.5);
      const valveContainer = this.add
        .container(0, 0, [valveBg, valveText])
        .setDepth(12)
        .setInteractive(new Phaser.Geom.Circle(0, 0, 24), Phaser.Geom.Circle.Contains);

      valveContainer.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation?.();
        this.audio.unlockAndStart();
        if (this.sim.screen !== 'playing') return;
        this.sim.cycleValve(i);
        this.audio.play('valve');
        this.tweens.add({
          targets: valveContainer,
          scale: { from: 1.22, to: 1.0 },
          duration: 140,
          ease: 'Back.easeOut',
        });
      });

      this.cottageVisuals.push({
        sprite,
        glow,
        tempBg,
        tempText,
        valveContainer,
        valveBg,
        valveText,
      });
    }

    // 5. Pipe Joint Nodes
    this.jointVisuals = [];
    for (let i = 0; i < this.sim.joints.length; i++) {
      const ring = this.add.circle(0, 0, 16, 0xff4433, 0.0).setStrokeStyle(2.5, 0x7ec8e3, 0.65);
      const core = this.add.circle(0, 0, 6, 0x99d6ea, 0.9);
      const label = this.add
        .text(0, -22, 'LEAK!', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: '#ffdf6b',
          backgroundColor: '#7a1616',
          padding: { x: 4, y: 1 },
        })
        .setOrigin(0.5, 0.5)
        .setVisible(false);
      const container = this.add
        .container(0, 0, [ring, core, label])
        .setDepth(11)
        .setInteractive(new Phaser.Geom.Circle(0, 0, 26), Phaser.Geom.Circle.Contains);

      container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation?.();
        this.audio.unlockAndStart();
        if (this.sim.screen !== 'playing') return;
        const j = this.sim.joints[i];
        this.sim.setRobotTarget(j.col, j.row);
      });

      this.jointVisuals.push({ container, ring, core, label });
    }

    // 6. Maintenance Robot
    this.botSprite = this.add.image(0, 0, 'repair_bot').setOrigin(0.5, 0.5).setDepth(13);

    // 7. Foreground VFX graphics (snow, sonar ring, optimal path, steam leaks, sparks)
    this.fxGfx = this.add.graphics().setDepth(14);

    // 8. HUD & Dock
    this.buildHud();

    // 9. Title / End Overlay
    this.buildOverlay();

    // 10. Particles
    this.initParticles();

    // 11. Inputs
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.wasd = {
      W: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      SPACE: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      O: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.O),
      Q: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
      E: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      ENTER: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
    };

    this.wasd.SPACE.on('down', () => {
      this.audio.unlockAndStart();
      if (this.sim.screen === 'playing') {
        this.handleSonarTrigger();
      } else {
        this.startNewRun();
      }
    });
    this.wasd.ENTER.on('down', () => {
      this.audio.unlockAndStart();
      if (this.sim.screen !== 'playing') {
        this.startNewRun();
      }
    });
    this.wasd.O.on('down', () => {
      this.audio.unlockAndStart();
      if (this.sim.screen === 'playing') this.handleOverclockToggle();
    });
    this.wasd.Q.on('down', () => {
      this.audio.unlockAndStart();
      if (this.sim.screen === 'playing') {
        this.sim.adjustPumpFlow(-0.08);
        this.audio.play('valve');
      }
    });
    this.wasd.E.on('down', () => {
      this.audio.unlockAndStart();
      if (this.sim.screen === 'playing') {
        this.sim.adjustPumpFlow(0.08);
        this.audio.play('valve');
      }
    });

    // Click / tap anywhere underground to move robot
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      this.audio.unlockAndStart();
      if (this.sim.screen !== 'playing') return;
      if (currentlyOver && currentlyOver.length > 0) return;
      if (pointer.y >= this.layout.ugTop - 10 && pointer.y <= this.layout.ugBottom + 10) {
        const { col, row } = this.screenToGrid(pointer.x, pointer.y);
        this.sim.setRobotTarget(col, row);
      }
    });

    // Responsive resize handler
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.onResizeBound);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    this.applyLayout();
    this.showOverlayForState('title');
    this.registerWindowHandle();
  }

  private computeLayout(w: number, h: number): void {
    const isCompact = w < 900 || h < 500;
    const topHudH = isCompact ? 54 : 62;
    const bottomDockH = isCompact ? 58 : 66;
    const playH = Math.max(200, h - topHudH - bottomDockH);
    const groundY = topHudH + Math.round(playH * 0.34);
    const ugTop = groundY + 18;
    const ugBottom = h - bottomDockH - 12;
    const sidePad = Math.max(20, Math.round(w * 0.04));
    const ugLeft = sidePad;
    const ugRight = w - sidePad;
    const cellW = (ugRight - ugLeft) / GRID_COLS;
    const cellH = Math.max(28, (ugBottom - ugTop) / GRID_ROWS);

    this.layout = {
      w,
      h,
      isCompact,
      topHudH,
      bottomDockH,
      groundY,
      ugTop,
      ugBottom,
      ugLeft,
      ugRight,
      cellW,
      cellH,
    };
  }

  private gridToScreen(col: number, row: number): { x: number; y: number } {
    return {
      x: this.layout.ugLeft + (col + 0.5) * this.layout.cellW,
      y: this.layout.ugTop + (row + 0.5) * this.layout.cellH,
    };
  }

  private screenToGrid(x: number, y: number): { col: number; row: number } {
    return {
      col: (x - this.layout.ugLeft) / this.layout.cellW - 0.5,
      row: (y - this.layout.ugTop) / this.layout.cellH - 0.5,
    };
  }

  private buildHud(): void {
    this.hudGfx = this.add.graphics().setDepth(20);

    const monoStyle = (size: string, color = '#eef7ff'): Phaser.Types.GameObjects.Text.TextStyle => ({
      fontFamily: 'SpaceMono, monospace',
      fontSize: size,
      color,
    });

    this.dayText = this.add.text(0, 0, 'DAY 1/5 • -6°C', monoStyle('14px', '#dff4ff')).setOrigin(0, 0.5).setDepth(21);
    this.avgTempText = this.add.text(0, 0, 'VILLAGE 20.7°C', monoStyle('13px', '#ffd580')).setOrigin(0, 0.5).setDepth(21);
    this.scoreText = this.add.text(0, 0, 'SCORE 0', monoStyle('13px', '#a9e5bb')).setOrigin(0, 0.5).setDepth(21);
    this.gridText = this.add.text(0, 0, 'GRID 13.2/20.5 kW', monoStyle('13px', '#8ce0ff')).setOrigin(0, 0.5).setDepth(21);
    this.copText = this.add.text(0, 0, 'COP 4.3 • LATENT', monoStyle('14px', '#6ef3a5')).setOrigin(0, 0.5).setDepth(21);
    this.wearText = this.add.text(0, 0, 'WEAR 0%', monoStyle('13px', '#ffcf86')).setOrigin(0, 0.5).setDepth(21);

    // Mute Button (top-right)
    const muteBg = this.add.rectangle(0, 0, 44, 38, 0x162538, 0.92).setStrokeStyle(2, 0x4d7396);
    this.muteLabel = this.add
      .text(0, 0, 'SFX', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#dff4ff',
      })
      .setOrigin(0.5, 0.5);
    this.btnMute = this.add
      .container(0, 0, [muteBg, this.muteLabel])
      .setDepth(22)
      .setInteractive(new Phaser.Geom.Rectangle(-22, -19, 44, 38), Phaser.Geom.Rectangle.Contains);
    this.btnMute.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation?.();
      this.audio.unlockAndStart();
      const muted = this.audio.toggleMute();
      saveData({ bestScore: this.bestScore, muted });
      this.refreshMuteLabel();
    });

    // Event Banner (centered below top HUD)
    this.bannerBg = this.add.graphics().setDepth(23);
    this.bannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#fff4d6',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(24)
      .setVisible(false);

    // Bottom Dock Controls
    this.btnFlowMinus = this.makeDockButton('−', 44, 40, 0x1b344d, 0x5da9e9, () => {
      if (this.sim.screen !== 'playing') return;
      this.sim.adjustPumpFlow(-0.08);
      this.audio.play('valve');
    });
    this.btnFlowPlus = this.makeDockButton('+', 44, 40, 0x1b344d, 0x5da9e9, () => {
      if (this.sim.screen !== 'playing') return;
      this.sim.adjustPumpFlow(0.08);
      this.audio.play('valve');
    });
    this.flowReadoutText = this.add
      .text(0, 0, 'PUMP 78%', monoStyle('13px', '#cdeaff'))
      .setOrigin(0.5, 0.5)
      .setDepth(22);

    // Overclock Button
    this.overclockBg = this.add.graphics();
    this.overclockLabel = this.add
      .text(0, 0, 'OVERCLOCK: OFF', monoStyle('13px', '#ffe6c2'))
      .setOrigin(0.5, 0.5);
    this.btnOverclock = this.add
      .container(0, 0, [this.overclockBg, this.overclockLabel])
      .setDepth(22)
      .setInteractive(new Phaser.Geom.Rectangle(-80, -20, 160, 40), Phaser.Geom.Rectangle.Contains);
    this.btnOverclock.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation?.();
      this.audio.unlockAndStart();
      if (this.sim.screen === 'playing') this.handleOverclockToggle();
    });

    // Sonar Ping Button
    this.sonarBg = this.add.graphics();
    this.sonarLabel = this.add
      .text(0, 0, 'SONAR [SPACE]', monoStyle('13px', '#c8fbff'))
      .setOrigin(0.5, 0.5);
    this.btnSonar = this.add
      .container(0, 0, [this.sonarBg, this.sonarLabel])
      .setDepth(22)
      .setInteractive(new Phaser.Geom.Rectangle(-78, -20, 156, 40), Phaser.Geom.Rectangle.Contains);
    this.btnSonar.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation?.();
      this.audio.unlockAndStart();
      if (this.sim.screen === 'playing') this.handleSonarTrigger();
    });

    const hintStr = this.isTouchDevice
      ? 'Tap Underground: Bot  •  Tap Valves: Heat  •  Sonar: Reveal Rock'
      : 'WASD / Click: Bot  •  Space: Sonar  •  O: Overclock  •  Click Valves';
    this.hintText = this.add
      .text(0, 0, hintStr, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#9ec4df',
      })
      .setOrigin(1, 0.5)
      .setDepth(22);
  }

  private makeDockButton(
    label: string,
    w: number,
    h: number,
    fill: number,
    stroke: number,
    onClick: () => void,
  ): Phaser.GameObjects.Container {
    const bg = this.add.rectangle(0, 0, w, h, fill, 0.95).setStrokeStyle(2, stroke);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0.5);
    const container = this.add
      .container(0, 0, [bg, txt])
      .setDepth(22)
      .setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h), Phaser.Geom.Rectangle.Contains);
    container.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation?.();
      this.audio.unlockAndStart();
      onClick();
      this.tweens.add({ targets: container, scale: { from: 0.9, to: 1 }, duration: 100 });
    });
    return container;
  }

  private buildOverlay(): void {
    this.overlayPanelGfx = this.add.graphics();
    this.overlayTitle = this.add
      .text(0, -108, 'FROSTLINE THERMAL GRID', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '32px',
        color: '#fff4d6',
      })
      .setOrigin(0.5, 0.5);

    this.overlaySubtitle = this.add
      .text(0, -68, 'Phase-Change Geothermal Village Network', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#7ce7ff',
      })
      .setOrigin(0.5, 0.5);

    this.overlayBody = this.add
      .text(0, 2, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#d9ecfa',
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5, 0.5);

    this.overlayBtnBg = this.add.graphics();
    this.overlayBtnLabel = this.add
      .text(0, 0, 'START SHIFT', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        color: '#102030',
      })
      .setOrigin(0.5, 0.5);
    this.overlayBtn = this.add
      .container(0, 108, [this.overlayBtnBg, this.overlayBtnLabel])
      .setInteractive(new Phaser.Geom.Rectangle(-110, -24, 220, 48), Phaser.Geom.Rectangle.Contains);
    this.overlayBtn.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation?.();
      this.audio.unlockAndStart();
      this.startNewRun();
    });

    this.overlayContainer = this.add
      .container(0, 0, [
        this.overlayPanelGfx,
        this.overlayTitle,
        this.overlaySubtitle,
        this.overlayBody,
        this.overlayBtn,
      ])
      .setDepth(40);
  }

  private showOverlayForState(mode: 'title' | 'victory' | 'gameover'): void {
    const snap = this.sim.getSnapshot();
    const isCompact = this.layout.isCompact;
    const panelW = Math.min(this.layout.w - 32, isCompact ? 520 : 600);
    const panelH = Math.min(this.layout.h - 32, isCompact ? 290 : 340);

    this.overlayPanelGfx.clear();
    // Subtle dark vignette behind card
    this.overlayPanelGfx.fillStyle(0x060c16, 0.56);
    this.overlayPanelGfx.fillRect(-this.layout.w, -this.layout.h, this.layout.w * 2, this.layout.h * 2);

    // Cozy Nordic brass-framed slate plate
    this.overlayPanelGfx.fillStyle(0x101d2e, 0.95);
    this.overlayPanelGfx.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
    this.overlayPanelGfx.lineStyle(3, 0xd8a354, 0.95);
    this.overlayPanelGfx.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
    this.overlayPanelGfx.lineStyle(1, 0x5bc8e8, 0.45);
    this.overlayPanelGfx.strokeRoundedRect(-panelW / 2 + 6, -panelH / 2 + 6, panelW - 12, panelH - 12, 12);

    this.overlayBtnBg.clear();
    this.overlayBtnBg.fillStyle(0xffb84d, 1);
    this.overlayBtnBg.fillRoundedRect(-110, -23, 220, 46, 10);
    this.overlayBtnBg.lineStyle(2, 0xfff0c2, 1);
    this.overlayBtnBg.strokeRoundedRect(-110, -23, 220, 46, 10);

    this.overlayTitle.setFontSize(isCompact ? '22px' : '28px');
    this.overlayTitle.setY(-panelH * 0.36);
    this.overlaySubtitle.setFontSize(isCompact ? '12px' : '13px');
    this.overlaySubtitle.setY(-panelH * 0.23);
    this.overlayBody.setFontSize(isCompact ? '12px' : '14px');
    this.overlayBody.setWordWrapWidth(panelW - 44, true);
    this.overlayBody.setY(panelH * 0.03);
    this.overlayBtn.setY(panelH * 0.34);

    if (mode === 'title') {
      this.overlayTitle.setText('FROSTLINE THERMAL GRID');
      this.overlaySubtitle.setText('Geothermal Phase-Change Heat Pump Sim');
      this.overlayBody.setText(
        'Keep 4 Nordic cottages warm across 5 winter days within renewable power.\n' +
          '• Phase-change coils boost COP 3× over sensible heat — protect pressure!\n' +
          '• Overclock boosts heat in Cold Snaps, but accelerates equipment wear.\n' +
          '• Guide Repair Bot (WASD / Click) & Sonar (Space) to clamp leaks.',
      );
      this.overlayBtnLabel.setText('START SHIFT');
    } else if (mode === 'victory') {
      this.overlayTitle.setText('WINTER SHIFT COMPLETE!');
      this.overlaySubtitle.setText(`SCORE ${snap.score}  •  BEST ${this.bestScore}`);
      this.overlayBody.setText(
        `All 4 cottages stayed cozy across all 5 winter days!\n` +
          `Average COP: ${snap.avgCopAccum.toFixed(2)}   •   Leaks Clamped: ${snap.leaksRepaired}\n` +
          `Clean geothermal phase-change engineering kept the village glowing.`,
      );
      this.overlayBtnLabel.setText('PLAY AGAIN');
    } else {
      this.overlayTitle.setText('THERMAL GRID OUTAGE');
      this.overlaySubtitle.setText(`DAY ${snap.day}/5  •  SCORE ${snap.score}  •  BEST ${this.bestScore}`);
      this.overlayBody.setText(
        `${snap.failReason}\n` +
          `Average COP: ${snap.avgCopAccum.toFixed(2)}   •   Leaks Clamped: ${snap.leaksRepaired}`,
      );
      this.overlayBtnLabel.setText('TRY AGAIN');
    }

    this.overlayContainer.setPosition(this.layout.w / 2, this.layout.h / 2);
    this.overlayContainer.setVisible(true);
  }

  public startNewRun(): void {
    this.sim.reset('playing');
    this.overlayContainer.setVisible(false);
    this.audio.play('overclock');
    this.showBanner('SHIFT STARTED — KEEP PHASE-CHANGE COP HIGH!', 3.2);
  }

  private handleSonarTrigger(): void {
    if (this.sim.triggerSonar()) {
      this.audio.play('sonar');
    }
  }

  private handleOverclockToggle(): void {
    const on = this.sim.toggleOverclock();
    this.audio.play(on ? 'overclock' : 'valve');
    this.showBanner(on ? 'OVERCLOCK ENGAGED! +HEAT / ++WEAR' : 'OVERCLOCK DISENGAGED', 2.0);
  }

  private refreshMuteLabel(): void {
    if (this.muteLabel) {
      this.muteLabel.setText(this.audio.isMuted() ? 'MUTE' : 'SFX');
      this.muteLabel.setColor(this.audio.isMuted() ? '#ff8b8b' : '#dff4ff');
    }
  }

  private showBanner(msg: string, duration = 2.6): void {
    this.bannerText.setText(msg).setVisible(true);
    this.bannerTimer = duration;
  }

  private initParticles(): void {
    this.snowflakes = [];
    for (let i = 0; i < 60; i++) {
      this.snowflakes.push({
        x: Math.random() * this.layout.w,
        y: Math.random() * this.layout.groundY,
        r: 1.2 + Math.random() * 2.2,
        vy: 18 + Math.random() * 28,
        vx: -10 + Math.random() * 20,
        alpha: 0.4 + Math.random() * 0.5,
      });
    }

    this.flowParticles = [];
    for (let b = 0; b < 4; b++) {
      for (let k = 0; k < 5; k++) {
        this.flowParticles.push({ t: k / 5, speed: 0.32, branch: b, hot: true });
        this.flowParticles.push({ t: (k + 0.5) / 5, speed: 0.28, branch: b, hot: false });
      }
    }
    for (let k = 0; k < 14; k++) {
      this.flowParticles.push({ t: k / 14, speed: 0.22, branch: -1, hot: false });
    }
  }

  private applyLayout(): void {
    const L = this.layout;

    // Sky fills above-ground section (slightly overscaled vertically to hide any edge border)
    const skyH = L.groundY + 26;
    this.skyImage.setPosition(L.w / 2, skyH / 2 - 4);
    const skyScale = Math.max(L.w / 2048, (skyH + 16) / 1024);
    this.skyImage.setScale(skyScale);

    // Underground rock strata TileSprite
    this.rockTile.setPosition(0, L.groundY);
    this.rockTile.setSize(L.w, L.h - L.groundY);
    this.rockTile.setTileScale(0.55, 0.55);

    // Wind turbine at far left of snowbank
    const turbineScale = Math.min(0.42, (L.groundY - L.topHudH) / 360);
    this.windTurbine.setPosition(Math.max(48, L.w * 0.075), L.groundY + 6).setScale(turbineScale);

    // Heat pump hub centered in underground schematic
    const hubPos = this.gridToScreen(5.5, 2.0);
    const hubScale = Math.min(0.28, (L.cellH * 1.65) / 256);
    this.hubSprite.setPosition(hubPos.x, hubPos.y).setScale(hubScale);

    // Cottages along the snowbank aligned directly above riser columns [2, 4, 7, 9]
    const cottageCols = [2, 4, 7, 9];
    const cottageScale = Math.min(0.32, (L.groundY - L.topHudH) / 340);
    for (let i = 0; i < this.sim.cottages.length; i++) {
      const cx = this.gridToScreen(cottageCols[i], 0).x;
      const cy = L.groundY + 8;
      const vis = this.cottageVisuals[i];
      vis.sprite.setPosition(cx, cy).setScale(cottageScale);
      vis.glow.setPosition(cx, cy - 34 * (cottageScale / 0.28)).setRadius(44 * (cottageScale / 0.28));
      const badgeY = Math.max(L.topHudH + 15, cy - 112 * (cottageScale / 0.30));
      vis.tempText.setPosition(cx, badgeY);

      // Place valve just below ground surface on the cottage's riser pipe
      const valveY = L.ugTop + L.cellH * 0.22;
      vis.valveContainer.setPosition(cx, valveY);
    }

    // Pipe joints
    for (let i = 0; i < this.sim.joints.length; i++) {
      const j = this.sim.joints[i];
      const pos = this.gridToScreen(j.col, j.row);
      this.jointVisuals[i].container.setPosition(pos.x, pos.y);
    }

    // Bot sprite scale
    const botScale = Math.min(0.26, (L.cellH * 0.92) / 256);
    this.botSprite.setScale(botScale);

    // Position top HUD text elements cleanly
    const padX = L.isCompact ? 12 : 18;
    const row1Y = 18;
    const row2Y = L.isCompact ? 38 : 42;

    this.dayText.setPosition(padX, row1Y).setFontSize(L.isCompact ? '12px' : '14px');
    this.avgTempText.setPosition(padX, row2Y).setFontSize(L.isCompact ? '11px' : '13px');
    this.scoreText.setPosition(padX + (L.isCompact ? 132 : 162), row2Y).setFontSize(L.isCompact ? '11px' : '13px');

    const midX = Math.round(L.w * 0.37);
    this.gridText.setPosition(midX, row1Y).setFontSize(L.isCompact ? '11px' : '13px');
    this.copText.setPosition(midX + (L.isCompact ? 175 : 225), row1Y).setFontSize(L.isCompact ? '12px' : '14px');

    const rightZoneX = L.w - (L.isCompact ? 170 : 210);
    this.wearText.setPosition(rightZoneX, row1Y).setFontSize(L.isCompact ? '11px' : '13px');
    this.btnMute.setPosition(L.w - 32, L.topHudH / 2);

    this.bannerText.setPosition(L.w / 2, L.topHudH + 20);

    // Position bottom dock controls
    const dockY = L.h - L.bottomDockH / 2;
    const leftDock = L.isCompact ? 36 : 44;
    this.btnFlowMinus.setPosition(leftDock, dockY);
    this.flowReadoutText.setPosition(leftDock + 66, dockY).setFontSize(L.isCompact ? '12px' : '13px');
    this.btnFlowPlus.setPosition(leftDock + 132, dockY);

    const ocX = leftDock + (L.isCompact ? 248 : 265);
    this.btnOverclock.setPosition(ocX, dockY);

    const sonarX = ocX + (L.isCompact ? 168 : 176);
    this.btnSonar.setPosition(sonarX, dockY);

    this.hintText
      .setPosition(L.w - 16, dockY)
      .setVisible(L.w >= 960);

    // Refresh overlay if visible
    if (this.overlayContainer.visible && this.sim.screen !== 'playing') {
      this.showOverlayForState(this.sim.screen);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    if (this.paused) return;

    this.stepFrame(dt);
  }

  public stepFrame(dt: number): void {
    this.animTime += dt;

    // Gather keyboard + gamepad movement input
    let ix = 0;
    let iy = 0;
    if (this.sim.screen === 'playing') {
      if (this.cursors.left.isDown || this.wasd.A.isDown) ix -= 1;
      if (this.cursors.right.isDown || this.wasd.D.isDown) ix += 1;
      if (this.cursors.up.isDown || this.wasd.W.isDown) iy -= 1;
      if (this.cursors.down.isDown || this.wasd.S.isDown) iy += 1;

      // Optional hardware gamepad polling
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const p of pads) {
          if (!p) continue;
          if (Math.abs(p.axes[0] ?? 0) > 0.2) ix += p.axes[0];
          if (Math.abs(p.axes[1] ?? 0) > 0.2) iy += p.axes[1];
          if (p.buttons[0]?.pressed) this.handleSonarTrigger();
        }
      }
    }

    const events = this.sim.step(dt, ix, iy);
    this.processSimEvents(events);

    this.audio.updatePumpHum(this.sim.screen === 'playing', this.sim.pumpFlow, this.sim.overclock);
    this.updateParticles(dt);
    this.renderWorld();
    this.renderHud();
    this.syncWindowHandle();
  }

  private processSimEvents(events: SimEvent[]): void {
    for (const ev of events) {
      if (ev.type === 'tremor') {
        this.audio.play('tremor');
        this.cameras.main.shake(420, 0.008);
        if (ev.message) this.showBanner(ev.message, 3.5);
      } else if (ev.type === 'rupture') {
        this.audio.play('tremor');
        this.audio.play('alert');
        this.cameras.main.shake(600, 0.014);
        if (ev.message) this.showBanner(ev.message, 4.0);
      } else if (ev.type === 'repair') {
        this.audio.play('repair');
        if (ev.message) this.showBanner(ev.message, 2.2);
      } else if (ev.type === 'cold_snap') {
        this.audio.play('alert');
        if (ev.message) this.showBanner(ev.message, 3.6);
      } else if (ev.type === 'alert') {
        this.audio.play('alert');
        if (ev.message) this.showBanner(ev.message, 2.6);
      } else if (ev.type === 'day_advance') {
        if (ev.message) this.showBanner(ev.message, 2.5);
      } else if (ev.type === 'victory' || ev.type === 'gameover') {
        const finalScore = Math.round(this.sim.score);
        if (finalScore > this.bestScore) {
          this.bestScore = finalScore;
          saveData({ bestScore: this.bestScore, muted: this.audio.isMuted() });
        }
        this.audio.play(ev.type === 'victory' ? 'repair' : 'alert');
        this.showOverlayForState(ev.type);
      }
    }
  }

  private updateParticles(dt: number): void {
    const L = this.layout;
    const windMult = this.sim.coldSnapActive ? 2.4 : 1.0;

    for (const s of this.snowflakes) {
      s.y += s.vy * windMult * dt;
      s.x += (s.vx * windMult + Math.sin(this.animTime * 1.5 + s.y * 0.02) * 14) * dt;
      if (s.y > L.groundY + 4) {
        s.y = L.topHudH;
        s.x = Math.random() * L.w;
      }
      if (s.x < 0) s.x += L.w;
      if (s.x > L.w) s.x -= L.w;
    }

    // Flow particles speed scales with pump flow + overclock
    const flowMult = (this.sim.pumpFlow + (this.sim.overclock ? 0.55 : 0)) * (this.sim.regime === 'latent' ? 1.15 : 0.55);
    for (const p of this.flowParticles) {
      p.t = (p.t + p.speed * flowMult * dt) % 1;
    }

    // Cozy chimney smoke from warm cottages
    this.smokeTimer -= dt;
    if (this.smokeTimer <= 0) {
      this.smokeTimer = 0.28;
      for (let i = 0; i < this.sim.cottages.length; i++) {
        const c = this.sim.cottages[i];
        if (c.tempC >= 16) {
          const vis = this.cottageVisuals[i];
          this.smokePuffs.push({
            x: vis.sprite.x + 22,
            y: vis.sprite.y - 68,
            r: 4 + Math.random() * 3,
            alpha: 0.45,
            vy: -16 - Math.random() * 10,
          });
        }
      }
    }
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const puff = this.smokePuffs[i];
      puff.y += puff.vy * dt;
      puff.x += (8 + (this.sim.coldSnapActive ? 18 : 0)) * dt;
      puff.r += 5 * dt;
      puff.alpha -= 0.24 * dt;
      if (puff.alpha <= 0) this.smokePuffs.splice(i, 1);
    }

    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.bannerText.setVisible(false);
      }
    }
  }

  private renderWorld(): void {
    const L = this.layout;
    const isLatent = this.sim.regime === 'latent';

    // 1. Snowbank surface line & deep bedrock geothermal glow
    this.worldBgGfx.clear();
    // Deep warm geothermal heat aura at bottom of underground
    this.worldBgGfx.fillGradientStyle(0x0b1522, 0x0b1522, 0x6b2214, 0x6b2214, 0.05, 0.05, 0.55, 0.55);
    this.worldBgGfx.fillRect(0, L.ugTop + L.cellH * 2.5, L.w, L.h - (L.ugTop + L.cellH * 2.5));

    // Snowbank crust separating sky & rock strata
    this.worldBgGfx.fillStyle(0xdceeff, 1);
    this.worldBgGfx.fillRect(0, L.groundY - 4, L.w, 12);
    this.worldBgGfx.fillStyle(0x8eb8d9, 1);
    this.worldBgGfx.fillRect(0, L.groundY + 7, L.w, 6);
    this.worldBgGfx.fillStyle(0x1b2b3d, 1);
    this.worldBgGfx.fillRect(0, L.groundY + 13, L.w, 4);

    // Draw rock strata density pockets (subtle normally, brightly revealed by Sonar!)
    const sonarVis = Math.min(1, this.sim.robot.sonarRevealTimer / 2.0);
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (this.sim.rockGrid[r][c] === 'granite') {
          const cx = L.ugLeft + c * L.cellW;
          const cy = L.ugTop + r * L.cellH;
          const alpha = 0.16 + sonarVis * 0.42;
          this.worldBgGfx.fillStyle(sonarVis > 0.05 ? 0x3b4d63 : 0x16202c, alpha);
          this.worldBgGfx.fillRoundedRect(cx + 4, cy + 4, L.cellW - 8, L.cellH - 8, 8);
          if (sonarVis > 0.05) {
            this.worldBgGfx.lineStyle(1.5, 0x67b7d1, sonarVis * 0.7);
            this.worldBgGfx.strokeRoundedRect(cx + 4, cy + 4, L.cellW - 8, L.cellH - 8, 8);
          }
        }
      }
    }

    // 2. Geothermal Pipe Network (Glowing Red Hot Supply + Blue Cold Evaporator Return)
    this.pipeGfx.clear();
    const hubPos = this.gridToScreen(5.5, 2.0);
    const evapY1 = this.gridToScreen(2, 3).y;
    const evapY2 = this.gridToScreen(2, 4).y;
    const evapLeftX = this.gridToScreen(2, 3).x;
    const evapRightX = this.gridToScreen(9, 3).x;
    const manifoldY = this.gridToScreen(2, 0.55).y;

    const hotColor = isLatent ? 0xff5a36 : 0xc96848;
    const hotGlow = isLatent ? 0xff8c42 : 0x8f4e39;
    const coldColor = isLatent ? 0x29c5f6 : 0x457b9d;
    const coldGlow = isLatent ? 0x70e4ff : 0x39627d;

    const drawGlowingPipe = (x1: number, y1: number, x2: number, y2: number, core: number, glow: number) => {
      this.pipeGfx.lineStyle(12, glow, 0.26);
      this.pipeGfx.lineBetween(x1, y1, x2, y2);
      this.pipeGfx.lineStyle(6, core, 0.95);
      this.pipeGfx.lineBetween(x1, y1, x2, y2);
      this.pipeGfx.lineStyle(2, 0xffffff, 0.35);
      this.pipeGfx.lineBetween(x1, y1, x2, y2);
    };

    // Deep serpentine geothermal evaporator loop (Cold Blue -> absorbs latent heat -> Warm Vapor)
    drawGlowingPipe(hubPos.x - 24, hubPos.y + 12, hubPos.x - 24, evapY1, coldColor, coldGlow);
    drawGlowingPipe(evapLeftX, evapY1, evapRightX, evapY1, coldColor, coldGlow);
    drawGlowingPipe(evapLeftX, evapY1, evapLeftX, evapY2, 0x7f6cff, 0x9b8cff);
    drawGlowingPipe(evapRightX, evapY1, evapRightX, evapY2, 0x7f6cff, 0x9b8cff);
    drawGlowingPipe(evapLeftX, evapY2, evapRightX, evapY2, 0xd65a7b, 0xff758f);
    drawGlowingPipe(hubPos.x + 24, evapY2, hubPos.x + 24, hubPos.y + 12, hotColor, hotGlow);

    // Upper distribution manifold
    const cottageCols = [2, 4, 7, 9];
    const c0x = this.gridToScreen(cottageCols[0], 0).x;
    const c3x = this.gridToScreen(cottageCols[3], 0).x;
    drawGlowingPipe(hubPos.x, hubPos.y - 14, hubPos.x, manifoldY, hotColor, hotGlow);
    drawGlowingPipe(c0x, manifoldY, c3x, manifoldY, hotColor, hotGlow);

    // 4 Cottage vertical condenser loops (Red supply up, Blue return down)
    for (let i = 0; i < this.sim.cottages.length; i++) {
      const cx = this.gridToScreen(cottageCols[i], 0).x;
      drawGlowingPipe(cx - 5, manifoldY, cx - 5, L.groundY + 6, hotColor, hotGlow);
      drawGlowingPipe(cx + 5, L.groundY + 6, cx + 5, manifoldY + 18, coldColor, coldGlow);
    }

    // 3. Animated Refrigerant Flow Particles (Distinct Phase-Change vapor bubbles vs Sensible dots)
    for (const p of this.flowParticles) {
      if (p.branch === -1) {
        // Evaporator serpentine flow
        const x = Phaser.Math.Linear(evapLeftX, evapRightX, p.t);
        const y = p.t < 0.5 ? evapY1 : evapY2;
        const col = p.t < 0.45 ? 0x8beeff : p.t < 0.7 ? 0xd29bff : 0xff9f5a;
        const rad = isLatent ? 4.2 : 2.6;
        this.pipeGfx.fillStyle(col, isLatent ? 0.95 : 0.55);
        this.pipeGfx.fillCircle(x, y, rad);
        if (isLatent) {
          this.pipeGfx.lineStyle(1.5, 0xffffff, 0.7);
          this.pipeGfx.strokeCircle(x, y, rad + 1.5);
        }
      } else {
        const cx = this.gridToScreen(cottageCols[p.branch], 0).x;
        const y = p.hot
          ? Phaser.Math.Linear(manifoldY, L.groundY + 8, p.t)
          : Phaser.Math.Linear(L.groundY + 8, manifoldY + 14, p.t);
        const x = p.hot ? cx - 5 : cx + 5;
        const col = p.hot ? 0xffd166 : 0x7ce8ff;
        const rad = isLatent ? (p.hot ? 4.4 : 3.4) : 2.2;
        this.pipeGfx.fillStyle(col, isLatent ? 0.92 : 0.5);
        this.pipeGfx.fillCircle(x, y, rad);
      }
    }

    // 4. Update Cottages (Warm Amber frame 0 vs Cold Frosted frame 1 + Temp badges + Valves)
    for (let i = 0; i < this.sim.cottages.length; i++) {
      const c = this.sim.cottages[i];
      const vis = this.cottageVisuals[i];
      const isCold = c.tempC < 14.0;
      vis.sprite.setFrame(isCold ? 1 : 0);

      const warmth = Phaser.Math.Clamp((c.tempC - 12) / 10, 0, 1);
      vis.glow.setFillStyle(isCold ? 0x62c5ff : 0xffaa33, isCold ? 0.07 : 0.05 + warmth * 0.08);

      // Temp badge
      const tx = vis.tempText.x;
      const ty = vis.tempText.y;
      vis.tempBg.clear();
      const badgeColor = c.tempC >= 18 ? 0x1d4d3e : c.tempC >= 12 ? 0x6e4f1d : 0x7a1c24;
      const borderColor = c.tempC >= 18 ? 0x6ef3a5 : c.tempC >= 12 ? 0xffcf56 : 0xff6b6b;
      vis.tempBg.fillStyle(badgeColor, 0.92);
      vis.tempBg.fillRoundedRect(tx - 34, ty - 11, 68, 22, 7);
      vis.tempBg.lineStyle(1.5, borderColor, 0.95);
      vis.tempBg.strokeRoundedRect(tx - 34, ty - 11, 68, 22, 7);
      vis.tempText.setText(`${c.tempC.toFixed(1)}°C`);

      // Valve badge
      const vc = VALVE_COLORS[c.valve];
      vis.valveBg.setFillStyle(vc.fill, 0.95).setStrokeStyle(2.5, vc.stroke);
      vis.valveText.setText(vc.label);
    }

    // 5. Update Pipe Joints & Leaks
    this.fxGfx.clear();
    for (let i = 0; i < this.sim.joints.length; i++) {
      const j = this.sim.joints[i];
      const jv = this.jointVisuals[i];
      const pos = this.gridToScreen(j.col, j.row);

      if (j.leaking) {
        const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 9 + i);
        jv.ring.setFillStyle(0xff3b30, 0.25 + pulse * 0.25).setStrokeStyle(3, 0xff6b6b, 0.95).setRadius(16 + pulse * 5);
        jv.core.setFillStyle(0xffdf6b, 1);
        jv.label.setVisible(true);

        // Hissing refrigerant steam plume
        for (let k = 0; k < 3; k++) {
          const phase = (this.animTime * 2.2 + k * 0.33 + i * 0.2) % 1;
          this.fxGfx.fillStyle(0xb8f3ff, (1 - phase) * 0.65);
          this.fxGfx.fillCircle(pos.x + Math.sin(phase * 8 + k) * 7, pos.y - phase * 26, 3 + phase * 6);
        }

        // Clamping repair progress ring
        if (j.repairProgress > 0) {
          this.fxGfx.lineStyle(4, 0x6ef3a5, 1);
          this.fxGfx.beginPath();
          this.fxGfx.arc(
            pos.x,
            pos.y,
            24,
            -Math.PI / 2,
            -Math.PI / 2 + Math.PI * 2 * j.repairProgress,
          );
          this.fxGfx.strokePath();
        }
      } else {
        jv.ring.setFillStyle(0x1f364d, 0.5).setStrokeStyle(2, 0x5da9e9, 0.6).setRadius(11);
        jv.core.setFillStyle(0x9be2ff, 0.85);
        jv.label.setVisible(false);
      }
    }

    // 6. Update Maintenance Robot position & Sonar visuals
    const botPos = this.gridToScreen(this.sim.robot.col, this.sim.robot.row);
    const bob = Math.sin(this.animTime * 6) * 1.8;
    this.botSprite.setPosition(botPos.x, botPos.y + bob);
    this.botSprite.setFlipX(this.sim.robot.facing < 0);

    // Click target marker
    if (this.sim.robot.targetCol !== null && this.sim.robot.targetRow !== null) {
      const tp = this.gridToScreen(this.sim.robot.targetCol, this.sim.robot.targetRow);
      this.fxGfx.lineStyle(2, 0x70f5ff, 0.75);
      this.fxGfx.strokeCircle(tp.x, tp.y, 10 + Math.sin(this.animTime * 8) * 2);
    }

    // Expanding Sonar Ping Ring
    if (this.sim.robot.sonarWaveRadius > 0) {
      const rPx = this.sim.robot.sonarWaveRadius * L.cellW;
      const alpha = Math.max(0, 1 - this.sim.robot.sonarWaveRadius / 14);
      this.fxGfx.lineStyle(3.5, 0x4ef3ff, alpha * 0.9);
      this.fxGfx.strokeCircle(botPos.x, botPos.y, rPx);
      this.fxGfx.lineStyle(1.5, 0xc8ffff, alpha * 0.5);
      this.fxGfx.strokeCircle(botPos.x, botPos.y, Math.max(4, rPx - 14));
    }

    // Sonar Optimal Path Trail
    if (this.sim.robot.sonarPath.length > 1 && this.sim.robot.sonarRevealTimer > 0) {
      const pathAlpha = Math.min(1, this.sim.robot.sonarRevealTimer / 2.0);
      this.fxGfx.lineStyle(3, 0x52ffcb, pathAlpha * 0.8);
      for (let k = 0; k < this.sim.robot.sonarPath.length - 1; k++) {
        const a = this.gridToScreen(this.sim.robot.sonarPath[k].col, this.sim.robot.sonarPath[k].row);
        const b = this.gridToScreen(this.sim.robot.sonarPath[k + 1].col, this.sim.robot.sonarPath[k + 1].row);
        this.fxGfx.lineBetween(a.x, a.y, b.x, b.y);
      }
      for (const node of this.sim.robot.sonarPath) {
        const np = this.gridToScreen(node.col, node.row);
        this.fxGfx.fillStyle(0x9effe0, pathAlpha * 0.85);
        this.fxGfx.fillCircle(np.x, np.y, 4);
      }
    }

    // Clamping welding sparks
    if (this.sim.robot.clampingJointId !== null) {
      for (let s = 0; s < 5; s++) {
        const ang = this.animTime * 15 + s * 1.25;
        const dist = 10 + ((this.animTime * 40 + s * 7) % 16);
        this.fxGfx.fillStyle(0xffe066, 0.95);
        this.fxGfx.fillCircle(botPos.x + Math.cos(ang) * dist, botPos.y + Math.sin(ang) * dist, 2.2);
      }
    }

    // 7. Falling Snow & Chimney Smoke
    for (const puff of this.smokePuffs) {
      this.fxGfx.fillStyle(0xe6f2ff, puff.alpha);
      this.fxGfx.fillCircle(puff.x, puff.y, puff.r);
    }
    for (const s of this.snowflakes) {
      this.fxGfx.fillStyle(0xffffff, s.alpha);
      this.fxGfx.fillCircle(s.x, s.y, s.r);
    }
  }

  private renderHud(): void {
    const L = this.layout;
    const snap = this.sim.getSnapshot();

    this.hudGfx.clear();

    // Top HUD backing bar
    this.hudGfx.fillStyle(0x0b1524, 0.9);
    this.hudGfx.fillRect(0, 0, L.w, L.topHudH);
    this.hudGfx.lineStyle(2, 0x35577a, 0.9);
    this.hudGfx.lineBetween(0, L.topHudH, L.w, L.topHudH);

    // Bottom Dock backing bar
    this.hudGfx.fillStyle(0x0b1524, 0.92);
    this.hudGfx.fillRect(0, L.h - L.bottomDockH, L.w, L.bottomDockH);
    this.hudGfx.lineStyle(2, 0x35577a, 0.9);
    this.hudGfx.lineBetween(0, L.h - L.bottomDockH, L.w, L.h - L.bottomDockH);

    // Text updates
    this.dayText.setText(
      `DAY ${snap.day}/${snap.maxDays} • ${snap.ambientTempC.toFixed(0)}°C ${snap.weatherLabel}`,
    );
    this.dayText.setColor(snap.coldSnapActive ? '#7ce7ff' : '#dff4ff');

    this.avgTempText.setText(`VILLAGE ${snap.avgCottageTempC.toFixed(1)}°C`);
    this.avgTempText.setColor(
      snap.avgCottageTempC >= 18 ? '#ffd580' : snap.avgCottageTempC >= 13 ? '#ff9f43' : '#ff6b6b',
    );
    this.scoreText.setText(`SCORE ${snap.score}`);

    // Electrical Grid Load vs Renewable Capacity Bar
    const midX = Math.round(L.w * 0.37);
    const barW = L.isCompact ? 155 : 200;
    const barY = L.isCompact ? 34 : 36;
    const overload = snap.gridLoadKW > snap.renewableCapKW;
    this.gridText.setText(`GRID ${snap.gridLoadKW.toFixed(1)}/${snap.renewableCapKW.toFixed(1)} kW`);
    this.gridText.setColor(overload ? '#ff6b6b' : '#8ce0ff');

    this.hudGfx.fillStyle(0x182a40, 1);
    this.hudGfx.fillRoundedRect(midX, barY, barW, 12, 4);
    const loadFrac = Math.min(1, snap.gridLoadKW / Math.max(1, snap.renewableCapKW * 1.2));
    const capFrac = Math.min(1, snap.renewableCapKW / Math.max(1, snap.renewableCapKW * 1.2));
    this.hudGfx.fillStyle(overload ? 0xff4d4d : 0x38d39f, 1);
    this.hudGfx.fillRoundedRect(midX, barY, Math.max(4, barW * loadFrac), 12, 4);
    // Renewable capacity marker tick
    this.hudGfx.lineStyle(2, 0xfff3b0, 1);
    this.hudGfx.lineBetween(midX + barW * capFrac, barY - 2, midX + barW * capFrac, barY + 14);

    // COP & Phase-Change Regime Readout
    const regimeTag = snap.regime === 'latent' ? 'LATENT' : 'SENSIBLE!';
    this.copText.setText(`COP ${snap.cop.toFixed(1)} • ${regimeTag}`);
    this.copText.setColor(snap.regime === 'latent' ? '#6ef3a5' : '#ff8c69');

    // Pressure mini bar under COP
    const copX = midX + (L.isCompact ? 175 : 225);
    const pBarW = L.isCompact ? 120 : 155;
    this.hudGfx.fillStyle(0x182a40, 1);
    this.hudGfx.fillRoundedRect(copX, barY, pBarW, 12, 4);
    this.hudGfx.fillStyle(snap.pressure >= 0.62 ? 0x4fd1c5 : 0xff7b54, 1);
    this.hudGfx.fillRoundedRect(copX, barY, Math.max(4, pBarW * snap.pressure), 12, 4);

    // Equipment Wear Meter
    const wearX = L.w - (L.isCompact ? 170 : 210);
    const wearW = L.isCompact ? 105 : 138;
    this.wearText.setText(`WEAR ${Math.round(snap.wear)}%`);
    this.wearText.setColor(snap.wear > 75 ? '#ff6b6b' : snap.wear > 45 ? '#ffb84d' : '#ffcf86');
    this.hudGfx.fillStyle(0x182a40, 1);
    this.hudGfx.fillRoundedRect(wearX, barY, wearW, 12, 4);
    this.hudGfx.fillStyle(snap.wear > 75 ? 0xff4d4d : snap.wear > 45 ? 0xffa93a : 0x5bc0be, 1);
    this.hudGfx.fillRoundedRect(wearX, barY, Math.max(2, wearW * (snap.wear / 100)), 12, 4);

    // Day progress thin line along bottom of top HUD
    const totalProg = ((snap.day - 1) + snap.dayProgress) / snap.maxDays;
    this.hudGfx.fillStyle(0x63d2ff, 0.9);
    this.hudGfx.fillRect(0, L.topHudH - 3, L.w * totalProg, 3);

    // Banner plate
    this.bannerBg.clear();
    if (this.bannerText.visible) {
      const bw = Math.max(220, this.bannerText.width + 28);
      this.bannerBg.fillStyle(0x102033, 0.92);
      this.bannerBg.fillRoundedRect(L.w / 2 - bw / 2, L.topHudH + 7, bw, 26, 8);
      this.bannerBg.lineStyle(1.5, 0xffb84d, 0.9);
      this.bannerBg.strokeRoundedRect(L.w / 2 - bw / 2, L.topHudH + 7, bw, 26, 8);
    }

    // Bottom dock dynamic buttons
    this.flowReadoutText.setText(`PUMP ${Math.round(snap.pumpFlow * 100)}%`);

    this.overclockBg.clear();
    const ocFill = snap.overclock ? 0xb83b1d : 0x1a2e45;
    const ocStroke = snap.overclock ? 0xffb347 : 0x5c85ad;
    this.overclockBg.fillStyle(ocFill, 0.95);
    this.overclockBg.fillRoundedRect(-80, -20, 160, 40, 8);
    this.overclockBg.lineStyle(2, ocStroke, 1);
    this.overclockBg.strokeRoundedRect(-80, -20, 160, 40, 8);
    this.overclockLabel.setText(snap.overclock ? 'OVERCLOCK: ON' : 'OVERCLOCK: OFF');

    this.sonarBg.clear();
    const sonarReady = this.sim.robot.sonarCooldown <= 0;
    this.sonarBg.fillStyle(sonarReady ? 0x145369 : 0x182636, 0.95);
    this.sonarBg.fillRoundedRect(-78, -20, 156, 40, 8);
    this.sonarBg.lineStyle(2, sonarReady ? 0x4ef3ff : 0x3b5870, 1);
    this.sonarBg.strokeRoundedRect(-78, -20, 156, 40, 8);
    this.sonarLabel.setText(
      sonarReady ? 'SONAR [SPACE]' : `SONAR ${this.sim.robot.sonarCooldown.toFixed(1)}s`,
    );
  }

  private registerWindowHandle(): void {
    const sync = () => this.syncWindowHandle();
    window.game = {
      state: {
        screen: this.sim.screen,
        score: 0,
        lives: 4,
        day: 1,
        cop: 4.3,
        regime: 'latent',
        avgTempC: 20.7,
        gridLoadKW: 13.2,
        renewableCapKW: 20.5,
        wear: 0,
        overclock: false,
        activeLeaks: 0,
        player: { x: 0, y: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepFrame(dt);
        }
        sync();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => {
        this.startNewRun();
        sync();
      },
      triggerSonar: () => {
        this.handleSonarTrigger();
        sync();
      },
      toggleOverclock: () => {
        this.handleOverclockToggle();
        sync();
      },
      triggerTremorForTest: () => {
        this.sim.triggerTremor(1);
        sync();
      },
    };
    sync();
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    const snap = this.sim.getSnapshot();
    const botScreen = this.gridToScreen(this.sim.robot.col, this.sim.robot.row);
    window.game.state.screen = snap.screen === 'victory' ? 'gameover' : snap.screen;
    window.game.state.score = snap.score;
    window.game.state.lives = this.sim.cottages.filter((c) => c.tempC >= 10).length;
    window.game.state.day = snap.day;
    window.game.state.cop = Number(snap.cop.toFixed(2));
    window.game.state.regime = snap.regime;
    window.game.state.avgTempC = Number(snap.avgCottageTempC.toFixed(1));
    window.game.state.gridLoadKW = Number(snap.gridLoadKW.toFixed(1));
    window.game.state.renewableCapKW = Number(snap.renewableCapKW.toFixed(1));
    window.game.state.wear = Number(snap.wear.toFixed(1));
    window.game.state.overclock = snap.overclock;
    window.game.state.activeLeaks = snap.activeLeaks;
    window.game.state.player = { x: Math.round(botScreen.x), y: Math.round(botScreen.y) };
  }
}
