import Phaser from 'phaser';
import { audioManager } from '../audio';
import {
  GROUND_Y,
  LEVELS,
  LIFT_START_X,
  LIFT_TOP_X,
  PIECE_LABELS,
  PX_PER_METER,
  STATION_HEIGHT_M,
  STATION_X,
  WORLD_WIDTH,
} from '../levels';
import { DEFAULT_SAVE, registerAutoSave, saveGameData } from '../platform';
import { CoasterPhysics, buildTrackSamples, metersToY, sampleTrackAtS, yToMeters } from '../trackPhysics';
import { DinoPlacement, LevelConfig, PieceType, PlayMode, SaveData, ScreenState, TrackNode, TrackSample } from '../types';
import { HudOverlay } from '../ui/HudOverlay';

interface DinoActor {
  config: DinoPlacement;
  sprite: Phaser.GameObjects.Sprite;
  zoneRing: Phaser.GameObjects.Graphics;
  baseScale: number;
  cheering: boolean;
}

interface HandleVisual {
  nodeId: string;
  container: Phaser.GameObjects.Container;
  circle: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
}

export class GameScene extends Phaser.Scene {
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private screenState: ScreenState = 'title';
  private mode: PlayMode = 'edit';
  private levelIndex = 0;

  private userNodes: TrackNode[] = [];
  private selectedNodeId: string | null = null;
  private draggingNodeId: string | null = null;
  private trackSamples: TrackSample[] = [];
  private coasterPhysics = new CoasterPhysics();

  // World layers
  private worldLayer!: Phaser.GameObjects.Layer;
  private uiCamera!: Phaser.Cameras.Scene2D.Camera;
  private bgSky!: Phaser.GameObjects.TileSprite;
  private bgFerns!: Phaser.GameObjects.TileSprite;
  private groundTile!: Phaser.GameObjects.TileSprite;
  private guideGraphics!: Phaser.GameObjects.Graphics;
  private trackGraphics!: Phaser.GameObjects.Graphics;
  private handleLayer!: Phaser.GameObjects.Container;
  private handleVisuals: HandleVisual[] = [];
  private stationSprite!: Phaser.GameObjects.Image;
  private dinoActors: DinoActor[] = [];

  // Coaster train (2 coupled cars)
  private trainLead!: Phaser.GameObjects.Image;
  private trainTail!: Phaser.GameObjects.Image;
  private stallStars: Phaser.GameObjects.Image[] = [];

  // Particles & dynamic VFX
  private volcanoTimer = 0;
  private fireworkTimer = 0;
  private fireworksActive = false;
  private dinoFlashAlpha = 0;
  private chainPhase = 0;

  // HUD & lifecycle
  private hud!: HudOverlay;
  private unsubscribeAutoSave: (() => void) | null = null;
  private onResizeBound: ((size: Phaser.Structs.Size) => void) | null = null;
  private isPaused = false;

  constructor() {
    super('GameScene');
  }

  public init(data?: { saveData?: SaveData; showTitle?: boolean }): void {
    this.saveData = data?.saveData ? structuredClone(data.saveData) : structuredClone(DEFAULT_SAVE);
    this.screenState = data?.showTitle === false ? 'playing' : 'title';
    this.mode = 'edit';
    this.selectedNodeId = null;
    this.draggingNodeId = null;
    this.fireworksActive = false;
    this.dinoFlashAlpha = 0;
    this.isPaused = false;
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#2ea3f2');
    this.cameras.main.setBounds(0, -180, WORLD_WIDTH, GROUND_Y + 480);

    // Dedicated world layer so uiCamera can cleanly ignore all world objects & VFX
    this.worldLayer = this.add.layer();

    // 1. Prehistoric valley sky, ferns parallax, and seamless ground
    this.bgSky = this.add
      .tileSprite(WORLD_WIDTH / 2, GROUND_Y - 140, WORLD_WIDTH + 1600, 1024, 'valley_bg')
      .setTileScale(0.75, 0.75)
      .setScrollFactor(0.35, 0.2)
      .setDepth(0);

    this.bgFerns = this.add
      .tileSprite(WORLD_WIDTH / 2, GROUND_Y - 72, WORLD_WIDTH + 1600, 220, 'ferns_mid')
      .setTileScale(0.32, 0.32)
      .setAlpha(0.78)
      .setScrollFactor(0.7, 0.85)
      .setDepth(5);

    // Solid warm soil below the horizontal ground strip so grass never tiles vertically
    const deepSoil = this.add
      .rectangle(WORLD_WIDTH / 2, GROUND_Y + 340, WORLD_WIDTH + 1600, 500, 0x9b3e19)
      .setDepth(14);

    this.groundTile = this.add
      .tileSprite(WORLD_WIDTH / 2, GROUND_Y + 122, WORLD_WIDTH + 1600, 252, 'ground_tile')
      .setTileScale(0.5, 0.5)
      .setDepth(15);

    // 2. Energy ceiling guide & steel coaster track graphics
    this.guideGraphics = this.add.graphics().setDepth(20);
    this.trackGraphics = this.add.graphics().setDepth(30);

    // 3. Festive Finish Station Pavilion
    this.stationSprite = this.add
      .image(STATION_X, GROUND_Y + 8, 'station_finish')
      .setOrigin(0.5, 1)
      .setScale(0.46)
      .setDepth(25);

    // 4. Coaster Train (Lead + Tail cars)
    this.trainTail = this.add.image(LIFT_START_X, GROUND_Y - 60, 'coaster_tail').setScale(0.24).setOrigin(0.5, 0.84).setDepth(42);
    this.trainLead = this.add.image(LIFT_START_X + 46, GROUND_Y - 60, 'coaster_car').setScale(0.24).setOrigin(0.5, 0.84).setDepth(43);

    // 5. Interactive track handle layer
    this.handleLayer = this.add.container(0, 0).setDepth(60);

    const staticWorld = [
      this.bgSky,
      this.bgFerns,
      deepSoil,
      this.groundTile,
      this.guideGraphics,
      this.trackGraphics,
      this.stationSprite,
      this.trainTail,
      this.trainLead,
      this.handleLayer,
    ];
    this.worldLayer.add(staticWorld);

    // 6. HUD Overlay rendered on dedicated 1:1 UI camera (unaffected by world zoom/shake)
    this.hud = new HudOverlay(this, {
      onStartGame: () => this.startFromTitle(),
      onToggleRide: () => this.toggleRideMode(),
      onResetTrack: () => this.resetCurrentLevelTrack(),
      onAddPiece: (piece) => this.insertTrackPiece(piece),
      onDeleteSelectedNode: () => this.deleteSelectedNode(),
      onAdjustLoopRadius: (delta) => this.adjustSelectedLoopRadius(delta),
      onChangeLevel: (delta) => this.changeLevel(delta),
      onNextLevel: () => this.advanceToNextLevel(),
      onToggleMute: () => this.toggleMute(),
    });
    this.hud.setMuted(this.saveData.muted);
    this.hud.showTitle(this.screenState === 'title');

    this.uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height, false, 'uiCamera');
    this.cameras.main.ignore([this.hud.hudRoot, this.hud.titleRoot, this.hud.modalRoot]);
    this.uiCamera.ignore(staticWorld);
    this.uiCamera.ignore(this.worldLayer);

