import Phaser from 'phaser';
import {
  calculateBudgetSpent,
  createLevelSlots,
  DIFFUSER_ANGLE_LABELS,
  DIFFUSER_ANGLES_RAD,
  getUpgradeBonuses,
  runAcousticSimulation,
} from '../acoustics';
import { audio } from '../audio';
import {
  bandColorHex,
  dbToCssColor,
  dbToHeatmapColor,
  formatTime,
  isoToScreen,
  screenToIso,
  type IsoConfig,
} from '../iso';
import { LEVELS, MATERIALS, METRONOME_UPGRADES, PLACEABLE_MATERIALS } from '../levels';
import { persistSaveData, registerAutoSave, totalMetronomes } from '../platform';
import type {
  AcousticSimResult,
  FreqBand,
  LevelDef,
  MaterialId,
  SaveData,
  WallSlotState,
} from '../types';

export class StudioScene extends Phaser.Scene {
  private level!: LevelDef;
  private slots: WallSlotState[] = [];
  private simResult!: AcousticSimResult;
  private selectedMaterial: MaterialId = 'foam';
  private hoveredSlotId: string | null = null;
  private lastEditedSlotId: string | null = null;
  private inspectDb: number | null = null;
  private showHeatmap = true;

  // Timers & state
  private timeLeft = 120;
  private animTime = 0;
  private testRunning = false;
  private testProgress = 0;
  private modalOpen = false;
  private prevActiveResonances = 0;
  private toastMessage = '';
  private toastTimer = 0;
  private isPaused = false;
  private unsubscribeAutoSave?: () => void;
  private resizeHandler?: () => void;

  // Layers & display objects
  private bgImage!: Phaser.GameObjects.Image;
  private floorGraphics!: Phaser.GameObjects.Graphics;
  private heatmapGraphics!: Phaser.GameObjects.Graphics;
  private wallGraphics!: Phaser.GameObjects.Graphics;
  private rayGraphics!: Phaser.GameObjects.Graphics;
  private shimmerGraphics!: Phaser.GameObjects.Graphics;
  private roomLabelGroup!: Phaser.GameObjects.Container;
  private propContainer!: Phaser.GameObjects.Container;
  private hudContainer!: Phaser.GameObjects.Container;
  private modalContainer!: Phaser.GameObjects.Container;

  // Live HUD references updated every frame / sim
  private timerText?: Phaser.GameObjects.Text;
  private budgetText?: Phaser.GameObjects.Text;
  private dbValueText?: Phaser.GameObjects.Text;
  private inspectText?: Phaser.GameObjects.Text;
  private meterFillGraphics?: Phaser.GameObjects.Graphics;
  private toastBg?: Phaser.GameObjects.Rectangle;
  private toastText?: Phaser.GameObjects.Text;
  private resonanceBadgeText?: Phaser.GameObjects.Text;
  private resonanceBadgeBg?: Phaser.GameObjects.Rectangle;

  // Prop sprites for subtle pulse during sound test
  private sourceSprites: Phaser.GameObjects.Image[] = [];
  private architectSprite?: Phaser.GameObjects.Image;

  constructor() {
    super({ key: 'StudioScene' });
  }

  init(data?: { levelId?: number }): void {
    const reqId = data?.levelId ?? 1;
    this.level = LEVELS.find((l) => l.id === reqId) ?? LEVELS[0];
    this.slots = createLevelSlots(this.level);
    this.selectedMaterial = this.level.id === 2 ? 'drywall' : 'foam';
    this.hoveredSlotId = null;
    this.lastEditedSlotId = null;
    this.inspectDb = null;
    this.showHeatmap = true;
    this.timeLeft = this.level.timeLimitSec;
    this.animTime = 0;
    this.testRunning = false;
    this.testProgress = 0;
    this.modalOpen = false;
    this.toastMessage = '';
    this.toastTimer = 0;
    this.isPaused = false;
  }

