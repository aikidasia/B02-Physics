import type { SaveData } from './types';

const SAVE_KEY = 'acoustic_architect_save_v1';

const memoryStore = new Map<string, unknown>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  muted: false,
  unlockedLevel: 1,
  levelStars: {},
  bestDb: {},
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_SAVE,
      levelStars: {},
      bestDb: {},
    };
  }
  const obj = raw as Record<string, unknown>;
  const levelStars: Record<number, number> = {};
  if (obj.levelStars && typeof obj.levelStars === 'object') {
    for (const [k, v] of Object.entries(obj.levelStars as Record<string, unknown>)) {
      const id = Number(k);
      if (Number.isFinite(id) && typeof v === 'number' && Number.isFinite(v)) {
        levelStars[id] = Math.max(0, Math.min(3, Math.floor(v)));
      }
    }
  }
  const bestDb: Record<number, number> = {};
  if (obj.bestDb && typeof obj.bestDb === 'object') {
    for (const [k, v] of Object.entries(obj.bestDb as Record<string, unknown>)) {
      const id = Number(k);
      if (Number.isFinite(id) && typeof v === 'number' && Number.isFinite(v)) {
        bestDb[id] = Math.max(0, Math.min(120, v));
      }
    }
  }
  const unlockedLevel =
    typeof obj.unlockedLevel === 'number' && Number.isFinite(obj.unlockedLevel)
      ? Math.max(1, Math.min(4, Math.floor(obj.unlockedLevel)))
      : 1;

  return {
    schemaVersion: 1,
    muted: Boolean(obj.muted),
    unlockedLevel,
    levelStars,
    bestDb,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 900));
      const raw = await Promise.race([storage.get(SAVE_KEY, null), timeout]);
      return sanitizeSave(raw);
    } catch {
      return sanitizeSave(memoryStore.get(SAVE_KEY));
    }
  }
  try {
    const str = window.localStorage.getItem(SAVE_KEY);
    if (str) return sanitizeSave(JSON.parse(str));
  } catch {
    // Sandboxed iframe fallback
  }
  return sanitizeSave(memoryStore.get(SAVE_KEY));
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  memoryStore.set(SAVE_KEY, clean);
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(SAVE_KEY, clean);
      return;
    } catch {
      // ignore
    }
  }
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
  } catch {
    // ignore in sandboxed iframes
  }
}

export function totalMetronomes(save: SaveData): number {
  return Object.values(save.levelStars).reduce((sum, s) => sum + (Number.isFinite(s) ? s : 0), 0);
}

export function registerAutoSave(getData: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [SAVE_KEY]: sanitizeSave(getData()) }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
