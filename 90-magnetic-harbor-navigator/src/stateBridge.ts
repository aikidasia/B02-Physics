import { GameHandle, GameHandleState } from './types';

let currentState: GameHandleState = {
  screen: 'title',
  levelId: 1,
  levelName: 'Calm Cove',
  score: 0,
  lives: 3,
  fuel: 100,
  maxFuel: 100,
  elapsedSec: 0,
  fogAlpha: 0,
  alloyHull: false,
  player: { x: 0, y: 0, vx: 0, vy: 0, angle: 0, vaulting: false },
  magnetCount: 0,
  activeBridges: 0,
};

let activeSimFn: ((seconds: number) => void) | null = null;
let activePauseFn: (() => void) | null = null;
let activeResumeFn: (() => void) | null = null;
let activeStartLevelFn: ((levelId: number) => void) | null = null;
let activeTriggerBuoyFn: (() => void) | null = null;

export function setGlobalGameState(next: GameHandleState): void {
  currentState = next;
  if (window.game) {
    window.game.state = currentState;
  }
}

export function registerSceneHooks(hooks: {
  sim?: (seconds: number) => void;
  pause?: () => void;
  resume?: () => void;
  startLevel?: (levelId: number) => void;
  triggerBuoy?: () => void;
}): void {
  activeSimFn = hooks.sim ?? null;
  activePauseFn = hooks.pause ?? null;
  activeResumeFn = hooks.resume ?? null;
  activeStartLevelFn = hooks.startLevel ?? null;
  activeTriggerBuoyFn = hooks.triggerBuoy ?? null;
}

export function initWindowGameHandle(game: Phaser.Game): void {
  const handle: GameHandle = {
    get state() {
      return currentState;
    },
    set state(val: GameHandleState) {
      currentState = val;
    },
    sim(seconds: number) {
      if (activeSimFn) {
        activeSimFn(seconds);
      } else {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          game.step(performance.now(), 1000 / 60);
        }
      }
    },
    pause() {
      if (activePauseFn) activePauseFn();
      else game.loop.sleep();
    },
    resume() {
      if (activeResumeFn) activeResumeFn();
      else game.loop.wake();
    },
    startLevel(levelId: number) {
      if (activeStartLevelFn) {
        activeStartLevelFn(levelId);
      } else {
        game.scene.start('HarborScene', { levelId });
      }
    },
    triggerBuoy() {
      if (activeTriggerBuoyFn) activeTriggerBuoyFn();
    },
  };
  window.game = handle;
}
