import Phaser from 'phaser';
import {
  BeamRuntimeState,
  GameMode,
  LevelConfig,
  PlacedWeight,
  WEIGHT_SPECS,
  WeightMass,
} from '../types';
import { getLevelConfig, WORKSHOP_LEVELS } from '../levels/levelData';
import {
  CRITICAL_ANGLE_RAD,
  GRAVITY,
  HOLD_TO_CLEAR_SEC,
  MobileSimulation,
  SlotWorldPosition,
} from '../physics/mobilePhysics';
import { getCachedSave, persistSaveData, registerAutoSave } from '../platform';
import { soundManager } from '../audio/SoundManager';

interface WeightVisual {
  id: string;
  sprite: Phaser.GameObjects.Image;
  badgeBg: Phaser.GameObjects.Graphics;
  badgeText: Phaser.GameObjects.Text;
}

interface TraySlotUI {
  mass: WeightMass;
  x: number;
  y: number;
  w: number;
  h: number;
  count: number;
}

interface DragState {
  active: boolean;
  source: 'tray' | 'beam';
  mass: WeightMass;
  weightId?: string;
  origBeamId?: string;
  origSlot?: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  moved: boolean;
  snapTarget: SlotWorldPosition | null;
}

interface WindStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface SparkleMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  radius: number;
}

export class WorkshopScene extends Phaser.Scene {
  private mode: GameMode = 'workshop';
  private levelIndex = 1;
  private level!: LevelConfig;
  private sim!: MobileSimulation;

  private bg!: Phaser.GameObjects.Image;
  private craneGfx!: Phaser.GameObjects.Graphics;
  private mobileGfx!: Phaser.GameObjects.Graphics;
  private tensionGfx!: Phaser.GameObjects.Graphics;
  private caliperGfx!: Phaser.GameObjects.Graphics;
  private windGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private trayGfx!: Phaser.GameObjects.Graphics;
  private hudGfx!: Phaser.GameObjects.Graphics;

  private artistSprite!: Phaser.GameObjects.Image;
  private artistX = 0;
  private artistTargetX: number | null = null;
  private artistFacingRight = true;

  private weightVisuals = new Map<string, WeightVisual>();
  private dynamicLabels: Phaser.GameObjects.Text[] = [];
  private labelPoolIndex = 0;

  private traySprites: Phaser.GameObjects.Image[] = [];
  private trayTexts: Phaser.GameObjects.Text[] = [];
  private traySlots: TraySlotUI[] = [];
  private selectedTrayMass: WeightMass | null = null;

  private dragSprite!: Phaser.GameObjects.Image;
  private dragState: DragState = {
    active: false,
    source: 'tray',
    mass: 1,
    startX: 0,
    startY: 0,
    x: 0,
    y: 0,
    moved: false,
    snapTarget: null,
  };

  private calipersUnlocked = false;
  private calipersOn = false;
  private score = 0;
  private windStreaks: WindStreak[] = [];
  private motes: SparkleMote[] = [];

  private hudContainer!: Phaser.GameObjects.Container;
  private modalContainer!: Phaser.GameObjects.Container;
  private titleText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private windPillText!: Phaser.GameObjects.Text;
  private caliperBtnText!: Phaser.GameObjects.Text;
  private muteBtnText!: Phaser.GameObjects.Text;
  private toastText!: Phaser.GameObjects.Text;
  private toastTimer = 0;

  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private unsubscribeAutoSave: () => void = () => {};

  constructor() {
    super({ key: 'WorkshopScene' });
  }

  public init(data?: { mode?: GameMode; levelIndex?: number }): void {
    this.mode = data?.mode ?? 'workshop';
    this.levelIndex = this.mode === 'sandbox' ? 0 : data?.levelIndex ?? 1;
    this.selectedTrayMass = null;
    this.dragState.active = false;
    this.motes = [];
    this.windStreaks = [];
    this.toastTimer = 0;
    this.artistTargetX = null;
    this.artistFacingRight = true;
  }

  public create(): void {
    const save = getCachedSave();
    this.calipersUnlocked = save.calipersUnlocked || this.mode === 'sandbox';
    this.calipersOn = this.mode === 'sandbox' || save.calipersUnlocked;
    this.score = save.bestScore;

    this.level = getLevelConfig(this.mode, this.levelIndex);
    this.cameras.main.setBackgroundColor('#F4F0E8');

    // Background layer
    const bgKey = this.level.theme === 'harbor' ? 'harbor_bg' : 'gallery_bg';
    this.bg = this.add.image(0, 0, bgKey).setOrigin(0.5).setDepth(0);

    // Architectural & physics layers
    this.craneGfx = this.add.graphics().setDepth(4);
    this.windGfx = this.add.graphics().setDepth(6);
    this.artistSprite = this.add.image(0, 0, 'artist_ladder').setOrigin(0.5, 0.99).setDepth(8);
    this.tensionGfx = this.add.graphics().setDepth(10);
    this.mobileGfx = this.add.graphics().setDepth(12);
    this.caliperGfx = this.add.graphics().setDepth(22);
    this.fxGfx = this.add.graphics().setDepth(25);

    // Tray & HUD layers
    this.trayGfx = this.add.graphics().setDepth(30);
    this.hudGfx = this.add.graphics().setDepth(40);
    this.hudContainer = this.add.container(0, 0).setDepth(45);
    this.modalContainer = this.add.container(0, 0).setDepth(60);

    // Drag ghost sprite
    this.dragSprite = this.add
      .image(0, 0, 'weight_1kg')
      .setOrigin(0.5, 0.14)
      .setAlpha(0.85)
      .setVisible(false)
      .setDepth(55);

    // Reusable text label pool for caliper & notch readouts
    this.dynamicLabels = [];
    for (let i = 0; i < 42; i++) {
      const t = this.add
        .text(0, 0, '', {
          fontFamily: 'SpaceMonoBold, monospace',
          fontSize: '12px',
          color: '#2C2824',
          backgroundColor: 'rgba(250, 247, 241, 0.88)',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(24)
        .setVisible(false);
      this.dynamicLabels.push(t);
    }

    // Initialize physics simulation
    this.sim = new MobileSimulation(this.level, {
      onBeamSettled: (_beamId, balancedCount) => {
        soundManager.playEquilibriumChime(balancedCount - 1);
        const beam = this.sim.getBeam(_beamId);
        if (beam) {
          this.spawnSparkles(beam.pivotX, beam.pivotY, 0x5b9a76, 10);
        }
      },
      onWindGustStart: () => {
        soundManager.playWindGust();
      },
      onAllBalanced: () => {
        this.handleLevelClear();
      },
      onToppled: () => {
        this.handleToppled();
      },
    });

    // Seed wind ribbons
    for (let i = 0; i < 16; i++) {
      this.windStreaks.push({
        x: Math.random() * this.scale.width,
        y: 80 + Math.random() * (this.scale.height * 0.58),
        len: 48 + Math.random() * 72,
        speed: 190 + Math.random() * 140,
        alpha: 0.25 + Math.random() * 0.35,
      });
    }

    this.artistX = this.scale.width * 0.18;
    this.buildHUD();
    this.syncWeightVisuals();
    this.rebuildTrayUI();
    this.layoutAll();
    this.setupInputs();
    this.syncGameHandle();

    // Auto-save hook
    this.unsubscribeAutoSave = registerAutoSave(() => ({
      ...getCachedSave(),
      calipersUnlocked: this.calipersUnlocked,
      bestScore: Math.max(getCachedSave().bestScore, this.score),
      muted: soundManager.isMuted(),
    }));

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.unsubscribeAutoSave();
      this.weightVisuals.clear();
      this.dynamicLabels = [];
      this.traySprites = [];
      this.trayTexts = [];
    });
  }

