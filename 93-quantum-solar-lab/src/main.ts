import Phaser from 'phaser';
import { LabScene } from './scenes/LabScene';
import { LabUI } from './ui';
import { LabSnapshot, MetalId } from './types';

async function waitForFonts(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 500)),
    ]);
  } catch {
    // Proceed cleanly even if font API errors
  }
}

async function boot(): Promise<void> {
  await waitForFonts();

  const labScene = new LabScene();

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'phaser-container',
    backgroundColor: '#050a14',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [labScene],
  };

  const game = new Phaser.Game(config);
  const ui = new LabUI(labScene);

  // Guard WebGL context loss cleanly
  game.events.once(Phaser.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Expose deterministic window.game handle for playtesting & debugging
  const handle = {
    get state(): LabSnapshot {
      return labScene.getSnapshot();
    },
    sim(seconds: number): void {
      labScene.sim(seconds);
    },
    pause(): void {
      labScene.setPaused(true);
    },
    resume(): void {
      labScene.setPaused(false);
    },
    startGame(): void {
      labScene.startGame();
    },
    restartGame(): void {
      labScene.restartGame();
    },
    setMetal(id: MetalId): void {
      labScene.setMetal(id);
    },
    setWavelength(nm: number): void {
      labScene.setWavelength(nm);
    },
    setIntensity(pct: number): void {
      labScene.setIntensity(pct);
    },
    fireLaser(): boolean {
      return labScene.fireLaser();
    },
  };

  window.game = handle;

  labScene.setStateListener((snap) => {
    ui.sync(snap);
  });
}

void boot();
