import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { GRID_SIZE, LEVELS, MATERIALS } from '../levels';
import { TrussSolver } from '../physics/TrussSolver';
import type { AudioManager } from '../audio';
import type {
  GameScreen,
  LevelConfig,
  MaterialType,
  SnapEvent,
  ToolType,
  TrussBeam,
  TrussNode,
} from '../types';

interface DebrisPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  length: number;
  color: number;
  thickness: number;
  life: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number;
  size: number;
  life: number;
  maxLife: number;
}

interface UndoSnapshot {
  nodes: Array<{ gx: number; gy: number }>;
  beams: Array<{ ax: number; ay: number; bx: number; by: number; material: MaterialType }>;
}

export class BridgeScene extends Phaser.Scene {
  public eventsBus = new EventEmitter();
  public solver = new TrussSolver();
  public audio!: AudioManager;

  public screen: GameScreen = 'title';
  public currentLevelIndex = 0;
  public currentLevel: LevelConfig = LEVELS[0];
  public activeTool: ToolType = 'road';
  public showHint = true;
  public isPaused = false;

  // World layout coordinates
  private originX = 320;
  private deckY = 340;
  private worldW = 1280;
  private worldH = 720;

  // Display objects
  private bgSky!: Phaser.GameObjects.Image;
  private cliffLeft!: Phaser.GameObjects.Image;
  private cliffLeftExt!: Phaser.GameObjects.Image;
  private cliffRight!: Phaser.GameObjects.Image;
  private cliffRightExt!: Phaser.GameObjects.Image;
  private pierSprites: Map<number, Phaser.GameObjects.Image> = new Map();
  private gridGraphics!: Phaser.GameObjects.Graphics;
  private hintGraphics!: Phaser.GameObjects.Graphics;
  private bridgeGraphics!: Phaser.GameObjects.Graphics;
  private previewGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private waterBack!: Phaser.GameObjects.TileSprite;
  private waterFront!: Phaser.GameObjects.TileSprite;
  private waterDepthRect!: Phaser.GameObjects.Rectangle;
  private truckSprite!: Phaser.GameObjects.Image;
  private flagGraphics!: Phaser.GameObjects.Graphics;

  // Drafting interaction state
  private isDragging = false;
  private dragStartGrid: { gx: number; gy: number } | null = null;
  private hoverGrid: { gx: number; gy: number } | null = null;
  private undoStack: UndoSnapshot[] = [];

