import Phaser from 'phaser';
import { SoundManager } from '../audio/SoundManager';
import { LEVELS } from '../levels/levels';
import { DEFAULT_SAVE } from '../platform';
import { SaveData } from '../types';

interface DustMote {
  sprite: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  baseAlpha: number;
  phase: number;
}

export class TitleScene extends Phaser.Scene {
  private bgImage!: Phaser.GameObjects.Image;
  private decorLayer!: Phaser.GameObjects.Container;
  private uiLayer!: Phaser.GameObjects.Container;
  private cogs: Phaser.GameObjects.Image[] = [];
  private toymaker!: Phaser.GameObjects.Image;
  private dustMotes: DustMote[] = [];
  private starting = false;
  private animTime = 0;

  constructor() {
    super('TitleScene');
  }

  init(): void {
    this.starting = false;
    this.animTime = 0;
    this.cogs = [];
    this.dustMotes = [];
  }

  create(): void {
    const save: SaveData = this.registry.get('saveData') ?? { ...DEFAULT_SAVE };
    SoundManager.get().setMuted(save.muted, this);

    this.cameras.main.setBackgroundColor('#2c1b10');

    // Full-bleed sunlit attic workshop floor
    this.bgImage = this.add.image(0, 0, 'attic_floor').setOrigin(0.5);

    // Decorative live workshop props
    this.decorLayer = this.add.container(0, 0);
    this.buildDecor();

    // Floating sunlit dust motes
    for (let i = 0; i < 24; i++) {
      const r = 1.5 + Math.random() * 2.8;
      const mote = this.add.circle(
        Math.random() * this.scale.width,
        Math.random() * this.scale.height,
        r,
        0xfff0c2,
        0.35
      );
      this.dustMotes.push({
        sprite: mote,
        vx: 6 + Math.random() * 10,
        vy: -4 - Math.random() * 7,
        baseAlpha: 0.22 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Storybook title plaque & buttons
    this.uiLayer = this.add.container(0, 0);
    this.buildUI(save);

    this.layout(this.scale.width, this.scale.height);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene.isActive()) return;
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    // Keyboard start
    this.input.keyboard?.on('keydown-ENTER', () => this.startWorkshop(save.unlockedLevel));
    this.input.keyboard?.on('keydown-SPACE', () => this.startWorkshop(save.unlockedLevel));

    this.syncGameHandle();
  }

  private buildDecor(): void {
    const cogA = this.add.image(-385, -145, 'cog').setScale(0.38).setAlpha(0.92);
    const cogB = this.add.image(385, -135, 'cog').setScale(0.32).setAlpha(0.92);
    const cogC = this.add.image(405, 130, 'cog').setScale(0.42).setAlpha(0.92);
    this.cogs = [cogA, cogB, cogC];

    const crateLeft = this.add.image(-385, 135, 'crate').setScale(0.31).setAngle(-7);
    const padRight = this.add.image(330, 165, 'delivery_pad').setScale(0.31);
    const springDecor = this.add.image(-305, 165, 'spring_bumper').setScale(0.27).setAngle(-12);

    this.toymaker = this.add.image(-365, 10, 'toymaker').setScale(0.36);

    this.decorLayer.add([cogA, cogB, cogC, padRight, springDecor, crateLeft, this.toymaker]);
  }

  private buildUI(save: SaveData): void {
    this.uiLayer.removeAll(true);

    // Warm wooden plaque with brass frame
    const plaqueW = 540;
    const plaqueH = 310;
    const g = this.add.graphics();
    // Drop shadow
    g.fillStyle(0x1c0f07, 0.55);
    g.fillRoundedRect(-plaqueW / 2 + 6, -plaqueH / 2 + 8, plaqueW, plaqueH, 22);
    // Warm walnut body
    g.fillStyle(0x4b2e1b, 0.96);
    g.fillRoundedRect(-plaqueW / 2, -plaqueH / 2, plaqueW, plaqueH, 20);
    // Inner cream parchment panel
    g.fillStyle(0xf9edd4, 0.97);
    g.fillRoundedRect(-plaqueW / 2 + 12, -plaqueH / 2 + 12, plaqueW - 24, plaqueH - 24, 14);
    // Brass border trim
    g.lineStyle(4, 0xc98a2e, 1);
    g.strokeRoundedRect(-plaqueW / 2 + 4, -plaqueH / 2 + 4, plaqueW - 8, plaqueH - 8, 18);
    // Corner rivets
    const rivets = [
      [-plaqueW / 2 + 22, -plaqueH / 2 + 22],
      [plaqueW / 2 - 22, -plaqueH / 2 + 22],
      [-plaqueW / 2 + 22, plaqueH / 2 - 22],
      [plaqueW / 2 - 22, plaqueH / 2 - 22],
    ];
    g.fillStyle(0xb87624, 1);
    for (const [rx, ry] of rivets) {
      g.fillCircle(rx, ry, 5);
    }
    this.uiLayer.add(g);

    const badge = this.add
      .text(0, -108, 'PUSH • PULL • RAMP PHYSICS', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '14px',
        color: '#9c5819',
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    const title = this.add
      .text(0, -64, 'Attic Toy Workshop', {
        fontFamily: '"Spectral", Georgia, serif',
        fontSize: '46px',
        fontStyle: 'bold',
        color: '#3d2211',
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(
        0,
        -16,
        'Guide heavy wooden crates to their star pads\nusing springs, fans, magnets & slopes!',
        {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '16px',
          color: '#634025',
          align: 'center',
          lineSpacing: 4,
        }
      )
      .setOrigin(0.5);

    // Primary PLAY button
    const playBtn = this.createWoodButton(0, 52, 240, 54, 'PLAY WORKSHOP', 0x3b8c52, 0x266337, () => {
      this.startWorkshop(Math.min(save.unlockedLevel, LEVELS.length));
    });

    // Quick round select pills
    const pillsY = 114;
    const pillSpacing = 66;
    const startX = -((LEVELS.length - 1) * pillSpacing) / 2;

    const pillsLabel = this.add
      .text(startX - 58, pillsY, 'Round:', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '14px',
        color: '#6e492a',
      })
      .setOrigin(0.5);

    this.uiLayer.add([badge, title, subtitle, playBtn, pillsLabel]);

    for (let i = 0; i < LEVELS.length; i++) {
      const lvl = LEVELS[i];
      const unlocked = lvl.id <= save.unlockedLevel || save.completedLevels.includes(lvl.id);
      const completed = save.completedLevels.includes(lvl.id);
      const px = startX + i * pillSpacing + 22;

      const pill = this.add.container(px, pillsY);
      const bg = this.add.graphics();
      const fillCol = completed ? 0xd9962b : unlocked ? 0x7b4c29 : 0xbfb19c;
      bg.fillStyle(fillCol, 1);
      bg.fillRoundedRect(-24, -18, 48, 36, 10);
      bg.lineStyle(2, unlocked ? 0x3d2211 : 0x8e7f6d, 1);
      bg.strokeRoundedRect(-24, -18, 48, 36, 10);

      const label = this.add
        .text(0, 0, completed ? `${lvl.id}★` : `${lvl.id}`, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '15px',
          color: unlocked ? '#fff7e6' : '#6c5f50',
        })
        .setOrigin(0.5);

      pill.add([bg, label]);
      if (unlocked) {
        const hit = this.add
          .rectangle(0, 0, 52, 44, 0x000000, 0)
          .setInteractive({ useHandCursor: true });
        hit.on('pointerdown', () => {
          this.startWorkshop(lvl.id);
        });
        pill.add(hit);
      }
      this.uiLayer.add(pill);
    }
  }

  private createWoodButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fillColor: number,
    shadowColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    const draw = (pressed: boolean, hover: boolean) => {
      g.clear();
      const offsetY = pressed ? 3 : 0;
      g.fillStyle(shadowColor, 1);
      g.fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 14);
      g.fillStyle(hover ? Phaser.Display.Color.ValueToColor(fillColor).brighten(12).color : fillColor, 1);
      g.fillRoundedRect(-w / 2, -h / 2 + offsetY, w, h, 14);
      g.lineStyle(3, 0xf2d18c, 0.95);
      g.strokeRoundedRect(-w / 2 + 2, -h / 2 + 2 + offsetY, w - 4, h - 4, 12);
    };
    draw(false, false);

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '20px',
        color: '#fff9eb',
        stroke: '#1d3b24',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    const hit = this.add
      .rectangle(0, 0, w, h, 0x000000, 0)
      .setInteractive({ useHandCursor: true });

    hit.on('pointerover', () => draw(false, true));
    hit.on('pointerout', () => {
      draw(false, false);
      txt.y = 0;
    });
    hit.on('pointerdown', () => {
      draw(true, true);
      txt.y = 3;
      SoundManager.get().unlockAndStartBgm(this);
      SoundManager.get().play(this, 'ui_click', 0.6);
      onClick();
    });
    hit.on('pointerup', () => {
      draw(false, true);
      txt.y = 0;
    });

    c.add([g, txt, hit]);
    return c;
  }

  private startWorkshop(levelId: number): void {
    if (this.starting) return;
    this.starting = true;
    SoundManager.get().unlockAndStartBgm(this);
    this.scene.start('WorkshopScene', { levelId });
  }

  private layout(w: number, h: number): void {
    const cx = w / 2;
    const cy = h / 2;

    // Cover background cleanly
    const bgScale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
    this.bgImage.setPosition(cx, cy).setScale(bgScale);

    // Scale UI plaque & decor responsively for desktop and mobile landscape
    const uiScale = Math.min(1, (w - 48) / 560, (h - 36) / 340);
    this.uiLayer.setPosition(cx, cy).setScale(uiScale);

    const decorScale = Math.min(1, w / 960, h / 540);
    this.decorLayer.setPosition(cx, cy).setScale(decorScale);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.animTime += dt;

    // Spin decorative brass cogs
    if (this.cogs[0]) this.cogs[0].rotation += dt * 0.45;
    if (this.cogs[1]) this.cogs[1].rotation -= dt * 0.6;
    if (this.cogs[2]) this.cogs[2].rotation += dt * 0.35;

    // Gentle cheerful bob on clockwork toy-maker
    if (this.toymaker) {
      this.toymaker.y = 15 + Math.sin(this.animTime * 2.6) * 5;
      this.toymaker.rotation = Math.sin(this.animTime * 1.8) * 0.04;
    }

    // Drift sunlit dust motes
    const w = this.scale.width;
    const h = this.scale.height;
    for (const m of this.dustMotes) {
      m.sprite.x += m.vx * dt;
      m.sprite.y += m.vy * dt;
      m.phase += dt * 1.8;
      m.sprite.alpha = m.baseAlpha * (0.65 + 0.35 * Math.sin(m.phase));
      if (m.sprite.x > w + 10) m.sprite.x = -10;
      if (m.sprite.y < -10) m.sprite.y = h + 10;
    }
  }

  private syncGameHandle(): void {
    if (!window.game) return;
    window.game.state.screen = 'title';
    window.game.state.mode = 'build';
  }
}
