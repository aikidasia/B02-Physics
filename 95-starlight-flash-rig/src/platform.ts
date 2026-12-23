import type { SaveData } from './types';

const SAVE_KEY = 'starlight_flash_rig_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestRenown: 0,
  discoveredIds: [],
  captureCounts: {},
  unlockedJournalIds: [],
  muted: false,
};

const memFallback = new Map<string, string>();

function localRead(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    const mem = memFallback.get(key);
    if (mem) return JSON.parse(mem);
  }
  return null;
}

function localWrite(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    memFallback.set(key, serialized);
  }
}

export function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Record<string, unknown>;
  const counts: Record<string, number> = {};
  if (obj.captureCounts && typeof obj.captureCounts === 'object') {
    for (const [k, v] of Object.entries(obj.captureCounts as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        counts[k] = Math.floor(v);
      }
    }
  }
  return {
    schemaVersion: 1,
    highScore: typeof obj.highScore === 'number' && Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(obj.highScore)) : 0,
    bestRenown: typeof obj.bestRenown === 'number' && Number.isFinite(obj.bestRenown) ? Math.max(0, Math.floor(obj.bestRenown)) : 0,
    discoveredIds: Array.isArray(obj.discoveredIds) ? obj.discoveredIds.filter((x): x is string => typeof x === 'string') : [],
    captureCounts: counts,
    unlockedJournalIds: Array.isArray(obj.unlockedJournalIds) ? obj.unlockedJournalIds.filter((x): x is string => typeof x === 'string') : [],
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage?.get) {
    try {
      const loaded = await Promise.race([
        storage.get<unknown>(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (loaded) return sanitizeSave(loaded);
    } catch {
      // Fallback below
    }
  }
  return sanitizeSave(localRead(SAVE_KEY));
}

export function persistSaveData(data: SaveData): void {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    storage.set(SAVE_KEY, clean).catch(() => {
      localWrite(SAVE_KEY, clean);
    });
  } else {
    localWrite(SAVE_KEY, clean);
  }
}

export function registerAutoSave(getSave: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [SAVE_KEY]: sanitizeSave(getSave()) }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