  // VFX
  private debris: DebrisPiece[] = [];
  private sparks: SparkParticle[] = [];
  private resultTriggered = false;
  private failTimer = 0;
  private exhaustTimer = 0;
  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'BridgeScene' });
  }

  public init(data?: { audio?: AudioManager }): void {
    if (data?.audio) this.audio = data.audio;
    this.isDragging = false;
    this.dragStartGrid = null;
    this.hoverGrid = null;
    this.debris = [];
    this.sparks = [];
    this.resultTriggered = false;
    this.failTimer = 0;
  }

  public preload(): void {
    this.load.image('gorge_sky', 'assets/backgrounds/gorge_sky.png');
    this.load.image('water_tile', 'assets/backgrounds/water_tile.png');
    this.load.image('cliff_bank', 'assets/sprites/cliff_bank.png');
    this.load.image('stone_pier', 'assets/sprites/stone_pier.png');
    this.load.image('truck_cargo', 'assets/sprites/truck_cargo.png');
    this.load.image('truck_heavy', 'assets/sprites/truck_heavy.png');
  }

  public create(): void {
    // 1. Background sky
    this.bgSky = this.add.image(0, 0, 'gorge_sky').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Blueprint grid & hint layer
    this.gridGraphics = this.add.graphics().setDepth(2);
    this.hintGraphics = this.add.graphics().setDepth(3);

    // 3. Cliff abutments & seamless raster cliff continuations
    this.cliffLeftExt = this.add.image(0, 0, 'cliff_bank').setOrigin(342 / 512, 46 / 512).setDepth(4);
    this.cliffRightExt = this.add
      .image(0, 0, 'cliff_bank')
      .setFlipX(true)
      .setOrigin(1 - 342 / 512, 46 / 512)
      .setDepth(4);
    this.cliffLeft = this.add.image(0, 0, 'cliff_bank').setOrigin(342 / 512, 46 / 512).setDepth(5);
    this.cliffRight = this.add
      .image(0, 0, 'cliff_bank')
      .setFlipX(true)
      .setOrigin(1 - 342 / 512, 46 / 512)
      .setDepth(5);

    this.flagGraphics = this.add.graphics().setDepth(6);

    // 4. Bridge truss & preview graphics
    this.bridgeGraphics = this.add.graphics().setDepth(10);
    this.previewGraphics = this.add.graphics().setDepth(12);

    // 5. Freight truck sprite
    this.truckSprite = this.add.image(0, 0, 'truck_cargo').setOrigin(0.5, 249 / 256).setDepth(14);

    // 6. Rushing river floodwaters (illustrated wave crests aligned right at waterY)
    this.waterDepthRect = this.add
      .rectangle(0, 0, 3600, 600, 0x0b6b8a, 0.90)
      .setOrigin(0.5, 0)
      .setDepth(15);
    this.waterBack = this.add
      .tileSprite(0, 0, 3600, 340, 'water_tile')
      .setOrigin(0.5, 0.72)
      .setTileScale(0.42, 0.34)
      .setAlpha(0.75)
      .setTint(0x93c5fd)
      .setDepth(16);
    this.waterFront = this.add
      .tileSprite(0, 0, 3600, 340, 'water_tile')
      .setOrigin(0.5, 0.70)
      .setTileScale(0.52, 0.36)
      .setAlpha(0.95)
      .setDepth(17);

    // 7. Sparks & falling debris FX layer
    this.fxGraphics = this.add.graphics().setDepth(20);

    // Load Level 0 for live animated background behind Title Screen
    this.loadLevel(0, false);

    // Input handlers
    this.input.mouse?.disableContextMenu();
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerdown', this.onPointerDown, this);
    this.input.on('pointerup', this.onPointerUp, this);

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screen === 'title') {
        if (ev.code === 'Space' || ev.code === 'Enter') {
          this.startFromTitle();
        }
        return;
      }
      if (ev.key === '1') this.setTool('road');
      else if (ev.key === '2') this.setTool('wood');
      else if (ev.key === '3') this.setTool('steel');
      else if (ev.key === '4' || ev.key === 'x' || ev.key === 'X') this.setTool('delete');
      else if ((ev.key === 'z' || ev.key === 'Z') && this.screen === 'playing') this.undo();
      else if (ev.code === 'Space') {
        ev.preventDefault();
        if (this.screen === 'playing') this.startLoadTest();
        else if (this.screen === 'testing' || this.screen === 'gameover') this.stopLoadTest();
      } else if (ev.key === 'r' || ev.key === 'R') {
        if (this.screen === 'testing' || this.screen === 'gameover') this.stopLoadTest();
      }
    });

    // Responsive camera layout
    this.resizeHandler = () => this.updateCameraLayout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
    });
    this.updateCameraLayout();

    this.eventsBus.emit('scene-ready');
  }

  public startFromTitle(): void {
    this.audio?.unlock();
    this.audio?.play('ui_click');
    this.screen = 'playing';
    this.eventsBus.emit('screen-changed', this.screen);
    this.emitTelemetry();
  }

  public loadLevel(index: number, switchToPlaying = true): void {
    const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.currentLevelIndex = safeIdx;
    this.currentLevel = LEVELS[safeIdx];
    this.showHint = safeIdx === 0; // Show starter blueprint hint on Level 1 by default
    this.undoStack = [];
    this.debris = [];
    this.sparks = [];
    this.resultTriggered = false;
    this.failTimer = 0;

    // World dimensions centered around the gorge span
    const spanPx = this.currentLevel.spanUnits * GRID_SIZE;
    this.worldW = Math.max(1180, spanPx + 560);
    this.worldH = 680;
    this.originX = (this.worldW - spanPx) * 0.5;
    this.deckY = 330;

    this.solver.initLevel(this.currentLevel, this.originX, this.deckY);

    // Position background & cliffs
    this.bgSky.setPosition(this.worldW * 0.5, this.worldH * 0.48);
    const bgScale = Math.max(this.worldW / 2048, this.worldH / 1024) * 1.18;
    this.bgSky.setScale(bgScale);

    const cliffScale = 0.88;
    this.cliffLeft.setPosition(this.originX, this.deckY).setScale(cliffScale);
    this.cliffLeftExt
      .setPosition(this.originX - 208, this.deckY)
      .setScale(cliffScale * 1.4, cliffScale);
    this.cliffRight
      .setPosition(this.originX + spanPx, this.deckY)
      .setScale(cliffScale);
    this.cliffRightExt
      .setPosition(this.originX + spanPx + 208, this.deckY)
      .setScale(cliffScale * 1.4, cliffScale);

    // Rebuild pier sprites
    for (const spr of this.pierSprites.values()) spr.destroy();
    this.pierSprites.clear();
    for (const node of this.solver.nodes) {
      if (node.isPier) {
        const pier = this.add
          .image(node.initX, node.initY, 'stone_pier')
          .setOrigin(0.5, 126 / 512)
          .setScale(0.56)
          .setDepth(6);
        this.pierSprites.set(node.id, pier);
      }
    }

    // Truck texture & scale
    const isHeavy = this.currentLevel.truckType === 'heavy';
    this.truckSprite.setTexture(isHeavy ? 'truck_heavy' : 'truck_cargo');
    this.truckSprite.setOrigin(0.5, isHeavy ? 251 / 256 : 249 / 256);
    this.truckSprite.setScale(isHeavy ? 0.36 : 0.34);

    // Draw static approach roads & finish flag
    this.drawApproachRoadsAndFlag();
    this.drawBlueprintGrid();

    if (switchToPlaying) {
      this.screen = 'playing';
      this.audio?.setEngineRunning(false);
      this.eventsBus.emit('screen-changed', this.screen);
    }

    this.updateCameraLayout();
    this.eventsBus.emit('level-loaded', this.currentLevelIndex, this.currentLevel);
    this.emitTelemetry();
  }

  public setTool(tool: ToolType): void {
    this.activeTool = tool;
    this.audio?.play('ui_click');
    this.eventsBus.emit('tool-changed', tool);
  }

  public toggleHint(): boolean {
    this.showHint = !this.showHint;
    this.audio?.play('ui_click');
    return this.showHint;
  }

  public loadHintBridge(): void {
    if (this.screen === 'testing') this.stopLoadTest();
    this.pushUndo();
    this.solver.clearNonAnchorStructure();
    for (const e of this.currentLevel.hintEdges) {
      const a = this.solver.addNodeGrid(e.ax, e.ay, false, false);
      const b = this.solver.addNodeGrid(e.bx, e.by, false, false);
      this.solver.addBeam(a.id, b.id, e.material);
    }
    this.solver.resetSimulationState();
    this.emitTelemetry();
  }

  public clearBridge(): void {
    if (this.screen !== 'playing') return;
    if (this.solver.beams.length === 0) return;
    this.pushUndo();
    this.solver.clearNonAnchorStructure();
    this.audio?.play('delete');
    this.emitTelemetry();
  }

  public undo(): void {
    if (this.screen !== 'playing' || this.undoStack.length === 0) return;
    const snap = this.undoStack.pop()!;
    this.solver.clearNonAnchorStructure();
    for (const n of snap.nodes) {
      this.solver.addNodeGrid(n.gx, n.gy, false, false);
    }
    for (const b of snap.beams) {
      const a = this.solver.addNodeGrid(b.ax, b.ay, false, false);
      const bn = this.solver.addNodeGrid(b.bx, b.by, false, false);
      this.solver.addBeam(a.id, bn.id, b.material);
    }
    this.audio?.play('delete');
    this.emitTelemetry();
  }

  private pushUndo(): void {
    const snap: UndoSnapshot = {
      nodes: this.solver.nodes
        .filter((n) => !n.isAnchor)
        .map((n) => ({ gx: n.gx, gy: n.gy })),
      beams: this.solver.beams
        .map((b) => {
          const a = this.solver.getNode(b.nodeA);
          const bn = this.solver.getNode(b.nodeB);
          if (!a || !bn) return null;
          return { ax: a.gx, ay: a.gy, bx: bn.gx, by: bn.gy, material: b.material };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    };
    this.undoStack.push(snap);
    if (this.undoStack.length > 35) this.undoStack.shift();
  }

  public startLoadTest(): void {
    if (this.screen !== 'playing') return;
    this.audio?.unlock();

    // Validate budget
    if (this.solver.getBudgetUsed() > this.currentLevel.budget) {
      this.eventsBus.emit('tip-update', 'Over budget! Remove or swap steel for wood.');
      this.audio?.play('delete');
      return;
    }

    this.solver.resetSimulationState();
    this.debris = [];
    this.sparks = [];
    this.resultTriggered = false;
    this.failTimer = 0;
    this.screen = 'testing';
    this.audio?.play('ui_click');
    this.audio?.setEngineRunning(true);
    this.eventsBus.emit('screen-changed', this.screen);
    this.emitTelemetry();
  }

  public stopLoadTest(): void {
    this.solver.resetSimulationState();
    this.debris = [];
    this.sparks = [];
    this.resultTriggered = false;
    this.failTimer = 0;
    this.screen = 'playing';
    this.audio?.setEngineRunning(false);
    this.audio?.setFloodIntensity(0.1);
    for (const spr of this.pierSprites.values()) {
      spr.clearTint();
      spr.setAlpha(1);
    }
    this.eventsBus.emit('screen-changed', this.screen);
    this.emitTelemetry();
  }

  private updateCameraLayout(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const vw = this.scale.width;
    const vh = this.scale.height;

    const spanPx = this.currentLevel.spanUnits * GRID_SIZE;
    const desiredW = spanPx + 360;
    const desiredH = 540;

    // Reserve top & bottom HUD headroom cleanly
    const usableH = Math.max(240, vh - (vh < 460 ? 100 : 140));
    const zoom = Math.min(vw / desiredW, usableH / desiredH);
    cam.setZoom(Math.max(0.45, Math.min(1.35, zoom)));
    cam.centerOn(this.originX + spanPx * 0.5, this.deckY + 18);
  }

  private isGridValid(gx: number, gy: number): boolean {
    return (
      gx >= 0 &&
      gx <= this.currentLevel.gridCols &&
      gy >= this.currentLevel.minGy &&
      gy <= this.currentLevel.maxGy
    );
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.screen !== 'playing') {
      this.hoverGrid = null;
      return;
    }
    const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const g = this.solver.worldToGrid(worldPt.x, worldPt.y);
    this.hoverGrid = this.isGridValid(g.gx, g.gy) ? g : null;
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    this.audio?.unlock();
    if (this.screen !== 'playing') return;

    const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);

    // Right-click or Delete mode removes beams/nodes
    if (pointer.rightButtonDown() || this.activeTool === 'delete') {
      this.tryDeleteAt(worldPt.x, worldPt.y);
      return;
    }

    const g = this.solver.worldToGrid(worldPt.x, worldPt.y);
    if (!this.isGridValid(g.gx, g.gy)) return;

    this.isDragging = true;
    this.dragStartGrid = g;
    this.hoverGrid = g;
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (!this.isDragging || !this.dragStartGrid || this.screen !== 'playing') {
      this.isDragging = false;
      this.dragStartGrid = null;
      return;
    }

    const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
    const endG = this.solver.worldToGrid(worldPt.x, worldPt.y);

    if (
      this.activeTool !== 'delete' &&
      this.isGridValid(endG.gx, endG.gy) &&
      (endG.gx !== this.dragStartGrid.gx || endG.gy !== this.dragStartGrid.gy)
    ) {
      this.tryPlaceBeam(this.dragStartGrid, endG, this.activeTool);
    }

    this.isDragging = false;
    this.dragStartGrid = null;
  }

  private tryPlaceBeam(
    startG: { gx: number; gy: number },
    endG: { gx: number; gy: number },
    material: MaterialType
  ): void {
    const distUnits = Math.hypot(endG.gx - startG.gx, endG.gy - startG.gy);
    const spec = MATERIALS[material];
    if (distUnits > spec.maxLengthUnits + 0.08) {
      this.eventsBus.emit(
        'tip-update',
        `Too long for ${spec.label}! Max span is ${spec.maxLengthUnits.toFixed(1)} grid units.`
      );
      this.audio?.play('delete');
      return;
    }

    const estCost = Math.round(distUnits * spec.costPerUnit);
    if (this.solver.getBudgetUsed() + estCost > this.currentLevel.budget) {
      this.eventsBus.emit('tip-update', 'Not enough budget for that member! Try Wood or shorten span.');
      this.audio?.play('delete');
      return;
    }

    this.pushUndo();
    const nodeA = this.solver.addNodeGrid(startG.gx, startG.gy, false, false);
    const nodeB = this.solver.addNodeGrid(endG.gx, endG.gy, false, false);
    const beam = this.solver.addBeam(nodeA.id, nodeB.id, material);
    if (beam) {
      this.audio?.playPlace(material);
      if (this.showHint && this.solver.beams.length >= 6) {
        // Keep hint available via toggle
      }
      this.emitTelemetry();
    } else {
      this.undoStack.pop();
    }
  }

  private tryDeleteAt(wx: number, wy: number): void {
    // 1. Check beam hit (distance from point to segment)
    let bestBeam: TrussBeam | null = null;
    let bestDist = 20;
    for (const b of this.solver.beams) {
      const a = this.solver.getNode(b.nodeA);
      const bn = this.solver.getNode(b.nodeB);
      if (!a || !bn) continue;
      const d = this.pointToSegmentDist(wx, wy, a.x, a.y, bn.x, bn.y);
      if (d < bestDist) {
        bestDist = d;
        bestBeam = b;
      }
    }

    if (bestBeam) {
      this.pushUndo();
      this.solver.removeBeam(bestBeam.id);
      this.audio?.play('delete');
      this.emitTelemetry();
      return;
    }

    // 2. Check non-anchor node hit
    const node = this.solver.findNodeNear(wx, wy, 22);
    if (node && !node.isAnchor) {
      this.pushUndo();
      this.solver.removeNode(node.id);
      this.audio?.play('delete');
      this.emitTelemetry();
    }
  }

  private pointToSegmentDist(
    px: number,
    py: number,
    ax: number,
    ay: number,
    bx: number,
    by: number
  ): number {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-4) return Math.hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }

  public stepSimulation(dt: number): void {
    // Animate river current continuously on all screens
    const riverSpeed = this.currentLevel.riverCurrentSpeed;
    this.waterBack.tilePositionX -= riverSpeed * 0.55 * dt;
    this.waterFront.tilePositionX -= riverSpeed * 1.0 * dt;

    if (this.screen === 'testing' && !this.isPaused) {
      const res = this.solver.step(dt);

      // Handle snapped beams
      for (const ev of res.snaps) {
        this.onBeamSnap(ev);
      }

      if (res.splashedNow) {
        this.audio?.play('splash');
        this.spawnWaterSplash(this.solver.truck.x, this.solver.waterY);
        this.cameras.main.shake(220, 0.008);
      }

      if (res.pierErodedNow) {
        this.audio?.play('snap_steel');
        this.eventsBus.emit('tip-update', 'Floodwaters eroded the stone pier foundation!');
        this.cameras.main.shake(180, 0.006);
      }

      // Update flood ambience volume
      const baseWaterY = this.deckY + this.currentLevel.waterBaseGy * GRID_SIZE;
      const maxWaterY = this.deckY + this.currentLevel.waterMaxGy * GRID_SIZE;
      const floodRatio =
        baseWaterY > maxWaterY
          ? (baseWaterY - this.solver.waterY) / (baseWaterY - maxWaterY)
          : 0;
      this.audio?.setFloodIntensity(floodRatio);

      // Update pier visual tint if eroding
      for (const n of this.solver.nodes) {
        if (!n.isPier) continue;
        const spr = this.pierSprites.get(n.id);
        if (!spr) continue;
        if (n.eroded) {
          spr.setAlpha(0.35);
          spr.setTint(0x94a3b8);
        } else if (n.pierIntegrity < n.pierIntegrityMax) {
          spr.setTint(0xfca5a5);
        } else {
          spr.clearTint();
        }
      }

      // Truck exhaust puffs
      this.exhaustTimer += dt;
      if (this.exhaustTimer > 0.16 && !this.solver.truck.inWater) {
        this.exhaustTimer = 0;
        this.sparks.push({
          x: this.solver.truck.x - 10,
          y: this.solver.truck.y - 44,
          vx: -25 + Math.random() * 12,
          vy: -28 - Math.random() * 14,
          color: 0xe2e8f0,
          size: 5 + Math.random() * 3,
          life: 0.55,
          maxLife: 0.55,
        });
      }

      // Evaluate Win / Loss
      if (!this.resultTriggered) {
        const tr = this.solver.truck;
        if (tr.reachedGoal) {
          this.resultTriggered = true;
          this.audio?.setEngineRunning(false);
          if (this.solver.snappedCount === 0) {
            this.audio?.play('victory');
            this.screen = 'gameover';
            this.emitResult(true, 'Freight truck crossed safely with zero snapped members!');
          } else {
            this.screen = 'gameover';
            this.emitResult(
              false,
              `${this.solver.snappedCount} beam(s) snapped during the crossing! Reinforce red/blue hot spots.`
            );
          }
        } else if (tr.inWater || tr.y > this.deckY + 260) {
          this.failTimer += dt;
          if (this.failTimer >= 1.1) {
            this.resultTriggered = true;
            this.audio?.setEngineRunning(false);
            this.screen = 'gameover';
            this.emitResult(
              false,
              this.solver.snappedCount > 0
                ? 'Structural failure! A beam buckled under load — check red compression & blue tension zones.'
                : 'The freight truck plunged into the gorge! Connect a continuous roadway deck.'
            );
          }
        } else if (this.solver.simTime > 16) {
          this.resultTriggered = true;
          this.audio?.setEngineRunning(false);
          this.screen = 'gameover';
          this.emitResult(false, 'Truck stalled on the bridge! Flatten the roadway slope.');
        }
      }

      this.emitTelemetry();
    }

    this.updateFX(dt);
    this.renderDynamicFrame();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 1 / 20);
    this.stepSimulation(dt);
  }

  private onBeamSnap(ev: SnapEvent): void {
    this.audio?.playSnap(ev.material);
    this.cameras.main.shake(140, 0.005);

    const spec = MATERIALS[ev.material];
    const angle = Math.atan2(ev.by - ev.ay, ev.bx - ev.ax);
    const halfLen = Math.hypot(ev.bx - ev.ax, ev.by - ev.ay) * 0.45;
    const color = ev.mode === 'tension' ? 0x38bdf8 : 0xf43f5e;

    // Two broken beam halves tumbling down
    for (const dir of [-1, 1]) {
      this.debris.push({
        x: ev.x + Math.cos(angle) * halfLen * 0.4 * dir,
        y: ev.y + Math.sin(angle) * halfLen * 0.4 * dir,
        vx: dir * (40 + Math.random() * 55),
        vy: -50 - Math.random() * 60,
        angle,
        vAngle: dir * (2.5 + Math.random() * 4),
        length: halfLen,
        color: spec.baseColor,
        thickness: spec.thickness * 0.85,
        life: 2.2,
      });
    }

    // Sparks / wood splinters
    const sparkColor = ev.material === 'wood' ? 0xf5b963 : 0xfef08a;
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 140;
      this.sparks.push({
        x: ev.x,
        y: ev.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 50,
        color: i % 3 === 0 ? color : sparkColor,
        size: 3 + Math.random() * 3,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  private spawnWaterSplash(x: number, y: number): void {
    for (let i = 0; i < 24; i++) {
      const a = -Math.PI * (0.15 + Math.random() * 0.7);
      const spd = 90 + Math.random() * 180;
      this.sparks.push({
        x: x + (Math.random() - 0.5) * 40,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        color: i % 2 === 0 ? 0xe0f2fe : 0x38bdf8,
        size: 4 + Math.random() * 5,
        life: 0.7 + Math.random() * 0.4,
        maxLife: 1.1,
      });
    }
  }

  private updateFX(dt: number): void {
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.vy += 460 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.angle += d.vAngle * dt;
      d.life -= dt;
      if (d.life <= 0) this.debris.splice(i, 1);
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.vy += 320 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.sparks.splice(i, 1);
    }
  }

  private emitResult(won: boolean, reason: string): void {
    const cost = this.solver.getBudgetUsed();
    const weight = this.solver.getWeightUsedKg();
    const underWeight = weight <= this.currentLevel.weightLimitKg;
    const underBudget85 = cost <= this.currentLevel.budget * 0.88;
    const stars = won ? 1 + (underWeight ? 1 : 0) + (underBudget85 ? 1 : 0) : 0;
    const bonus = won ? (underWeight ? 250 : 0) + Math.max(0, this.currentLevel.budget - cost) : 0;

    this.eventsBus.emit('screen-changed', this.screen);
    this.eventsBus.emit('test-result', {
      won,
      reason,
      stars,
      cost,
      budget: this.currentLevel.budget,
      weight,
      weightLimit: this.currentLevel.weightLimitKg,
      underWeight,
      peakStress: Math.round(this.solver.peakStress * 100),
      bonus,
      levelIndex: this.currentLevelIndex,
      hasNext: this.currentLevelIndex < LEVELS.length - 1,
    });
  }

  private emitTelemetry(): void {
    this.eventsBus.emit('telemetry', {
      screen: this.screen,
      budgetUsed: this.solver.getBudgetUsed(),
      budgetMax: this.currentLevel.budget,
      weightUsed: this.solver.getWeightUsedKg(),
      weightLimit: this.currentLevel.weightLimitKg,
      peakStress: Math.round(this.solver.peakStress * 100),
      snappedCount: this.solver.snappedCount,
      canUndo: this.undoStack.length > 0,
      beamCount: this.solver.beams.length,
    });
  }

  private drawApproachRoadsAndFlag(): void {
    const spanPx = this.currentLevel.spanUnits * GRID_SIZE;
    const rightStart = this.originX + spanPx;

    // Finish checkered flag on right cliff
    const fg = this.flagGraphics;
    fg.clear();
    const fx = rightStart + 72;
    const fy = this.deckY - 6;
    fg.lineStyle(3, 0x1e293b, 1);
    fg.lineBetween(fx, fy, fx, fy - 54);
    fg.fillStyle(0x10b981, 1);
    fg.fillTriangle(fx, fy - 54, fx + 34, fy - 42, fx, fy - 30);
    fg.lineStyle(1.5, 0xffffff, 0.9);
    fg.strokeTriangle(fx, fy - 54, fx + 34, fy - 42, fx, fy - 30);
  }

  private drawBlueprintGrid(): void {
    const g = this.gridGraphics;
    g.clear();

    const cols = this.currentLevel.gridCols;
    const minGy = this.currentLevel.minGy;
    const maxGy = this.currentLevel.maxGy;

    const x0 = this.originX;
    const x1 = this.originX + cols * GRID_SIZE;
    const y0 = this.deckY + minGy * GRID_SIZE;
    const y1 = this.deckY + maxGy * GRID_SIZE;

    // Subtle blueprint tint sheet over buildable gorge area
    g.fillStyle(0x0c2d48, 0.13);
    g.fillRect(x0, y0, x1 - x0, y1 - y0);

    // Grid lines
    g.lineStyle(1, 0x0ea5e9, 0.22);
    for (let gx = 0; gx <= cols; gx++) {
      const wx = this.originX + gx * GRID_SIZE;
      g.lineBetween(wx, y0, wx, y1);
    }
    for (let gy = minGy; gy <= maxGy; gy++) {
      const wy = this.deckY + gy * GRID_SIZE;
      g.lineBetween(x0, wy, x1, wy);
    }

    // Highlight roadway deck elevation line
    g.lineStyle(2, 0xfbbf24, 0.35);
    g.lineBetween(x0, this.deckY, x1, this.deckY);

    // Grid snap dots
    g.fillStyle(0xe0f2fe, 0.55);
    for (let gx = 0; gx <= cols; gx++) {
      for (let gy = minGy; gy <= maxGy; gy++) {
        g.fillCircle(this.originX + gx * GRID_SIZE, this.deckY + gy * GRID_SIZE, 2.5);
      }
    }
  }

  private renderDynamicFrame(): void {
    // 1. Water elevation & alpha
    const wy = this.solver.waterY;
    this.waterBack.setPosition(this.worldW * 0.5, wy - 4);
    this.waterFront.setPosition(this.worldW * 0.5, wy + 8);
    this.waterDepthRect.setPosition(this.worldW * 0.5, wy + 72);

    // Fade grid softly during live test so stress heatmap pops
    this.gridGraphics.setAlpha(this.screen === 'playing' ? 1 : 0.22);

    // 2. Hint blueprint ghost (only in Build Mode when toggled on)
    this.hintGraphics.clear();
    if (this.screen === 'playing' && this.showHint) {
      for (const e of this.currentLevel.hintEdges) {
        const a = this.solver.gridToWorld(e.ax, e.ay);
        const b = this.solver.gridToWorld(e.bx, e.by);
        const col = e.material === 'road' ? 0xf8fafc : e.material === 'steel' ? 0x93c5fd : 0xfde68a;
        this.drawDashedLine(this.hintGraphics, a.x, a.y, b.x, b.y, col, 0.42, 3);
      }
    }

    // 3. Draw all intact bridge beams with live tension (Blue) / compression (Crimson) heatmap
    const bg = this.bridgeGraphics;
    bg.clear();

    for (const b of this.solver.beams) {
      if (b.broken) continue;
      const a = this.solver.getNode(b.nodeA);
      const bn = this.solver.getNode(b.nodeB);
      if (!a || !bn) continue;

      const spec = MATERIALS[b.material];
      const absStress = Math.min(1.2, Math.abs(b.stress));
      const isTesting = this.screen === 'testing' || this.screen === 'gameover';

      // Glow aura during live load test when stress > 30%
      if (isTesting && absStress > 0.25) {
        const glowColor = b.stress >= 0 ? 0x38bdf8 : 0xf43f5e;
        const glowAlpha = Math.min(0.68, (absStress - 0.2) * 0.78);
        bg.lineStyle(spec.thickness + 10, glowColor, glowAlpha);
        bg.lineBetween(a.x, a.y, bn.x, bn.y);
      }

      // Compute beam stroke color (blend from material base toward electric blue or crimson)
      let strokeColor = spec.baseColor;
      if (isTesting && absStress > 0.08) {
        const target = b.stress >= 0 ? 0x2563eb : 0xdc2626;
        const brightTarget = b.stress >= 0 ? 0x38bdf8 : 0xff2a2a;
        const t = Math.min(1, absStress * 1.15);
        strokeColor = this.lerpColor(spec.baseColor, absStress > 0.65 ? brightTarget : target, t);
      }

      // Dark architectural ink outline
      bg.lineStyle(spec.thickness + 3, 0x0f172a, 0.92);
      bg.lineBetween(a.x, a.y, bn.x, bn.y);

      // Core beam body
      bg.lineStyle(spec.thickness, strokeColor, 1);
      bg.lineBetween(a.x, a.y, bn.x, bn.y);

      // Subtle material detail line
      if (b.material === 'road') {
        bg.lineStyle(2, 0xfef08a, isTesting && absStress > 0.5 ? 0.35 : 0.7);
        bg.lineBetween(a.x, a.y - 2, bn.x, bn.y - 2);
      } else if (b.material === 'steel') {
        bg.lineStyle(2, spec.highlightColor, isTesting && absStress > 0.4 ? 0.25 : 0.5);
        bg.lineBetween(a.x, a.y, bn.x, bn.y);
      }
    }

    // 4. Draw structural joint nodes (pins, anchors, piers)
    for (const n of this.solver.nodes) {
      if (n.isAnchor) {
        // Anchor gusset plate
        const fill = n.eroded ? 0x64748b : n.isPier ? 0xf59e0b : 0xef4444;
        bg.fillStyle(0x0f172a, 1);
        bg.fillCircle(n.x, n.y, 10);
        bg.fillStyle(fill, 1);
        bg.fillCircle(n.x, n.y, 7);
        bg.fillStyle(0xffffff, 0.85);
        bg.fillCircle(n.x, n.y, 2.5);

        // Pier erosion bar when floodwater damages pier
        if (n.isPier && !n.eroded && n.pierIntegrity < n.pierIntegrityMax) {
          const pct = n.pierIntegrity / n.pierIntegrityMax;
          bg.fillStyle(0x0f172a, 0.85);
          bg.fillRect(n.x - 24, n.y + 14, 48, 7);
          bg.fillStyle(pct > 0.4 ? 0xf59e0b : 0xef4444, 1);
          bg.fillRect(n.x - 23, n.y + 15, 46 * pct, 5);
        }
      } else {
        bg.fillStyle(0x0f172a, 1);
        bg.fillCircle(n.x, n.y, 7);
        bg.fillStyle(0xf8fafc, 1);
        bg.fillCircle(n.x, n.y, 4.5);
      }
    }

    // 5. Drafting preview line & hover cursor
    const pg = this.previewGraphics;
    pg.clear();
    if (this.screen === 'playing' && this.hoverGrid) {
      const hp = this.solver.gridToWorld(this.hoverGrid.gx, this.hoverGrid.gy);
      const cursorCol = this.activeTool === 'delete' ? 0xef4444 : 0xfbbf24;
      pg.lineStyle(2.5, cursorCol, 0.95);
      pg.strokeCircle(hp.x, hp.y, 11);

      if (this.isDragging && this.dragStartGrid && this.activeTool !== 'delete') {
        const sp = this.solver.gridToWorld(this.dragStartGrid.gx, this.dragStartGrid.gy);
        const distUnits = Math.hypot(
          this.hoverGrid.gx - this.dragStartGrid.gx,
          this.hoverGrid.gy - this.dragStartGrid.gy
        );
        const spec = MATERIALS[this.activeTool];
        const estCost = Math.round(distUnits * spec.costPerUnit);
        const valid =
          distUnits > 0.1 &&
          distUnits <= spec.maxLengthUnits + 0.08 &&
          this.solver.getBudgetUsed() + estCost <= this.currentLevel.budget;

        const previewCol = valid ? 0x34d399 : 0xef4444;
        pg.lineStyle(spec.thickness, previewCol, 0.72);
        pg.lineBetween(sp.x, sp.y, hp.x, hp.y);
        pg.fillStyle(previewCol, 1);
        pg.fillCircle(sp.x, sp.y, 6);
        pg.fillCircle(hp.x, hp.y, 6);
      }
    }

    // 6. Position truck sprite
    const tr = this.solver.truck;
    this.truckSprite.setPosition(tr.x, tr.y + tr.suspensionOffset);
    this.truckSprite.setRotation(tr.angle);

    // 7. Draw debris & spark particles
    const fg = this.fxGraphics;
    fg.clear();
    for (const d of this.debris) {
      const alpha = Math.min(1, d.life);
      const dx = Math.cos(d.angle) * d.length * 0.5;
      const dy = Math.sin(d.angle) * d.length * 0.5;
      fg.lineStyle(d.thickness + 2, 0x0f172a, alpha);
      fg.lineBetween(d.x - dx, d.y - dy, d.x + dx, d.y + dy);
      fg.lineStyle(d.thickness, d.color, alpha);
      fg.lineBetween(d.x - dx, d.y - dy, d.x + dx, d.y + dy);
    }
    for (const p of this.sparks) {
      const alpha = Math.max(0, p.life / p.maxLife);
      fg.fillStyle(p.color, alpha);
      fg.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
    }
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    ax: number,
    ay: number,
    bx: number,
    by: number,
    color: number,
    alpha: number,
    width: number
  ): void {
    const dist = Math.hypot(bx - ax, by - ay);
    const dash = 10;
    const gap = 7;
    const steps = Math.max(1, Math.floor(dist / (dash + gap)));
    const dx = (bx - ax) / dist;
    const dy = (by - ay) / dist;
    g.lineStyle(width, color, alpha);
    for (let i = 0; i <= steps; i++) {
      const start = i * (dash + gap);
      const end = Math.min(dist, start + dash);
      if (end <= start) break;
      g.lineBetween(ax + dx * start, ay + dy * start, ax + dx * end, ay + dy * end);
    }
  }

  private lerpColor(c1: number, c2: number, t: number): number {
    const r1 = (c1 >> 16) & 0xff;
    const g1 = (c1 >> 8) & 0xff;
    const b1 = c1 & 0xff;
    const r2 = (c2 >> 16) & 0xff;
    const g2 = (c2 >> 8) & 0xff;
    const b2 = c2 & 0xff;
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    return (r << 16) | (g << 8) | b;
  }
}