  private setupInputs(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.input.keyboard.on('keydown-C', () => this.toggleCalipers());
      this.input.keyboard.on('keydown-R', () => this.restartStage());
      this.input.keyboard.on('keydown-M', () => this.toggleMute());
      this.input.keyboard.on('keydown-ESC', () => this.goToTitle());
    }

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      soundManager.unlock();
      if (this.sim.cleared || this.sim.toppled) return;
      if (pointer.y < 66) return; // Top HUD area handled by HUD zones

      // 1. Check tray slots first
      for (const slot of this.traySlots) {
        if (
          pointer.x >= slot.x - slot.w / 2 &&
          pointer.x <= slot.x + slot.w / 2 &&
          pointer.y >= slot.y - slot.h / 2 &&
          pointer.y <= slot.y + slot.h / 2
        ) {
          if (slot.count > 0 || this.mode === 'sandbox') {
            this.selectedTrayMass = slot.mass;
            this.dragState = {
              active: true,
              source: 'tray',
              mass: slot.mass,
              startX: pointer.x,
              startY: pointer.y,
              x: pointer.x,
              y: pointer.y,
              moved: false,
              snapTarget: null,
            };
            this.dragSprite
              .setTexture(WEIGHT_SPECS[slot.mass].textureKey)
              .setScale(this.getWeightScale(slot.mass))
              .setPosition(pointer.x, pointer.y - 12)
              .setVisible(true);
            this.rebuildTrayUI();
            return;
          }
        }
      }

      // 2. Check existing unlocked weights on beams (to drag/reposition or tap to remove)
      const hitWeight = this.findWeightAtPoint(pointer.x, pointer.y);
      if (hitWeight && !hitWeight.locked) {
        this.dragState = {
          active: true,
          source: 'beam',
          mass: hitWeight.mass,
          weightId: hitWeight.id,
          origBeamId: hitWeight.beamId,
          origSlot: hitWeight.slot,
          startX: pointer.x,
          startY: pointer.y,
          x: pointer.x,
          y: pointer.y,
          moved: false,
          snapTarget: null,
        };
        this.dragSprite
          .setTexture(WEIGHT_SPECS[hitWeight.mass].textureKey)
          .setScale(this.getWeightScale(hitWeight.mass))
          .setPosition(pointer.x, pointer.y - 12)
          .setVisible(true);
        const vis = this.weightVisuals.get(hitWeight.id);
        if (vis) {
          vis.sprite.setAlpha(0.3);
        }
        return;
      }

      // 3. If a tray weight is selected, check if player tapped near an open slot
      if (this.selectedTrayMass !== null) {
        const snap = this.findNearestSlot(pointer.x, pointer.y, 44);
        if (snap) {
          this.placeSelectedWeight(snap.beamId, snap.slot, this.selectedTrayMass);
          return;
        }
      }

