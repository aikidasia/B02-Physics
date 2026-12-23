import { SaveData } from './types';

const SAVE_KEY = 'skyline_hoist_save_v1';
const memoryFallback = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highestShift: 1,
  credits: 0,
  bestScore: 0,
  muted: false,
  upgrades: {
    wattage: 0,
    cooling: 0,
    trolley: 0,
  },
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Record<string, unknown>;
  const upRaw = (obj.upgrades && typeof obj.upgrades === 'object'
    ? obj.upgrades
    : {}) as Record<string, unknown>;
  const clampLvl = (v: unknown) =>
    Number.isFinite(v) ? Math.max(0, Math.min(3, Math.floor(Number(v)))) : 0;

  return {
    schemaVersion: 1,
    highestShift: Number.isFinite(obj.highestShift)
      ? Math.max(1, Math.min(5, Math.floor(Number(obj.highestShift))))
      : 1,
    credits: Number.isFinite(obj.credits) ? Math.max(0, Math.floor(Number(obj.credits))) : 0,
    bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Math.floor(Number(obj.bestScore))) : 0,
    muted: Boolean(obj.muted),
    upgrades: {
      wattage: clampLvl(upRaw.wattage),
      cooling: clampLvl(upRaw.cooling),
      trolley: clampLvl(upRaw.trolley),
    },
  };
}

let cachedSave: SaveData = structuredClone(DEFAULT_SAVE);

export function getCachedSave(): SaveData {
  return cachedSave;
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const raw = await Promise.race([
        storage.get<SaveData>(SAVE_KEY, undefined),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      cachedSave = sanitizeSave(raw);
      return cachedSave;
    } catch {
      cachedSave = structuredClone(DEFAULT_SAVE);
      return cachedSave;
    }
  }

  try {
    const rawStr = window.localStorage.getItem(SAVE_KEY);
    cachedSave = rawStr ? sanitizeSave(JSON.parse(rawStr)) : structuredClone(DEFAULT_SAVE);
  } catch {
    const mem = memoryFallback.get(SAVE_KEY);
    cachedSave = mem ? sanitizeSave(JSON.parse(mem)) : structuredClone(DEFAULT_SAVE);
  }
  return cachedSave;
}

export function persistSaveData(next: SaveData): void {
  cachedSave = sanitizeSave(next);
  const storage = window.pillowfort?.storage;
  if (storage) {
    void storage.set(SAVE_KEY, cachedSave).catch(() => {});
    return;
  }
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(cachedSave));
  } catch {
    memoryFallback.set(SAVE_KEY, JSON.stringify(cachedSave));
  }
}

export function registerAutoSave(): () => void {
  const storage = window.pillowfort?.storage;
  if (!storage?.onAutoSave) return () => {};
  return storage.onAutoSave(
    () => ({ [SAVE_KEY]: cachedSave }),
    { intervalMs: 12000 }
  );
}