  create(): void {
    const save = this.registry.get('saveData') as SaveData;
    audio.attach(this, save.muted);

    // Auto-save registration
    this.unsubscribeAutoSave = registerAutoSave(() => this.registry.get('saveData') as SaveData);

    // Layer stack (back to front)
    this.bgImage = this.add.image(0, 0, 'studio_bg').setOrigin(0.5);
    this.floorGraphics = this.add.graphics();
    this.heatmapGraphics = this.add.graphics();
    this.roomLabelGroup = this.add.container(0, 0);
    this.wallGraphics = this.add.graphics();
    this.propContainer = this.add.container(0, 0);
    this.rayGraphics = this.add.graphics();
    this.shimmerGraphics = this.add.graphics();
    this.hudContainer = this.add.container(0, 0);
    this.modalContainer = this.add.container(0, 0);

    // Run initial acoustic simulation
    this.recomputeAcoustics(false);
    this.prevActiveResonances = this.simResult.activeResonanceCount;

    // Build responsive layout & HUD
    this.buildLayout();

    // Pointer interaction on the isometric room
    this.input.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (this.modalOpen) return;
      this.handlePointerMove(ptr.x, ptr.y);
    });

    this.input.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      audio.unlockAndStartBgm();
      if (this.modalOpen || this.testRunning) return;
      // Ignore clicks in top or bottom HUD bars
      const h = this.scale.height;
      const compact = this.scale.width < 900 || h < 500;
      if (ptr.y < (compact ? 48 : 58) || ptr.y > h - (compact ? 78 : 96)) return;
      this.handleWorldClick(ptr.x, ptr.y, ptr.rightButtonDown());
    });

    // Disable browser context menu on right-click clear
    this.input.mouse?.disableContextMenu();

    // Keyboard controls
    this.input.keyboard?.on('keydown-R', () => {
      if (!this.modalOpen && !this.testRunning) this.rotateActiveDiffuser();
    });
    this.input.keyboard?.on('keydown-ONE', () => this.selectMaterial('foam'));
    this.input.keyboard?.on('keydown-TWO', () => this.selectMaterial('drywall'));
    this.input.keyboard?.on('keydown-THREE', () => this.selectMaterial('airgap'));
    this.input.keyboard?.on('keydown-FOUR', () => this.selectMaterial('diffuser'));
    this.input.keyboard?.on('keydown-FIVE', () => this.selectMaterial('tile'));
    this.input.keyboard?.on('keydown-H', () => this.toggleHeatmap());
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (!this.modalOpen && !this.testRunning) this.startSoundTest();
    });
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (!this.modalOpen && !this.testRunning) this.startSoundTest();
    });

    // Resize listener
    this.resizeHandler = () => {
      if (this.scene.isActive()) {
        this.buildLayout();
      }
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
      if (this.unsubscribeAutoSave) this.unsubscribeAutoSave();
    });

    // Bind window.game handle
    this.syncWindowGameHandle();
    if (window.game) {
      window.game.runTest = () => this.startSoundTest();
      window.game.selectLevel = (id: number) => this.scene.restart({ levelId: id });
    }

    // Show brief level briefing toast
    this.showToast(this.level.briefing, 5.2);
  }

  private getEffectiveBudget(): number {
    const save = this.registry.get('saveData') as SaveData;
    const bonuses = getUpgradeBonuses(totalMetronomes(save));
    return this.level.budget + bonuses.extraBudget;
  }

  private getBudgetRemaining(): number {
    return this.getEffectiveBudget() - calculateBudgetSpent(this.slots);
  }

  private getIsoConfig(): IsoConfig {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 900 || h < 500;
    const meterReserve = compact ? 168 : 226;
    const availW = Math.max(320, w - meterReserve - 24);
    const availH = Math.max(200, h - (compact ? 136 : 168));

    const halfW = Math.max(24, Math.min(availW / 12.2, availH / 6.5, 55));
    const halfH = halfW * 0.5;
    const centerX = (w - meterReserve) * 0.5 + 14;
    const originX = centerX - 6.5 * halfW;
    const originY = (compact ? 56 : 70) + availH * 0.46;
    return {
      originX,
      originY,
      halfW,
      halfH,
      wallH: halfH * 2.45,
    };
  }

  private recomputeAcoustics(checkResonanceToast: boolean): void {
    const save = this.registry.get('saveData') as SaveData;
    const bonuses = getUpgradeBonuses(totalMetronomes(save));
    this.simResult = runAcousticSimulation(this.level, this.slots, bonuses);

    if (checkResonanceToast && this.simResult.activeResonanceCount < this.prevActiveResonances) {
      audio.play('sfx_resonance_clear', 0.65);
      this.showToast('RESONANCE TRAP CLEARED! Standing wave dispersed.', 3.4);
    }
    this.prevActiveResonances = this.simResult.activeResonanceCount;
    this.syncWindowGameHandle();
  }

  private syncWindowGameHandle(): void {
    if (!window.game) return;
    const save = this.registry.get('saveData') as SaveData;
    const archPos = this.architectSprite
      ? { x: Math.round(this.architectSprite.x), y: Math.round(this.architectSprite.y) }
      : { x: 0, y: 0 };
    window.game.state.screen = this.modalOpen && this.timeLeft <= 0 ? 'gameover' : 'playing';
    window.game.state.level = this.level.id;
    window.game.state.libraryDb = this.simResult.libraryDb;
    window.game.state.targetDb = this.level.targetDb;
    window.game.state.budgetLeft = this.getBudgetRemaining();
    window.game.state.timeLeft = Math.ceil(this.timeLeft);
    window.game.state.activeResonances = this.simResult.activeResonanceCount;
    window.game.state.metronomes = totalMetronomes(save);
    window.game.state.score = Math.max(0, Math.round((70 - this.simResult.libraryDb) * 20));
    window.game.state.lives = 1;
    window.game.state.player = archPos;
  }

  private buildLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Cover background
    this.bgImage.setPosition(w * 0.5, h * 0.5);
    const bgScale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
    this.bgImage.setScale(bgScale);

    this.drawFloorAndHeatmap();
    this.buildPropsAndLabels();
    this.drawWalls();
    this.buildHud();
    this.updateLiveHudValues();
  }

  private drawFloorAndHeatmap(): void {
    const cfg = this.getIsoConfig();
    const fg = this.floorGraphics;
    const hg = this.heatmapGraphics;
    fg.clear();
    hg.clear();

    const sCols = this.level.studioCols;
    const sRows = this.level.studioRows;
    const totalU = sCols + this.level.libraryCols;

    // Outer architectural slab drop-base for crisp 2.5D isometric cross-section depth
    const slabDepth = Math.round(cfg.halfH * 0.65);
    const cSW = isoToScreen(0, 0, 0, cfg);
    const cSE = isoToScreen(totalU, 0, 0, cfg);
    const cNE = isoToScreen(totalU, sRows, 0, cfg);
    fg.fillStyle(0x16212b, 1);
    fg.fillPoints(
      [
        cSW,
        cSE,
        new Phaser.Math.Vector2(cSE.x, cSE.y + slabDepth),
        new Phaser.Math.Vector2(cSW.x, cSW.y + slabDepth),
      ],
      true
    );
    fg.fillStyle(0x101922, 1);
    fg.fillPoints(
      [
        cSE,
        cNE,
        new Phaser.Math.Vector2(cNE.x, cNE.y + slabDepth),
        new Phaser.Math.Vector2(cSE.x, cSE.y + slabDepth),
      ],
      true
    );

    // Draw floor tiles + optional translucent dB heatmap
    for (let u = 0; u < totalU; u++) {
      for (let v = 0; v < sRows; v++) {
        const p0 = isoToScreen(u, v, 0, cfg);
        const p1 = isoToScreen(u + 1, v, 0, cfg);
        const p2 = isoToScreen(u + 1, v + 1, 0, cfg);
        const p3 = isoToScreen(u, v + 1, 0, cfg);

        const isStudio = u < sCols;
        const baseColor = isStudio
          ? (u + v) % 2 === 0
            ? 0x523c2c
            : 0x483426
          : (u + v) % 2 === 0
            ? 0x203745
            : 0x1b2f3c;

        fg.fillStyle(baseColor, 0.96);
        fg.fillPoints([p0, p1, p2, p3], true);
        fg.lineStyle(1, isStudio ? 0x2c1f16 : 0x101e27, 0.55);
        fg.strokePoints([p0, p1, p2, p3], true);

        if (this.showHeatmap) {
          const db = this.simResult.heatmap[u]?.[v] ?? 20;
          const heatColor = dbToHeatmapColor(db);
          const alpha = isStudio ? 0.34 : 0.42;
          hg.fillStyle(heatColor, alpha);
          hg.fillPoints([p0, p1, p2, p3], true);
        }
      }
    }

    // Highlight shared boundary floor line
    const sh0 = isoToScreen(sCols, 0, 0, cfg);
    const sh1 = isoToScreen(sCols, sRows, 0, cfg);
    fg.lineStyle(3, 0x52e0d4, 0.6);
    fg.lineBetween(sh0.x, sh0.y, sh1.x, sh1.y);
  }

  private buildPropsAndLabels(): void {
    const cfg = this.getIsoConfig();
    this.propContainer.removeAll(true);
    this.roomLabelGroup.removeAll(true);
    this.sourceSprites = [];

    const spriteScale = cfg.halfW / 128;

    // Room labels
    const studioLblPos = isoToScreen(2.2, -0.55, 0, cfg);
    const libLblPos = isoToScreen(6.5, -0.55, 0, cfg);
    const sharedLblPos = isoToScreen(5.0, 5.25, cfg.wallH * 0.9, cfg);

    const studioLbl = this.add
      .text(studioLblPos.x, studioLblPos.y + 8, 'REHEARSAL STUDIO', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '12px',
        color: '#f2cba0',
        backgroundColor: '#141d26cc',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    const libLbl = this.add
      .text(libLblPos.x, libLblPos.y + 8, 'QUIET LIBRARY (<35 dB)', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '12px',
        color: '#6ff2e4',
        backgroundColor: '#141d26cc',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    const sharedLbl = this.add
      .text(sharedLblPos.x, sharedLblPos.y - 8, 'SHARED WALL', {
        fontFamily: 'Space Mono, monospace',
        fontSize: '10px',
        color: '#8de2ff',
        backgroundColor: '#101922cc',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5);

    this.roomLabelGroup.add([studioLbl, libLbl, sharedLbl]);

    // Collect props and sort by isometric depth (u - v ascending = back-to-front)
    interface PropItem {
      depth: number;
      sprite: Phaser.GameObjects.Image;
      badge?: Phaser.GameObjects.Text;
    }
    const items: PropItem[] = [];

    // Instruments (sound sources)
    for (const src of this.level.sources) {
      const pos = isoToScreen(src.u, src.v, 0, cfg);
      const sp = this.add.image(pos.x, pos.y, src.spriteKey).setOrigin(0.5, 0.85);
      // Flip guitar amp, bass stack, vocal mic to face SE toward shared wall
      if (src.spriteKey !== 'drum_kit') {
        sp.setFlipX(true);
      }
      const scaleMul = src.spriteKey === 'drum_kit' ? 1.05 : 0.86;
      sp.setScale(spriteScale * scaleMul);
      this.sourceSprites.push(sp);

      // Tiny frequency indicator pill beneath instrument
      const dominant: FreqBand =
        src.bands.low >= src.bands.mid && src.bands.low >= src.bands.high
          ? 'low'
          : src.bands.mid >= src.bands.high
            ? 'mid'
            : 'high';
      const badgeColor = dominant === 'low' ? '#ff7ce6' : dominant === 'mid' ? '#ffc266' : '#6cf7ff';
      const badge = this.add
        .text(pos.x, pos.y + 4, `${dominant.toUpperCase()}`, {
          fontFamily: 'Space Mono, monospace',
          fontSize: '9px',
          color: badgeColor,
          backgroundColor: '#0e161ecc',
          padding: { x: 4, y: 1 },
        })
        .setOrigin(0.5, 0);

      items.push({ depth: src.u - src.v, sprite: sp, badge });
    }

    // Library furniture (bookshelves)
    const shelf1Pos = isoToScreen(7.45, 4.15, 0, cfg);
    const shelf1 = this.add
      .image(shelf1Pos.x, shelf1Pos.y, 'library_shelf')
      .setOrigin(0.5, 0.86)
      .setScale(spriteScale * 1.02);
    items.push({ depth: 7.45 - 4.15, sprite: shelf1 });

    const shelf2Pos = isoToScreen(7.45, 1.35, 0, cfg);
    const shelf2 = this.add
      .image(shelf2Pos.x, shelf2Pos.y, 'library_shelf')
      .setOrigin(0.5, 0.86)
      .setScale(spriteScale * 1.02);
    items.push({ depth: 7.45 - 1.35, sprite: shelf2 });

    // Acoustic Architect with handheld dB meter in the Library
    const archPos = isoToScreen(6.25, 2.55, 0, cfg);
    const arch = this.add
      .image(archPos.x, archPos.y, 'architect')
      .setOrigin(0.5, 0.88)
      .setScale(spriteScale * 1.02);
    this.architectSprite = arch;
    items.push({ depth: 6.25 - 2.55, sprite: arch });

    items.sort((a, b) => a.depth - b.depth);
    for (const it of items) {
      this.propContainer.add(it.sprite);
      if (it.badge) this.propContainer.add(it.badge);
    }
  }

  private drawWalls(): void {
    const cfg = this.getIsoConfig();
    const g = this.wallGraphics;
    g.clear();

    // Draw order: backLeft & backRight first, then shared wall, then frontLeft cutaway
    const order: WallSlotState[] = [
      ...this.slots.filter((s) => s.side === 'backLeft'),
      ...this.slots.filter((s) => s.side === 'backRight'),
      ...this.slots.filter((s) => s.side === 'shared'),
      ...this.slots.filter((s) => s.side === 'frontLeft'),
    ];

    for (const slot of order) {
      const mat = MATERIALS[slot.material];
      const isHovered = slot.id === this.hoveredSlotId;
      const isFront = slot.side === 'frontLeft';
      const isShared = slot.side === 'shared';
      const hMul = isFront ? 0.34 : isShared ? 0.72 : 0.96;
      const wh = cfg.wallH * hMul;

      const b1 = isoToScreen(slot.u1, slot.v1, 0, cfg);
      const b2 = isoToScreen(slot.u2, slot.v2, 0, cfg);
      const t2 = isoToScreen(slot.u2, slot.v2, wh, cfg);
      const t1 = isoToScreen(slot.u1, slot.v1, wh, cfg);

      // Base panel fill
      const fillAlpha = slot.material === 'airgap' ? 0.58 : isFront ? 0.88 : 0.94;
      g.fillStyle(mat.color, fillAlpha);
      g.fillPoints([b1, b2, t2, t1], true);

      // Material-specific architectural pattern
      if (slot.material === 'foam') {
        // Pyramid acoustic foam ridge lines
        g.lineStyle(1.5, mat.accentColor, 0.75);
        for (let k = 1; k <= 3; k++) {
          const frac = k / 4;
          const m1 = { x: b1.x + (b2.x - b1.x) * frac, y: b1.y + (b2.y - b1.y) * frac };
          const m2 = { x: t1.x + (t2.x - t1.x) * frac, y: t1.y + (t2.y - t1.y) * frac };
          g.lineBetween(m1.x, m1.y, m2.x, m2.y);
        }
        const midL = { x: (b1.x + t1.x) * 0.5, y: (b1.y + t1.y) * 0.5 };
        const midR = { x: (b2.x + t2.x) * 0.5, y: (b2.y + t2.y) * 0.5 };
        g.lineBetween(midL.x, midL.y, midR.x, midR.y);
      } else if (slot.material === 'drywall') {
        // Thick double-mass top cap & seam
        g.lineStyle(3, mat.accentColor, 0.9);
        g.lineBetween(t1.x, t1.y, t2.x, t2.y);
        const q1 = { x: b1.x + (t1.x - b1.x) * 0.22, y: b1.y + (t1.y - b1.y) * 0.22 };
        const q2 = { x: b2.x + (t2.x - b2.x) * 0.22, y: b2.y + (t2.y - b2.y) * 0.22 };
        g.lineStyle(1.5, 0x6b3a1b, 0.8);
        g.lineBetween(q1.x, q1.y, q2.x, q2.y);
      } else if (slot.material === 'airgap') {
        // Decoupled double-pane glass frame with air-gap diagonal sheen
        g.lineStyle(2.5, mat.accentColor, 0.95);
        g.strokePoints([b1, b2, t2, t1], true);
        g.lineStyle(1.5, 0xd8f8ff, 0.7);
        g.lineBetween(
          b1.x + (b2.x - b1.x) * 0.25,
          b1.y + (b2.y - b1.y) * 0.25 - wh * 0.15,
          b1.x + (b2.x - b1.x) * 0.72,
          b1.y + (b2.y - b1.y) * 0.72 - wh * 0.85
        );
      } else if (slot.material === 'diffuser') {
        // Cedar slats + crisp directional bounce arrow showing diffuser tilt
        g.lineStyle(2, 0x6b4410, 0.75);
        for (let k = 1; k <= 2; k++) {
          const frac = k / 3;
          g.lineBetween(
            b1.x + (b2.x - b1.x) * frac,
            b1.y + (b2.y - b1.y) * frac,
            t1.x + (t2.x - t1.x) * frac,
            t1.y + (t2.y - t1.y) * frac
          );
        }

        // Draw reflection direction arrow on the floor pointing along tilted normal
        const midU = (slot.u1 + slot.u2) * 0.5;
        const midV = (slot.v1 + slot.v2) * 0.5;
        const tilt = DIFFUSER_ANGLES_RAD[slot.angleIndex % DIFFUSER_ANGLES_RAD.length];
        const c = Math.cos(tilt);
        const s = Math.sin(tilt);
        const dnx = slot.nx * c - slot.ny * s;
        const dny = slot.nx * s + slot.ny * c;

        const aStart = isoToScreen(midU, midV, wh * 0.45, cfg);
        const aEnd = isoToScreen(midU + dnx * 0.65, midV + dny * 0.65, wh * 0.45, cfg);
        g.lineStyle(3, 0xffe484, 1);
        g.lineBetween(aStart.x, aStart.y, aEnd.x, aEnd.y);
        g.fillStyle(0xffe484, 1);
        g.fillCircle(aEnd.x, aEnd.y, 4);
      }

      // Outline & hover highlight
      const borderColor = isHovered
        ? 0xffffff
        : isShared
          ? 0x7ef5ea
          : 0x16202a;
      g.lineStyle(isHovered ? 3 : isShared ? 2 : 1.5, borderColor, isHovered ? 1 : 0.9);
      g.strokePoints([b1, b2, t2, t1], true);

      // Subtle interactive slot dot on shared/untreated walls so players immediately see clickable segments
      if (slot.material === 'tile' && !slot.locked) {
        const mid = {
          x: (b1.x + b2.x + t1.x + t2.x) * 0.25,
          y: (b1.y + b2.y + t1.y + t2.y) * 0.25,
        };
        g.fillStyle(isHovered ? 0xffffff : 0x9cb9cc, isHovered ? 0.95 : 0.45);
        g.fillCircle(mid.x, mid.y, isHovered ? 4 : 2.5);
      }
    }
  }

  private findWallSlotAt(x: number, y: number): WallSlotState | null {
    const cfg = this.getIsoConfig();
    let best: WallSlotState | null = null;
    let bestDist = Infinity;

    for (const slot of this.slots) {
      const hMul = slot.side === 'frontLeft' ? 0.34 : slot.side === 'shared' ? 0.72 : 0.96;
      const wh = cfg.wallH * hMul;
      const midU = (slot.u1 + slot.u2) * 0.5;
      const midV = (slot.v1 + slot.v2) * 0.5;
      const center = isoToScreen(midU, midV, wh * 0.5, cfg);
      const dist = Math.hypot(x - center.x, y - center.y);
      const hitRadius = Math.max(24, cfg.halfW * 0.68);
      if (dist < hitRadius && dist < bestDist) {
        bestDist = dist;
        best = slot;
      }
    }
    return best;
  }

  private handlePointerMove(x: number, y: number): void {
    const cfg = this.getIsoConfig();
    const slot = this.findWallSlotAt(x, y);
    const nextHover = slot ? slot.id : null;
    if (nextHover !== this.hoveredSlotId) {
      this.hoveredSlotId = nextHover;
      this.drawWalls();
    }

    // Cursor dB inspection on floor tiles
    const iso = screenToIso(x, y, cfg);
    const iu = Math.floor(iso.u);
    const iv = Math.floor(iso.v);
    if (iu >= 0 && iu < this.simResult.gridU && iv >= 0 && iv < this.simResult.gridV) {
      this.inspectDb = this.simResult.heatmap[iu][iv];
    } else {
      this.inspectDb = null;
    }
    this.updateLiveHudValues();
  }

  private handleWorldClick(x: number, y: number, isRightClick: boolean): void {
    const slot = this.findWallSlotAt(x, y);
    if (!slot) return;
    if (slot.locked) {
      this.showToast('This structural wall segment is locked.', 2.0);
      return;
    }

    this.lastEditedSlotId = slot.id;

    // Right-click always clears to Hard Tile
    if (isRightClick || this.selectedMaterial === 'tile') {
      if (slot.material !== 'tile') {
        slot.material = 'tile';
        audio.play('sfx_remove', 0.5);
        this.onSlotsChanged();
      }
      return;
    }

    // Clicking an existing diffuser rotates it!
    if (slot.material === 'diffuser' && this.selectedMaterial === 'diffuser') {
      slot.angleIndex = (slot.angleIndex + 1) % DIFFUSER_ANGLES_RAD.length;
      audio.play('sfx_rotate', 0.55);
      this.showToast(
        `Diffuser rotated to ${DIFFUSER_ANGLE_LABELS[slot.angleIndex]}`,
        1.6
      );
      this.onSlotsChanged();
      return;
    }

    // Check budget delta
    const oldCost = MATERIALS[slot.material].cost;
    const newCost = MATERIALS[this.selectedMaterial].cost;
    const delta = newCost - oldCost;
    if (delta > this.getBudgetRemaining()) {
      audio.play('sfx_fail', 0.4);
      this.showToast(`Not enough budget! Need $${delta} more (clear a tile to refund).`, 2.4);
      return;
    }

    // Place selected material
    slot.material = this.selectedMaterial;
    if (this.selectedMaterial === 'diffuser') {
      // Pick a smart initial angle that points away from the nearest corner
      slot.angleIndex = slot.index >= 3 ? 0 : 2;
    }
    audio.play('sfx_place', 0.6);
    this.onSlotsChanged();
  }

  private rotateActiveDiffuser(): void {
    const targetId = this.hoveredSlotId ?? this.lastEditedSlotId;
    let slot = targetId ? this.slots.find((s) => s.id === targetId && s.material === 'diffuser') : undefined;
    if (!slot) {
      slot = this.slots.find((s) => s.material === 'diffuser');
    }
    if (!slot) {
      this.showToast('Place an Angled Diffuser on a wall first, then press R to rotate it.', 2.4);
      return;
    }
    slot.angleIndex = (slot.angleIndex + 1) % DIFFUSER_ANGLES_RAD.length;
    audio.play('sfx_rotate', 0.55);
    this.showToast(`Diffuser angle: ${DIFFUSER_ANGLE_LABELS[slot.angleIndex]}`, 1.6);
    this.onSlotsChanged();
  }

  private selectMaterial(mat: MaterialId): void {
    this.selectedMaterial = mat;
    audio.play('sfx_ui', 0.4);
    this.buildHud();
    this.updateLiveHudValues();
  }

  private toggleHeatmap(): void {
    this.showHeatmap = !this.showHeatmap;
    audio.play('sfx_ui', 0.4);
    this.drawFloorAndHeatmap();
    this.buildHud();
    this.updateLiveHudValues();
  }

  private onSlotsChanged(): void {
    this.recomputeAcoustics(true);
    this.drawFloorAndHeatmap();
    this.drawWalls();
    this.updateLiveHudValues();
  }

  private buildHud(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 900 || h < 500;
    this.hudContainer.removeAll(true);

    // ─── TOP BAR ─────────────────────────────────────────────────────────────
    const topH = compact ? 44 : 52;
    const topBg = this.add.rectangle(w * 0.5, topH * 0.5, w, topH, 0x0f1821, 0.92);
    const topBorder = this.add.rectangle(w * 0.5, topH, w, 2, 0x35556e, 1);
    this.hudContainer.add([topBg, topBorder]);

    // Menu button (offset right of top-left host Play menu safe zone)
    const menuX = compact ? 92 : 96;
    const menuBtn = this.makeButton(menuX, topH * 0.5, 76, 32, 'MENU', 0x1d2d3b, 0x4b708c, 13, () => {
      this.scene.start('TitleScene');
    });
    this.hudContainer.add(menuBtn);

    // Level title
    const lvlLabel = compact ? `LVL ${this.level.id}` : this.level.title.toUpperCase();
    const lvlTxt = this.add
      .text(menuX + 50, topH * 0.5, lvlLabel, {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: compact ? '14px' : '16px',
        color: '#f4e8d4',
      })
      .setOrigin(0, 0.5);
    this.hudContainer.add(lvlTxt);

    // Center-right stats: Quiet Hours Timer + Budget
    const centerX = compact ? w * 0.52 : w * 0.54;
    this.timerText = this.add
      .text(centerX - (compact ? 58 : 74), topH * 0.5, '', {
        fontFamily: 'Space Mono, monospace',
        fontSize: compact ? '13px' : '15px',
        color: '#ffe082',
      })
      .setOrigin(0.5);

    this.budgetText = this.add
      .text(centerX + (compact ? 58 : 78), topH * 0.5, '', {
        fontFamily: 'Space Mono, monospace',
        fontSize: compact ? '13px' : '15px',
        color: '#7ef5ea',
      })
      .setOrigin(0.5);

    this.hudContainer.add([this.timerText, this.budgetText]);

    // Top-right buttons: Heatmap toggle & Audio toggle
    const heatBtn = this.makeButton(
      w - (compact ? 128 : 148),
      topH * 0.5,
      compact ? 86 : 104,
      32,
      this.showHeatmap ? 'HEAT: ON' : 'HEAT: OFF',
      this.showHeatmap ? 0x206865 : 0x1d2d3b,
      this.showHeatmap ? 0x62ebd8 : 0x4b708c,
      12,
      () => this.toggleHeatmap()
    );
    const muteBtn = this.makeButton(
      w - (compact ? 42 : 48),
      topH * 0.5,
      72,
      32,
      audio.isMuted() ? 'MUTE' : 'AUDIO',
      0x1d2d3b,
      0x4b708c,
      12,
      () => {
        const save = this.registry.get('saveData') as SaveData;
        save.muted = audio.toggleMute();
        persistSaveData(save);
        this.buildHud();
        this.updateLiveHudValues();
      }
    );
    this.hudContainer.add([heatBtn, muteBtn]);

    // ─── HANDHELD DECIBEL METER PANEL (RIGHT SIDE) ──────────────────────────
    const meterW = compact ? 156 : 206;
    const meterH = compact ? 196 : 246;
    const meterX = w - meterW * 0.5 - 12;
    const meterY = topH + meterH * 0.5 + (compact ? 10 : 18);

    const meterShell = this.add
      .rectangle(meterX, meterY, meterW, meterH, 0x121c25, 0.95)
      .setStrokeStyle(2, 0x49748f);
    const meterHeader = this.add
      .text(meterX, meterY - meterH * 0.5 + 16, 'LIBRARY dB METER', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: compact ? '12px' : '14px',
        color: '#8de2ff',
      })
      .setOrigin(0.5);

    const screenRect = this.add
      .rectangle(meterX, meterY - meterH * 0.5 + (compact ? 56 : 64), meterW - 22, compact ? 48 : 58, 0x0a1118, 1)
      .setStrokeStyle(1.5, 0x2c4b61);

    this.dbValueText = this.add
      .text(meterX, meterY - meterH * 0.5 + (compact ? 50 : 56), '42.0 dB', {
        fontFamily: 'Space Mono, monospace',
        fontSize: compact ? '22px' : '28px',
        color: '#ffd24d',
      })
      .setOrigin(0.5);

    const targetLbl = this.add
      .text(meterX, meterY - meterH * 0.5 + (compact ? 72 : 82), `TARGET < ${this.level.targetDb}.0 dB`, {
        fontFamily: 'Space Mono, monospace',
        fontSize: compact ? '10px' : '11px',
        color: '#9db6c9',
      })
      .setOrigin(0.5);

    this.meterFillGraphics = this.add.graphics();

    this.inspectText = this.add
      .text(meterX, meterY + meterH * 0.5 - (compact ? 16 : 20), 'HOVER TILE TO INSPECT', {
        fontFamily: 'Space Mono, monospace',
        fontSize: compact ? '9px' : '10px',
        color: '#8aa4b8',
      })
      .setOrigin(0.5);

    this.hudContainer.add([
      meterShell,
      meterHeader,
      screenRect,
      this.dbValueText,
      targetLbl,
      this.meterFillGraphics,
      this.inspectText,
    ]);

    // Frequency band labels next to the 3 mini bars inside the meter (added AFTER meterShell so they stay crisp on top)
    const barW = meterW - 26;
    const barX = meterX - barW * 0.5;
    const bandTop = meterY - meterH * 0.5 + (compact ? 94 : 108) + (compact ? 22 : 28);
    const rowStep = compact ? 18 : 24;
    const bandLabels: { text: string; color: string }[] = [
      { text: 'LOW', color: '#ff7ce6' },
      { text: 'MID', color: '#ffc266' },
      { text: 'HI', color: '#6cf7ff' },
    ];
    bandLabels.forEach((bl, idx) => {
      const ly = bandTop + idx * rowStep + 4;
      const lbl = this.add
        .text(barX, ly, bl.text, {
          fontFamily: 'Space Mono, monospace',
          fontSize: compact ? '9px' : '10px',
          color: bl.color,
        })
        .setOrigin(0, 0.5);
      this.hudContainer.add(lbl);
    });

    // Resonance warning badge under meter (only when level has resonance traps)
    if (this.level.traps.length > 0) {
      const badgeY = meterY + meterH * 0.5 + 22;
      this.resonanceBadgeBg = this.add
        .rectangle(meterX, badgeY, meterW, 28, 0x3b1728, 0.94)
        .setStrokeStyle(1.5, 0xff5c97);
      this.resonanceBadgeText = this.add
        .text(meterX, badgeY, '', {
          fontFamily: 'Space Mono, monospace',
          fontSize: '10px',
          color: '#ffb0cc',
        })
        .setOrigin(0.5);
      this.hudContainer.add([this.resonanceBadgeBg, this.resonanceBadgeText]);
    } else {
      this.resonanceBadgeBg = undefined;
      this.resonanceBadgeText = undefined;
    }

    // ─── BOTTOM MATERIAL PALETTE & RUN TEST BAR ─────────────────────────────
    const botH = compact ? 74 : 92;
    const botY = h - botH * 0.5;
    const botBg = this.add.rectangle(w * 0.5, botY, w, botH, 0x0f1821, 0.95);
    const botTopLine = this.add.rectangle(w * 0.5, h - botH, w, 2, 0x35556e, 1);
    this.hudContainer.add([botBg, botTopLine]);

    // Right-side action buttons: Rotate + Run Sound Test
    const testW = compact ? 132 : 168;
    const rotW = compact ? 84 : 102;
    const testX = w - testW * 0.5 - 12;
    const rotX = testX - testW * 0.5 - rotW * 0.5 - 8;

    const testBtn = this.makeButton(
      testX,
      botY,
      testW,
      compact ? 50 : 58,
      'RUN TEST',
      0x1d8a7e,
      0x70f5e6,
      compact ? 15 : 18,
      () => this.startSoundTest()
    );
    const rotBtn = this.makeButton(
      rotX,
      botY,
      rotW,
      compact ? 50 : 58,
      'ROTATE (R)',
      0x5e4314,
      0xf5c453,
      compact ? 11 : 13,
      () => this.rotateActiveDiffuser()
    );
    this.hudContainer.add([testBtn, rotBtn]);

    // Material palette cards on the left/center of bottom bar
    const paletteRight = rotX - rotW * 0.5 - 12;
    const paletteLeft = 12;
    const availPalW = Math.max(240, paletteRight - paletteLeft);
    const cardGap = compact ? 6 : 10;
    const cardW = Math.min(
      compact ? 114 : 148,
      (availPalW - cardGap * (PLACEABLE_MATERIALS.length - 1)) / PLACEABLE_MATERIALS.length
    );
    const cardH = compact ? 58 : 70;
    const compactNames: Record<MaterialId, string> = {
      foam: 'Foam',
      drywall: 'Drywall',
      airgap: 'Air Gap',
      diffuser: 'Diffuser',
      tile: 'Clear',
    };

    PLACEABLE_MATERIALS.forEach((matId, idx) => {
      const mat = MATERIALS[matId];
      const cx = paletteLeft + cardW * 0.5 + idx * (cardW + cardGap);
      const selected = matId === this.selectedMaterial;

      const card = this.add.container(cx, botY);
      const bg = this.add
        .rectangle(0, 0, cardW, cardH, selected ? 0x20384a : 0x16222d, 0.98)
        .setStrokeStyle(selected ? 2.5 : 1.5, selected ? mat.accentColor : 0x3b566b);
      const swatch = this.add
        .rectangle(-cardW * 0.5 + 10, 0, 8, cardH - 12, mat.color)
        .setStrokeStyle(1, mat.accentColor);
      const nameTxt = this.add
        .text(-cardW * 0.5 + 20, compact ? -14 : -17, compact ? compactNames[matId] : mat.shortName, {
          fontFamily: 'Chakra Petch, sans-serif',
          fontSize: compact ? '11px' : '13px',
          color: selected ? '#ffffff' : '#dce8f2',
        })
        .setOrigin(0, 0.5);
      const costTxt = this.add
        .text(cardW * 0.5 - 7, compact ? -14 : -17, mat.cost > 0 ? `$${mat.cost}` : 'FREE', {
          fontFamily: 'Space Mono, monospace',
          fontSize: compact ? '10px' : '11px',
          color: mat.cost > 0 ? '#ffe082' : '#7ef5ea',
        })
        .setOrigin(1, 0.5);
      const descTxt = this.add
        .text(-cardW * 0.5 + 22, compact ? 10 : 12, mat.bestFor, {
          fontFamily: 'Space Mono, monospace',
          fontSize: compact ? '9px' : '10px',
          color: '#9db7ca',
          wordWrap: { width: cardW - 28 },
        })
        .setOrigin(0, 0.5);

      card.add([bg, swatch, nameTxt, costTxt, descTxt]);
      bg.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
        audio.unlockAndStartBgm();
        this.selectMaterial(matId);
      });

      this.hudContainer.add(card);
    });

    // ─── TOAST BANNER (TOP-CENTER BELOW TOP BAR) ────────────────────────────
    const toastY = topH + 26;
    this.toastBg = this.add
      .rectangle(w * 0.5 - (compact ? 60 : 80), toastY, Math.min(w - 220, 580), 40, 0x101c26, 0.92)
      .setStrokeStyle(1.5, 0x52e0d4)
      .setVisible(this.toastTimer > 0);
    this.toastText = this.add
      .text(w * 0.5 - (compact ? 60 : 80), toastY, this.toastMessage, {
        fontFamily: 'Space Mono, monospace',
        fontSize: compact ? '10px' : '12px',
        color: '#e8f7f5',
        align: 'center',
        wordWrap: { width: Math.min(w - 240, 550) },
      })
      .setOrigin(0.5)
      .setVisible(this.toastTimer > 0);
    this.hudContainer.add([this.toastBg, this.toastText]);
  }

  private updateLiveHudValues(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 900 || h < 500;
    const topH = compact ? 44 : 52;
    const meterW = compact ? 156 : 206;
    const meterH = compact ? 196 : 246;
    const meterX = w - meterW * 0.5 - 12;
    const meterY = topH + meterH * 0.5 + (compact ? 10 : 18);

    if (this.timerText) {
      this.timerText.setText(`QUIET HRS ${formatTime(this.timeLeft)}`);
      this.timerText.setColor(this.timeLeft <= 25 ? '#ff5c7c' : '#ffe082');
    }

    if (this.budgetText) {
      const rem = this.getBudgetRemaining();
      this.budgetText.setText(`BUDGET $${rem}`);
      this.budgetText.setColor(rem < 40 ? '#ffaa44' : '#7ef5ea');
    }

    const db = this.simResult.libraryDb;
    if (this.dbValueText) {
      this.dbValueText.setText(`${db.toFixed(1)} dB`);
      this.dbValueText.setColor(dbToCssColor(db));
    }

    if (this.inspectText) {
      if (this.inspectDb !== null) {
        this.inspectText.setText(`INSPECT: ${this.inspectDb.toFixed(1)} dB`);
        this.inspectText.setColor(dbToCssColor(this.inspectDb));
      } else {
        this.inspectText.setText('CLICK WALL TO BUILD');
        this.inspectText.setColor('#8aa4b8');
      }
    }

    if (this.resonanceBadgeBg && this.resonanceBadgeText) {
      const active = this.simResult.activeResonanceCount;
      if (active > 0) {
        this.resonanceBadgeBg.setFillStyle(0x3b1728, 0.94).setStrokeStyle(1.5, 0xff5c97);
        this.resonanceBadgeText
          .setText(`! ${active} RESONANCE TRAP${active > 1 ? 'S' : ''}`)
          .setColor('#ffb0cc');
      } else {
        this.resonanceBadgeBg.setFillStyle(0x14332d, 0.94).setStrokeStyle(1.5, 0x38e8a8);
        this.resonanceBadgeText.setText('✓ RESONANCE CLEARED').setColor('#7cf5c7');
      }
    }

    // Draw LED bar + 3 frequency band mini bars inside meter
    if (this.meterFillGraphics) {
      const mg = this.meterFillGraphics;
      mg.clear();

      const barW = meterW - 26;
      const barX = meterX - barW * 0.5;
      const barY = meterY - meterH * 0.5 + (compact ? 94 : 108);
      const barH = 12;

      // Track
      mg.fillStyle(0x0b131b, 1);
      mg.fillRect(barX, barY, barW, barH);

      // Fill normalized 18..75 dB
      const norm = Phaser.Math.Clamp((db - 18) / (75 - 18), 0, 1);
      mg.fillStyle(dbToHeatmapColor(db), 1);
      mg.fillRect(barX, barY, barW * norm, barH);

      // 35 dB Target threshold tick
      const targetNorm = Phaser.Math.Clamp((this.level.targetDb - 18) / (75 - 18), 0, 1);
      const tx = barX + barW * targetNorm;
      mg.lineStyle(2, 0xffffff, 0.95);
      mg.lineBetween(tx, barY - 3, tx, barY + barH + 3);

      // Per-band breakdown bars (LOW / MID / HIGH)
      const bands: { key: FreqBand; label: string }[] = [
        { key: 'low', label: 'LOW' },
        { key: 'mid', label: 'MID' },
        { key: 'high', label: 'HI' },
      ];
      const bandTop = barY + (compact ? 22 : 28);
      const rowStep = compact ? 18 : 24;

      bands.forEach((b, idx) => {
        const y = bandTop + idx * rowStep;
        const bDb = this.simResult.libraryBandDb[b.key];
        const bNorm = Phaser.Math.Clamp((bDb - 18) / (68 - 18), 0.04, 1);
        const color = bandColorHex(b.key);
        mg.fillStyle(0x0b131b, 1);
        mg.fillRect(barX + 30, y, barW - 30, 8);
        mg.fillStyle(color, 0.92);
        mg.fillRect(barX + 30, y, (barW - 30) * bNorm, 8);
      });
    }
  }

  private showToast(msg: string, duration = 2.6): void {
    this.toastMessage = msg;
    this.toastTimer = duration;
    if (this.toastBg && this.toastText) {
      this.toastText.setText(msg);
      this.toastBg.setVisible(true);
      this.toastText.setVisible(true);
    }
  }

  private startSoundTest(): void {
    if (this.testRunning || this.modalOpen) return;
    audio.unlockAndStartBgm();
    audio.play('sfx_test_sweep', 0.6);
    this.testRunning = true;
    this.testProgress = 0;
    this.showToast('Running Acoustic Sweep Test...', 1.7);
  }

  private completeSoundTest(): void {
    this.testRunning = false;
    this.testProgress = 0;

    const db = this.simResult.libraryDb;
    const passed = db < this.level.targetDb;

    if (passed) {
      audio.play('sfx_win', 0.7);
      let stars = 1;
      if (db <= this.level.twoStarDb) stars = 2;
      if (db <= this.level.threeStarDb && this.simResult.activeResonanceCount === 0) stars = 3;

      const save = this.registry.get('saveData') as SaveData;
      const prevStars = totalMetronomes(save);
      save.levelStars[this.level.id] = Math.max(save.levelStars[this.level.id] ?? 0, stars);
      const prevBest = save.bestDb[this.level.id];
      save.bestDb[this.level.id] = prevBest === undefined ? db : Math.min(prevBest, db);
      if (this.level.id < LEVELS.length) {
        save.unlockedLevel = Math.max(save.unlockedLevel, this.level.id + 1);
      }
      this.registry.set('saveData', save);
      persistSaveData(save);

      const newStars = totalMetronomes(save);
      const unlockedUpgrade = METRONOME_UPGRADES.find(
        (u) => prevStars < u.requiredMetronomes && newStars >= u.requiredMetronomes
      );
      this.showResultModal(true, stars, unlockedUpgrade?.name);
    } else {
      audio.play('sfx_fail', 0.65);
      // Diagnostic coaching tip
      const { low, mid, high } = this.simResult.libraryBandDb;
      let tip = `Still too loud (${db.toFixed(1)} dB >= ${this.level.targetDb} dB). `;
      if (this.simResult.activeResonanceCount > 0) {
        tip += 'Clear the shimmering Corner Resonance Trap with a rotated Diffuser!';
      } else if (low >= mid && low >= high) {
        tip += 'LOW bass is leaking — add Dense Drywall or Air Gaps on the shared wall!';
      } else if (high >= mid) {
        tip += 'HIGH frequency chatter is leaking — add Acoustic Foam Wedges!';
      } else {
        tip += 'MID frequencies are leaking — use Double-Pane Air Gaps on the shared wall!';
      }
      this.showToast(tip, 5.0);
    }

    this.syncWindowGameHandle();
  }

  private showResultModal(passed: boolean, stars = 0, unlockedUpgradeName?: string): void {
    this.modalOpen = true;
    this.modalContainer.removeAll(true);

    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 900 || h < 500;

    const scrim = this.add.rectangle(w * 0.5, h * 0.5, w, h, 0x091017, 0.72).setInteractive();
    const cardW = Math.min(w - 36, 480);
    const cardH = compact ? 290 : 340;
    const cx = w * 0.5;
    const cy = h * 0.5;

    const card = this.add
      .rectangle(cx, cy, cardW, cardH, 0x131f2a, 0.98)
      .setStrokeStyle(3, passed ? 0x4be8c8 : 0xff5c7c);

    const heading = this.add
      .text(
        cx,
        cy - cardH * 0.5 + 34,
        passed ? 'STUDIO CERTIFIED QUIET!' : 'QUIET HOURS EXCEEDED',
        {
          fontFamily: 'Chakra Petch, sans-serif',
          fontSize: compact ? '22px' : '26px',
          color: passed ? '#6cf7de' : '#ff7590',
        }
      )
      .setOrigin(0.5);

    const dbReadout = this.add
      .text(
        cx,
        cy - cardH * 0.5 + 72,
        `Library Sensor: ${this.simResult.libraryDb.toFixed(1)} dB  (Target < ${this.level.targetDb}.0 dB)`,
        {
          fontFamily: 'Space Mono, monospace',
          fontSize: compact ? '12px' : '14px',
          color: '#e5eff7',
        }
      )
      .setOrigin(0.5);

    this.modalContainer.add([scrim, card, heading, dbReadout]);

    if (passed) {
      // Golden Metronome trophies
      const spacing = 68;
      for (let i = 0; i < 3; i++) {
        const mx = cx + (i - 1) * spacing;
        const my = cy - 12;
        const icon = this.add.image(mx, my, 'golden_metronome').setScale(0.24);
        if (i >= stars) {
          icon.setAlpha(0.22).setTint(0x465869);
        }
        this.modalContainer.add(icon);
      }

      const subMsg = unlockedUpgradeName
        ? `NEW UPGRADE UNLOCKED: ${unlockedUpgradeName}!`
        : stars === 3
          ? 'Pristine Acoustic Rating! All 3 Golden Metronomes earned!'
          : `Drop below ${this.level.threeStarDb} dB for 3 Golden Metronomes.`;

      const subText = this.add
        .text(cx, cy + 52, subMsg, {
          fontFamily: 'Space Mono, monospace',
          fontSize: compact ? '11px' : '12px',
          color: unlockedUpgradeName ? '#ffe082' : '#9cc2d9',
          align: 'center',
          wordWrap: { width: cardW - 44 },
        })
        .setOrigin(0.5);
      this.modalContainer.add(subText);
    } else {
      const failText = this.add
        .text(
          cx,
          cy + 4,
          'The downtown library closed for Quiet Hours before the studio passed below 35 dB.\nAdjust your acoustic panels and try again!',
          {
            fontFamily: 'Space Mono, monospace',
            fontSize: compact ? '12px' : '13px',
            color: '#d2dee8',
            align: 'center',
            wordWrap: { width: cardW - 48 },
          }
        )
        .setOrigin(0.5);
      this.modalContainer.add(failText);
    }

    // Action buttons
    const btnY = cy + cardH * 0.5 - 42;
    const hasNext = passed && this.level.id < LEVELS.length;

    if (hasNext) {
      const nextBtn = this.makeButton(cx + 88, btnY, 154, 44, 'NEXT LEVEL', 0x1d8a7e, 0x70f5e6, 15, () => {
        this.scene.restart({ levelId: this.level.id + 1 });
      });
      const retryBtn = this.makeButton(cx - 88, btnY, 136, 44, 'REPLAY', 0x223444, 0x5c809e, 14, () => {
        this.scene.restart({ levelId: this.level.id });
      });
      this.modalContainer.add([nextBtn, retryBtn]);
    } else {
      const retryBtn = this.makeButton(
        cx - 82,
        btnY,
        144,
        44,
        passed ? 'REPLAY' : 'TRY AGAIN',
        0x1d8a7e,
        0x70f5e6,
        15,
        () => this.scene.restart({ levelId: this.level.id })
      );
      const menuBtn = this.makeButton(cx + 82, btnY, 144, 44, 'TITLE MENU', 0x223444, 0x5c809e, 14, () => {
        this.scene.start('TitleScene');
      });
      this.modalContainer.add([retryBtn, menuBtn]);
    }

    this.syncWindowGameHandle();
  }

  private makeButton(
    x: number,
    y: number,
    width: number,
    height: number,
    label: string,
    fillColor: number,
    borderColor: number,
    fontSize: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add
      .rectangle(0, 0, width, height, fillColor, 0.96)
      .setStrokeStyle(2, borderColor);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: `${fontSize}px`,
        color: '#f8f2e8',
      })
      .setOrigin(0.5);
    c.add([bg, txt]);

    bg.setInteractive({ useHandCursor: true })
      .on('pointerover', () => {
        bg.setFillStyle(Phaser.Display.Color.ValueToColor(fillColor).brighten(16).color, 1);
      })
      .on('pointerout', () => {
        bg.setFillStyle(fillColor, 0.96);
      })
      .on('pointerdown', () => {
        audio.unlockAndStartBgm();
        audio.play('sfx_ui', 0.45);
        onClick();
      });

    return c;
  }

  public stepSimulation(dtSec: number): void {
    if (this.isPaused) return;
    this.animTime += dtSec;

    if (this.toastTimer > 0) {
      this.toastTimer -= dtSec;
      if (this.toastTimer <= 0 && this.toastBg && this.toastText) {
        this.toastBg.setVisible(false);
        this.toastText.setVisible(false);
      }
    }

    if (!this.modalOpen) {
      if (this.testRunning) {
        this.testProgress += dtSec / 1.65;
        if (this.testProgress >= 1) {
          this.completeSoundTest();
        }
      } else {
        this.timeLeft = Math.max(0, this.timeLeft - dtSec);
        if (this.timeLeft <= 0) {
          audio.play('sfx_fail', 0.65);
          this.showResultModal(false);
        }
      }
    }

    this.drawDynamicWavesAndShimmer();
    this.updateLiveHudValues();
    this.syncWindowGameHandle();
  }

  private drawDynamicWavesAndShimmer(): void {
    const cfg = this.getIsoConfig();
    const rg = this.rayGraphics;
    const sg = this.shimmerGraphics;
    rg.clear();
    sg.clear();

    const waveZ = cfg.wallH * 0.34;
    const testBoost = this.testRunning ? 1.55 : 1.0;

    // 1. Pulsing translucent concentric sound wave rings around each instrument
    for (const src of this.level.sources) {
      const pos = isoToScreen(src.u, src.v, waveZ * 0.4, cfg);
      const dominant: FreqBand =
        src.bands.low >= src.bands.mid && src.bands.low >= src.bands.high
          ? 'low'
          : src.bands.mid >= src.bands.high
            ? 'mid'
            : 'high';
      const color = bandColorHex(dominant);
      for (let i = 0; i < 2; i++) {
        const phase = (this.animTime * (this.testRunning ? 1.3 : 0.7) + i * 0.5) % 1;
        const rx = phase * cfg.halfW * 2.1;
        const ry = rx * 0.5;
        rg.lineStyle(2.2 * testBoost, color, (1 - phase) * 0.42);
        rg.strokeEllipse(pos.x, pos.y, rx * 2, ry * 2);
      }
    }

    // 2. Simulated sound rays + moving wave pulses along each segment
    for (const seg of this.simResult.segments) {
      const p1 = isoToScreen(seg.u1, seg.v1, waveZ, cfg);
      const p2 = isoToScreen(seg.u2, seg.v2, waveZ, cfg);
      const color = bandColorHex(seg.band);
      const baseAlpha = Math.min(0.65, seg.amplitude * (seg.transmitted ? 0.58 : 0.34) * testBoost);
      const lineW = Math.max(1, seg.amplitude * (seg.transmitted ? 2.6 : 1.9) * testBoost);

      rg.lineStyle(lineW, color, baseAlpha);
      rg.lineBetween(p1.x, p1.y, p2.x, p2.y);

      // Travelling translucent acoustic pulse bead along the ray
      const speed = this.testRunning ? 1.5 : 0.78;
      const t = (this.animTime * speed - seg.bounceIndex * 0.28 + 10) % 1;
      const px = p1.x + (p2.x - p1.x) * t;
      const py = p1.y + (p2.y - p1.y) * t;
      rg.fillStyle(color, Math.min(0.95, baseAlpha * 1.9));
      rg.fillCircle(px, py, Math.max(2, lineW * 1.35));
    }

    // 3. Corner Resonance Trap glass-shimmer distortion waves
    for (const res of this.simResult.resonances) {
      if (!res.active) continue;
      const cornerBase = isoToScreen(res.trap.u, res.trap.v, 0, cfg);
      const bandHex = bandColorHex(res.trap.band);

      // Vertical shimmering glass distortion ribbons along the corner walls
      for (let wIdx = 0; wIdx < 4; wIdx++) {
        const phase = (this.animTime * 2.4 + wIdx * 0.25) % 1;
        const z = phase * cfg.wallH * 0.85;
        const shimmerX = cornerBase.x + Math.sin(this.animTime * 7 + wIdx * 1.7) * 5;
        const shimmerY = cornerBase.y - z;
        const radX = 14 + phase * 18;
        const radY = radX * 0.45;
        sg.lineStyle(2.4, 0xffffff, (1 - phase) * 0.55);
        sg.strokeEllipse(shimmerX, shimmerY, radX * 2, radY * 2);
        sg.lineStyle(2.0, bandHex, (1 - phase) * 0.72);
        sg.strokeEllipse(shimmerX + 2, shimmerY - 2, radX * 2.2, radY * 2.2);
      }

      // Highlight adjacent slots where a diffuser can clear this trap
      for (const adjId of res.trap.adjacentSlotIds) {
        const adjSlot = this.slots.find((s) => s.id === adjId);
        if (!adjSlot) continue;
        const midU = (adjSlot.u1 + adjSlot.u2) * 0.5;
        const midV = (adjSlot.v1 + adjSlot.v2) * 0.5;
        const pt = isoToScreen(midU, midV, cfg.wallH * 0.45, cfg);
        const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 6);
        sg.lineStyle(2, 0xffe07d, 0.45 + pulse * 0.45);
        sg.strokeCircle(pt.x, pt.y, 11 + pulse * 4);
      }
    }

    // Subtle instrument bobbing during Sound Test
    const bob = this.testRunning ? Math.sin(this.animTime * 22) * 2.5 : 0;
    this.sourceSprites.forEach((sp, i) => {
      sp.setAngle(this.testRunning ? Math.sin(this.animTime * 18 + i) * 2.2 : 0);
      sp.y += bob * 0.02; // keeps anchor steady
    });
  }

  update(_time: number, delta: number): void {
    const dtSec = Math.min(0.1, delta * 0.001);
    this.stepSimulation(dtSec);
  }
}
