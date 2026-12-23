import Phaser from 'phaser';
import { AudioController } from '../audio';
import { BOT_CATALOG, BOT_ORDER, ROUNDS, TURBO_TIERS } from '../levels';
import { TugPhysicsSim } from '../physics';
import {
  DEFAULT_SAVE,
  isCoarsePointer,
  loadSaveData,
  persistSaveData,
  registerAutoSave,
  vibrateLight,
} from '../platform';
import {
  BotTypeId,
  DeployedBot,
  GameScreen,
  GameStateSnapshot,
  SaveData,
  Side,
} from '../types';

interface BotVisual {
  uid: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Sprite;
  badgeBg: Phaser.GameObjects.Graphics;
  badgeText: Phaser.GameObjects.Text;
  coilGfx: Phaser.GameObjects.Graphics;
  baseScale: number;
  side: Side;
  typeId: BotTypeId;
  locked: boolean;
}

interface ElectricSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
  lineWidth: number;
}

interface FloatingCallout {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

const BOT_OPAQUE_HEIGHT: Record<BotTypeId, number> = {
  bot_10n: 248,
  bot_20n: 227,
  bot_30n: 288,
  bot_50n: 320,
};

export class ArenaScene extends Phaser.Scene {
  private sim = new TugPhysicsSim();
  private audio!: AudioController;
  private saveData: SaveData = { ...DEFAULT_SAVE };
  private unsubscribeAutoSave: (() => void) | null = null;

  private screen: GameScreen = 'title';
  private roundIndex = 0;
  private score = 0;
  private lives = 3;
  private isPaused = false;
  private simAccumTime = 0;

  // World & camera layout metrics
  private viewW = 1280;
  private viewH = 720;
  private floorY = 470;
  private ropeY = 410;
  private pixelsPerMeter = 76;
  private cameraWorldX = 0;

  // World layers
  private bgTile!: Phaser.GameObjects.TileSprite;
  private floorGfx!: Phaser.GameObjects.Graphics;
  private ropeGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private vectorGfx!: Phaser.GameObjects.Graphics;

  // Coach & Center Knot
  private coachSprite!: Phaser.GameObjects.Sprite;
  private coachWhistleGlow!: Phaser.GameObjects.Graphics;
  private knotSprite!: Phaser.GameObjects.Image;
  private knotSnapOffset = 0;

  // Vector labels (world-anchored)
  private leftVecText!: Phaser.GameObjects.Text;
  private rightVecText!: Phaser.GameObjects.Text;
  private netVecText!: Phaser.GameObjects.Text;
  private kinematicsText!: Phaser.GameObjects.Text;
  private holdBarGfx!: Phaser.GameObjects.Graphics;

  // Deployed bot visuals
  private botVisuals = new Map<number, BotVisual>();

  // Particles & FX
  private sparks: ElectricSpark[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private callouts: FloatingCallout[] = [];
  private sparkleSeeds: Array<{ m: number; yOff: number; phase: number }> = [];
  private shakeTimer = 0;
  private shakeIntensity = 0;

  // HUD containers (screen-space, scrollFactor 0)
  private hudRoot!: Phaser.GameObjects.Container;
  private topHudGfx!: Phaser.GameObjects.Graphics;
  private roundBadgeText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private sparksText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private goalText!: Phaser.GameObjects.Text;
  private tensionLabelText!: Phaser.GameObjects.Text;
  private tensionBarGfx!: Phaser.GameObjects.Graphics;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private muteBtnZone!: Phaser.GameObjects.Zone;
  private hintBannerBg!: Phaser.GameObjects.Graphics;
  private hintBannerText!: Phaser.GameObjects.Text;

  // Bottom Control Dock
  private dockContainer!: Phaser.GameObjects.Container;
  private dockBg!: Phaser.GameObjects.Graphics;
  private leftDockTitle!: Phaser.GameObjects.Text;
  private rightDockTitle!: Phaser.GameObjects.Text;
  private dockBotButtons: Array<{
    side: Side;
    typeId: BotTypeId;
    container: Phaser.GameObjects.Container;
    bg: Phaser.GameObjects.Graphics;
    icon: Phaser.GameObjects.Image;
    label: Phaser.GameObjects.Text;
    zone: Phaser.GameObjects.Zone;
  }> = [];

  // Center action buttons
  private whistleBtnContainer!: Phaser.GameObjects.Container;
  private whistleBtnBg!: Phaser.GameObjects.Graphics;
  private whistleBtnText!: Phaser.GameObjects.Text;
  private whistleBtnZone!: Phaser.GameObjects.Zone;

  private turboBtnContainer!: Phaser.GameObjects.Container;
  private turboBtnBg!: Phaser.GameObjects.Graphics;
  private turboBtnText!: Phaser.GameObjects.Text;
  private turboBtnZone!: Phaser.GameObjects.Zone;

  private clearBtnContainer!: Phaser.GameObjects.Container;
  private clearBtnBg!: Phaser.GameObjects.Graphics;
  private clearBtnText!: Phaser.GameObjects.Text;
  private clearBtnZone!: Phaser.GameObjects.Zone;

  // Overlays (Title, Round End, Shop, Game Over / Victory)
  private overlayContainer!: Phaser.GameObjects.Container;
  private titlePulse = 0;

  // Gamepad polling state
  private padPrevButtons: boolean[] = [];

  constructor() {
    super({ key: 'ArenaScene' });
  }

  public init(): void {
    this.screen = 'title';
    this.roundIndex = 0;
    this.score = 0;
    this.lives = 3;
    this.isPaused = false;
    this.simAccumTime = 0;
    this.cameraWorldX = 0;
    this.knotSnapOffset = 0;
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.sparks = [];
    this.shockwaves = [];
    this.callouts = [];
    this.botVisuals.clear();
    this.dockBotButtons = [];
    this.padPrevButtons = [];
  }

  public create(): void {
    this.audio = new AudioController(this, false);

    // Pre-generate sparkle seeds along the floor
    this.sparkleSeeds = [];
    for (let i = 0; i < 34; i++) {
      this.sparkleSeeds.push({
        m: -6.5 + (i / 33) * 13.0,
        yOff: (i % 3 - 1) * 18,
        phase: i * 0.73,
      });
    }

    this.buildWorld();
    this.buildHud();
    this.buildOverlayContainer();

    // Load initial round in background so live world is animated behind Title Screen
    this.sim.loadRound(ROUNDS[0], this.saveData.turboLevel);
    this.syncBotVisuals();

    // Responsive layout
    this.layoutAll(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);

    // Keyboard controls
    this.bindKeyboard();

    // First gesture audio unlock
    this.input.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
    });

    // Hydrate saved state asynchronously without blocking boot
    loadSaveData().then((loaded) => {
      this.saveData = loaded;
      this.audio.setMuted(loaded.muted);
      this.updateMuteButton();
      if (this.screen === 'title') {
        this.renderTitleOverlay();
      }
      this.sparksText?.setText(`⚡ ${this.saveData.sparks}`);
    });

    this.unsubscribeAutoSave = registerAutoSave(() => ({
      ...this.saveData,
      highScore: Math.max(this.saveData.highScore, this.score),
      highestRound: Math.max(this.saveData.highestRound, this.roundIndex + 1),
      muted: this.audio.isMuted(),
    }));

    this.events.once('shutdown', this.handleShutdown, this);

    // Show Title Overlay over live animated arena
    this.renderTitleOverlay();

    // Register window.game handle
    this.registerWindowHandle();
  }

