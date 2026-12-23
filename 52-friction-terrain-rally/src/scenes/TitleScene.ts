import Phaser from 'phaser';
import { getSave, persistSave, setGamepadControls } from '../platform';
import { soundManager } from '../audio/SoundManager';

export class TitleScene extends Phaser.Scene {
  private bgTile!: Phaser.GameObjects.TileSprite;
  private groundTile!: Phaser.GameObjects.TileSprite;
  private roverGroup!: Phaser.GameObjects.Container;
  private wheelRear!: Phaser.GameObjects.Sprite;
  private wheelFront!: Phaser.GameObjects.Sprite;
  private mechanicImg!: Phaser.GameObjects.Image;
  private uiContainer!: Phaser.GameObjects.Container;
  private muteBtnText!: Phaser.GameObjects.Text;
  private scrollX = 0;
  private starting = false;

  constructor() {
    super({ key: 'TitleScene' });
  }

  create(): void {
    this.starting = false;
    this.scrollX = 0;
    setGamepadControls(null);

    if (window.game) {
      window.game.state.screen = 'title';
      window.game.state.coins = getSave().coins;
      window.game.state.shockLevel = getSave().shockLevel;
    }

    // Parallax bright valley background
    this.bgTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, 'bg_gravel').setOrigin(0, 0);
    // Textured ground strip at bottom
    this.groundTile = this.add.tileSprite(0, 0, this.scale.width, 140, 'tex_gravel').setOrigin(0, 0);

    // Live cruising rover in the background world
    this.roverGroup = this.add.container(0, 0);
    const body = this.add.image(0, 0, 'rover_body').setScale(0.46);
    const cargo = this.add.sprite(-24, -44, 'cargo', 1).setOrigin(0.5, 0.96).setScale(0.32);
    this.wheelRear = this.add.sprite(-52, 42, 'wheels', 1).setOrigin(0.5, 0.742).setScale(0.24);
    this.wheelFront = this.add.sprite(50, 42, 'wheels', 1).setOrigin(0.5, 0.742).setScale(0.24);
    this.roverGroup.add([cargo, body, this.wheelRear, this.wheelFront]);

    // Cheerful mechanic portrait in yellow utility vest
    this.mechanicImg = this.add.image(0, 0, 'mechanic').setOrigin(0.5, 1);

    // UI container
    this.uiContainer = this.add.container(0, 0);
    this.buildTitleUI();
    this.layoutScene();

    const onResize = () => {
      if (!this.scene.isActive()) return;
      this.layoutScene();
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    // Keyboard shortcuts to start
    this.input.keyboard?.on('keydown-ENTER', () => this.goToGarage(false));
    this.input.keyboard?.on('keydown-SPACE', () => this.goToGarage(false));
  }

  private buildTitleUI(): void {
    this.uiContainer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 720 || h < 440;

    // Title Banner
    const titleSize = compact ? '38px' : '58px';
    const titleText = this.add
      .text(0, -110, 'FRICTION TERRAIN RALLY', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: titleSize,
        color: '#fde047',
        stroke: '#0f172a',
        strokeThickness: compact ? 8 : 11,
        align: 'center',
      })
      .setOrigin(0.5);

