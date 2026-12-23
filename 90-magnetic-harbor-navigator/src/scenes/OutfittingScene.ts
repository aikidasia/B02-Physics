import Phaser from 'phaser';
import { audio } from '../audio';
import { LEVELS } from '../levels';
import { getSave, setSave } from '../platform';
import { setGlobalGameState } from '../stateBridge';
import { LevelResult } from '../types';

export class OutfittingScene extends Phaser.Scene {
  private result!: LevelResult;
  private waterTile!: Phaser.GameObjects.TileSprite;
  private root!: Phaser.GameObjects.Container;
  private onResizeBound?: () => void;

  constructor() {
    super('OutfittingScene');
  }

  init(data: { result: LevelResult }): void {
    this.result = data.result ?? {
      levelId: 1,
      levelName: 'Calm Cove',
      timeSec: 18,
      fuelRemaining: 85,
      maxFuel: 100,
      emblem: 'gold',
      tokensEarned: 2,
      score: 1450,
    };
  }

  create(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#0e2d3b');
    this.waterTile = this.add.tileSprite(0, 0, width, height, 'harbor_water').setOrigin(0, 0);
    this.waterTile.setTileScale(0.55, 0.55);

    this.root = this.add.container(width / 2, height / 2);
    this.renderPanel();

    this.onResizeBound = () => {
      this.waterTile.setSize(this.scale.width, this.scale.height);
      this.root.setPosition(this.scale.width / 2, this.scale.height / 2);
      this.renderPanel();
    };
    this.scale.on('resize', this.onResizeBound);
    this.events.once('shutdown', () => {
      if (this.onResizeBound) this.scale.off('resize', this.onResizeBound);
    });

    const save = getSave();
    setGlobalGameState({
      screen: this.result.levelId >= LEVELS.length ? 'victory' : 'outfitting',
      levelId: this.result.levelId,
      levelName: this.result.levelName,
      score: this.result.score,
      lives: 3,
      fuel: Math.round(this.result.fuelRemaining),
      maxFuel: this.result.maxFuel,
      elapsedSec: Math.round(this.result.timeSec * 10) / 10,
      fogAlpha: 0,
      alloyHull: save.upgrades.alloyHull,
      player: { x: 0, y: 0, vx: 0, vy: 0, angle: 0, vaulting: false },
      magnetCount: 0,
      activeBridges: 0,
    });
  }