  private handleShutdown(): void {
    this.scale.off('resize', this.handleResize, this);
    if (this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave();
      this.unsubscribeAutoSave = null;
    }
    this.audio?.destroy();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.sys || !this.sys.isActive()) return;
    this.layoutAll(gameSize.width, gameSize.height);
  }

  // ---------------------------------------------------------------------------
  // WORLD CONSTRUCTION
  // ---------------------------------------------------------------------------
  private buildWorld(): void {
    this.bgTile = this.add.tileSprite(0, 0, 1280, 720, 'arena_bg').setOrigin(0, 0).setDepth(0);

    this.floorGfx = this.add.graphics().setDepth(5);
    this.coachWhistleGlow = this.add.graphics().setDepth(8);

    this.coachSprite = this.add
      .sprite(0, 0, 'coach_whistle_sheet', 0)
      .setOrigin(0.5, 1)
      .setDepth(9);
    if (this.anims.exists('coach_idle')) {
      this.coachSprite.play('coach_idle');
    }

    this.ropeGfx = this.add.graphics().setDepth(12);
    this.knotSprite = this.add.image(0, 0, 'knot_emblem').setOrigin(0.5, 0.5).setDepth(16);

    this.fxGfx = this.add.graphics().setDepth(25);
    this.vectorGfx = this.add.graphics().setDepth(26);
    this.holdBarGfx = this.add.graphics().setDepth(27);

    const vecStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Bangers, sans-serif',
      fontSize: '26px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 6,
      letterSpacing: 1,
    };

    this.leftVecText = this.add.text(0, 0, '', { ...vecStyle, color: '#ff6b6b' }).setOrigin(1, 1).setDepth(28);
    this.rightVecText = this.add.text(0, 0, '', { ...vecStyle, color: '#4dd2ff' }).setOrigin(0, 1).setDepth(28);
    this.netVecText = this.add
      .text(0, 0, '', {
        fontFamily: 'Bangers, sans-serif',
        fontSize: '30px',
        color: '#ffe033',
        stroke: '#000000',
        strokeThickness: 7,
        letterSpacing: 1,
      })
      .setOrigin(0.5, 1)
      .setDepth(29);

    this.kinematicsText = this.add
      .text(0, 0, '', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '15px',
        color: '#ffffff',
        backgroundColor: '#0c162be0',
        padding: { x: 10, y: 4 },
        stroke: '#000000',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0)
      .setDepth(29);
  }

  // ---------------------------------------------------------------------------
  // HUD & CONTROL DOCK CONSTRUCTION
  // ---------------------------------------------------------------------------
  private buildHud(): void {
    this.hudRoot = this.add.container(0, 0).setDepth(40);
    this.topHudGfx = this.add.graphics();
    this.tensionBarGfx = this.add.graphics();
    this.hintBannerBg = this.add.graphics();

    this.roundBadgeText = this.add.text(0, 0, 'RD 1/8', {
      fontFamily: 'Bangers, sans-serif',
      fontSize: '24px',
      color: '#ffe033',
      stroke: '#000000',
      strokeThickness: 5,
    }).setOrigin(0, 0.5);

    this.scoreText = this.add.text(0, 0, 'SCORE 0', {
      fontFamily: 'Chakra Petch, sans-serif',
      fontSize: '16px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0, 0.5);

    this.sparksText = this.add.text(0, 0, '⚡ 0', {
      fontFamily: 'Chakra Petch, sans-serif',
      fontSize: '16px',
      color: '#4dd2ff',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0, 0.5);

    this.livesText = this.add.text(0, 0, '♥♥♥', {
      fontFamily: 'Chakra Petch, sans-serif',
      fontSize: '18px',
      color: '#ff5277',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0, 0.5);

    this.goalText = this.add.text(0, 0, '', {
      fontFamily: 'Bangers, sans-serif',
      fontSize: '23px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 5,
      letterSpacing: 1,
    }).setOrigin(0.5, 0.5);

    this.tensionLabelText = this.add.text(0, 0, 'ROPE SAFE LIMIT: 40 N', {
      fontFamily: 'Chakra Petch, sans-serif',
      fontSize: '13px',
      color: '#d9f2ff',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5, 0.5);

    this.hintBannerText = this.add.text(0, 0, '', {
      fontFamily: 'Chakra Petch, sans-serif',
      fontSize: '14px',
      color: '#fff6c2',
      stroke: '#000000',
      strokeThickness: 3,
      align: 'center',
    }).setOrigin(0.5, 0.5);

    // Mute button
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add.text(0, 0, 'SFX ON', {
      fontFamily: 'Chakra Petch, sans-serif',
      fontSize: '13px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5, 0.5);
    this.muteBtnZone = this.add.zone(0, 0, 74, 44).setInteractive({ useHandCursor: true });
    this.muteBtnZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      const next = !this.audio.isMuted();
      this.audio.setMuted(next);
      this.saveData.muted = next;
      persistSaveData(this.saveData);
      this.updateMuteButton();
      if (!next) this.audio.play('sfx_click', 0.6);
    });

    this.hudRoot.add([
      this.topHudGfx,
      this.tensionBarGfx,
      this.hintBannerBg,
      this.roundBadgeText,
      this.scoreText,
      this.sparksText,
      this.livesText,
      this.goalText,
      this.tensionLabelText,
      this.hintBannerText,
      this.muteBtnBg,
      this.muteBtnText,
      this.muteBtnZone,
    ]);

    // Bottom Dock
    this.dockContainer = this.add.container(0, 0).setDepth(42);
    this.dockBg = this.add.graphics();
    this.leftDockTitle = this.add.text(0, 0, '← DEPLOY LEFT BOTS', {
      fontFamily: 'Bangers, sans-serif',
      fontSize: '18px',
      color: '#ff7b7b',
      stroke: '#000000',
      strokeThickness: 4,
      letterSpacing: 1,
    }).setOrigin(0.5, 0.5);

    this.rightDockTitle = this.add.text(0, 0, 'DEPLOY RIGHT BOTS →', {
      fontFamily: 'Bangers, sans-serif',
      fontSize: '18px',
      color: '#5ce1ff',
      stroke: '#000000',
      strokeThickness: 4,
      letterSpacing: 1,
    }).setOrigin(0.5, 0.5);

    this.dockContainer.add([this.dockBg, this.leftDockTitle, this.rightDockTitle]);

    // Create 4 Left + 4 Right bot deploy buttons
    for (const side of ['left', 'right'] as Side[]) {
      for (const typeId of BOT_ORDER) {
        const entry = BOT_CATALOG[typeId];
        const btnC = this.add.container(0, 0);
        const bg = this.add.graphics();
        const icon = this.add.image(0, -10, entry.textureKey).setOrigin(0.5, 0.5);
        if (side === 'right') icon.setFlipX(true);

        const label = this.add.text(0, 20, `+${entry.force} N`, {
          fontFamily: 'Bangers, sans-serif',
          fontSize: '20px',
          color: '#ffffff',
          stroke: '#000000',
          strokeThickness: 4,
        }).setOrigin(0.5, 0.5);

        const zone = this.add.zone(0, 0, 72, 68).setInteractive({ useHandCursor: true });
        zone.on('pointerdown', () => {
          this.audio.unlockAndStartBgm();
          this.deployBot(side, typeId);
          this.tweens.add({
            targets: btnC,
            scaleX: 0.9,
            scaleY: 0.9,
            duration: 65,
            yoyo: true,
          });
        });

        btnC.add([bg, icon, label, zone]);
        this.dockContainer.add(btnC);
        this.dockBotButtons.push({ side, typeId, container: btnC, bg, icon, label, zone });
      }
    }

    // Center Whistle Button
    this.whistleBtnContainer = this.add.container(0, 0);
    this.whistleBtnBg = this.add.graphics();
    this.whistleBtnText = this.add.text(0, 0, 'BLOW WHISTLE!', {
      fontFamily: 'Bangers, sans-serif',
      fontSize: '24px',
      color: '#0e172a',
      stroke: '#fff7cc',
      strokeThickness: 2,
      letterSpacing: 1,
    }).setOrigin(0.5, 0.5);
    this.whistleBtnZone = this.add.zone(0, 0, 172, 48).setInteractive({ useHandCursor: true });
    this.whistleBtnZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.triggerWhistle();
    });
    this.whistleBtnContainer.add([this.whistleBtnBg, this.whistleBtnText, this.whistleBtnZone]);
    this.dockContainer.add(this.whistleBtnContainer);

    // Turbo Actuator Button
    this.turboBtnContainer = this.add.container(0, 0);
    this.turboBtnBg = this.add.graphics();
    this.turboBtnText = this.add.text(0, 0, 'TURBO LOCKED', {
      fontFamily: 'Chakra Petch, sans-serif',
      fontSize: '13px',
      color: '#a8d8ff',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5, 0.5);
    this.turboBtnZone = this.add.zone(0, 0, 108, 36).setInteractive({ useHandCursor: true });
    this.turboBtnZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.triggerTurbo();
    });
    this.turboBtnContainer.add([this.turboBtnBg, this.turboBtnText, this.turboBtnZone]);
    this.dockContainer.add(this.turboBtnContainer);

    // Clear Bots Button
    this.clearBtnContainer = this.add.container(0, 0);
    this.clearBtnBg = this.add.graphics();
    this.clearBtnText = this.add.text(0, 0, 'CLEAR', {
      fontFamily: 'Chakra Petch, sans-serif',
      fontSize: '13px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5, 0.5);
    this.clearBtnZone = this.add.zone(0, 0, 66, 36).setInteractive({ useHandCursor: true });
    this.clearBtnZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      const removed = this.sim.clearUnlockedBots();
      if (removed > 0) {
        this.audio.play('sfx_remove', 0.65);
        this.syncBotVisuals();
      }
    });
    this.clearBtnContainer.add([this.clearBtnBg, this.clearBtnText, this.clearBtnZone]);
    this.dockContainer.add(this.clearBtnContainer);

    this.hudRoot.setScrollFactor(0, 0, true);
    this.dockContainer.setScrollFactor(0, 0, true);
  }

  private buildOverlayContainer(): void {
    this.overlayContainer = this.add.container(0, 0).setDepth(80);
    this.overlayContainer.setScrollFactor(0, 0, true);
  }

  // ---------------------------------------------------------------------------
  // RESPONSIVE LAYOUT (Desktop 1280x720, Editor ~820px, Phone Landscape 844x390)
  // ---------------------------------------------------------------------------
  private layoutAll(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(300, h);

    const compact = this.viewH < 480 || this.viewW < 880;
    const dockH = compact ? 92 : 112;
    const topH = compact ? 58 : 74;

    // Background fills viewport preserving full arena height
    const bgScale = Math.max(this.viewH / 1024, this.viewW / 2048);
    this.bgTile.setPosition(0, 0);
    this.bgTile.setSize(this.viewW, this.viewH);
    this.bgTile.setTileScale(bgScale, bgScale);

    // Arena floor and rope lines sit cleanly between Top HUD and Bottom Dock
    const playTop = topH + (compact ? 26 : 34);
    const playBottom = this.viewH - dockH - (compact ? 10 : 18);
    const playH = Math.max(150, playBottom - playTop);

    this.floorY = playTop + playH * 0.84;
    this.ropeY = this.floorY - playH * 0.155;
    this.pixelsPerMeter = Phaser.Math.Clamp(this.viewW / 14.5, 44, 88);

    // Scale coach & knot proportionally
    const coachTargetH = Phaser.Math.Clamp(playH * 0.56, 86, 175);
    this.coachSprite.setScale(coachTargetH / 318);

    const knotTargetH = Phaser.Math.Clamp(playH * 0.22, 42, 74);
    this.knotSprite.setScale(knotTargetH / 248);

    // Update top HUD bar
    this.topHudGfx.clear();
    this.topHudGfx.fillStyle(0x0b152a, 0.9);
    this.topHudGfx.fillRect(0, 0, this.viewW, topH);
    this.topHudGfx.lineStyle(3, 0x38d9ff, 1);
    this.topHudGfx.lineBetween(0, topH, this.viewW, topH);

    // Leave top-left breathing room on phones (for host play menu)
    const leftPad = compact ? 52 : 18;
    this.roundBadgeText
      .setFontSize(compact ? '19px' : '24px')
      .setPosition(leftPad, topH * 0.34);
    this.scoreText
      .setFontSize(compact ? '13px' : '15px')
      .setPosition(leftPad, topH * 0.72);
    this.sparksText
      .setFontSize(compact ? '13px' : '15px')
      .setPosition(leftPad + (compact ? 94 : 112), topH * 0.72);
    this.livesText
      .setFontSize(compact ? '15px' : '18px')
      .setPosition(leftPad + (compact ? 86 : 104), topH * 0.34);

    // Center Goal + Tension bar
    this.goalText
      .setFontSize(compact ? '18px' : '23px')
      .setPosition(this.viewW * 0.52, topH * 0.3);
    this.tensionLabelText
      .setFontSize(compact ? '11px' : '13px')
      .setPosition(this.viewW * 0.52, topH * 0.64);

    // Mute button top-right
    const muteW = compact ? 62 : 74;
    const muteH = compact ? 36 : 42;
    const muteX = this.viewW - 14 - muteW / 2;
    const muteY = topH / 2;
    this.muteBtnText.setPosition(muteX, muteY).setFontSize(compact ? '11px' : '13px');
    this.muteBtnZone.setPosition(muteX, muteY).setSize(muteW, Math.max(44, muteH));
    this.updateMuteButton();

    // Hint banner just below top HUD
    const hintY = topH + (compact ? 14 : 18);
    this.hintBannerText.setPosition(this.viewW / 2, hintY).setFontSize(compact ? '12px' : '14px');
    this.redrawHintBanner();

    // Bottom Control Dock
    const dockY = this.viewH - dockH;
    this.dockBg.clear();
    this.dockBg.fillStyle(0x0b152a, 0.94);
    this.dockBg.fillRect(0, dockY, this.viewW, dockH);
    this.dockBg.lineStyle(4, 0xffe033, 1);
    this.dockBg.lineBetween(0, dockY, this.viewW, dockY);

    const centerHubW = compact ? 186 : 232;
    const sideAreaW = Math.max(180, (this.viewW - centerHubW - 24) / 2);
    const btnGap = compact ? 5 : 8;
    const btnW = Math.min(compact ? 64 : 84, Math.floor((sideAreaW - btnGap * 5) / 4));
    const btnH = compact ? 56 : 70;
    const btnRowY = dockY + dockH - btnH / 2 - (compact ? 6 : 8);
    const titleY = dockY + (compact ? 14 : 17);

    const leftCenterX = sideAreaW / 2 + 8;
    const rightCenterX = this.viewW - sideAreaW / 2 - 8;

    this.leftDockTitle.setPosition(leftCenterX, titleY).setFontSize(compact ? '15px' : '18px');
    this.rightDockTitle.setPosition(rightCenterX, titleY).setFontSize(compact ? '15px' : '18px');

    const totalRowW = btnW * 4 + btnGap * 3;
    const leftStartX = leftCenterX - totalRowW / 2 + btnW / 2;
    const rightStartX = rightCenterX - totalRowW / 2 + btnW / 2;

    for (const item of this.dockBotButtons) {
      const idx = BOT_ORDER.indexOf(item.typeId);
      const bx = (item.side === 'left' ? leftStartX : rightStartX) + idx * (btnW + btnGap);
      item.container.setPosition(bx, btnRowY);

      const accent = item.side === 'left' ? 0xff4d6d : 0x2ec4ff;
      item.bg.clear();
      item.bg.fillStyle(0x162646, 1);
      item.bg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
      item.bg.lineStyle(3, accent, 1);
      item.bg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);

      const iconMaxH = btnH * 0.56;
      const srcH = BOT_OPAQUE_HEIGHT[item.typeId];
      item.icon.setScale(iconMaxH / srcH).setPosition(0, -btnH * 0.14);
      item.label
        .setFontSize(compact ? '16px' : '20px')
        .setPosition(0, btnH * 0.28);
      item.zone.setSize(Math.max(44, btnW), Math.max(44, btnH));
    }

    // Center Action Hub
    const hubX = this.viewW / 2;
    const whistleW = compact ? 168 : 206;
    const whistleH = compact ? 42 : 48;
    this.whistleBtnContainer.setPosition(hubX, dockY + (compact ? 26 : 32));
    this.whistleBtnZone.setSize(whistleW, Math.max(44, whistleH));
    this.whistleBtnText.setFontSize(compact ? '20px' : '24px');

    const subRowY = dockY + dockH - (compact ? 22 : 26);
    const turboW = compact ? 102 : 126;
    const clearW = compact ? 60 : 72;
    const subH = compact ? 32 : 36;
    this.turboBtnContainer.setPosition(hubX - clearW / 2 - 4, subRowY);
    this.turboBtnZone.setSize(turboW, Math.max(44, subH));
    this.turboBtnText.setFontSize(compact ? '11px' : '13px');

    this.clearBtnContainer.setPosition(hubX + turboW / 2 + 4, subRowY);
    this.clearBtnZone.setSize(clearW, Math.max(44, subH));
    this.clearBtnText.setFontSize(compact ? '11px' : '13px');

    this.redrawActionButtons();
    this.rescaleBotVisuals();
    this.updateOverlayLayout();
  }

  private updateMuteButton(): void {
    if (!this.muteBtnBg || !this.muteBtnText) return;
    const muted = this.audio.isMuted();
    this.muteBtnText.setText(muted ? 'SFX OFF' : 'SFX ON');
    const compact = this.viewH < 480 || this.viewW < 880;
    const w = compact ? 62 : 74;
    const h = compact ? 34 : 40;
    const x = this.muteBtnText.x;
    const y = this.muteBtnText.y;
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(muted ? 0x3b1d2e : 0x16314f, 1);
    this.muteBtnBg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
    this.muteBtnBg.lineStyle(2, muted ? 0xff5c77 : 0x38d9ff, 1);
    this.muteBtnBg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 8);
  }

  private redrawHintBanner(): void {
    const compact = this.viewH < 480;
    const show =
      this.screen === 'playing' &&
      this.sim.phase === 'setup' &&
      !compact &&
      Boolean(this.sim.round?.hint);
    this.hintBannerBg.setVisible(show);
    this.hintBannerText.setVisible(show);
    if (!show) return;

    this.hintBannerText.setText(this.sim.round.hint);
    const padX = 18;
    const bw = Math.min(this.viewW - 32, this.hintBannerText.width + padX * 2);
    const bh = this.hintBannerText.height + 8;
    this.hintBannerBg.clear();
    this.hintBannerBg.fillStyle(0x0b152a, 0.84);
    this.hintBannerBg.fillRoundedRect(this.viewW / 2 - bw / 2, this.hintBannerText.y - bh / 2, bw, bh, 12);
    this.hintBannerBg.lineStyle(2, 0xffe033, 0.9);
    this.hintBannerBg.strokeRoundedRect(this.viewW / 2 - bw / 2, this.hintBannerText.y - bh / 2, bw, bh, 12);
  }

  private redrawActionButtons(): void {
    const compact = this.viewH < 480 || this.viewW < 880;
    const wW = compact ? 168 : 206;
    const wH = compact ? 42 : 48;

    const canBlow = this.sim.phase === 'setup';
    const isPulling = this.sim.phase === 'pulling';

    this.whistleBtnBg.clear();
    const fillCol = canBlow ? 0xffe033 : isPulling ? 0x25c97a : 0x4b5c7a;
    const strokeCol = canBlow ? 0xffffff : 0x0b152a;
    this.whistleBtnBg.fillStyle(fillCol, 1);
    this.whistleBtnBg.fillRoundedRect(-wW / 2, -wH / 2, wW, wH, 12);
    this.whistleBtnBg.lineStyle(3, strokeCol, 1);
    this.whistleBtnBg.strokeRoundedRect(-wW / 2, -wH / 2, wW, wH, 12);

    if (canBlow) {
      this.whistleBtnText.setText('BLOW WHISTLE!').setColor('#0e172a');
    } else if (isPulling) {
      const rem = Math.max(0, this.sim.round.timeLimitSeconds - this.sim.elapsedPullTime);
      this.whistleBtnText.setText(`PULLING ${rem.toFixed(1)}s`).setColor('#ffffff');
    } else {
      this.whistleBtnText.setText('ROUND OVER').setColor('#d0dcf0');
    }

    // Turbo Button
    const tW = compact ? 102 : 126;
    const tH = compact ? 30 : 34;
    this.turboBtnBg.clear();
    const unlocked = this.saveData.turboLevel > 0;
    const ready = unlocked && this.sim.turboCharge >= 1.0 && !this.sim.turboActive;
    const active = this.sim.turboActive;

    this.turboBtnBg.fillStyle(active ? 0x00e5ff : ready ? 0x0b4c8c : 0x18253d, 1);
    this.turboBtnBg.fillRoundedRect(-tW / 2, -tH / 2, tW, tH, 8);
    if (unlocked && !active) {
      const fillW = Math.max(0, (tW - 6) * this.sim.turboCharge);
      this.turboBtnBg.fillStyle(0x00c8ff, ready ? 0.9 : 0.45);
      this.turboBtnBg.fillRoundedRect(-tW / 2 + 3, -tH / 2 + 3, fillW, tH - 6, 5);
    }
    this.turboBtnBg.lineStyle(2, active || ready ? 0x70f5ff : 0x3b537a, 1);
    this.turboBtnBg.strokeRoundedRect(-tW / 2, -tH / 2, tW, tH, 8);

    if (!unlocked) {
      this.turboBtnText.setText('TURBO LOCKED').setColor('#7b93b8');
    } else if (active) {
      this.turboBtnText.setText('TURBO SURGE!').setColor('#041629');
    } else if (ready) {
      const bonus = TURBO_TIERS[this.saveData.turboLevel].bonusNewtons;
      this.turboBtnText.setText(`TURBO +${bonus}N`).setColor('#ffffff');
    } else {
      this.turboBtnText.setText(`CHARGE ${Math.floor(this.sim.turboCharge * 100)}%`).setColor('#b5e9ff');
    }

    // Clear Button
    const cW = compact ? 60 : 72;
    const cH = compact ? 30 : 34;
    this.clearBtnBg.clear();
    this.clearBtnBg.fillStyle(0x2d1e3b, 1);
    this.clearBtnBg.fillRoundedRect(-cW / 2, -cH / 2, cW, cH, 8);
    this.clearBtnBg.lineStyle(2, 0xff6b8b, 1);
    this.clearBtnBg.strokeRoundedRect(-cW / 2, -cH / 2, cW, cH, 8);
  }

  // ---------------------------------------------------------------------------
  // BOT DEPLOYMENT & VISUAL SYNC
  // ---------------------------------------------------------------------------
  public deployBot(side: Side, typeId: BotTypeId): boolean {
    if (this.screen !== 'playing') return false;
    const bot = this.sim.deployBot(side, typeId);
    if (!bot) {
      this.spawnCallout(
        this.viewW / 2,
        this.ropeY - 90,
        'MAX 5 BOTS PER SIDE!',
        '#ff7b7b'
      );
      return false;
    }
    this.audio.play('sfx_deploy', 0.72, 0.94 + Math.random() * 0.14);
    vibrateLight(12);
    this.syncBotVisuals();
    this.updateTopHud();
    return true;
  }

  private removeBotByUid(uid: number): void {
    if (this.screen !== 'playing') return;
    if (this.sim.removeBot(uid)) {
      this.audio.play('sfx_remove', 0.7);
      vibrateLight(10);
      this.syncBotVisuals();
      this.updateTopHud();
    }
  }

  private getBotDisplayScale(typeId: BotTypeId): number {
    const playH = Math.max(150, this.floorY - 100);
    const refH = Phaser.Math.Clamp(playH * 0.44, 72, 134);
    const desiredH = refH * BOT_CATALOG[typeId].displayHeightRatio;
    return desiredH / BOT_OPAQUE_HEIGHT[typeId];
  }

  private rescaleBotVisuals(): void {
    for (const vis of this.botVisuals.values()) {
      vis.baseScale = this.getBotDisplayScale(vis.typeId);
      vis.sprite.setScale(vis.baseScale);
    }
  }

  private syncBotVisuals(): void {
    const activeUids = new Set(this.sim.bots.map((b) => b.uid));

    // Destroy removed visuals
    for (const [uid, vis] of this.botVisuals.entries()) {
      if (!activeUids.has(uid)) {
        vis.container.destroy();
        this.botVisuals.delete(uid);
      }
    }

    // Create new visuals
    for (const bot of this.sim.bots) {
      if (this.botVisuals.has(bot.uid)) continue;
      const entry = BOT_CATALOG[bot.typeId];
      const baseScale = this.getBotDisplayScale(bot.typeId);

      const container = this.add.container(0, this.floorY).setDepth(14);
      const coilGfx = this.add.graphics();
      const sprite = this.add
        .sprite(0, 0, entry.textureKey)
        .setOrigin(0.5, 1)
        .setScale(baseScale);

      if (bot.side === 'right') {
        sprite.setFlipX(true);
      }

      // Oversized comic Newton badge above each bot
      const badgeBg = this.add.graphics();
      const badgeLabel = bot.locked ? `FIXED ${bot.force} N` : `${bot.force} N`;
      const badgeText = this.add
        .text(0, 0, badgeLabel, {
          fontFamily: 'Bangers, sans-serif',
          fontSize: '22px',
          color: '#ffffff',
          stroke: '#000000',
          strokeThickness: 5,
          letterSpacing: 1,
        })
        .setOrigin(0.5, 0.5);

      const bw = Math.max(66, badgeText.width + 20);
      const bh = 30;
      const badgeY = -BOT_OPAQUE_HEIGHT[bot.typeId] * baseScale - 24;
      badgeText.setPosition(0, badgeY);

      badgeBg.fillStyle(bot.side === 'left' ? 0xd62839 : 0x0077cc, 1);
      badgeBg.fillRoundedRect(-bw / 2, badgeY - bh / 2, bw, bh, 9);
      badgeBg.lineStyle(3, bot.locked ? 0xffe033 : 0xffffff, 1);
      badgeBg.strokeRoundedRect(-bw / 2, badgeY - bh / 2, bw, bh, 9);

      container.add([coilGfx, sprite, badgeBg, badgeText]);

      if (!bot.locked) {
        sprite.setInteractive({ useHandCursor: true });
        sprite.on('pointerdown', () => {
          this.removeBotByUid(bot.uid);
        });
      }

      // Pop-in animation
      container.setScale(0.2);
      this.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 180,
        ease: 'Back.easeOut',
      });

      this.botVisuals.set(bot.uid, {
        uid: bot.uid,
        container,
        sprite,
        badgeBg,
        badgeText,
        coilGfx,
        baseScale,
        side: bot.side,
        typeId: bot.typeId,
        locked: bot.locked,
      });
    }

    this.updateBotAnimations();
  }

  private updateBotAnimations(): void {
    const pulling = this.sim.phase === 'pulling';
    for (const vis of this.botVisuals.values()) {
      const entry = BOT_CATALOG[vis.typeId];
      if (pulling) {
        if (vis.sprite.anims.currentAnim?.key !== entry.animKey && this.anims.exists(entry.animKey)) {
          vis.sprite.play(entry.animKey);
          vis.sprite.setScale(vis.baseScale);
        }
      } else {
        if (vis.sprite.anims.isPlaying) {
          vis.sprite.stop();
        }
        if (vis.sprite.texture.key !== entry.textureKey) {
          vis.sprite.setTexture(entry.textureKey);
        }
        vis.sprite.setScale(vis.baseScale);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // GAMEPLAY ACTIONS (WHISTLE, TURBO, START, ROUNDS)
  // ---------------------------------------------------------------------------
  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('sfx_click', 0.7);
    this.screen = 'playing';
    this.roundIndex = 0;
    this.score = 0;
    this.lives = 3;
    this.clearOverlay();
    this.loadCurrentRound();
  }

  private loadCurrentRound(): void {
    const config = ROUNDS[this.roundIndex] ?? ROUNDS[0];
    this.sim.loadRound(config, this.saveData.turboLevel);
    this.knotSnapOffset = 0;
    this.cameraWorldX = this.sim.knotMeters * this.pixelsPerMeter * 0.4;
    this.syncBotVisuals();
    this.updateTopHud();
    this.redrawHintBanner();
    this.redrawActionButtons();
    this.hudRoot.setVisible(true);
    this.dockContainer.setVisible(true);
  }

  public triggerWhistle(): void {
    if (this.screen !== 'playing') return;
    if (!this.sim.startPull()) return;

    this.audio.play('sfx_whistle', 0.85);
    vibrateLight(25);
    if (this.anims.exists('coach_whistle')) {
      this.coachSprite.play('coach_whistle');
      this.coachSprite.once('animationcomplete', () => {
        if (this.coachSprite.active && this.anims.exists('coach_idle')) {
          this.coachSprite.play('coach_idle');
        }
      });
    }

    // Glowing whistle starburst rings
    this.shockwaves.push({
      x: this.coachSprite.x + 18,
      y: this.coachSprite.y - this.coachSprite.displayHeight * 0.76,
      radius: 10,
      maxRadius: 110,
      alpha: 1,
      color: 0xffe033,
      lineWidth: 5,
    });

    this.spawnCallout(this.viewW / 2, this.ropeY - 42, 'TWEET! PULL!', '#ffe033');
    this.updateBotAnimations();
    this.redrawHintBanner();
    this.redrawActionButtons();
  }

  public triggerTurbo(): boolean {
    if (this.screen !== 'playing') return false;
    if (!this.sim.activateTurbo()) return false;

    this.audio.play('sfx_turbo', 0.85);
    vibrateLight(30);
    this.shakeTimer = 0.25;
    this.shakeIntensity = 6;
    const bonus = TURBO_TIERS[this.saveData.turboLevel].bonusNewtons;
    this.spawnCallout(
      this.viewW / 2,
      this.ropeY - 135,
      `TURBO COILS! +${bonus} N!`,
      '#4df3ff'
    );
    this.redrawActionButtons();
    return true;
  }

  // ---------------------------------------------------------------------------
  // MAIN UPDATE LOOP & DETERMINISTIC SIM STEP
  // ---------------------------------------------------------------------------
  public update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.pollHardwareGamepad();
    this.stepSimulation(dt);
    this.renderArena(dt);
  }

  public stepSimulation(dt: number): void {
    this.simAccumTime += dt;
    this.titlePulse += dt * 3.2;

    if (this.screen === 'playing') {
      const events = this.sim.step(dt);

      if (events.creaking) {
        this.audio.playCreakThrottled(this.time.now);
        // Emit warning sparks on weakened center segment
        const knotScreenX = this.worldMetersToScreenX(this.sim.knotMeters);
        if (Math.random() < 0.65) {
          this.emitSparks(knotScreenX, this.ropeY, 2, 0xffaa22);
        }
      }

      if (events.turboReadyChime) {
        this.audio.play('sfx_click', 0.65, 1.45);
      }

      if (events.snapped) {
        this.handleRopeSnap(events.snapPenaltySide ?? 'right');
      } else if (events.tieShockwave) {
        this.triggerTieShockwave();
        if (events.won) {
          this.handleRoundWin(true);
        } else {
          this.handleRoundTieRetry();
        }
      } else if (events.won) {
        this.handleRoundWin(false);
      } else if (events.failed) {
        this.handleRoundFail();
      }

      if (this.sim.phase === 'snapped') {
        this.knotSnapOffset = Math.min(80, this.knotSnapOffset + dt * 210);
      }

      this.updateTopHud();
      this.redrawActionButtons();
    }

    // Update FX particles & shockwaves
    this.updateFx(dt);
  }

  private handleRopeSnap(penaltySide: Side): void {
    this.audio.play('sfx_snap', 0.95);
    vibrateLight(60);
    this.shakeTimer = 0.45;
    this.shakeIntensity = 12;

    const knotX = this.worldMetersToScreenX(this.sim.knotMeters);
    this.emitSparks(knotX, this.ropeY, 28, 0x4df3ff);
    this.emitSparks(knotX, this.ropeY, 16, 0xffe033);

    const penalty = 150;
    this.score = Math.max(0, this.score - penalty);
    this.lives = Math.max(0, this.lives - 1);

    this.spawnCallout(knotX, this.ropeY - 95, 'ZAP! ROPE SNAPPED!', '#4df3ff');
    this.updateBotAnimations();

    this.time.delayedCall(900, () => {
      if (this.screen !== 'playing') return;
      if (this.lives <= 0) {
        this.showGameOverOverlay();
      } else {
        this.renderRoundResultOverlay(
          'ROPE SNAPPED!',
          `${penaltySide.toUpperCase()} SIDE PULLED TOO HARD!\n|F_net| EXCEEDED ${this.sim.round.maxSafeNetForce} N SAFE LIMIT (-${penalty} PTS)`,
          '#4df3ff',
          'RETRY ROUND',
          () => {
            this.clearOverlay();
            this.loadCurrentRound();
          }
        );
      }
    });
  }

  private triggerTieShockwave(): void {
    this.audio.play('sfx_shockwave', 0.9);
    const knotX = this.worldMetersToScreenX(this.sim.knotMeters);
    this.shockwaves.push(
      { x: knotX, y: this.ropeY, radius: 14, maxRadius: 420, alpha: 1, color: 0xffffff, lineWidth: 8 },
      { x: knotX, y: this.ropeY, radius: 8, maxRadius: 340, alpha: 0.95, color: 0xffe033, lineWidth: 6 },
      { x: knotX, y: this.ropeY, radius: 4, maxRadius: 260, alpha: 0.9, color: 0x4df3ff, lineWidth: 5 }
    );
    this.emitSparks(knotX, this.ropeY, 26, 0xffe033);
    this.spawnCallout(knotX, this.ropeY - 110, 'EQUILIBRIUM SHOCKWAVE!', '#ffe033');
  }

  private handleRoundTieRetry(): void {
    this.updateBotAnimations();
    this.time.delayedCall(900, () => {
      if (this.screen !== 'playing') return;
      this.renderRoundResultOverlay(
        'DEAD HEAT TIE!',
        'A SHOCKWAVE RIPPLED FROM THE CENTER KNOT!\nUNBALANCE THE FORCES TO CROSS THE TARGET LINE.',
        '#ffe033',
        'TRY AGAIN',
        () => {
          this.clearOverlay();
          this.loadCurrentRound();
        }
      );
    });
  }

  private handleRoundWin(wasEquilibrium: boolean): void {
    this.audio.play('sfx_win', 0.85);
    vibrateLight(30);
    const pts = this.sim.round.rewardPoints;
    const sparkBonus = Math.round(pts * 0.55);
    this.score += pts;
    this.saveData.sparks += sparkBonus;
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    this.saveData.highestRound = Math.max(this.saveData.highestRound, this.roundIndex + 2);
    persistSaveData(this.saveData);

    this.updateBotAnimations();
    const knotX = this.worldMetersToScreenX(this.sim.knotMeters);
    this.emitSparks(knotX, this.ropeY, 22, 0x39e65d);

    const summary = wasEquilibrium
      ? `EXACT EQUILIBRIUM! F_net = 0 N\n+${pts} PTS   |   +${sparkBonus} ⚡ SPARKS`
      : `TARGET CROSSED WITH CONTROLLED FORCE!\n+${pts} PTS   |   +${sparkBonus} ⚡ SPARKS`;

    this.time.delayedCall(850, () => {
      if (this.screen !== 'playing') return;
      if (this.roundIndex >= ROUNDS.length - 1) {
        this.showVictoryOverlay();
      } else {
        this.renderRoundResultOverlay(
          'ROUND CLEARED!',
          summary,
          '#39e65d',
          'TURBO LAB & NEXT →',
          () => {
            this.renderTurboShopOverlay();
          }
        );
      }
    });
  }

  private handleRoundFail(): void {
    this.audio.play('sfx_lose', 0.8);
    vibrateLight(40);
    this.lives = Math.max(0, this.lives - 1);
    this.updateBotAnimations();

    this.time.delayedCall(750, () => {
      if (this.screen !== 'playing') return;
      if (this.lives <= 0) {
        this.showGameOverOverlay();
      } else {
        this.renderRoundResultOverlay(
          'MISSED TARGET!',
          `CHECK F_net = F_right - F_left AND ADJUST YOUR SQUAD!`,
          '#ff5c77',
          'RETRY ROUND',
          () => {
            this.clearOverlay();
            this.loadCurrentRound();
          }
        );
      }
    });
  }

  // ---------------------------------------------------------------------------
  // RENDERING: SIDE-SCROLLING ARENA, ROPE, VECTORS, ELECTRIC ARCS, COILS
  // ---------------------------------------------------------------------------
  private worldMetersToScreenX(meters: number): number {
    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeIntensity * 2 : 0;
    return this.viewW / 2 + meters * this.pixelsPerMeter - this.cameraWorldX + shakeX;
  }

  private renderArena(dt: number): void {
    // Smooth side-scrolling camera follows the knot
    const targetCamX = this.sim.knotMeters * this.pixelsPerMeter * 0.42;
    this.cameraWorldX = Phaser.Math.Linear(this.cameraWorldX, targetCamX, Math.min(1, dt * 6));

    // Parallax scroll on stadium background
    this.bgTile.tilePositionX = this.cameraWorldX * 0.55;

    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeIntensity * 2 : 0;
    const ropeY = this.ropeY + shakeY;
    const floorY = this.floorY + shakeY;

    // Position coach on the sidelines clear of left bots
    const coachX = this.worldMetersToScreenX(-3.3);
    this.coachSprite.setPosition(coachX, floorY - 26);

    // Coach glowing whistle aura right on the whistle near mouth
    this.coachWhistleGlow.clear();
    const glowPulse = 0.55 + 0.35 * Math.sin(this.simAccumTime * 6);
    const wx = coachX - this.coachSprite.displayWidth * 0.06;
    const wy = this.coachSprite.y - this.coachSprite.displayHeight * 0.72;
    this.coachWhistleGlow.fillStyle(0xffe033, glowPulse * 0.32);
    this.coachWhistleGlow.fillCircle(wx, wy, 16 + Math.sin(this.simAccumTime * 8) * 3);
    this.coachWhistleGlow.fillStyle(0x70f5ff, glowPulse * 0.55);
    this.coachWhistleGlow.fillCircle(wx, wy, 7);

    // 1. Draw sparkling floor markings & target lines
    this.drawFloorMarkings(floorY);

    // 2. Position bots along left & right sides of the rope
    const knotX = this.worldMetersToScreenX(this.sim.knotMeters);
    const slotSpacing = Math.max(54, this.pixelsPerMeter * 0.92);
    const baseOffset = Math.max(82, this.pixelsPerMeter * 1.25);

    let leftmostBotX = knotX - baseOffset;
    let rightmostBotX = knotX + baseOffset;

    const pulling = this.sim.phase === 'pulling';
    const { leftForce, rightForce, netForce } = this.sim.getForces();

    for (const bot of this.sim.bots) {
      const vis = this.botVisuals.get(bot.uid);
      if (!vis) continue;
      const dist = baseOffset + bot.slotIndex * slotSpacing + (this.sim.phase === 'snapped' ? this.knotSnapOffset : 0);
      const bx = bot.side === 'left' ? knotX - dist : knotX + dist;
      const strainJitter = pulling && Math.abs(netForce) > 0 ? Math.sin(this.simAccumTime * 28 + bot.uid) * 1.8 : 0;

      vis.container.setPosition(bx + strainJitter, floorY);

      if (bot.side === 'left') leftmostBotX = Math.min(leftmostBotX, bx);
      else rightmostBotX = Math.max(rightmostBotX, bx);

      // Draw glowing neon blue Turbo Coils on bots when turbo is unlocked & charged/active
      vis.coilGfx.clear();
      if (this.saveData.turboLevel > 0 && (this.sim.turboCharge >= 1.0 || this.sim.turboActive)) {
        const isBoostedSide = this.sim.turboActive
          ? bot.side === this.sim.turboSide
          : true;
        if (isBoostedSide) {
          const pulse = 0.55 + 0.45 * Math.sin(this.simAccumTime * (this.sim.turboActive ? 24 : 9));
          const coilH = BOT_OPAQUE_HEIGHT[bot.typeId] * vis.baseScale * 0.55;
          vis.coilGfx.lineStyle(this.sim.turboActive ? 5 : 3, 0x00e5ff, pulse);
          vis.coilGfx.strokeCircle(0, -coilH, (this.sim.turboActive ? 34 : 24) + pulse * 6);
          vis.coilGfx.fillStyle(0x38e8ff, pulse * (this.sim.turboActive ? 0.35 : 0.16));
          vis.coilGfx.fillCircle(0, -coilH, 24);
        }
      }
    }

    // 3. Draw Tug-of-War Rope & Weakened Center Segment (or Snapped Electric Arcs!)
    this.drawRopeAndKnot(knotX, ropeY, leftmostBotX - 24, rightmostBotX + 24, Math.abs(netForce));

    // 4. Draw Live Vector Arrows & Kinematics HUD
    this.drawLiveVectors(knotX, ropeY, leftForce, rightForce, netForce);

    // 5. Render Sparks & Tie Shockwaves
    this.drawFx();
  }

  private drawFloorMarkings(floorY: number): void {
    this.floorGfx.clear();
    const targetM = this.sim.round.targetDistanceMeters;
    const centerX = this.worldMetersToScreenX(0);
    const leftTargetX = this.worldMetersToScreenX(-targetM);
    const rightTargetX = this.worldMetersToScreenX(targetM);

    // Arena track strip on floor
    this.floorGfx.fillStyle(0x0d1b33, 0.52);
    this.floorGfx.fillRect(leftTargetX - 180, floorY - 20, rightTargetX - leftTargetX + 360, 44);
    this.floorGfx.lineStyle(3, 0x38d9ff, 0.65);
    this.floorGfx.lineBetween(leftTargetX - 180, floorY - 20, rightTargetX + 180, floorY - 20);
    this.floorGfx.lineBetween(leftTargetX - 180, floorY + 24, rightTargetX + 180, floorY + 24);

    // Center Equilibrium Zone highlight
    const eqHalfW = this.pixelsPerMeter * 0.75;
    const eqPulse = 0.28 + 0.16 * Math.sin(this.simAccumTime * 5);
    this.floorGfx.fillStyle(0xffe033, eqPulse);
    this.floorGfx.fillRect(centerX - eqHalfW, floorY - 20, eqHalfW * 2, 44);
    this.floorGfx.lineStyle(4, 0xffe033, 0.95);
    this.floorGfx.lineBetween(centerX, floorY - 28, centerX, floorY + 32);

    // Meter tick marks
    for (let m = -6; m <= 6; m++) {
      const tx = this.worldMetersToScreenX(m);
      const isTarget = Math.abs(m) === targetM;
      this.floorGfx.lineStyle(isTarget ? 5 : 2, isTarget ? 0xffffff : 0x70c4ff, isTarget ? 1 : 0.55);
      this.floorGfx.lineBetween(tx, floorY - (isTarget ? 28 : 14), tx, floorY + (isTarget ? 30 : 16));
    }

    // Left & Right glowing target pillars/markers
    this.floorGfx.fillStyle(0xff4d6d, 0.35);
    this.floorGfx.fillRect(leftTargetX - 24, floorY - 24, 24, 50);
    this.floorGfx.lineStyle(5, 0xff4d6d, 1);
    this.floorGfx.lineBetween(leftTargetX, floorY - 64, leftTargetX, floorY + 32);

    this.floorGfx.fillStyle(0x2ec4ff, 0.35);
    this.floorGfx.fillRect(rightTargetX, floorY - 24, 24, 50);
    this.floorGfx.lineStyle(5, 0x2ec4ff, 1);
    this.floorGfx.lineBetween(rightTargetX, floorY - 64, rightTargetX, floorY + 32);

    // Sparkling comic floor stars!
    for (const s of this.sparkleSeeds) {
      const sx = this.worldMetersToScreenX(s.m);
      if (sx < -20 || sx > this.viewW + 20) continue;
      const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(this.simAccumTime * 3.4 + s.phase));
      const sy = floorY + s.yOff;
      const r = 2 + twinkle * 3.5;
      this.floorGfx.fillStyle(0xfff6a8, twinkle * 0.9);
      this.floorGfx.fillRect(sx - r, sy - 1, r * 2, 2);
      this.floorGfx.fillRect(sx - 1, sy - r, 2, r * 2);
    }
  }

  private drawRopeAndKnot(
    knotX: number,
    ropeY: number,
    leftEndX: number,
    rightEndX: number,
    absNetForce: number
  ): void {
    this.ropeGfx.clear();

    const overLimit = absNetForce > this.sim.round.maxSafeNetForce;
    const dangerRatio = 1 - this.sim.ropeIntegrity / 100;
    const isSnapped = this.sim.phase === 'snapped';

    if (!isSnapped) {
      // Main braided comic rope (thick black outline + warm tan core)
      this.ropeGfx.lineStyle(16, 0x000000, 1);
      this.ropeGfx.lineBetween(leftEndX, ropeY, rightEndX, ropeY);

      this.ropeGfx.lineStyle(10, 0xd49b54, 1);
      this.ropeGfx.lineBetween(leftEndX, ropeY, rightEndX, ropeY);

      // Diagonal braid notches
      this.ropeGfx.lineStyle(2, 0x7c4d1f, 0.85);
      for (let x = leftEndX + 10; x < rightEndX - 10; x += 14) {
        this.ropeGfx.lineBetween(x - 3, ropeY - 4, x + 3, ropeY + 4);
      }

      // Weakened center segment visual indicator (glows & frays when over safe tension!)
      const weakHalfW = 54;
      const frayJitter = overLimit ? (Math.random() - 0.5) * (3 + dangerRatio * 7) : 0;
      const segColor = overLimit
        ? dangerRatio > 0.5
          ? 0xff2a4b
          : 0xff8c1a
        : 0xe6b86e;

      this.ropeGfx.lineStyle(12, segColor, 1);
      this.ropeGfx.lineBetween(knotX - weakHalfW, ropeY + frayJitter, knotX + weakHalfW, ropeY - frayJitter);

      if (overLimit || dangerRatio > 0.05) {
        // Fraying loose strands
        this.ropeGfx.lineStyle(2, 0xffd166, 0.95);
        for (let i = -3; i <= 3; i++) {
          const fx = knotX + i * 14;
          const fy = ropeY + (i % 2 === 0 ? -1 : 1) * (9 + dangerRatio * 12);
          this.ropeGfx.lineBetween(fx, ropeY, fx + (Math.random() - 0.5) * 14, fy);
        }
      }

      this.knotSprite.setVisible(true).setPosition(knotX, ropeY + frayJitter * 0.5);
      this.knotSprite.setAngle(overLimit ? (Math.random() - 0.5) * 10 : 0);
    } else {
      // Snapped rope! Two recoiling ends with electric arcs jumping between them!
      const gap = 24 + this.knotSnapOffset;
      const leftTip = knotX - gap;
      const rightTip = knotX + gap;

      this.ropeGfx.lineStyle(16, 0x000000, 1);
      this.ropeGfx.lineBetween(leftEndX, ropeY, leftTip, ropeY + 8);
      this.ropeGfx.lineBetween(rightTip, ropeY + 8, rightEndX, ropeY);

      this.ropeGfx.lineStyle(10, 0xd49b54, 1);
      this.ropeGfx.lineBetween(leftEndX, ropeY, leftTip, ropeY + 8);
      this.ropeGfx.lineBetween(rightTip, ropeY + 8, rightEndX, ropeY);

      // Jagged electric arcs jumping between broken ends
      for (let a = 0; a < 3; a++) {
        this.ropeGfx.lineStyle(a === 0 ? 4 : 2, a === 0 ? 0xffffff : 0x4df3ff, 0.95);
        this.ropeGfx.beginPath();
        this.ropeGfx.moveTo(leftTip, ropeY + 8);
        const steps = 6;
        for (let s = 1; s < steps; s++) {
          const t = s / steps;
          const ax = Phaser.Math.Linear(leftTip, rightTip, t);
          const ay = ropeY + 8 + (Math.random() - 0.5) * 34;
          this.ropeGfx.lineTo(ax, ay);
        }
        this.ropeGfx.lineTo(rightTip, ropeY + 8);
        this.ropeGfx.strokePath();
      }

      this.knotSprite.setVisible(false);
    }
  }

  private drawLiveVectors(
    knotX: number,
    ropeY: number,
    leftForce: number,
    rightForce: number,
    netForce: number
  ): void {
    this.vectorGfx.clear();
    this.holdBarGfx.clear();

    const showVectors = this.screen === 'playing';
    this.leftVecText.setVisible(showVectors);
    this.rightVecText.setVisible(showVectors);
    this.netVecText.setVisible(showVectors);
    this.kinematicsText.setVisible(showVectors);
    if (!showVectors) return;

    const compact = this.viewH < 480;
    const topH = compact ? 58 : 74;
    const dockH = compact ? 92 : 112;
    const minNetY = topH + (compact ? 26 : 58);

    const vecY = Math.max(minNetY + (compact ? 38 : 60), ropeY - (compact ? 74 : 128));
    const maxArrowLen = Math.min(compact ? 130 : 200, this.viewW * 0.22);

    this.leftVecText.setFontSize(compact ? '18px' : '26px');
    this.rightVecText.setFontSize(compact ? '18px' : '26px');
    this.netVecText.setFontSize(compact ? '21px' : '30px');
    this.kinematicsText.setFontSize(compact ? '12px' : '15px');

    // Left Force Arrow (points LEFT)
    const leftLen = Math.min(maxArrowLen, Math.max(26, leftForce * (compact ? 1.3 : 1.9)));
    if (leftForce > 0) {
      this.drawComicArrow(knotX - 36, vecY, knotX - 36 - leftLen, vecY, 0xff4d6d, compact ? 10 : 14);
    }
    this.leftVecText
      .setText(`<- F_left = ${leftForce} N`)
      .setPosition(knotX - 44, vecY - (compact ? 12 : 18));

    // Right Force Arrow (points RIGHT)
    const rightLen = Math.min(maxArrowLen, Math.max(26, rightForce * (compact ? 1.3 : 1.9)));
    if (rightForce > 0) {
      this.drawComicArrow(knotX + 36, vecY, knotX + 36 + rightLen, vecY, 0x2ec4ff, compact ? 10 : 14);
    }
    this.rightVecText
      .setText(`F_right = ${rightForce} N ->`)
      .setPosition(knotX + 44, vecY - (compact ? 12 : 18));

    // Net Force Vector Arrow & Equation Banner directly above center knot
    const netY = Math.max(minNetY, vecY - (compact ? 40 : 62));
    const isBalanced = netForce === 0;
    const overLimit = Math.abs(netForce) > this.sim.round.maxSafeNetForce;

    if (!isBalanced) {
      const dir = Math.sign(netForce);
      const netLen = Math.min(maxArrowLen * 0.85, Math.max(32, Math.abs(netForce) * (compact ? 1.5 : 2.2)));
      const col = overLimit ? 0xff2a4b : 0xffe033;
      this.drawComicArrow(knotX, netY + (compact ? 8 : 12), knotX + dir * netLen, netY + (compact ? 8 : 12), col, compact ? 11 : 16);
    }

    const signStr = netForce > 0 ? `+${netForce}` : `${netForce}`;
    const dirLabel = netForce === 0 ? 'BALANCED!' : netForce > 0 ? 'RIGHT ->' : '<- LEFT';
    const warnSuffix = overLimit ? '  !! SNAP RISK !!' : '';
    this.netVecText
      .setText(`F_net = ${rightForce} - ${leftForce} = ${signStr} N (${dirLabel})${warnSuffix}`)
      .setColor(overLimit ? '#ff4d6d' : isBalanced ? '#39e65d' : '#ffe033')
      .setPosition(Phaser.Math.Clamp(knotX, 200, this.viewW - 200), netY - (compact ? 2 : 6));

    // Live velocity & acceleration telemetry below knot, clamped safely above bottom dock
    const vSign = this.sim.velocity >= 0 ? '+' : '';
    const aSign = this.sim.acceleration >= 0 ? '+' : '';
    const kinY = Math.min(this.viewH - dockH - (compact ? 24 : 32), this.floorY + (compact ? 14 : 26));
    this.kinematicsText
      .setText(`v = ${vSign}${this.sim.velocity.toFixed(1)} m/s   |   a = ${aSign}${this.sim.acceleration.toFixed(1)} m/s²`)
      .setPosition(Phaser.Math.Clamp(knotX, 150, this.viewW - 150), kinY);

    // Equilibrium hold progress bar if goal is 'balance'
    if (this.sim.round.goalType === 'balance' && this.sim.phase === 'pulling' && this.sim.holdTimer > 0) {
      const pct = Phaser.Math.Clamp(this.sim.holdTimer / this.sim.round.holdSeconds, 0, 1);
      const bw = 140;
      const bh = 12;
      const bx = knotX - bw / 2;
      const by = ropeY - 56;
      this.holdBarGfx.fillStyle(0x000000, 0.85);
      this.holdBarGfx.fillRoundedRect(bx - 2, by - 2, bw + 4, bh + 4, 6);
      this.holdBarGfx.fillStyle(0x39e65d, 1);
      this.holdBarGfx.fillRoundedRect(bx, by, bw * pct, bh, 4);
    }
  }

  private drawComicArrow(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number,
    thickness: number
  ): void {
    const dir = x2 >= x1 ? 1 : -1;
    const headLen = 18;
    const shaftEnd = x2 - dir * headLen;

    // Thick black ink outline
    this.vectorGfx.lineStyle(thickness + 6, 0x000000, 1);
    this.vectorGfx.lineBetween(x1, y1, shaftEnd, y2);
    this.vectorGfx.fillStyle(0x000000, 1);
    this.vectorGfx.fillTriangle(
      x2 + dir * 4,
      y2,
      shaftEnd - dir * 2,
      y2 - (thickness + 6),
      shaftEnd - dir * 2,
      y2 + (thickness + 6)
    );

    // Vibrant comic fill
    this.vectorGfx.lineStyle(thickness, color, 1);
    this.vectorGfx.lineBetween(x1, y1, shaftEnd, y2);
    this.vectorGfx.fillStyle(color, 1);
    this.vectorGfx.fillTriangle(
      x2,
      y2,
      shaftEnd,
      y2 - (thickness + 1),
      shaftEnd,
      y2 + (thickness + 1)
    );
  }

  private updateTopHud(): void {
    this.roundBadgeText.setText(`RD ${this.roundIndex + 1}/${ROUNDS.length}`);
    this.scoreText.setText(`SCORE ${this.score}`);
    this.sparksText.setText(`⚡ ${this.saveData.sparks}`);
    this.livesText.setText('♥'.repeat(Math.max(0, this.lives)));
    this.goalText.setText(this.sim.round.goalLabel);

    const { netForce } = this.sim.getForces();
    const absNet = Math.abs(netForce);
    const maxSafe = this.sim.round.maxSafeNetForce;
    const over = absNet > maxSafe;
    this.tensionLabelText
      .setText(
        over
          ? `⚠ EXCESSIVE TENSION! ${absNet}N > ${maxSafe}N (ROPE ${Math.ceil(this.sim.ropeIntegrity)}%)`
          : `SAFE LIMIT: ${maxSafe} N  |  ROPE INTEGRITY: ${Math.ceil(this.sim.ropeIntegrity)}%`
      )
      .setColor(over ? '#ff5c77' : '#d9f2ff');

    // Draw rope integrity bar under tension label
    const compact = this.viewH < 480 || this.viewW < 880;
    const barW = compact ? 180 : 240;
    const barH = 7;
    const bx = this.viewW * 0.52 - barW / 2;
    const by = this.tensionLabelText.y + (compact ? 10 : 12);
    const pct = Phaser.Math.Clamp(this.sim.ropeIntegrity / 100, 0, 1);
    const barColor = pct > 0.6 ? 0x39e65d : pct > 0.3 ? 0xffb703 : 0xff2a4b;

    this.tensionBarGfx.clear();
    this.tensionBarGfx.fillStyle(0x000000, 0.85);
    this.tensionBarGfx.fillRoundedRect(bx - 1, by - 1, barW + 2, barH + 2, 4);
    this.tensionBarGfx.fillStyle(barColor, 1);
    this.tensionBarGfx.fillRoundedRect(bx, by, barW * pct, barH, 3);
  }

  // ---------------------------------------------------------------------------
  // FX HELPERS (SPARKS, TIE SHOCKWAVES, FLOATING COMIC CALLOUTS)
  // ---------------------------------------------------------------------------
  private emitSparks(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 240;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        color,
        size: 3 + Math.random() * 4,
      });
    }
  }

  private spawnCallout(x: number, y: number, label: string, color: string): void {
    const txt = this.add
      .text(Phaser.Math.Clamp(x, 150, this.viewW - 150), y, label, {
        fontFamily: 'Bangers, sans-serif',
        fontSize: '34px',
        color,
        stroke: '#000000',
        strokeThickness: 7,
        letterSpacing: 1,
      })
      .setOrigin(0.5)
      .setDepth(60)
      .setScrollFactor(0);
    this.callouts.push({ text: txt, vy: -48, life: 1.15, maxLife: 1.15 });
  }

  private updateFx(dt: number): void {
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += dt * 440;
      sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
      if (sw.radius >= sw.maxRadius) {
        this.shockwaves.splice(i, 1);
      }
    }

    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life -= dt;
      if (c.life <= 0) {
        c.text.destroy();
        this.callouts.splice(i, 1);
        continue;
      }
      c.text.y += c.vy * dt;
      c.text.setAlpha(Math.min(1, c.life * 2));
    }
  }

  private drawFx(): void {
    this.fxGfx.clear();

    for (const sw of this.shockwaves) {
      this.fxGfx.lineStyle(sw.lineWidth, sw.color, sw.alpha);
      this.fxGfx.strokeCircle(sw.x, sw.y, sw.radius);
    }

    for (const p of this.sparks) {
      const alpha = Math.max(0, p.life / p.maxLife);
      this.fxGfx.fillStyle(p.color, alpha);
      this.fxGfx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
  }

  // ---------------------------------------------------------------------------
  // COMIC-BOOK OVERLAYS (TITLE, ROUND RESULT, TURBO SHOP, GAME OVER, VICTORY)
  // ---------------------------------------------------------------------------
  private clearOverlay(): void {
    this.overlayContainer.removeAll(true);
  }

  private updateOverlayLayout(): void {
    if (this.screen === 'title') this.renderTitleOverlay();
    else if (this.screen === 'shop') this.renderTurboShopOverlay();
  }

  private renderTitleOverlay(): void {
    this.clearOverlay();
    this.hudRoot.setVisible(false);
    this.dockContainer.setVisible(false);

    const cx = this.viewW / 2;
    const cy = this.viewH / 2;
    const compact = this.viewH < 480;

    // Subtle dark vignette scrim so live animated arena stays bright behind title
    const scrim = this.add.graphics();
    scrim.fillStyle(0x060d1c, 0.56);
    scrim.fillRect(0, 0, this.viewW, this.viewH);

    // Comic hero plaque
    const cardW = Math.min(580, this.viewW - 40);
    const cardH = compact ? 250 : 320;
    const card = this.add.graphics();
    card.fillStyle(0x0e1d3b, 0.94);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 20);
    card.lineStyle(5, 0xffe033, 1);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 20);

    const titleTxt = this.add
      .text(cx, cy - cardH * 0.28, 'NET FORCE ARENA', {
        fontFamily: 'Bangers, sans-serif',
        fontSize: compact ? '48px' : '64px',
        color: '#ffe033',
        stroke: '#000000',
        strokeThickness: 9,
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    const subTxt = this.add
      .text(cx, cy - cardH * 0.04, 'F_net = F_right - F_left   •   ROBOT TUG-OF-WAR', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: compact ? '14px' : '18px',
        color: '#4dd2ff',
        stroke: '#000000',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const hintCopy = isCoarsePointer()
      ? 'Tap bots to deploy on Left or Right, then tap Blow Whistle!'
      : 'Click bots to deploy on Left or Right, then click Blow Whistle (or press SPACE)!';

    const howTxt = this.add
      .text(cx, cy + cardH * 0.1, hintCopy, {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: compact ? '13px' : '15px',
        color: '#e5f2ff',
        align: 'center',
        wordWrap: { width: cardW - 48 },
      })
      .setOrigin(0.5);

    // Big Comic Start CTA Button
    const btnW = 240;
    const btnH = compact ? 52 : 60;
    const btnY = cy + cardH * 0.31;
    const btnBg = this.add.graphics();
    btnBg.fillStyle(0xffe033, 1);
    btnBg.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 14);
    btnBg.lineStyle(4, 0xffffff, 1);
    btnBg.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 14);

    const btnTxt = this.add
      .text(cx, btnY, 'START MATCH!', {
        fontFamily: 'Bangers, sans-serif',
        fontSize: compact ? '28px' : '34px',
        color: '#0e172a',
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    const btnZone = this.add
      .zone(cx, btnY, btnW + 20, btnH + 20)
      .setInteractive({ useHandCursor: true });
    btnZone.on('pointerdown', () => this.startGame());

    this.overlayContainer.add([scrim, card, titleTxt, subTxt, howTxt, btnBg, btnTxt, btnZone]);

    if (this.saveData.highScore > 0) {
      const hsTxt = this.add
        .text(cx, cy + cardH / 2 + 20, `BEST SCORE: ${this.saveData.highScore}`, {
          fontFamily: 'Chakra Petch, sans-serif',
          fontSize: '15px',
          color: '#ffe033',
          stroke: '#000000',
          strokeThickness: 4,
        })
        .setOrigin(0.5);
      this.overlayContainer.add(hsTxt);
    }

    this.overlayContainer.setScrollFactor(0, 0, true);
  }

  private renderRoundResultOverlay(
    heading: string,
    body: string,
    accentHex: string,
    ctaLabel: string,
    onCta: () => void
  ): void {
    this.clearOverlay();
    const cx = this.viewW / 2;
    const cy = this.viewH / 2;
    const compact = this.viewH < 480;
    const cardW = Math.min(520, this.viewW - 40);
    const cardH = compact ? 220 : 260;

    const scrim = this.add.graphics();
    scrim.fillStyle(0x060d1c, 0.62);
    scrim.fillRect(0, 0, this.viewW, this.viewH);

    const accentColor = Phaser.Display.Color.HexStringToColor(accentHex).color;
    const card = this.add.graphics();
    card.fillStyle(0x0e1d3b, 0.96);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    card.lineStyle(5, accentColor, 1);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);

    const hTxt = this.add
      .text(cx, cy - cardH * 0.27, heading, {
        fontFamily: 'Bangers, sans-serif',
        fontSize: compact ? '38px' : '48px',
        color: accentHex,
        stroke: '#000000',
        strokeThickness: 7,
        letterSpacing: 1,
      })
      .setOrigin(0.5);

    const bTxt = this.add
      .text(cx, cy + 2, body, {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: compact ? '14px' : '16px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 6,
        wordWrap: { width: cardW - 44 },
      })
      .setOrigin(0.5);

    const btnW = 240;
    const btnH = 50;
    const btnY = cy + cardH * 0.31;
    const btnBg = this.add.graphics();
    btnBg.fillStyle(accentColor, 1);
    btnBg.fillRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
    btnBg.lineStyle(3, 0xffffff, 1);
    btnBg.strokeRoundedRect(cx - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);

    const btnTxt = this.add
      .text(cx, btnY, ctaLabel, {
        fontFamily: 'Bangers, sans-serif',
        fontSize: '26px',
        color: '#0b152a',
        letterSpacing: 1,
      })
      .setOrigin(0.5);

    const btnZone = this.add
      .zone(cx, btnY, btnW + 16, btnH + 16)
      .setInteractive({ useHandCursor: true });
    btnZone.on('pointerdown', () => {
      this.audio.play('sfx_click', 0.7);
      onCta();
    });

    this.overlayContainer.add([scrim, card, hTxt, bTxt, btnBg, btnTxt, btnZone]);
    this.overlayContainer.setScrollFactor(0, 0, true);
  }

  private renderTurboShopOverlay(): void {
    this.screen = 'shop';
    this.clearOverlay();
    const cx = this.viewW / 2;
    const cy = this.viewH / 2;
    const compact = this.viewH < 480;
    const cardW = Math.min(620, this.viewW - 32);
    const cardH = compact ? 280 : 340;

    const scrim = this.add.graphics();
    scrim.fillStyle(0x050c1a, 0.72);
    scrim.fillRect(0, 0, this.viewW, this.viewH);

    const card = this.add.graphics();
    card.fillStyle(0x0c1b36, 0.97);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    card.lineStyle(5, 0x00e5ff, 1);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);

    const title = this.add
      .text(cx, cy - cardH / 2 + (compact ? 30 : 38), 'TURBO ACTUATOR LAB', {
        fontFamily: 'Bangers, sans-serif',
        fontSize: compact ? '32px' : '42px',
        color: '#4df3ff',
        stroke: '#000000',
        strokeThickness: 6,
        letterSpacing: 1,
      })
      .setOrigin(0.5);

    const bankTxt = this.add
      .text(cx, cy - cardH / 2 + (compact ? 58 : 72), `SPARKS: ⚡ ${this.saveData.sparks}   •   CURRENT: ${TURBO_TIERS[this.saveData.turboLevel].name}`, {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: compact ? '13px' : '15px',
        color: '#ffe033',
      })
      .setOrigin(0.5);

    this.overlayContainer.add([scrim, card, title, bankTxt]);

    // 3 Upgrade cards side-by-side
    const tierW = Math.floor((cardW - 56) / 3);
    const tierH = compact ? 124 : 150;
    const tierY = cy + (compact ? 6 : 8);

    for (let lvl = 1; lvl <= 3; lvl++) {
      const tier = TURBO_TIERS[lvl];
      const tx = cx + (lvl - 2) * (tierW + 12);
      const owned = this.saveData.turboLevel >= lvl;
      const isNext = this.saveData.turboLevel === lvl - 1;
      const canBuy = isNext && this.saveData.sparks >= tier.cost;

      const tBg = this.add.graphics();
      tBg.fillStyle(owned ? 0x103c4f : canBuy ? 0x152c57 : 0x111c33, 1);
      tBg.fillRoundedRect(tx - tierW / 2, tierY - tierH / 2, tierW, tierH, 12);
      tBg.lineStyle(3, owned ? 0x39e65d : canBuy ? 0x00e5ff : 0x3a4d70, 1);
      tBg.strokeRoundedRect(tx - tierW / 2, tierY - tierH / 2, tierW, tierH, 12);

      const tName = this.add
        .text(tx, tierY - tierH * 0.3, tier.name, {
          fontFamily: 'Bangers, sans-serif',
          fontSize: compact ? '18px' : '21px',
          color: '#ffffff',
          stroke: '#000000',
          strokeThickness: 4,
        })
        .setOrigin(0.5);

      const tDesc = this.add
        .text(tx, tierY - 2, `+${tier.bonusNewtons} N Surge\n${tier.chargeSeconds.toFixed(1)}s Charge`, {
          fontFamily: 'Chakra Petch, sans-serif',
          fontSize: compact ? '12px' : '13px',
          color: '#cceeff',
          align: 'center',
        })
        .setOrigin(0.5);

      const statusLabel = owned
        ? 'EQUIPPED'
        : isNext
        ? `UNLOCK ⚡${tier.cost}`
        : `LOCKED (MK ${lvl - 1})`;
      const statusCol = owned ? '#39e65d' : canBuy ? '#ffe033' : '#7b8fa8';

      const tBtn = this.add
        .text(tx, tierY + tierH * 0.32, statusLabel, {
          fontFamily: 'Chakra Petch, sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: statusCol,
          stroke: '#000000',
          strokeThickness: 3,
        })
        .setOrigin(0.5);

      this.overlayContainer.add([tBg, tName, tDesc, tBtn]);

      if (canBuy) {
        const zone = this.add.zone(tx, tierY, tierW, tierH).setInteractive({ useHandCursor: true });
        zone.on('pointerdown', () => {
          this.saveData.sparks -= tier.cost;
          this.saveData.turboLevel = lvl;
          persistSaveData(this.saveData);
          this.audio.play('sfx_turbo', 0.85);
          this.renderTurboShopOverlay();
        });
        this.overlayContainer.add(zone);
      }
    }

    // Next Round CTA
    const nextW = 230;
    const nextH = compact ? 44 : 50;
    const nextY = cy + cardH / 2 - (compact ? 30 : 36);
    const nextBg = this.add.graphics();
    nextBg.fillStyle(0xffe033, 1);
    nextBg.fillRoundedRect(cx - nextW / 2, nextY - nextH / 2, nextW, nextH, 12);
    nextBg.lineStyle(3, 0xffffff, 1);
    nextBg.strokeRoundedRect(cx - nextW / 2, nextY - nextH / 2, nextW, nextH, 12);

    const nextTxt = this.add
      .text(cx, nextY, `START ROUND ${this.roundIndex + 2} →`, {
        fontFamily: 'Bangers, sans-serif',
        fontSize: compact ? '22px' : '26px',
        color: '#0e172a',
        letterSpacing: 1,
      })
      .setOrigin(0.5);

    const nextZone = this.add.zone(cx, nextY, nextW + 16, nextH + 16).setInteractive({ useHandCursor: true });
    nextZone.on('pointerdown', () => {
      this.audio.play('sfx_click', 0.7);
      this.roundIndex = Math.min(ROUNDS.length - 1, this.roundIndex + 1);
      this.screen = 'playing';
      this.clearOverlay();
      this.loadCurrentRound();
    });

    this.overlayContainer.add([nextBg, nextTxt, nextZone]);
    this.overlayContainer.setScrollFactor(0, 0, true);
  }

  private showGameOverOverlay(): void {
    this.screen = 'gameover';
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    persistSaveData(this.saveData);
    this.renderRoundResultOverlay(
      'MATCH OVER!',
      `FINAL SCORE: ${this.score}   |   BEST: ${this.saveData.highScore}\nMASTER BALANCED & UNBALANCED FORCES TO WIN!`,
      '#ff5c77',
      'PLAY AGAIN',
      () => this.startGame()
    );
  }

  private showVictoryOverlay(): void {
    this.screen = 'victory';
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    persistSaveData(this.saveData);
    this.renderRoundResultOverlay(
      'ARENA CHAMPION!',
      `ALL ${ROUNDS.length} ROUNDS CONQUERED!\nFINAL SCORE: ${this.score}   |   BEST: ${this.saveData.highScore}`,
      '#ffe033',
      'PLAY AGAIN',
      () => this.startGame()
    );
  }

  // ---------------------------------------------------------------------------
  // KEYBOARD & HARDWARE GAMEPAD INPUT
  // ---------------------------------------------------------------------------
  private bindKeyboard(): void {
    if (!this.input.keyboard) return;
    this.input.keyboard.on('keydown', (ev: KeyboardEvent) => {
      this.audio.unlockAndStartBgm();

      if (this.screen === 'title' && (ev.code === 'Space' || ev.code === 'Enter')) {
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;

      switch (ev.code) {
        case 'Space':
        case 'Enter':
          this.triggerWhistle();
          break;
        case 'KeyT':
          this.triggerTurbo();
          break;
        case 'KeyC':
        case 'Backspace': {
          const removed = this.sim.clearUnlockedBots();
          if (removed > 0) {
            this.audio.play('sfx_remove', 0.65);
            this.syncBotVisuals();
          }
          break;
        }
        case 'Digit1':
          this.deployBot('left', 'bot_10n');
          break;
        case 'Digit2':
          this.deployBot('left', 'bot_20n');
          break;
        case 'Digit3':
          this.deployBot('left', 'bot_30n');
          break;
        case 'Digit4':
          this.deployBot('left', 'bot_50n');
          break;
        case 'KeyQ':
        case 'Digit7':
          this.deployBot('right', 'bot_10n');
          break;
        case 'KeyW':
        case 'Digit8':
          this.deployBot('right', 'bot_20n');
          break;
        case 'KeyE':
        case 'Digit9':
          this.deployBot('right', 'bot_30n');
          break;
        case 'KeyR':
        case 'Digit0':
          this.deployBot('right', 'bot_50n');
          break;
      }
    });
  }

  private pollHardwareGamepad(): void {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const curr = Boolean(pad.buttons[idx]?.pressed);
      const prev = Boolean(this.padPrevButtons[idx]);
      return curr && !prev;
    };

    if (this.screen === 'title' && (pressed(0) || pressed(9))) {
      this.startGame();
    } else if (this.screen === 'playing') {
      if (pressed(0) || pressed(9)) this.triggerWhistle();
      if (pressed(3)) this.triggerTurbo();
      if (pressed(4)) this.deployBot('left', 'bot_20n');
      if (pressed(5)) this.deployBot('right', 'bot_20n');
      if (pressed(1)) {
        if (this.sim.clearUnlockedBots() > 0) this.syncBotVisuals();
      }
    }

    this.padPrevButtons = pad.buttons.map((b) => Boolean(b?.pressed));
  }

  // ---------------------------------------------------------------------------
  // WINDOW.GAME DETERMINISTIC TEST & DEBUG HANDLE
  // ---------------------------------------------------------------------------
  private getStateSnapshot(): GameStateSnapshot {
    const { leftForce, rightForce, netForce } = this.sim.getForces();
    return {
      screen: this.screen === 'victory' ? 'gameover' : this.screen,
      phase: this.sim.phase,
      score: this.score,
      lives: this.lives,
      round: this.roundIndex + 1,
      totalRounds: ROUNDS.length,
      sparks: this.saveData.sparks,
      turboLevel: this.saveData.turboLevel,
      turboCharge: Number(this.sim.turboCharge.toFixed(2)),
      turboActive: this.sim.turboActive,
      leftForce,
      rightForce,
      netForce,
      maxSafeNetForce: this.sim.round.maxSafeNetForce,
      ropeIntegrity: Math.round(this.sim.ropeIntegrity),
      knotMeters: Number(this.sim.knotMeters.toFixed(2)),
      velocity: Number(this.sim.velocity.toFixed(2)),
      acceleration: Number(this.sim.acceleration.toFixed(2)),
      player: {
        x: Math.round(this.knotSprite?.x ?? this.viewW / 2),
        y: Math.round(this.knotSprite?.y ?? this.ropeY),
      },
    };
  }

  private registerWindowHandle(): void {
    const scene = this;
    window.game = {
      get state() {
        return scene.getStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
        scene.renderArena(dt);
      },
      pause() {
        scene.isPaused = true;
      },
      resume() {
        scene.isPaused = false;
      },
      startGame() {
        scene.startGame();
      },
      deployBot(side: Side, typeId: BotTypeId) {
        return scene.deployBot(side, typeId);
      },
      triggerWhistle() {
        scene.triggerWhistle();
      },
      triggerTurbo() {
        return scene.triggerTurbo();
      },
    };
  }
}