    const subText = this.add
      .text(0, compact ? -72 : -56, 'Swap Tires • Balance Weight • Master Surface Friction (μ)', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '14px' : '19px',
        color: '#ffffff',
        stroke: '#0f172a',
        strokeThickness: 5,
        align: 'center',
      })
      .setOrigin(0.5);

    // Play Rally CTA Button
    const playBtn = this.makePillButton(0, compact ? 4 : 20, compact ? 230 : 270, compact ? 54 : 64, 'PLAY RALLY!', 0x22c55e, 0x15803d, () => {
      this.goToGarage(false);
    });

    // Endurance Rally shortcut button
    const endBtn = this.makePillButton(0, compact ? 68 : 96, compact ? 210 : 240, compact ? 44 : 48, '★ ENDURANCE MODE', 0x7c3aed, 0x5b21b6, () => {
      this.goToGarage(true);
    });

    this.uiContainer.add([titleText, subText, playBtn, endBtn]);

    // Mute toggle top-right
    const muteBg = this.add
      .rectangle(w - 58, 34, 92, 38, 0x0f172a, 0.78)
      .setStrokeStyle(2, 0xfde047)
      .setInteractive({ useHandCursor: true });
    this.muteBtnText = this.add
      .text(w - 58, 34, soundManager.isMuted() ? 'SFX: OFF' : 'SFX: ON', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    muteBg.on('pointerdown', () => {
      soundManager.unlockAndStartBgm(this);
      const m = soundManager.toggleMute(this);
      this.muteBtnText.setText(m ? 'SFX: OFF' : 'SFX: ON');
    });
    muteBg.setName('muteBg');
    this.muteBtnText.setName('muteTxt');
  }

  private makePillButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fill: number,
    border: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const shadow = this.add.rectangle(0, 5, w, h, 0x0f172a, 0.45);
    const bg = this.add.rectangle(0, 0, w, h, fill).setStrokeStyle(4, border);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: h >= 58 ? '28px' : '20px',
        color: '#ffffff',
        stroke: '#0f172a',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    c.add([shadow, bg, txt]);
    bg.setInteractive({ useHandCursor: true });
    bg.on('pointerover', () => c.setScale(1.04));
    bg.on('pointerout', () => c.setScale(1.0));
    bg.on('pointerdown', () => {
      c.setScale(0.96);
      onClick();
    });
    return c;
  }

  private layoutScene(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 720 || h < 440;

    // Background fills viewport preserving aspect ratio cleanly
    const bgScale = Math.max(h / 1024, 0.5);
    this.bgTile.setSize(w, h);
    this.bgTile.setTileScale(bgScale, bgScale);

    const groundH = compact ? 92 : 124;
    this.groundTile.setPosition(0, h - groundH);
    this.groundTile.setSize(w, groundH);
    this.groundTile.setTileScale(0.32, 0.32);

    // Position cruising rover on the ground strip
    const roverScale = compact ? 0.72 : 1.0;
    this.roverGroup.setScale(roverScale);
    this.roverGroup.setPosition(w * 0.28, h - groundH - 56 * roverScale);

    // Position mechanic smiling on the right side
    const mechHeight = Math.min(h * 0.58, compact ? 210 : 320);
    const mechScale = mechHeight / 512;
    this.mechanicImg.setScale(mechScale);
    this.mechanicImg.setPosition(w * 0.84, h - groundH + 22);

    // Center title UI slightly above mid
    this.uiContainer.setPosition(w * 0.48, h * (compact ? 0.44 : 0.43));

    // Reposition mute button
    const muteBg = this.children.getByName('muteBg') as Phaser.GameObjects.Rectangle | null;
    const muteTxt = this.children.getByName('muteTxt') as Phaser.GameObjects.Text | null;
    if (muteBg && muteTxt) {
      muteBg.setPosition(w - 60, 32);
      muteTxt.setPosition(w - 60, 32);
    }
  }

  private goToGarage(enduranceMode: boolean): void {
    if (this.starting) return;
    this.starting = true;
    soundManager.unlockAndStartBgm(this);
    soundManager.playSfx(this, 'sfx_click', 0.6);
    if (enduranceMode) {
      getSave().selectedLeg = 'endurance';
      persistSave();
    }
    this.scene.start('GarageScene');
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.scrollX += 190 * dt;
    this.bgTile.tilePositionX = this.scrollX * 0.25;
    this.groundTile.tilePositionX = this.scrollX * 1.15;

    // Spin wheels and gentle suspension bob
    this.wheelRear.rotation += 7.5 * dt;
    this.wheelFront.rotation += 7.5 * dt;
    const bob = Math.sin(this.scrollX * 0.05) * 3.5;
    const h = this.scale.height;
    const compact = this.scale.width < 720 || h < 440;
    const groundH = compact ? 92 : 124;
    const roverScale = compact ? 0.72 : 1.0;
    this.roverGroup.y = h - groundH - 56 * roverScale + bob;
    this.roverGroup.rotation = Math.cos(this.scrollX * 0.05) * 0.025;
  }
}