  private renderPanel(): void {
    this.root.removeAll(true);
    const save = getSave();
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 760;

    const panelW = Math.min(w - 28, compact ? 740 : 820);
    const panelH = Math.min(h - 24, compact ? 355 : 530);

    // Main nautical drydock plaque
    const bg = this.add.graphics();
    bg.fillStyle(0x0b2430, 0.92);
    bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 18);
    bg.lineStyle(3, 0xd8a648, 1);
    bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 18);
    this.root.add(bg);

    const isFinalLevel = this.result.levelId >= LEVELS.length;

    // Emblem color & title
    const emblemColor =
      this.result.emblem === 'gold'
        ? '#f7c948'
        : this.result.emblem === 'silver'
        ? '#dbe4ee'
        : '#d9884e';
    const emblemLabel =
      this.result.emblem === 'gold'
        ? '★ GOLD NAVIGATOR EMBLEM'
        : this.result.emblem === 'silver'
        ? '✦ SILVER NAVIGATOR EMBLEM'
        : '● BRONZE NAVIGATOR EMBLEM';

    const headerY = -panelH / 2 + (compact ? 26 : 38);
    const header = this.add.text(
      0,
      headerY,
      isFinalLevel ? 'GRAND BEACON REACHED!' : `${this.result.levelName.toUpperCase()} CLEARED!`,
      {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: compact ? '22px' : '30px',
        fontStyle: 'bold',
        color: '#f7ead0',
        stroke: '#071720',
        strokeThickness: 4,
      }
    ).setOrigin(0.5);
    this.root.add(header);

    const emblemTxt = this.add.text(0, headerY + (compact ? 24 : 34), emblemLabel, {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: compact ? '15px' : '18px',
      color: emblemColor,
      stroke: '#071720',
      strokeThickness: 3,
    }).setOrigin(0.5);
    this.root.add(emblemTxt);

    // Stats strip: Time | Fuel | Score | Tokens
    const statsY = headerY + (compact ? 48 : 66);
    const fuelPct = Math.round((this.result.fuelRemaining / Math.max(1, this.result.maxFuel)) * 100);
    const statsLine = `Time: ${this.result.timeSec.toFixed(1)}s   •   Fuel Left: ${fuelPct}%   •   Score: ${this.result.score}   •   Salvage Tokens: ${save.tokens}`;
    const statsTxt = this.add.text(0, statsY, statsLine, {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: compact ? '13px' : '15px',
      color: '#bfe0ea',
    }).setOrigin(0.5);
    this.root.add(statsTxt);

    // Outfitting Drydock section
    const dockTitleY = statsY + (compact ? 26 : 38);
    const dockTitle = this.add.text(0, dockTitleY, 'HARBOR DRYDOCK — OUTFIT YOUR TUGBOAT', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: compact ? '15px' : '18px',
      fontStyle: 'bold',
      color: '#f2c96b',
    }).setOrigin(0.5);
    this.root.add(dockTitle);

    const upgrades: Array<{
      key: 'alloyHull' | 'highTorqueCoil' | 'auxFuelTank';
      title: string;
      desc: string;
      cost: number;
      icon: string;
    }> = [
      {
        key: 'alloyHull',
        title: 'Alloy Hull Plating',
        desc: 'Slip right past aluminum crate roadblocks!',
        cost: 1,
        icon: 'tugboat_alloy',
      },
      {
        key: 'highTorqueCoil',
        title: 'High-Torque Coil',
        desc: '+25% magnet reach & stronger bridge pull.',
        cost: 2,
        icon: 'bar_magnet',
      },
      {
        key: 'auxFuelTank',
        title: 'Aux Fuel Tank',
        desc: '+35% thruster fuel for easier Gold runs.',
        cost: 2,
        icon: 'buoy_checkpoint',
      },
    ];

    const cardGap = compact ? 10 : 16;
    const cardW = Math.floor((panelW - 44 - cardGap * 2) / 3);
    const cardH = compact ? 148 : 206;
    const cardY = dockTitleY + (compact ? 88 : 122);

    upgrades.forEach((u, i) => {
      const cx = (i - 1) * (cardW + cardGap);
      const owned = save.upgrades[u.key];
      const canAfford = save.tokens >= u.cost;

      const cardBg = this.add.graphics();
      const drawCard = (hover: boolean) => {
        cardBg.clear();
        cardBg.fillStyle(owned ? 0x164c59 : hover && canAfford ? 0x1a4a5e : 0x113342, 0.96);
        cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
        cardBg.lineStyle(2, owned ? 0x58d68d : canAfford ? 0xd8a648 : 0x3b6375, 1);
        cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
      };
      drawCard(false);

      const iconImg = this.add.image(0, -cardH / 2 + (compact ? 26 : 38), u.icon);
      const iconTarget = compact ? 34 : 46;
      const scale = Math.min(iconTarget / iconImg.width, iconTarget / iconImg.height);
      iconImg.setScale(scale);

      const nameTxt = this.add.text(0, -cardH / 2 + (compact ? 56 : 78), u.title, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: compact ? '14px' : '17px',
        fontStyle: 'bold',
        color: '#f7ead0',
        align: 'center',
        wordWrap: { width: cardW - 14 },
      }).setOrigin(0.5);

      const descTxt = this.add.text(0, compact ? 14 : 16, u.desc, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '12px' : '13px',
        color: '#bfe0ea',
        align: 'center',
        wordWrap: { width: cardW - 18 },
      }).setOrigin(0.5);

      const actionLabel = owned
        ? 'EQUIPPED'
        : `OUTFIT (${u.cost} ${u.cost === 1 ? 'Token' : 'Tokens'})`;
      const actionColor = owned ? '#6ee7b7' : canAfford ? '#ffd875' : '#7ea0b0';
      const actionTxt = this.add.text(0, cardH / 2 - (compact ? 18 : 24), actionLabel, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '13px' : '14px',
        color: actionColor,
      }).setOrigin(0.5);

      const card = this.add.container(cx, cardY, [cardBg, iconImg, nameTxt, descTxt, actionTxt]);
      if (!owned && canAfford) {
        card.setSize(cardW, cardH);
        card.setInteractive({ useHandCursor: true });
        card.on('pointerover', () => drawCard(true));
        card.on('pointerout', () => drawCard(false));
        card.on('pointerdown', () => {
          audio.playFlip();
          const current = getSave();
          if (!current.upgrades[u.key] && current.tokens >= u.cost) {
            setSave({
              ...current,
              tokens: current.tokens - u.cost,
              upgrades: { ...current.upgrades, [u.key]: true },
            });
            this.renderPanel();
          }
        });
      }
      this.root.add(card);
    });

    // Bottom navigation buttons: Replay | Next Harbor (or Harbor Map)
    const btnY = panelH / 2 - (compact ? 32 : 42);
    const makeBtn = (
      bx: number,
      label: string,
      fill: number,
      hoverFill: number,
      onClick: () => void
    ) => {
      const bw = compact ? 168 : 196;
      const bh = compact ? 42 : 48;
      const g = this.add.graphics();
      const draw = (hov: boolean) => {
        g.clear();
        g.fillStyle(hov ? hoverFill : fill, 1);
        g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
        g.lineStyle(2, 0xf6d379, 1);
        g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      };
      draw(false);
      const t = this.add.text(0, 0, label, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: compact ? '16px' : '19px',
        fontStyle: 'bold',
        color: '#fff8e7',
      }).setOrigin(0.5);
      const c = this.add.container(bx, btnY, [g, t]);
      c.setSize(bw, bh);
      c.setInteractive({ useHandCursor: true });
      c.on('pointerover', () => draw(true));
      c.on('pointerout', () => draw(false));
      c.on('pointerdown', () => {
        audio.playClick();
        onClick();
      });
      this.root.add(c);
    };

    makeBtn(-112, 'REPLAY STAGE', 0x1a5166, 0x246b85, () => {
      this.scene.start('HarborScene', { levelId: this.result.levelId });
    });

    if (isFinalLevel) {
      makeBtn(112, 'HARBOR MAP', 0xc8412b, 0xe0573d, () => {
        this.scene.start('TitleScene');
      });
    } else {
      makeBtn(112, `NEXT HARBOR →`, 0xc8412b, 0xe0573d, () => {
        this.scene.start('HarborScene', { levelId: this.result.levelId + 1 });
      });
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.waterTile.tilePositionX += dt * 10;
    this.waterTile.tilePositionY += dt * 5;
  }
}