      // 4. Otherwise roll artist smoothly toward clicked X on the floor
      this.artistTargetX = Phaser.Math.Clamp(pointer.x, 70, this.scale.width - 70);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.dragState.active) return;
      this.dragState.x = pointer.x;
      this.dragState.y = pointer.y;
      if (
        !this.dragState.moved &&
        Phaser.Math.Distance.Between(
          this.dragState.startX,
          this.dragState.startY,
          pointer.x,
          pointer.y
        ) > 10
      ) {
        this.dragState.moved = true;
      }
      this.dragSprite.setPosition(pointer.x, pointer.y - 16);
      this.dragState.snapTarget = this.findNearestSlot(
        pointer.x,
        pointer.y,
        46,
        this.dragState.weightId
      );
      if (this.dragState.snapTarget) {
        this.artistTargetX = Phaser.Math.Clamp(
          this.dragState.snapTarget.x,
          70,
          this.scale.width - 70
        );
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.dragState.active) return;
      const ds = this.dragState;
      this.dragState.active = false;
      this.dragSprite.setVisible(false);

      if (ds.source === 'tray') {
        if (ds.moved) {
          const snap = this.findNearestSlot(pointer.x, pointer.y, 48);
          if (snap) {
            this.placeSelectedWeight(snap.beamId, snap.slot, ds.mass);
          }
        }
        // If not moved, keep selectedTrayMass highlighted for tap-to-place!
      } else if (ds.source === 'beam' && ds.weightId) {
        const vis = this.weightVisuals.get(ds.weightId);
        if (vis) vis.sprite.setAlpha(1);

        if (!ds.moved) {
          // Simple tap on an unlocked weight returns it to the tray
          this.sim.removeWeightToTray(ds.weightId);
          soundManager.playRemoveWeight();
          this.syncWeightVisuals();
          this.rebuildTrayUI();
        } else {
          // Dragged: either drop into tray (bottom zone) or snap to new slot
          const inTrayZone = pointer.y > this.scale.height - 110;
          const snap = this.findNearestSlot(pointer.x, pointer.y, 48, ds.weightId);
          if (snap && !inTrayZone) {
            const moved = this.sim.moveWeight(ds.weightId, snap.beamId, snap.slot);
            if (moved) {
              soundManager.playPlaceWeight(ds.mass);
              this.spawnSparkles(snap.x, snap.y, WEIGHT_SPECS[ds.mass].colorInt, 8);
              this.artistTargetX = Phaser.Math.Clamp(snap.x, 70, this.scale.width - 70);
            }
          } else if (inTrayZone) {
            this.sim.removeWeightToTray(ds.weightId);
            soundManager.playRemoveWeight();
          }
          this.syncWeightVisuals();
          this.rebuildTrayUI();
        }
      }
    });
  }

  private placeSelectedWeight(beamId: string, slot: number, mass: WeightMass): void {
    const placed = this.sim.placeWeightFromTray(beamId, slot, mass);
    if (!placed) return;
    soundManager.playPlaceWeight(mass);
    const pos = this.sim.getSlotWorldPosition(beamId, slot);
    if (pos) {
      this.spawnSparkles(pos.x, pos.y, WEIGHT_SPECS[mass].colorInt, 10);
      this.artistTargetX = Phaser.Math.Clamp(pos.x, 70, this.scale.width - 70);
    }
    if (this.mode === 'workshop' && !this.sim.availableTray.includes(mass)) {
      this.selectedTrayMass = this.sim.availableTray[0] ?? null;
    }
    this.syncWeightVisuals();
    this.rebuildTrayUI();
  }

  private findWeightAtPoint(x: number, y: number): PlacedWeight | null {
    for (const w of this.sim.weights) {
      const vis = this.weightVisuals.get(w.id);
      if (!vis) continue;
      const bounds = vis.sprite.getBounds();
      if (
        x >= bounds.x - 10 &&
        x <= bounds.right + 10 &&
        y >= bounds.y - 10 &&
        y <= bounds.bottom + 10
      ) {
        return w;
      }
    }
    return null;
  }

  private findNearestSlot(
    x: number,
    y: number,
    maxDist: number,
    excludeWeightId?: string
  ): SlotWorldPosition | null {
    const slots = this.sim.getAllAvailableSlots(excludeWeightId);
    let best: SlotWorldPosition | null = null;
    let bestDist = maxDist;
    for (const s of slots) {
      const d = Phaser.Math.Distance.Between(x, y, s.x, s.y);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    return best;
  }

  private getStageScale(): number {
    const { width, height } = this.scale;
    return Math.min(width / 1180, height / 680, 1.12);
  }

  private getWeightScale(mass: WeightMass): number {
    const spec = WEIGHT_SPECS[mass];
    const targetH = spec.displayHeight * Math.max(0.72, this.getStageScale());
    return targetH / 256;
  }

  private syncWeightVisuals(): void {
    const activeIds = new Set(this.sim.weights.map((w) => w.id));

    // Destroy removed weights
    for (const [id, vis] of this.weightVisuals.entries()) {
      if (!activeIds.has(id)) {
        vis.sprite.destroy();
        vis.badgeBg.destroy();
        vis.badgeText.destroy();
        this.weightVisuals.delete(id);
      }
    }

    // Create visuals for new weights
    for (const w of this.sim.weights) {
      if (!this.weightVisuals.has(w.id)) {
        const spec = WEIGHT_SPECS[w.mass];
        const sprite = this.add
          .image(0, 0, spec.textureKey)
          .setOrigin(0.5, 0.08)
          .setDepth(16);
        const badgeBg = this.add.graphics().setDepth(17);
        const badgeText = this.add
          .text(0, 0, `${w.mass}kg${w.locked ? '·' : ''}`, {
            fontFamily: 'SpaceMonoBold, monospace',
            fontSize: '11px',
            color: '#FAF7F1',
          })
          .setOrigin(0.5)
          .setDepth(18);
        this.weightVisuals.set(w.id, { id: w.id, sprite, badgeBg, badgeText });
      }
    }
  }

  private buildHUD(): void {
    this.hudContainer.removeAll(true);
    const { width, height } = this.scale;
    const isCompact = width < 820 || height < 460;
    const pad = 14;
    const topY = 12;
    const barH = 46;

    // Menu button (top-left, clear of host Play button margin)
    const menuX = pad + 44;
    this.createHudButton(menuX, topY + barH / 2, 74, barH, 'MENU', 0xfaf7f1, 0xc9a45c, '#2C2824', () =>
      this.goToTitle()
    );

    // Stage Title & Balance Pill
    const titleX = menuX + 46;
    this.titleText = this.add
      .text(titleX + 10, topY + 6, this.level.title.toUpperCase(), {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: isCompact ? '14px' : '17px',
        color: '#23201C',
      })
      .setOrigin(0, 0);
    this.statusText = this.add
      .text(titleX + 10, topY + 27, '0/1 BALANCED', {
        fontFamily: 'SpaceMonoBold, monospace',
        fontSize: '11px',
        color: '#5B9A76',
      })
      .setOrigin(0, 0);
    this.hudContainer.add([this.titleText, this.statusText]);

    // Right-aligned controls
    let cursorX = width - pad;

    // Mute button
    const muteW = isCompact ? 62 : 76;
    this.muteBtnText = this.createHudButton(
      cursorX - muteW / 2,
      topY + barH / 2,
      muteW,
      barH,
      soundManager.isMuted() ? 'MUTE' : 'SFX',
      0xfaf7f1,
      0xc9a45c,
      '#2C2824',
      () => this.toggleMute()
    );
    cursorX -= muteW + 8;

    // Reset button
    const resetW = isCompact ? 64 : 76;
    this.createHudButton(
      cursorX - resetW / 2,
      topY + barH / 2,
      resetW,
      barH,
      'RESET',
      0xfaf7f1,
      0xc9a45c,
      '#2C2824',
      () => this.restartStage()
    );
    cursorX -= resetW + 8;

    // Calipers toggle button
    const calW = isCompact ? 96 : 118;
    const calLabel = this.calipersUnlocked
      ? this.calipersOn
        ? 'CALIPERS ON'
        : 'CALIPERS OFF'
      : 'CALIPERS 🔒';
    this.caliperBtnText = this.createHudButton(
      cursorX - calW / 2,
      topY + barH / 2,
      calW,
      barH,
      calLabel,
      this.calipersOn ? 0x2f4d7a : 0xfaf7f1,
      0xc9a45c,
      this.calipersOn ? '#FAF7F1' : '#2C2824',
      () => this.toggleCalipers()
    );
    cursorX -= calW + 8;

    // Wind status pill (only if wind is enabled)
    this.windPillText = this.add
      .text(cursorX - 66, topY + barH / 2, '', {
        fontFamily: 'SpaceMonoBold, monospace',
        fontSize: '11px',
        color: '#2F4D7A',
        backgroundColor: 'rgba(250, 247, 241, 0.92)',
        padding: { x: 8, y: 6 },
      })
      .setOrigin(0.5)
      .setVisible(this.level.wind.enabled);
    this.hudContainer.add(this.windPillText);

    // Hint strip cleanly separated above the bottom tray
    const isCoarse =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches;
    const controlHint = isCoarse
      ? 'Drag or tap weights onto brass notches'
      : 'Drag or tap weights onto brass notches  ·  A/D roll ladder  ·  C calipers';
    const hintY = height < 460 ? height - 102 : height - 114;
    this.hintText = this.add
      .text(width / 2, hintY, isCompact ? controlHint : this.level.hint, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: isCompact ? '12px' : '13px',
        color: '#3B3630',
        backgroundColor: 'rgba(250, 247, 241, 0.88)',
        padding: { x: 12, y: 4 },
      })
      .setOrigin(0.5);
    this.hudContainer.add(this.hintText);

    // Floating toast (e.g. Precision Calipers Unlocked)
    this.toastText = this.add
      .text(width / 2, topY + barH + 24, '', {
        fontFamily: 'SpaceMonoBold, monospace',
        fontSize: '13px',
        color: '#FAF7F1',
        backgroundColor: '#2F4D7A',
        padding: { x: 14, y: 7 },
      })
      .setOrigin(0.5)
      .setVisible(false);
    this.hudContainer.add(this.toastText);
  }

  private createHudButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fill: number,
    border: number,
    textColor: string,
    onClick: () => void
  ): Phaser.GameObjects.Text {
    const g = this.add.graphics();
    const draw = (hover: boolean) => {
      g.clear();
      g.fillStyle(hover ? 0xefe8da : fill, 0.94);
      g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 9);
      g.lineStyle(1.5, border, 0.9);
      g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 9);
    };
    draw(false);

    const txt = this.add
      .text(x, y, label, {
        fontFamily: 'SpaceMonoBold, monospace',
        fontSize: '11px',
        color: textColor,
      })
      .setOrigin(0.5);

    const zone = this.add
      .zone(x, y, Math.max(w, 44), Math.max(h, 44))
      .setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => draw(true));
    zone.on('pointerout', () => draw(false));
    zone.on('pointerdown', () => {
      soundManager.unlock();
      soundManager.playCaliperClick();
      onClick();
    });

    this.hudContainer.add([g, txt, zone]);
    return txt;
  }

  private rebuildTrayUI(): void {
    this.traySprites.forEach((s) => s.destroy());
    this.trayTexts.forEach((t) => t.destroy());
    this.traySprites = [];
    this.trayTexts = [];
    this.traySlots = [];
    this.trayGfx.clear();

    const { width, height } = this.scale;
    const isCompact = height < 460;
    const trayH = isCompact ? 76 : 86;
    const trayY = height - trayH / 2 - 10;

    // Group masses
    const masses: WeightMass[] = [1, 2, 3, 5];
    const counts: Record<WeightMass, number> = { 1: 0, 2: 0, 3: 0, 5: 0 };
    if (this.mode === 'sandbox') {
      masses.forEach((m) => (counts[m] = 99));
    } else {
      for (const m of this.sim.availableTray) {
        counts[m]++;
      }
    }

    const displayMasses =
      this.mode === 'sandbox'
        ? masses
        : masses.filter((m) => this.level.trayWeights.includes(m));

    const slotW = isCompact ? 74 : 88;
    const slotH = isCompact ? 62 : 70;
    const gap = isCompact ? 10 : 14;
    const trayW =
      displayMasses.length * slotW + (displayMasses.length - 1) * gap + 36;
    const trayLeft = width / 2 - trayW / 2;

    // Tray wooden/alabaster plinth
    this.trayGfx.fillStyle(0xfaf7f1, 0.94);
    this.trayGfx.fillRoundedRect(trayLeft, trayY - trayH / 2, trayW, trayH, 14);
    this.trayGfx.lineStyle(2, 0xc9a45c, 0.9);
    this.trayGfx.strokeRoundedRect(trayLeft, trayY - trayH / 2, trayW, trayH, 14);

    const startX = width / 2 - ((displayMasses.length - 1) * (slotW + gap)) / 2;
    displayMasses.forEach((mass, idx) => {
      const sx = startX + idx * (slotW + gap);
      const sy = trayY;
      const cnt = counts[mass];
      const isSelected = this.selectedTrayMass === mass && (cnt > 0 || this.mode === 'sandbox');

      this.traySlots.push({ mass, x: sx, y: sy, w: slotW, h: slotH, count: cnt });

      this.trayGfx.fillStyle(isSelected ? 0xefe3c6 : 0xf2ece1, cnt > 0 ? 1 : 0.45);
      this.trayGfx.fillRoundedRect(sx - slotW / 2, sy - slotH / 2, slotW, slotH, 10);
      this.trayGfx.lineStyle(isSelected ? 2.5 : 1, isSelected ? 0xc86d51 : 0xd5c8b0, 1);
      this.trayGfx.strokeRoundedRect(sx - slotW / 2, sy - slotH / 2, slotW, slotH, 10);

      const spec = WEIGHT_SPECS[mass];
      const spr = this.add
        .image(sx, sy - 7, spec.textureKey)
        .setOrigin(0.5)
        .setScale(isCompact ? 0.14 : 0.165)
        .setAlpha(cnt > 0 ? 1 : 0.25)
        .setDepth(32);
      this.traySprites.push(spr);

      const qtyText = this.mode === 'sandbox' ? `${mass} kg` : `${mass}kg ×${cnt}`;
      const lbl = this.add
        .text(sx, sy + slotH / 2 - 11, qtyText, {
          fontFamily: 'SpaceMonoBold, monospace',
          fontSize: '11px',
          color: cnt > 0 ? '#2C2824' : '#9B9082',
        })
        .setOrigin(0.5)
        .setDepth(33);
      this.trayTexts.push(lbl);
    });
  }

  private layoutAll(): void {
    const { width, height } = this.scale;
    const bgScale = Math.max(width / this.bg.width, height / this.bg.height);
    this.bg.setPosition(width / 2, height / 2).setScale(bgScale);

    const floorY = height * 0.91;
    const artistH = Math.min(height * 0.36, 225);
    this.artistSprite.setScale(artistH / 512).setY(floorY);
    this.artistX = Phaser.Math.Clamp(this.artistX, 70, width - 70);
    this.artistSprite.setX(this.artistX);

    // Top HUD backing plate
    this.hudGfx.clear();
    this.hudGfx.fillStyle(0xfaf7f1, 0.86);
    this.hudGfx.fillRoundedRect(104, 14, Math.min(340, width * 0.4), 40, 9);
    this.hudGfx.lineStyle(1.5, 0xc9a45c, 0.85);
    this.hudGfx.strokeRoundedRect(104, 14, Math.min(340, width * 0.4), 40, 9);
  }

  private handleResize(): void {
    if (!this.scene || !this.scene.isActive('WorkshopScene')) return;
    this.buildHUD();
    this.rebuildTrayUI();
    this.layoutAll();
    if (this.sim.cleared) {
      this.showClearModal();
    } else if (this.sim.toppled) {
      this.showToppleModal();
    }
  }

  public toggleCalipers(): void {
    if (!this.calipersUnlocked) {
      this.showToast('Complete Stage 01 (or try Warmup Sandbox) to unlock Precision Calipers!');
      return;
    }
    this.calipersOn = !this.calipersOn;
    soundManager.playCaliperClick();
    this.buildHUD();
    this.layoutAll();
    this.syncGameHandle();
  }

  private toggleMute(): void {
    const muted = soundManager.toggleMute();
    if (this.muteBtnText) {
      this.muteBtnText.setText(muted ? 'MUTE' : 'SFX');
    }
  }

  private showToast(msg: string): void {
    this.toastText.setText(msg).setVisible(true).setAlpha(1);
    this.toastTimer = 3.2;
  }

  private restartStage(): void {
    this.modalContainer.removeAll(true);
    this.sim.reset(this.level);
    this.selectedTrayMass = null;
    this.syncWeightVisuals();
    this.rebuildTrayUI();
    this.syncGameHandle();
  }

  private goToTitle(): void {
    this.scene.start('TitleScene');
  }

  private handleLevelClear(): void {
    soundManager.playLevelClear();
    const save = getCachedSave();
    const newlyUnlockedCalipers = !save.calipersUnlocked && this.levelIndex === 1;
    this.calipersUnlocked = true;

    const completed = Array.from(new Set([...save.completedLevels, this.levelIndex]));
    const nextUnlock = Math.min(WORKSHOP_LEVELS.length, Math.max(save.unlockedLevel, this.levelIndex + 1));
    this.score = Math.max(save.bestScore, completed.length * 100);

    void persistSaveData({
      unlockedLevel: nextUnlock,
      completedLevels: completed,
      calipersUnlocked: true,
      bestScore: this.score,
    });

    for (const b of this.sim.beams) {
      this.spawnSparkles(b.pivotX, b.pivotY, 0xead49b, 16);
    }

    if (newlyUnlockedCalipers) {
      this.showToast('PRECISION CALIPERS UNLOCKED! Press C to toggle exact r & τ lines');
    }

    this.showClearModal(newlyUnlockedCalipers);
    this.syncGameHandle();
  }

  private handleToppled(): void {
    soundManager.playTopple();
    this.showToppleModal();
    this.syncGameHandle();
  }

  private showClearModal(unlockedCalipers = false): void {
    this.modalContainer.removeAll(true);
    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2;
    const cardW = Math.min(width - 40, 440);
    const cardH = unlockedCalipers ? 250 : 214;

    const bg = this.add.graphics();
    bg.fillStyle(0x23201c, 0.35);
    bg.fillRect(0, 0, width, height);
    bg.fillStyle(0xfaf7f1, 0.97);
    bg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    bg.lineStyle(2, 0x5b9a76, 1);
    bg.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    this.modalContainer.add(bg);

    const kicker = this.add
      .text(cx, cy - cardH / 2 + 28, 'ROTATIONAL EQUILIBRIUM  ·  Στ = 0', {
        fontFamily: 'SpaceMonoBold, monospace',
        fontSize: '12px',
        color: '#466B5A',
      })
      .setOrigin(0.5);
    const title = this.add
      .text(cx, cy - cardH / 2 + 64, 'Sculpture Balanced!', {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '30px',
        color: '#23201C',
      })
      .setOrigin(0.5);
    this.modalContainer.add([kicker, title]);

    if (unlockedCalipers) {
      const unlockTxt = this.add
        .text(cx, cy - 2, 'New Tool Unlocked: Precision Calipers (exact r & τ lines)', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '13px',
          color: '#2F4D7A',
          wordWrap: { width: cardW - 44 },
          align: 'center',
        })
        .setOrigin(0.5);
      this.modalContainer.add(unlockTxt);
    }

    const hasNext = this.levelIndex < WORKSHOP_LEVELS.length;
    const btnY = cy + cardH / 2 - 48;

    this.createModalButton(
      cx - 92,
      btnY,
      156,
      44,
      'STAGE SELECT',
      0xefe8da,
      '#2C2824',
      () => this.goToTitle()
    );
    this.createModalButton(
      cx + 92,
      btnY,
      164,
      44,
      hasNext ? 'NEXT STAGE →' : 'ALL COMPLETE ✓',
      0x466b5a,
      '#FAF7F1',
      () => {
        if (hasNext) {
          this.scene.start('WorkshopScene', {
            mode: 'workshop',
            levelIndex: this.levelIndex + 1,
          });
        } else {
          this.goToTitle();
        }
      }
    );
  }

  private showToppleModal(): void {
    this.modalContainer.removeAll(true);
    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2;
    const cardW = Math.min(width - 40, 400);
    const cardH = 196;

    const bg = this.add.graphics();
    bg.fillStyle(0x23201c, 0.35);
    bg.fillRect(0, 0, width, height);
    bg.fillStyle(0xfaf7f1, 0.97);
    bg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    bg.lineStyle(2, 0xc86d51, 1);
    bg.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    this.modalContainer.add(bg);

    const title = this.add
      .text(cx, cy - 42, 'Gust Toppled the Mobile!', {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '26px',
        color: '#23201C',
      })
      .setOrigin(0.5);
    const desc = this.add
      .text(cx, cy - 4, 'Counterbalance swiftly before the tilt passes 32°.', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#5C5449',
      })
      .setOrigin(0.5);
    this.modalContainer.add([title, desc]);

    this.createModalButton(cx, cy + 48, 176, 44, 'RETRY STAGE', 0xc86d51, '#FAF7F1', () =>
      this.restartStage()
    );
  }

  private createModalButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fill: number,
    textColor: string,
    onClick: () => void
  ): void {
    const g = this.add.graphics();
    g.fillStyle(fill, 1);
    g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);
    g.lineStyle(1.5, 0xc9a45c, 0.9);
    g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 10);
    const txt = this.add
      .text(x, y, label, {
        fontFamily: 'SpaceMonoBold, monospace',
        fontSize: '13px',
        color: textColor,
      })
      .setOrigin(0.5);
    const zone = this.add
      .zone(x, y, Math.max(w, 44), Math.max(h, 44))
      .setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => {
      soundManager.unlock();
      soundManager.playCaliperClick();
      onClick();
    });
    this.modalContainer.add([g, txt, zone]);
  }

  private spawnSparkles(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 68;
      this.motes.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 15,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        color,
        radius: 2 + Math.random() * 2.5,
      });
    }
  }

  public stepSimulation(seconds: number): void {
    const step = 1 / 60;
    let remaining = seconds;
    while (remaining > 0) {
      const dt = Math.min(step, remaining);
      this.sim.step(dt);
      remaining -= dt;
    }
    this.syncGameHandle();
  }

  private syncGameHandle(): void {
    if (!window.game) return;
    window.game.state = {
      screen: this.sim.cleared ? 'level_clear' : this.sim.toppled ? 'toppled' : 'playing',
      mode: this.mode,
      levelIndex: this.levelIndex,
      score: this.score,
      lives: this.sim.toppled ? 0 : 3,
      balancedBeams: this.sim.getBalancedCount(),
      totalBeams: this.sim.beams.length,
      calipersOn: this.calipersOn,
      calipersUnlocked: this.calipersUnlocked,
      windActive: this.sim.windActive,
      player: { x: Math.round(this.artistX), y: Math.round(this.artistSprite?.y ?? 0) },
    };
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.sim.step(dt);

    // Update world transforms of the mobile / crane
    const { width, height } = this.scale;
    const scale = this.getStageScale();
    const isCrane = this.sim.beams[0]?.config.isCrane;
    const originX = isCrane ? width * 0.44 : width * 0.5;
    const ceilingY = isCrane ? Math.max(82, height * 0.14) : 64;
    this.sim.updateWorldTransforms(originX, ceilingY, scale);

    // Artist rolling ladder movement (keyboard + smooth click/drag auto-roll)
    let moveDir = 0;
    if (this.cursors?.left.isDown || this.keyA?.isDown) moveDir -= 1;
    if (this.cursors?.right.isDown || this.keyD?.isDown) moveDir += 1;

    if (moveDir !== 0) {
      this.artistTargetX = null;
      this.artistX = Phaser.Math.Clamp(this.artistX + moveDir * 290 * dt, 70, width - 70);
      this.artistFacingRight = moveDir > 0;
      soundManager.playLadderRoll();
    } else if (this.artistTargetX !== null) {
      const dx = this.artistTargetX - this.artistX;
      if (Math.abs(dx) > 4) {
        this.artistX += Math.sign(dx) * Math.min(Math.abs(dx), 260 * dt);
        this.artistFacingRight = dx > 0;
        soundManager.playLadderRoll();
      } else {
        this.artistTargetX = null;
      }
    }
    this.artistSprite.setX(this.artistX).setFlipX(!this.artistFacingRight);

    // Toast fade
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastText.setVisible(false);
      } else if (this.toastTimer < 0.6) {
        this.toastText.setAlpha(this.toastTimer / 0.6);
      }
    }

    // Update HUD status text
    const bal = this.sim.getBalancedCount();
    const tot = this.sim.beams.length;
    if (this.mode === 'sandbox') {
      this.statusText
        .setText(
          bal === tot
            ? `EQUILIBRIUM  ·  ${bal}/${tot} BALANCED`
            : `SANDBOX  ·  ${bal}/${tot} BALANCED`
        )
        .setColor(bal === tot ? '#466B5A' : '#8C6D32');
    } else {
      const holdPct = Math.round((this.sim.allBalancedHold / HOLD_TO_CLEAR_SEC) * 100);
      this.statusText
        .setText(
          bal === tot && holdPct > 0
            ? `HOLDING EQUILIBRIUM ${holdPct}%`
            : `${bal}/${tot} PIVOTS BALANCED`
        )
        .setColor(bal === tot ? '#466B5A' : '#C86D51');
    }

    if (this.level.wind.enabled) {
      if (this.sim.windActive) {
        const arrow = this.sim.windDirection > 0 ? '→' : '←';
        this.windPillText
          .setText(`GUST ${arrow}  ACTIVE`)
          .setColor('#C86D51');
      } else {
        this.windPillText
          .setText(`WIND IN ${Math.ceil(this.sim.windCountdown)}s`)
          .setColor('#2F4D7A');
      }
    }

    this.renderScene(dt);
    this.syncGameHandle();
  }

  private renderScene(dt: number): void {
    this.labelPoolIndex = 0;
    this.craneGfx.clear();
    this.tensionGfx.clear();
    this.mobileGfx.clear();
    this.caliperGfx.clear();
    this.windGfx.clear();
    this.fxGfx.clear();

    const { width, height } = this.scale;

    // 1. Wind ribbons
    if (this.sim.windIntensity > 0.02) {
      for (const s of this.windStreaks) {
        s.x += s.speed * this.sim.windDirection * (0.5 + this.sim.windIntensity) * dt;
        if (s.x > width + 80) s.x = -80;
        if (s.x < -80) s.x = width + 80;
        this.windGfx.lineStyle(2, 0x7b98b2, s.alpha * this.sim.windIntensity);
        this.windGfx.beginPath();
        this.windGfx.moveTo(s.x, s.y);
        this.windGfx.lineTo(s.x + s.len * this.sim.windDirection, s.y + Math.sin(s.x * 0.02) * 5);
        this.windGfx.strokePath();
      }
    }

    // 2. Crane Mast (for Harbor Crane stages)
    const rootBeam = this.sim.beams[0];
    if (rootBeam && rootBeam.config.isCrane) {
      this.drawHarborCraneMast(rootBeam, height * 0.955);
    }

    // 3. Beams, Suspension Wires, Stretchy Dotted Tension Lines, and Slots
    for (const b of this.sim.beams) {
      this.drawBeamAndTension(b);
    }

    // 4. Drag snap preview
    if (this.dragState.active && this.dragState.snapTarget) {
      const snap = this.dragState.snapTarget;
      this.drawDottedLine(
        this.tensionGfx,
        this.dragState.x,
        this.dragState.y,
        snap.x,
        snap.y,
        0x5b9a76,
        0.85,
        2,
        6
      );
      this.mobileGfx.lineStyle(2.5, 0x5b9a76, 0.95);
      this.mobileGfx.strokeCircle(snap.x, snap.y, 12);
    }

    // 5. Update Hanging Weight Sprites
    const hangDrop = 24 * Math.max(0.75, this.getStageScale());
    for (const w of this.sim.weights) {
      const vis = this.weightVisuals.get(w.id);
      const pos = this.sim.getSlotWorldPosition(w.beamId, w.slot);
      const beam = this.sim.getBeam(w.beamId);
      if (!vis || !pos || !beam) continue;

      const tensionStretch = 1 + beam.maxTensionRatio * 0.25;
      const drop = hangDrop * tensionStretch;
      const wx = pos.x + Math.sin(w.swingAngle) * drop;
      const wy = pos.y + Math.cos(w.swingAngle) * drop;

      // Stretchy dotted tension wire from rod slot to weight
      const wireColor = beam.balanced
        ? 0x5b9a76
        : beam.maxTensionRatio > 0.45
          ? 0xd96b43
          : 0x8b6b2e;
      this.drawDottedLine(
        this.tensionGfx,
        pos.x,
        pos.y,
        wx,
        wy + 4,
        wireColor,
        0.85,
        1.8 + beam.maxTensionRatio * 1.4,
        4 + beam.maxTensionRatio * 3
      );

      vis.sprite
        .setPosition(wx, wy)
        .setScale(this.getWeightScale(w.mass))
        .setRotation(w.swingAngle * 0.75);

      const badgeY = wy + vis.sprite.displayHeight * 0.52;
      vis.badgeBg.clear();
      vis.badgeBg.fillStyle(w.locked ? 0x23201c : 0x3b3630, 0.78);
      vis.badgeBg.fillRoundedRect(wx - 17, badgeY - 9, 34, 18, 6);
      vis.badgeText.setPosition(wx, badgeY).setText(w.locked ? `${w.mass}kg` : `${w.mass}kg`);
    }

    // 6. Precision Calipers Drafting Overlay
    if (this.calipersOn) {
      for (const b of this.sim.beams) {
        this.drawCalipersForBeam(b);
      }
    }

    // Hide unused pooled labels
    for (let i = this.labelPoolIndex; i < this.dynamicLabels.length; i++) {
      this.dynamicLabels[i].setVisible(false);
    }

    // 7. Sparkle motes
    for (let i = this.motes.length - 1; i >= 0; i--) {
      const m = this.motes[i];
      m.life += dt;
      if (m.life >= m.maxLife) {
        this.motes.splice(i, 1);
        continue;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.vy += 45 * dt;
      const a = 1 - m.life / m.maxLife;
      this.fxGfx.fillStyle(m.color, a);
      this.fxGfx.fillCircle(m.x, m.y, m.radius * a);
    }
  }

  private drawHarborCraneMast(root: BeamRuntimeState, pierY: number): void {
    const g = this.craneGfx;
    const mastW = 28;
    const topY = root.pivotY;
    const leftX = root.pivotX - mastW / 2;
    const rightX = root.pivotX + mastW / 2;

    // Steel tower rails
    g.lineStyle(4, 0x4b5c6b, 0.92);
    g.lineBetween(leftX, topY, leftX - 6, pierY);
    g.lineBetween(rightX, topY, rightX + 6, pierY);

    // Architectural lattice cross-bracing
    const steps = 8;
    g.lineStyle(2, 0x6b7f90, 0.75);
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const y0 = Phaser.Math.Linear(topY, pierY, t0);
      const y1 = Phaser.Math.Linear(topY, pierY, t1);
      const lx0 = Phaser.Math.Linear(leftX, leftX - 6, t0);
      const rx0 = Phaser.Math.Linear(rightX, rightX + 6, t0);
      const lx1 = Phaser.Math.Linear(leftX, leftX - 6, t1);
      const rx1 = Phaser.Math.Linear(rightX, rightX + 6, t1);
      g.lineBetween(lx0, y0, rx1, y1);
      g.lineBetween(rx0, y0, lx1, y1);
      g.lineBetween(lx0, y0, rx0, y0);
    }

    // Pier base footing
    g.fillStyle(0x3a4854, 1);
    g.fillRoundedRect(root.pivotX - 30, pierY - 14, 60, 16, 4);

    // Top A-frame apex above crane pivot
    const apexY = topY - 42;
    g.lineStyle(3, 0x4b5c6b, 0.9);
    g.lineBetween(leftX, topY, root.pivotX, apexY);
    g.lineBetween(rightX, topY, root.pivotX, apexY);
    g.fillStyle(0xc9a45c, 1);
    g.fillCircle(root.pivotX, apexY, 5);

    // Subtle stay cables to crane jib ends
    const lx = root.pivotX + Math.cos(root.angle) * (root.config.leftUnits * root.unitPx);
    const ly = root.pivotY + Math.sin(root.angle) * (root.config.leftUnits * root.unitPx);
    const rx = root.pivotX + Math.cos(root.angle) * (root.config.rightUnits * root.unitPx);
    const ry = root.pivotY + Math.sin(root.angle) * (root.config.rightUnits * root.unitPx);
    g.lineStyle(1.5, 0x8b6b2e, 0.55);
    g.lineBetween(root.pivotX, apexY, lx, ly);
    g.lineBetween(root.pivotX, apexY, rx, ry);
  }

  private drawBeamAndTension(b: BeamRuntimeState): void {
    const g = this.mobileGfx;
    const tg = this.tensionGfx;

    // Suspension cable from ceiling or parent slot (skip for crane root which sits on mast)
    if (!b.config.isCrane) {
      if (!b.config.parentBeamId) {
        // Ceiling brass mount
        g.fillStyle(0x8b6b2e, 0.9);
        g.fillRoundedRect(b.anchorX - 16, b.anchorY - 4, 32, 8, 3);
      }
      const cableCol = b.balanced ? 0x5b9a76 : 0x8b6b2e;
      g.lineStyle(2, cableCol, 0.8);
      g.lineBetween(b.anchorX, b.anchorY, b.pivotX, b.pivotY);
    }

    const leftDist = b.config.leftUnits * b.unitPx;
    const rightDist = b.config.rightUnits * b.unitPx;
    const cos = Math.cos(b.angle);
    const sin = Math.sin(b.angle);

    const lx = b.pivotX + cos * leftDist;
    const ly = b.pivotY + sin * leftDist;
    const rx = b.pivotX + cos * rightDist;
    const ry = b.pivotY + sin * rightDist;

    // Stretchy dotted torque-pull lines on the heavier side of the beam
    if (Math.abs(b.netTorqueNm) > 0.5) {
      const heavySign = Math.sign(b.netTorqueNm);
      const endX = heavySign > 0 ? rx : lx;
      const endY = heavySign > 0 ? ry : ly;
      const pullColor = b.maxTensionRatio > 0.5 ? 0xd96b43 : 0xc9963b;
      const dropLen = 22 + b.maxTensionRatio * 34;
      this.drawDottedLine(
        tg,
        endX,
        endY,
        endX,
        endY + dropLen,
        pullColor,
        0.5 + b.maxTensionRatio * 0.45,
        2,
        5 + b.maxTensionRatio * 4
      );
      // Small downward tension chevron
      tg.lineStyle(2, pullColor, 0.75);
      tg.lineBetween(endX - 5, endY + dropLen - 5, endX, endY + dropLen);
      tg.lineBetween(endX + 5, endY + dropLen - 5, endX, endY + dropLen);
    }

    // Rod rendering: Harbor crane truss vs Scandinavian brushed brass rod
    if (b.config.isCrane) {
      // Architectural Nordic crane boom
      const trussH = 14;
      const nx = -sin * trussH;
      const ny = cos * trussH;
      g.lineStyle(4, 0x3b4d5c, 1);
      g.lineBetween(lx, ly, rx, ry);
      g.lineStyle(3, 0xc9a45c, 0.95);
      g.lineBetween(lx + nx, ly + ny, rx + nx, ry + ny);
      g.lineStyle(1.5, 0x6b7f90, 0.75);
      for (let u = b.config.leftUnits; u < b.config.rightUnits; u++) {
        const x0 = b.pivotX + cos * (u * b.unitPx);
        const y0 = b.pivotY + sin * (u * b.unitPx);
        const x1 = b.pivotX + cos * ((u + 1) * b.unitPx);
        const y1 = b.pivotY + sin * ((u + 1) * b.unitPx);
        g.lineBetween(x0, y0, x1 + nx, y1 + ny);
        g.lineBetween(x0 + nx, y0 + ny, x1, y1);
      }
    } else {
      // Shadow + brushed brass body + highlight
      g.lineStyle(7, 0x8b6b2e, 0.75);
      g.lineBetween(lx, ly + 1.5, rx, ry + 1.5);
      g.lineStyle(5, 0xc9a45c, 1);
      g.lineBetween(lx, ly, rx, ry);
      g.lineStyle(1.5, 0xf3e4b8, 0.85);
      g.lineBetween(lx, ly - 1.2, rx, ry - 1.2);
    }

    // Machined brass end caps
    g.fillStyle(0x8b6b2e, 1);
    g.fillCircle(lx, ly, 4.5);
    g.fillCircle(rx, ry, 4.5);

    // Slot notches along the rod
    const highlightAvailable = this.dragState.active || this.selectedTrayMass !== null;
    for (let s = b.config.leftUnits; s <= b.config.rightUnits; s++) {
      if (s === 0) continue;
      const sx = b.pivotX + cos * (s * b.unitPx);
      const sy = b.pivotY + sin * (s * b.unitPx);
      const occupied = this.sim.isSlotOccupied(b.config.id, s, this.dragState.weightId);

      if (!occupied && highlightAvailable) {
        g.fillStyle(0x5b9a76, 0.22);
        g.fillCircle(sx, sy, 10);
        g.lineStyle(1.5, 0x5b9a76, 0.85);
        g.strokeCircle(sx, sy, 6.5);
      } else {
        g.fillStyle(0xfaf7f1, 0.9);
        g.fillCircle(sx, sy, 3.2);
        g.lineStyle(1.2, 0x8b6b2e, 0.9);
        g.strokeCircle(sx, sy, 3.8);
      }

      // Subtle slot number when placing or calipers enabled
      if (highlightAvailable || this.calipersOn) {
        const lbl = this.acquireLabel();
        if (lbl) {
          lbl
            .setPosition(sx, sy - 16)
            .setText(`${Math.abs(s)}m`)
            .setFontSize('10px')
            .setColor('#6E6254')
            .setBackgroundColor('rgba(250, 247, 241, 0.72)')
            .setVisible(true);
        }
      }
    }

    // Glowing Pivot Hub
    if (b.balanced) {
      const pulse = 14 + Math.sin(this.sim.elapsedSec * 4.5) * 3;
      g.fillStyle(0x5b9a76, 0.24);
      g.fillCircle(b.pivotX, b.pivotY, pulse);
      g.lineStyle(2, 0x5b9a76, 0.85);
      g.strokeCircle(b.pivotX, b.pivotY, 10);
    } else if (Math.abs(b.angle) > CRITICAL_ANGLE_RAD * 0.78) {
      g.fillStyle(0xd96b43, 0.28);
      g.fillCircle(b.pivotX, b.pivotY, 16);
    }

    g.fillStyle(0xfaf7f1, 1);
    g.fillCircle(b.pivotX, b.pivotY, 7);
    g.lineStyle(2.5, b.balanced ? 0x466b5a : 0x8b6b2e, 1);
    g.strokeCircle(b.pivotX, b.pivotY, 7);

    // Hold-to-clear equilibrium arc around root pivot
    if (
      b === this.sim.beams[0] &&
      this.mode === 'workshop' &&
      this.sim.allBalancedHold > 0.05 &&
      !this.sim.cleared
    ) {
      const pct = Math.min(1, this.sim.allBalancedHold / HOLD_TO_CLEAR_SEC);
      g.lineStyle(3.5, 0x466b5a, 0.95);
      g.beginPath();
      g.arc(
        b.pivotX,
        b.pivotY,
        16,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * pct,
        false
      );
      g.strokePath();
    }
  }

  private drawCalipersForBeam(b: BeamRuntimeState): void {
    const cg = this.caliperGfx;
    const cos = Math.cos(b.angle);
    const sin = Math.sin(b.angle);

    // Net torque badge right above the pivot
    const netLabel = this.acquireLabel();
    if (netLabel) {
      const sign = b.netTorqueNm > 0.4 ? '+' : '';
      netLabel
        .setPosition(b.pivotX, b.pivotY - 30)
        .setText(`Στ = ${sign}${Math.round(b.netTorqueNm)} N·m`)
        .setFontSize('11px')
        .setColor(b.balanced ? '#2D5A43' : '#A64628')
        .setBackgroundColor(b.balanced ? 'rgba(229, 243, 234, 0.94)' : 'rgba(252, 236, 230, 0.94)')
        .setVisible(true);
    }

    // Caliper lever-arm brackets for each weight on this beam
    const weights = this.sim.getWeightsOnBeam(b.config.id);
    for (const w of weights) {
      const dist = w.slot * b.unitPx;
      const sx = b.pivotX + cos * dist;
      const sy = b.pivotY + sin * dist;
      const offsetY = -10;
      const p0x = b.pivotX;
      const p0y = b.pivotY + offsetY;
      const p1x = sx;
      const p1y = sy + offsetY;

      cg.lineStyle(1.4, 0x2f4d7a, 0.72);
      cg.lineBetween(p0x, p0y, p1x, p1y);
      cg.lineBetween(p1x, p1y - 4, p1x, p1y + 4);

      const tau = w.slot * w.mass * GRAVITY;
      const tauLbl = this.acquireLabel();
      if (tauLbl) {
        const sign = tau > 0 ? '+' : '';
        tauLbl
          .setPosition(sx, sy + 72)
          .setText(`r=${Math.abs(w.slot)}m · ${sign}${tau}N·m`)
          .setFontSize('10px')
          .setColor('#2F4D7A')
          .setBackgroundColor('rgba(250, 247, 241, 0.9)')
          .setVisible(true);
      }
    }

    // Caliper tag for hanging sub-beams
    for (const child of this.sim.beams) {
      if (child.config.parentBeamId === b.config.id && child.config.parentSlot !== null) {
        const dist = child.config.parentSlot * b.unitPx;
        const sx = b.pivotX + cos * dist;
        const sy = b.pivotY + sin * dist;
        const subTau = child.config.parentSlot * child.subtreeMassKg * GRAVITY;
        const lbl = this.acquireLabel();
        if (lbl) {
          const sign = subTau > 0 ? '+' : '';
          lbl
            .setPosition(sx, sy + 24)
            .setText(`tier ${child.subtreeMassKg}kg (${sign}${subTau}N·m)`)
            .setFontSize('10px')
            .setColor('#8C6D32')
            .setBackgroundColor('rgba(250, 247, 241, 0.9)')
            .setVisible(true);
        }
      }
    }
  }

  private drawDottedLine(
    g: Phaser.GameObjects.Graphics,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: number,
    alpha: number,
    width: number,
    dashLen: number
  ): void {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    const steps = Math.max(1, Math.floor(dist / (dashLen * 1.8)));
    g.lineStyle(width, color, alpha);
    for (let i = 0; i <= steps; i++) {
      const t0 = (i * dashLen * 1.8) / dist;
      const t1 = Math.min(1, (i * dashLen * 1.8 + dashLen) / dist);
      if (t0 >= 1) break;
      g.lineBetween(x0 + dx * t0, y0 + dy * t0, x0 + dx * t1, y0 + dy * t1);
    }
  }

  private acquireLabel(): Phaser.GameObjects.Text | null {
    if (this.labelPoolIndex >= this.dynamicLabels.length) return null;
    return this.dynamicLabels[this.labelPoolIndex++];
  }
}
