import Phaser from 'phaser';
import { AudioManager } from './audio';
import { LEVELS, WINCH_TIERS } from './levels';
import {
  DEFAULT_SAVE,
  loadSaveData,
  persistSaveData,
  registerAutoSave,
} from './platform';
import { QuarryScene } from './scenes/QuarryScene';
import { FbdDisplayMode, GameHandle, SaveData, ScreenMode } from './types';
import { GameUI } from './ui';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => any } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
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

class CliffsidePulleyApp {
  private save: SaveData = { ...DEFAULT_SAVE };
  private screen: ScreenMode = 'title';
  private score = 0;
  private lives = 3;
  private audio: AudioManager;
  private ui: GameUI;
  private scene: QuarryScene;
  private phaserGame: Phaser.Game;
  private paused = false;

  constructor() {
    this.audio = new AudioManager(false);
    this.scene = new QuarryScene();

    this.ui = new GameUI({
      onStart: () => this.startGame(),
      onAdjustMc: (delta) => {
        this.audio.unlock();
        this.scene.setCounterweight(this.scene.counterweightKg + delta);
      },
      onSetMc: (kg) => {
        this.audio.unlock();
        this.scene.setCounterweight(kg);
      },
      onAdjustAngle: (delta) => {
        this.audio.unlock();
        this.scene.setAngle(this.scene.angleDeg + delta);
      },
      onSetAngle: (deg) => {
        this.audio.unlock();
        this.scene.setAngle(deg);
      },
      onReleaseBrake: () => {
        this.audio.unlock();
        this.scene.releaseBrake();
      },
      onResetAttempt: () => {
        this.audio.unlock();
        this.scene.resetAttempt();
      },
      onToggleFbd: () => {
        this.audio.unlock();
        const order: FbdDisplayMode[] = ['values', 'symbols', 'off'];
        const next = order[(order.indexOf(this.save.fbdMode) + 1) % order.length];
        this.save.fbdMode = next;
        this.scene.setFbdMode(next);
        this.refreshHud();
        persistSaveData(this.save);
      },
      onToggleMute: () => {
        this.audio.unlock();
        const nextMuted = !this.audio.isMuted();
        this.audio.setMuted(nextMuted);
        this.save.muted = nextMuted;
        this.refreshHud();
        persistSaveData(this.save);
      },
      onOpenShop: () => {
        this.audio.unlock();
        this.ui.showShopModal(this.save.credits, this.save.winchTier);
      },
      onBuyWinch: (tier) => {
        this.audio.unlock();
        if (this.buyWinch(tier)) {
          this.ui.showShopModal(this.save.credits, this.save.winchTier);
        }
      },
      onNextLevel: () => {
        this.audio.unlock();
        const nextIdx = Math.min(LEVELS.length - 1, this.scene.levelIndex + 1);
        this.loadLevel(nextIdx);
      },
      onReplayAll: () => {
        this.audio.unlock();
        this.loadLevel(0);
      },
    });

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: 'game-root',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#221a14',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          game.canvas?.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
          });
        },
      },
      scene: [this.scene],
    };

    this.phaserGame = new Phaser.Game(config);
    this.phaserGame.scene.start('QuarryScene', {
      audio: this.audio,
      callbacks: {
        onStateChange: () => this.refreshHud(),
        onFrameSync: () => this.syncWindowHandle(),
        onStallMessage: (msg: string) => this.ui.showStallToast(msg),
        onOutcome: (
          outcome: 'success' | 'snapped' | 'runaway_down' | 'runaway_up',
          snap: any,
          creditsEarned: number,
          precisionBonus: number
        ) => {
          if (outcome === 'success') {
            const totalGain = creditsEarned + precisionBonus;
            this.save.credits += totalGain;
            this.score += totalGain;
            this.save.totalCompleted += 1;
            const nextUnlocked = Math.min(
              LEVELS.length - 1,
              Math.max(this.save.highestUnlockedLevel, this.scene.levelIndex + 1)
            );
            this.save.highestUnlockedLevel = nextUnlocked;
            persistSaveData(this.save);
          }
          this.refreshHud();
          this.ui.showOutcomeModal({
            outcome,
            snap,
            level: this.scene.getCurrentLevel(),
            levelIndex: this.scene.levelIndex,
            winchTier: this.save.winchTier,
            creditsEarned,
            precisionBonus,
          });
        },
      },
    });

    this.bindKeyboard();
    this.registerWindowHandle();
    this.hydrateSave();
  }

  private async hydrateSave(): Promise<void> {
    this.save = await loadSaveData();
    this.audio.setMuted(this.save.muted);
    this.scene.winchTier = this.save.winchTier;
    this.scene.fbdMode = this.save.fbdMode;
    this.score = this.save.credits;
    registerAutoSave(() => ({
      ...this.save,
      currentLevelIndex: this.scene.levelIndex,
    }));
    this.refreshHud();
  }

  private bindKeyboard(): void {
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          this.startGame();
        }
        return;
      }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        this.audio.unlock();
        this.scene.setCounterweight(this.scene.counterweightKg + 10);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        this.audio.unlock();
        this.scene.setCounterweight(this.scene.counterweightKg - 10);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        this.audio.unlock();
        this.scene.setAngle(this.scene.angleDeg + 2);
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        this.audio.unlock();
        this.scene.setAngle(this.scene.angleDeg - 2);
      } else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this.audio.unlock();
        this.scene.releaseBrake();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        this.audio.unlock();
        this.scene.resetAttempt();
      }
    });
  }

  public startGame(): void {
    this.audio.unlock();
    this.screen = 'playing';
    this.ui.showTitle(false);
    this.ui.hideModal();
    this.scene.winchTier = this.save.winchTier;
    this.scene.fbdMode = this.save.fbdMode;
    this.scene.applyLevel(this.save.currentLevelIndex, true);
    this.refreshHud();
  }

  public loadLevel(index: number): void {
    const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.save.currentLevelIndex = clamped;
    this.scene.winchTier = this.save.winchTier;
    this.scene.applyLevel(clamped, true);
    persistSaveData(this.save);
    this.refreshHud();
  }

  public buyWinch(tier: number): boolean {
    const spec = WINCH_TIERS[tier];
    if (!spec) return false;
    if (tier !== this.save.winchTier + 1) return false;
    if (this.save.credits < spec.cost) return false;

    this.save.credits -= spec.cost;
    this.save.winchTier = tier;
    this.scene.winchTier = tier;
    this.audio.play('upgrade', 0.85);
    persistSaveData(this.save);
    this.refreshHud();
    return true;
  }

  private refreshHud(): void {
    const snap = this.scene.getPhysicsSnapshot();
    const level = this.scene.getCurrentLevel();

    this.ui.updateHud({
      level,
      levelIndex: this.scene.levelIndex,
      winchTier: this.save.winchTier,
      credits: this.save.credits,
      snap,
      phase: this.scene.phase,
      fbdMode: this.save.fbdMode,
      muted: this.audio.isMuted(),
    });

    this.syncWindowHandle(snap);
  }

  private syncWindowHandle(snap = this.scene.getPhysicsSnapshot()): void {
    if (!window.game) return;
    window.game.state = {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      level: this.scene.levelIndex + 1,
      phase: this.scene.phase,
      credits: this.save.credits,
      winchTier: this.save.winchTier,
      counterweightKg: this.scene.counterweightKg,
      angleDeg: this.scene.angleDeg,
      tensionN: Math.round(snap.tensionN),
      maxTensionN: this.scene.getMaxTensionN(),
      netForceN: Math.round(snap.netForceN),
      accelMs2: Number(snap.accelMs2.toFixed(2)),
      player: this.scene.getSlabScreenPos(),
    };
  }

  private registerWindowHandle(): void {
    const handle: GameHandle = {
      state: {
        screen: this.screen,
        score: 0,
        lives: 3,
        level: 1,
        phase: 'ready',
        credits: 0,
        winchTier: 0,
        counterweightKg: 60,
        angleDeg: 25,
        tensionN: 588,
        maxTensionN: 1600,
        netForceN: 0,
        accelMs2: 0,
        player: { x: 0, y: 0 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.scene.stepSimulation(dt);
        }
        this.refreshHud();
      },
      pause: () => {
        this.paused = true;
        this.phaserGame.scene.pause('QuarryScene');
      },
      resume: () => {
        if (this.paused) {
          this.paused = false;
          this.phaserGame.scene.resume('QuarryScene');
        }
      },
      startGame: () => this.startGame(),
      setCounterweight: (kg: number) => this.scene.setCounterweight(kg),
      setAngle: (deg: number) => this.scene.setAngle(deg),
      releaseBrake: () => this.scene.releaseBrake(),
      resetAttempt: () => this.scene.resetAttempt(),
      loadLevel: (idx: number) => this.loadLevel(idx),
      buyWinch: (tier: number) => this.buyWinch(tier),
    };
    window.game = handle;
  }
}

document.fonts.ready.then(() => {
  new CliffsidePulleyApp();
});