    // 7. Pointer & keyboard input for sculpting + shortcuts
    this.setupInputs();

    // 8. Load initial level
    this.loadLevel(Math.min(this.levelIndex, LEVELS.length - 1));

    // 9. Layout & resize listener
    this.layoutViewport(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      if (!this.sys.isActive()) return;
      this.layoutViewport(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    // 10. Auto-save & cleanup on shutdown
    this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);
    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
        this.onResizeBound = null;
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });

    // 11. Expose deterministic window.game handle
    this.registerWindowGameHandle();
  }

  private setupInputs(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      audioManager.unlockAndStartBgm();
      if (this.screenState === 'title') {
        this.startFromTitle();
        return;
      }
      if (this.mode !== 'edit') return;

      // Ignore clicks in top HUD or bottom dock
      if (pointer.y < 110 || pointer.y > this.scale.height - 92) return;

      // Check if clicking near an existing spline segment to insert a new handle
      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      if (wp.x > LIFT_TOP_X + 45 && wp.x < STATION_X - 135 && wp.y > 70 && wp.y < GROUND_Y - 25) {
        // Check we didn't click right on an existing handle
        const nearHandle = this.userNodes.some((n) => Math.hypot(n.x - wp.x, n.y - wp.y) < 34);
        if (!nearHandle && this.userNodes.length < 10) {
          // Only insert if click is close to the track curve (within 42px)
          const nearTrack = this.trackSamples.some((s) => Math.hypot(s.x - wp.x, s.y - wp.y) < 42);
          if (nearTrack) {
            const newNode: TrackNode = {
              id: `n_${Date.now()}_${Math.floor(Math.random() * 999)}`,
              x: Math.round(wp.x),
              y: Math.round(wp.y),
            };
            this.userNodes.push(newNode);
            this.userNodes.sort((a, b) => a.x - b.x);
            this.selectedNodeId = newNode.id;
            this.draggingNodeId = newNode.id;
            audioManager.play('click');
            this.rebuildTrackAndHandles();
          }
        }
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.mode !== 'edit' || !this.draggingNodeId || !pointer.isDown) return;
      const node = this.userNodes.find((n) => n.id === this.draggingNodeId);
      if (!node) return;

      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      node.x = Phaser.Math.Clamp(wp.x, LIFT_TOP_X + 55, STATION_X - 140);
      const minY = node.loopRadius ? 65 + node.loopRadius * 2 : 70;
      node.y = Phaser.Math.Clamp(wp.y, minY, GROUND_Y - 30);
      this.userNodes.sort((a, b) => a.x - b.x);
      this.rebuildTrackAndHandles();
    });

    this.input.on('pointerup', () => {
      this.draggingNodeId = null;
    });

    this.input.keyboard?.on('keydown-SPACE', () => {
      audioManager.unlockAndStartBgm();
      if (this.screenState === 'title') {
        this.startFromTitle();
      } else {
        this.toggleRideMode();
      }
    });
    this.input.keyboard?.on('keydown-ENTER', () => {
      audioManager.unlockAndStartBgm();
      if (this.screenState === 'title') {
        this.startFromTitle();
      }
    });
    this.input.keyboard?.on('keydown-R', () => {
      if (this.screenState === 'playing') {
        this.resetCurrentLevelTrack();
      }
    });
    this.input.keyboard?.on('keydown-DELETE', () => {
      if (this.screenState === 'playing' && this.mode === 'edit') {
        this.deleteSelectedNode();
      }
    });
  }

  private getCurrentLevel(): LevelConfig {
    return LEVELS[this.levelIndex] ?? LEVELS[0];
  }

  public startFromTitle(): void {
    if (this.screenState !== 'title') return;
    audioManager.unlockAndStartBgm();
    audioManager.play('click');
    this.screenState = 'playing';
    this.hud.showTitle(false);
    this.layoutViewport(this.scale.width, this.scale.height);
    this.syncWindowState();
  }

  private loadLevel(index: number): void {
    this.levelIndex = Phaser.Math.Clamp(index, 0, LEVELS.length - 1);
    const level = this.getCurrentLevel();
    this.mode = 'edit';
    this.fireworksActive = false;
    this.hud.hideModal();

    // Ensure loop is unlocked automatically if the level requires/starts with one
    if (level.requireLoop && !this.saveData.unlockedPieces.includes('loop')) {
      this.saveData.unlockedPieces.push('loop');
    }

    this.userNodes = level.initialNodes.map((n, i) => ({
      id: `init_${i}`,
      x: n.x,
      y: metersToY(n.yOffsetM),
      loopRadius: n.loopRadius,
    }));
    this.selectedNodeId = this.userNodes[0]?.id ?? null;

    this.spawnDinosaurs(level);
    this.rebuildTrackAndHandles();
    this.resetTrainToStart();

    this.hud.updateLevelInfo(
      level,
      this.saveData.bestStars[level.id] ?? 0,
      this.saveData.bestScores[level.id] ?? 0,
      this.saveData.unlockedLevel
    );
    this.hud.setUnlockedPieces(this.saveData.unlockedPieces);
    this.hud.setMode('edit', level.tip);
    this.updateSelectionHud();
    this.layoutViewport(this.scale.width, this.scale.height);
    this.syncWindowState();
  }

  private spawnDinosaurs(level: LevelConfig): void {
    for (const d of this.dinoActors) {
      d.sprite.destroy();
      d.zoneRing.destroy();
    }
    this.dinoActors = [];

    for (const cfg of level.dinos) {
      const key = cfg.kind === 'bronto' ? 'dino_bronto' : 'dino_trike';
      const baseScale = cfg.kind === 'bronto' ? 0.36 : 0.34;
      const sprite = this.add
        .sprite(cfg.x, GROUND_Y + 8, key)
        .setOrigin(0.5, 1)
        .setScale(baseScale)
        .setDepth(24);

      const zoneRing = this.add.graphics().setDepth(18);
      zoneRing.lineStyle(3, 0x4ade80, 0.55);
      zoneRing.strokeCircle(cfg.x, GROUND_Y - 58, cfg.radius);
      zoneRing.fillStyle(0x4ade80, 0.08);
      zoneRing.fillCircle(cfg.x, GROUND_Y - 58, cfg.radius);

      this.worldLayer.add([zoneRing, sprite]);
      this.uiCamera?.ignore([zoneRing, sprite]);
      this.dinoActors.push({ config: cfg, sprite, zoneRing, baseScale, cheering: false });
    }
  }

  private rebuildTrackAndHandles(): void {
    const level = this.getCurrentLevel();
    this.trackSamples = buildTrackSamples(level.liftHeightM, this.userNodes);
    this.drawEnergyGuide(level);
    this.drawCoasterTrack();
    this.rebuildHandleVisuals();
    if (this.mode === 'edit') {
      this.resetTrainToStart();
    }
  }

  private drawEnergyGuide(level: LevelConfig): void {
    this.guideGraphics.clear();
    if (this.mode !== 'edit') return;

    const startY = metersToY(level.liftHeightM);
    // Dashed golden line showing Max Gravitational Potential Energy height (with gentle friction slope)
    this.guideGraphics.lineStyle(2.5, 0xfef08a, 0.85);
    const dashLen = 14;
    const gapLen = 10;
    for (let x = LIFT_TOP_X; x < STATION_X - 40; x += dashLen + gapLen) {
      const progress = (x - LIFT_TOP_X) / (STATION_X - LIFT_TOP_X);
      const y1 = startY + progress * 34; // subtle thermal friction drop guide
      const y2 = startY + Math.min(1, progress + dashLen / (STATION_X - LIFT_TOP_X)) * 34;
      this.guideGraphics.beginPath();
      this.guideGraphics.moveTo(x, y1);
      this.guideGraphics.lineTo(Math.min(STATION_X - 40, x + dashLen), y2);
      this.guideGraphics.strokePath();
    }
  }

  private drawCoasterTrack(): void {
    const g = this.trackGraphics;
    g.clear();
    const samples = this.trackSamples;
    if (samples.length < 2) return;

    // 1. Teal steel support columns down to GROUND_Y
    let lastPillarX = -999;
    for (let i = 0; i < samples.length; i += 6) {
      const pt = samples[i];
      if (pt.isLoop) continue;
      if (pt.x - lastPillarX < 108) continue;
      if (pt.y > GROUND_Y - 30) continue;
      lastPillarX = pt.x;

      // Main pillar + subtle diagonal brace
      g.lineStyle(7, 0x0f766e, 0.92);
      g.beginPath();
      g.moveTo(pt.x, pt.y + 8);
      g.lineTo(pt.x, GROUND_Y + 6);
      g.strokePath();

      g.lineStyle(3, 0x5eead4, 0.65);
      g.beginPath();
      g.moveTo(pt.x - 2, pt.y + 8);
      g.lineTo(pt.x - 2, GROUND_Y + 4);
      g.strokePath();

      // Concrete footing block
      g.fillStyle(0x64748b, 1);
      g.fillRoundedRect(pt.x - 10, GROUND_Y - 4, 20, 12, 3);
    }

    // 2. Track spine (sunny yellow tubular backbone offset slightly below top rail)
    g.lineStyle(9, 0x7c2d12, 1);
    g.beginPath();
    g.moveTo(samples[0].x, samples[0].y + 8);
    for (let i = 1; i < samples.length; i++) {
      g.lineTo(samples[i].x, samples[i].y + 8);
    }
    g.strokePath();

    g.lineStyle(5, 0xfacc15, 1);
    g.beginPath();
    g.moveTo(samples[0].x, samples[0].y + 8);
    for (let i = 1; i < samples.length; i++) {
      g.lineTo(samples[i].x, samples[i].y + 8);
    }
    g.strokePath();

    // 3. Cross-ties every ~18px
    g.lineStyle(2.5, 0x451a03, 0.9);
    let lastTieS = -100;
    for (const pt of samples) {
      if (pt.s - lastTieS >= 18) {
        lastTieS = pt.s;
        const nx = -pt.dy;
        const ny = pt.dx;
        g.beginPath();
        g.moveTo(pt.x, pt.y);
        g.lineTo(pt.x + nx * 9, pt.y + ny * 9);
        g.strokePath();
      }
    }

    // 4. Bright festive red steel upper rail (with dark outline)
    g.lineStyle(9, 0x450a0a, 1);
    g.beginPath();
    g.moveTo(samples[0].x, samples[0].y);
    for (let i = 1; i < samples.length; i++) {
      g.lineTo(samples[i].x, samples[i].y);
    }
    g.strokePath();

    g.lineStyle(5, 0xef4444, 1);
    g.beginPath();
    g.moveTo(samples[0].x, samples[0].y);
    for (let i = 1; i < samples.length; i++) {
      g.lineTo(samples[i].x, samples[i].y);
    }
    g.strokePath();

    // 5. Specular highlight on upper rail
    g.lineStyle(2, 0xfca5a5, 0.8);
    g.beginPath();
    g.moveTo(samples[0].x, samples[0].y - 1.5);
    for (let i = 1; i < samples.length; i++) {
      g.lineTo(samples[i].x, samples[i].y - 1.5);
    }
    g.strokePath();

    // 6. Lift hill chain-lift chevrons
    g.lineStyle(3, 0xfef08a, 0.95);
    const liftLen = Math.hypot(LIFT_TOP_X - LIFT_START_X, metersToY(this.getCurrentLevel().liftHeightM) - metersToY(4.5));
    const liftStartY = metersToY(4.5);
    const liftTopY = metersToY(this.getCurrentLevel().liftHeightM);
    const steps = Math.floor(liftLen / 28);
    for (let k = 0; k < steps; k++) {
      const t = ((k + this.chainPhase) % steps) / steps;
      const cx = LIFT_START_X + (LIFT_TOP_X - LIFT_START_X) * t;
      const cy = liftStartY + (liftTopY - liftStartY) * t;
      g.fillStyle(0xfef08a, 1);
      g.fillCircle(cx, cy + 4, 3);
    }
  }

  private rebuildHandleVisuals(): void {
    for (const hv of this.handleVisuals) {
      hv.container.destroy();
    }
    this.handleVisuals = [];

    if (this.mode !== 'edit') return;

    for (const node of this.userNodes) {
      const isSelected = node.id === this.selectedNodeId;
      const isLoop = Boolean(node.loopRadius && node.loopRadius >= 40);
      const container = this.add.container(node.x, node.y);
      const circle = this.add.graphics();

      const radius = isSelected ? 19 : 16;
      circle.fillStyle(isLoop ? 0xef4444 : 0xfacc15, 1);
      circle.fillCircle(0, 0, radius);
      circle.lineStyle(4, isSelected ? 0xffffff : 0x451a03, 1);
      circle.strokeCircle(0, 0, radius);
      circle.fillStyle(0xffffff, 0.45);
      circle.fillCircle(-4, -5, 5);

      const hM = Math.round(yToMeters(node.y));
      const tag = isLoop ? `LOOP\n${Math.round((node.loopRadius ?? 80) / PX_PER_METER)}m` : `${hM}m`;
      const label = this.add
        .text(0, -28, tag, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '14px',
          color: '#ffffff',
          stroke: '#451a03',
          strokeThickness: 4,
          align: 'center',
        })
        .setOrigin(0.5, 1);

      container.add([circle, label]);
      const hitCircle = new Phaser.Geom.Circle(0, 0, 28);
      container.setInteractive(hitCircle, Phaser.Geom.Circle.Contains);

      container.on('pointerdown', (_p: Phaser.Input.Pointer, _lx: number, _ly: number, event: Phaser.Types.Input.EventData) => {
        event.stopPropagation();
        audioManager.unlockAndStartBgm();
        audioManager.play('click');
        this.selectedNodeId = node.id;
        this.draggingNodeId = node.id;
        this.updateSelectionHud();
        this.rebuildHandleVisuals();
      });

      this.handleLayer.add(container);
      this.handleVisuals.push({ nodeId: node.id, container, circle, label });
    }
  }

  private updateSelectionHud(): void {
    const sel = this.userNodes.find((n) => n.id === this.selectedNodeId);
    const canDelete = Boolean(sel && this.userNodes.length > 2);
    const isLoop = Boolean(sel?.loopRadius && sel.loopRadius >= 40);
    this.hud.setSelectedNodeControls(canDelete, isLoop);
  }

  private insertTrackPiece(piece: PieceType): void {
    if (this.mode !== 'edit') return;
    if (!this.saveData.unlockedPieces.includes(piece)) return;
    audioManager.play('click');

    // Find widest horizontal gap between nodes to insert neatly
    const anchorsX = [LIFT_TOP_X, ...this.userNodes.map((n) => n.x), STATION_X - 110];
    let bestGap = 0;
    let midX = 900;
    for (let i = 0; i < anchorsX.length - 1; i++) {
      const gap = anchorsX[i + 1] - anchorsX[i];
      if (gap > bestGap) {
        bestGap = gap;
        midX = (anchorsX[i] + anchorsX[i + 1]) / 2;
      }
    }

    const liftM = this.getCurrentLevel().liftHeightM;
    const mkId = () => `p_${Date.now()}_${Math.floor(Math.random() * 9999)}`;

    if (piece === 'hill') {
      const n: TrackNode = { id: mkId(), x: midX, y: metersToY(Math.max(12, liftM * 0.65)) };
      this.userNodes.push(n);
      this.selectedNodeId = n.id;
    } else if (piece === 'dip') {
      const n: TrackNode = { id: mkId(), x: midX, y: metersToY(5.5) };
      this.userNodes.push(n);
      this.selectedNodeId = n.id;
    } else if (piece === 'loop') {
      const n: TrackNode = { id: mkId(), x: midX, y: metersToY(6.5), loopRadius: 84 };
      this.userNodes.push(n);
      this.selectedNodeId = n.id;
    } else if (piece === 'double_dip') {
      const n1: TrackNode = { id: mkId(), x: Math.max(LIFT_TOP_X + 70, midX - 65), y: metersToY(6) };
      const n2: TrackNode = { id: mkId(), x: midX, y: metersToY(Math.max(14, liftM * 0.55)) };
      const n3: TrackNode = { id: mkId(), x: Math.min(STATION_X - 150, midX + 65), y: metersToY(6) };
      this.userNodes.push(n1, n2, n3);
      this.selectedNodeId = n2.id;
    } else if (piece === 'steep_drop') {
      const n1: TrackNode = { id: mkId(), x: Math.max(LIFT_TOP_X + 70, midX - 55), y: metersToY(Math.max(18, liftM * 0.72)) };
      const n2: TrackNode = { id: mkId(), x: Math.min(STATION_X - 150, midX + 45), y: metersToY(4.5) };
      this.userNodes.push(n1, n2);
      this.selectedNodeId = n2.id;
    }

    // Keep node count reasonable
    while (this.userNodes.length > 10) {
      this.userNodes.shift();
    }
    this.userNodes.sort((a, b) => a.x - b.x);
    this.hud.setTip(`Added ${PIECE_LABELS[piece].label}! ${PIECE_LABELS[piece].desc}`);
    this.updateSelectionHud();
    this.rebuildTrackAndHandles();
  }

  private deleteSelectedNode(): void {
    if (this.mode !== 'edit' || !this.selectedNodeId || this.userNodes.length <= 2) return;
    audioManager.play('click');
    this.userNodes = this.userNodes.filter((n) => n.id !== this.selectedNodeId);
    this.selectedNodeId = this.userNodes[0]?.id ?? null;
    this.updateSelectionHud();
    this.rebuildTrackAndHandles();
  }

  private adjustSelectedLoopRadius(delta: number): void {
    if (this.mode !== 'edit' || !this.selectedNodeId) return;
    const node = this.userNodes.find((n) => n.id === this.selectedNodeId);
    if (!node || !node.loopRadius) return;
    audioManager.play('click');
    node.loopRadius = Phaser.Math.Clamp(node.loopRadius + delta, 56, 128);
    node.y = Math.max(65 + node.loopRadius * 2, node.y);
    this.rebuildTrackAndHandles();
  }

  private resetCurrentLevelTrack(): void {
    audioManager.play('click');
    this.loadLevel(this.levelIndex);
  }

  private changeLevel(delta: number): void {
    const next = Phaser.Math.Clamp(this.levelIndex + delta, 0, Math.min(LEVELS.length - 1, this.saveData.unlockedLevel - 1));
    if (next !== this.levelIndex) {
      audioManager.play('click');
      this.loadLevel(next);
    }
  }

  private advanceToNextLevel(): void {
    audioManager.play('click');
    if (this.levelIndex + 1 < LEVELS.length) {
      this.loadLevel(this.levelIndex + 1);
    } else {
      this.loadLevel(0);
    }
  }

  private toggleMute(): void {
    const muted = audioManager.toggleMute();
    this.saveData.muted = muted;
    this.hud.setMuted(muted);
    saveGameData(this.saveData);
  }

  public toggleRideMode(): void {
    audioManager.unlockAndStartBgm();
    if (this.mode === 'edit') {
      this.startTestRide();
    } else {
      this.returnToEditMode();
    }
  }

  public startTestRide(): void {
    const level = this.getCurrentLevel();
    this.mode = 'riding';
    this.fireworksActive = false;
    this.dinoFlashAlpha = 0;
    this.hud.hideModal();
    this.clearStallStars();

    this.trackSamples = buildTrackSamples(level.liftHeightM, this.userNodes);
    this.coasterPhysics.reset(this.trackSamples, level);

    // Hide edit handles and guide line while riding
    this.drawEnergyGuide(level);
    this.rebuildHandleVisuals();
    for (const d of this.dinoActors) {
      d.zoneRing.setVisible(false);
      d.cheering = false;
      d.sprite.stop();
      d.sprite.setTexture(d.config.kind === 'bronto' ? 'dino_bronto' : 'dino_trike');
    }

    this.hud.setMode('riding', 'Watch PE = mgh and KE = ½mv² trade energy in real time!');
    this.updateSelectionHud();
    audioManager.play('launch');

    // Zoom in slightly and follow the coaster train smoothly
    const rideZoom = Math.max(0.75, Math.min(1.08, this.scale.width / 1180));
    this.cameras.main.zoomTo(rideZoom, 420, 'Sine.easeOut');
    this.cameras.main.startFollow(this.trainLead, true, 0.12, 0.1, -60, 20);
    this.syncWindowState();
  }

  public returnToEditMode(): void {
    const level = this.getCurrentLevel();
    this.mode = 'edit';
    this.fireworksActive = false;
    this.hud.hideModal();
    this.clearStallStars();

    for (const d of this.dinoActors) {
      d.zoneRing.setVisible(true);
      d.cheering = false;
      d.sprite.stop();
      d.sprite.setTexture(d.config.kind === 'bronto' ? 'dino_bronto' : 'dino_trike');
    }

    this.resetTrainToStart();
    this.drawEnergyGuide(level);
    this.rebuildHandleVisuals();
    this.hud.setMode('edit', level.tip);
    this.updateSelectionHud();

    this.cameras.main.stopFollow();
    this.layoutViewport(this.scale.width, this.scale.height);
    this.syncWindowState();
  }

  private resetTrainToStart(): void {
    const level = this.getCurrentLevel();
    this.coasterPhysics.reset(this.trackSamples, level);
    this.updateTrainVisuals(false);
    if (this.mode === 'edit') {
      const crestPE = (1000 * 9.81 * level.liftHeightM) / 1000;
      this.hud.updateEnergy(
        {
          heightM: level.liftHeightM,
          speedMs: 0,
          peKJ: crestPE,
          keKJ: 0,
          thermalKJ: 0,
          dinoBoostKJ: 0,
          totalMechanicalKJ: crestPE,
          initialEnergyKJ: crestPE,
          maxBarKJ: Math.max(crestPE * 1.25, 350),
        },
        0
      );
    } else {
      this.hud.updateEnergy(this.coasterPhysics.getEnergySnapshot(), 0);
    }
  }

  private updateTrainVisuals(tipped: boolean): void {
    const leadS = this.coasterPhysics.s;
    const tailS = Math.max(0, leadS - 54);
    const pLead = sampleTrackAtS(this.trackSamples, leadS);
    const pTail = sampleTrackAtS(this.trackSamples, tailS);

    this.trainLead.setPosition(pLead.x, pLead.y - 4);
    this.trainTail.setPosition(pTail.x, pTail.y - 4);

    if (tipped) {
      this.trainLead.setRotation(pLead.angle + 0.65);
      this.trainTail.setRotation(pTail.angle - 0.52);
    } else {
      this.trainLead.setRotation(pLead.angle);
      this.trainTail.setRotation(pTail.angle);
    }
  }

  private triggerDinoCheer(dino: DinoPlacement): void {
    audioManager.play('dino_cheer');
    this.dinoFlashAlpha = 1.6;
    this.cameras.main.shake(180, 0.004);
    this.hud.setTip('ROAR! Friendly Dino Cheer boosted your Kinetic Energy (KE = ½mv²)!');

    const actor = this.dinoActors.find((a) => a.config.id === dino.id);
    if (actor) {
      actor.cheering = true;
      const animKey = dino.kind === 'bronto' ? 'bronto_cheer' : 'trike_cheer';
      if (this.anims.exists(animKey)) {
        actor.sprite.play(animKey);
      }

      // Comic speech bubble callout
      const bubble = this.add
        .text(dino.x, GROUND_Y - 145, 'ROAR!\n+SPEED!', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '26px',
          color: '#fef08a',
          stroke: '#14532d',
          strokeThickness: 6,
          align: 'center',
        })
        .setOrigin(0.5)
        .setDepth(80);
      this.worldLayer.add(bubble);
      this.uiCamera?.ignore(bubble);

      this.tweens.add({
        targets: bubble,
        y: bubble.y - 55,
        alpha: 0,
        duration: 1350,
        ease: 'Cubic.easeOut',
        onComplete: () => bubble.destroy(),
      });

      // Sparkle burst around dino & train
      this.spawnBurst(this.trainLead.x, this.trainLead.y, 0x4ade80, 14, 'particle_star');
    }
  }

  private handleStallTipOver(reason: string): void {
    this.mode = 'stalled';
    audioManager.play('stall_puff');
    this.cameras.main.shake(260, 0.008);
    this.updateTrainVisuals(true);

    // Humorous cartoon puff of smoke!
    this.spawnSmokePuff(this.trainLead.x, this.trainLead.y - 10);
    this.spawnSmokePuff(this.trainTail.x, this.trainTail.y - 10);

    // Spinning dizzy cartoon stars above the tipped car
    this.clearStallStars();
    for (let i = 0; i < 3; i++) {
      const star = this.add
        .image(this.trainLead.x + (i - 1) * 26, this.trainLead.y - 44, 'particle_star')
        .setTint(0xfacc15)
        .setScale(0.75)
        .setDepth(85);
      this.worldLayer.add(star);
      this.uiCamera?.ignore(star);
      this.tweens.add({
        targets: star,
        y: star.y - 12,
        angle: 360,
        duration: 900,
        repeat: -1,
        yoyo: true,
        delay: i * 160,
      });
      this.stallStars.push(star);
    }

    this.hud.setTip(reason);
    this.hud.showStallModal(reason, this.coasterPhysics.getEnergySnapshot());
    this.syncWindowState();
  }

  private handleVictory(thrill: number, stars: number): void {
    this.mode = 'victory';
    this.fireworksActive = true;
    this.fireworkTimer = 0;

    const level = this.getCurrentLevel();
    let newlyUnlocked: PieceType | undefined;
    if (level.unlockPiece && !this.saveData.unlockedPieces.includes(level.unlockPiece)) {
      this.saveData.unlockedPieces.push(level.unlockPiece);
      newlyUnlocked = level.unlockPiece;
      audioManager.play('unlock');
    }

    if (level.id >= this.saveData.unlockedLevel && level.id < LEVELS.length) {
      this.saveData.unlockedLevel = level.id + 1;
    }
    this.saveData.bestScores[level.id] = Math.max(this.saveData.bestScores[level.id] ?? 0, thrill);
    this.saveData.bestStars[level.id] = Math.max(this.saveData.bestStars[level.id] ?? 0, stars);
    saveGameData(this.saveData);

    this.hud.updateLevelInfo(
      level,
      this.saveData.bestStars[level.id],
      this.saveData.bestScores[level.id],
      this.saveData.unlockedLevel
    );
    this.hud.setUnlockedPieces(this.saveData.unlockedPieces);

    // Immediate celebratory firework burst at the finish station!
    this.launchFirework(STATION_X - 40, GROUND_Y - 260);
    this.launchFirework(STATION_X + 45, GROUND_Y - 310);

    const snap = this.coasterPhysics.getEnergySnapshot();
    this.hud.showVictoryModal(
      thrill,
      stars,
      this.coasterPhysics.peakSpeedMs,
      snap.thermalKJ,
      newlyUnlocked,
      this.levelIndex + 1 < LEVELS.length
    );
    this.syncWindowState();
  }

  private spawnSmokePuff(x: number, y: number): void {
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.4;
      const dist = 18 + Math.random() * 44;
      const p = this.add
        .image(x, y, 'particle_puff')
        .setScale(0.35 + Math.random() * 0.45)
        .setAlpha(0.92)
        .setDepth(82);
      this.worldLayer.add(p);
      this.uiCamera?.ignore(p);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist - 22,
        scale: p.scale * 1.9,
        alpha: 0,
        duration: 650 + Math.random() * 350,
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private spawnBurst(x: number, y: number, color: number, count: number, tex: string): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.25;
      const spd = 45 + Math.random() * 95;
      const p = this.add.image(x, y, tex).setTint(color).setScale(0.45 + Math.random() * 0.4).setDepth(84);
      this.worldLayer.add(p);
      this.uiCamera?.ignore(p);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(ang) * spd,
        y: y + Math.sin(ang) * spd + 25,
        alpha: 0,
        angle: 180,
        duration: 620 + Math.random() * 360,
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private launchFirework(x: number, y: number): void {
    audioManager.play('fireworks');
    const palette = [0xfef08a, 0xf43f5e, 0x38bdf8, 0x4ade80, 0xc084fc, 0xfb923c];
    const c1 = palette[Math.floor(Math.random() * palette.length)];
    const c2 = palette[Math.floor(Math.random() * palette.length)];
    this.spawnBurst(x, y, c1, 16, 'particle_star');
    this.spawnBurst(x, y, c2, 12, 'particle_spark');
  }

  private clearStallStars(): void {
    for (const s of this.stallStars) s.destroy();
    this.stallStars = [];
  }

  public update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    // Animate lift-hill chain chevrons
    this.chainPhase = (this.chainPhase + dt * 2.4) % 10;
    if (this.mode === 'edit' || this.coasterPhysics.inLiftPhase) {
      this.drawCoasterTrack();
    }

    // Gentle ambient volcanic smoke puffs in the valley background
    this.volcanoTimer += dt;
    if (this.volcanoTimer >= 1.8) {
      this.volcanoTimer = 0;
      const puffX = 520 + Math.random() * 920;
      const puff = this.add
        .image(puffX, 175, 'particle_puff')
        .setScale(0.45)
        .setAlpha(0.28)
        .setScrollFactor(0.35, 0.2)
        .setDepth(2);
      this.worldLayer.add(puff);
      this.uiCamera?.ignore(puff);
      this.tweens.add({
        targets: puff,
        y: 85,
        x: puffX + 35,
        scale: 1.35,
        alpha: 0,
        duration: 2800,
        onComplete: () => puff.destroy(),
      });
    }

    if (this.dinoFlashAlpha > 0) {
      this.dinoFlashAlpha = Math.max(0, this.dinoFlashAlpha - dt * 1.1);
    }

    // Step coaster physics when riding
    if (this.mode === 'riding') {
      this.coasterPhysics.step(dt, {
        onDinoBoost: (dino) => this.triggerDinoCheer(dino),
        onLoopApex: () => audioManager.play('loop_whoosh'),
        onStallStart: (reason) => {
          this.hud.setTip('Uh-oh! Losing Kinetic Energy — rolling backward!');
          this.coasterPhysics.stallReason = reason;
        },
        onStallTipOver: (reason) => this.handleStallTipOver(reason),
        onFinish: (thrill, stars) => this.handleVictory(thrill, stars),
      });

      this.updateTrainVisuals(this.coasterPhysics.tippedOver);
      this.hud.updateEnergy(this.coasterPhysics.getEnergySnapshot(), this.dinoFlashAlpha);
    }

    // Ongoing celebratory fireworks on victory
    if (this.fireworksActive) {
      this.fireworkTimer += dt;
      if (this.fireworkTimer >= 0.75) {
        this.fireworkTimer = 0;
        this.launchFirework(STATION_X - 140 + Math.random() * 260, GROUND_Y - 220 - Math.random() * 160);
      }
    }

    this.syncWindowState();
  }

  private layoutViewport(width: number, height: number): void {
    this.uiCamera?.setSize(width, height);
    this.hud.layout(width, height);

    if (this.mode === 'edit' || this.screenState === 'title') {
      this.cameras.main.stopFollow();
      // Frame the full coaster span [60 .. 1800] cleanly between top HUD and bottom dock
      const zoomX = width / (WORLD_WIDTH - 40);
      const availH = Math.max(240, height - 125);
      const zoomY = availH / 640;
      const fitZoom = Phaser.Math.Clamp(Math.min(zoomX, zoomY), 0.38, 1.0);
      this.cameras.main.setZoom(fitZoom);
      this.cameras.main.centerOn(WORLD_WIDTH / 2, GROUND_Y - 225);
    }
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const snap = this.coasterPhysics.getEnergySnapshot();
    const level = this.getCurrentLevel();
    window.game.state.screen = this.screenState;
    window.game.state.mode = this.mode;
    window.game.state.level = level.id;
    window.game.state.score = this.saveData.bestScores[level.id] ?? 0;
    window.game.state.peKJ = Math.round(snap.peKJ);
    window.game.state.keKJ = Math.round(snap.keKJ);
    window.game.state.thermalKJ = Math.round(snap.thermalKJ);
    window.game.state.speedMs = Number(snap.speedMs.toFixed(2));
    window.game.state.heightM = Number(snap.heightM.toFixed(2));
    window.game.state.stalledReason = this.coasterPhysics.stallReason;
    window.game.state.unlockedPieces = [...this.saveData.unlockedPieces];
    window.game.state.player = {
      x: Math.round(this.trainLead?.x ?? 0),
      y: Math.round(this.trainLead?.y ?? 0),
      vx: Number(snap.speedMs.toFixed(2)),
      vy: 0,
    };
  }

  private registerWindowGameHandle(): void {
    window.game = {
      state: {
        screen: this.screenState,
        mode: this.mode,
        level: this.getCurrentLevel().id,
        score: 0,
        lives: 3,
        peKJ: 0,
        keKJ: 0,
        thermalKJ: 0,
        speedMs: 0,
        heightM: 0,
        stalledReason: '',
        unlockedPieces: [...this.saveData.unlockedPieces],
        player: { x: 0, y: 0, vx: 0, vy: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(stepDt);
        }
      },
      pause: () => {
        this.isPaused = true;
      },
      resume: () => {
        this.isPaused = false;
      },
      startRide: () => {
        if (this.screenState === 'title') this.startFromTitle();
        this.startTestRide();
      },
      resetTrack: () => this.resetCurrentLevelTrack(),
      selectLevel: (id: number) => this.loadLevel(id - 1),
    };
    this.syncWindowState();
  }
}
