import { LegId, SaveData, TireId, WeightId } from './types';
import { LEG_ORDER, TIRE_ORDER, WEIGHT_ORDER } from './data/rallyData';

const SAVE_KEY = 'friction_rally_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  coins: 0,
  shockLevel: 1,
  selectedLeg: 'ice',
  selectedTire: 'allterrain',
  selectedWeight: 'medium',
  starsByLeg: {
    ice: 0,
    mud: 0,
    gravel: 0,
    rubber: 0,
    endurance: 0,
  },
  bestTimeByLeg: {},
  muted: false,
};

const memFallback = new Map<string, unknown>();

let currentSave: SaveData = structuredClone(DEFAULT_SAVE);
let autoSaveUnsub: (() => void) | null = null;

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_SAVE);
  const obj = raw as Record<string, unknown>;
  const starsRaw = (obj.starsByLeg && typeof obj.starsByLeg === 'object' ? obj.starsByLeg : {}) as Record<string, unknown>;
  const bestRaw = (obj.bestTimeByLeg && typeof obj.bestTimeByLeg === 'object' ? obj.bestTimeByLeg : {}) as Record<string, unknown>;

  const starsByLeg: Record<LegId, number> = {
    ice: 0,
    mud: 0,
    gravel: 0,
    rubber: 0,
    endurance: 0,
  };
  for (const leg of LEG_ORDER) {
    const v = starsRaw[leg];
    starsByLeg[leg] = typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(3, Math.floor(v))) : 0;
  }

  const bestTimeByLeg: Partial<Record<LegId, number>> = {};
  for (const leg of LEG_ORDER) {
    const v = bestRaw[leg];
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
      bestTimeByLeg[leg] = v;
    }
  }

  const selectedLeg = LEG_ORDER.includes(obj.selectedLeg as LegId) ? (obj.selectedLeg as LegId) : DEFAULT_SAVE.selectedLeg;
  const selectedTire = TIRE_ORDER.includes(obj.selectedTire as TireId) ? (obj.selectedTire as TireId) : DEFAULT_SAVE.selectedTire;
  const selectedWeight = WEIGHT_ORDER.includes(obj.selectedWeight as WeightId) ? (obj.selectedWeight as WeightId) : DEFAULT_SAVE.selectedWeight;

  return {
    schemaVersion: 1,
    coins: typeof obj.coins === 'number' && Number.isFinite(obj.coins) ? Math.max(0, Math.floor(obj.coins)) : 0,
    shockLevel:
      typeof obj.shockLevel === 'number' && Number.isFinite(obj.shockLevel)
        ? Math.max(1, Math.min(4, Math.floor(obj.shockLevel)))
        : 1,
    selectedLeg,
    selectedTire,
    selectedWeight,
    starsByLeg,
    bestTimeByLeg,
    muted: Boolean(obj.muted),
  };
}

export function getSave(): SaveData {
  return currentSave;
}

export async function hydrateSave(): Promise<SaveData> {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      const raw = await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (raw) {
        currentSave = sanitizeSave(raw);
      }
      if (!autoSaveUnsub && storage.onAutoSave) {
        autoSaveUnsub = storage.onAutoSave(
          () => ({ [SAVE_KEY]: currentSave }),
          { intervalMs: 12000 }
        );
      }
      return currentSave;
    }
  } catch {
    // Fall back safely
  }

  try {
    const local = window.localStorage.getItem(SAVE_KEY);
    if (local) {
      currentSave = sanitizeSave(JSON.parse(local));
    }
  } catch {
    const mem = memFallback.get(SAVE_KEY);
    if (mem) currentSave = sanitizeSave(mem);
  }
  return currentSave;
}

export function persistSave(): void {
  const snapshot = structuredClone(currentSave);
  memFallback.set(SAVE_KEY, snapshot);
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      void storage.set(SAVE_KEY, snapshot);
      return;
    }
  } catch {
    // Ignore
  }
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
  } catch {
    // Sandbox iframe without localStorage; memFallback holds state
  }
}

export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    (navigator.maxTouchPoints ?? 0) > 0
  );
}

export function setGamepadControls(controls: unknown | null): void {
  try {
    window.pillowfort?.gamepad?.setControls?.(controls);
  } catch {
    // Ignore when running standalone
  }
}
