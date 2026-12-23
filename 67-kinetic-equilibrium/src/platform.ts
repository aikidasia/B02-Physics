import { SaveData } from './types';

const SAVE_KEY = 'kinetic_equilibrium_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 1,
  completedLevels: [],
  calipersUnlocked: false,
  muted: false,
  bestScore: 0,
};

const memoryFallback = new Map<string, string>();

function readLocalFallback(key: string): unknown | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const raw = memoryFallback.get(key);
    return raw ? JSON.parse(raw) : null;
  }
}

function writeLocalFallback(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    memoryFallback.set(key, serialized);
  }
}

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, completedLevels: [] };
  }
  const obj = raw as Record<string, unknown>;
  const unlocked = Number.isFinite(obj.unlockedLevel as number)
    ? Math.max(1, Math.min(6, Math.floor(obj.unlockedLevel as number)))
    : DEFAULT_SAVE.unlockedLevel;
  const completed = Array.isArray(obj.completedLevels)
    ? (obj.completedLevels as unknown[])
        .filter((n): n is number => typeof n === 'number' && Number.isFinite(n))
        .map((n) => Math.floor(n))
    : [];
  const bestScore = Number.isFinite(obj.bestScore as number)
    ? Math.max(0, Math.floor(obj.bestScore as number))
    : 0;

  return {
    schemaVersion: 1,
    unlockedLevel: unlocked,
    completedLevels: Array.from(new Set(completed)),
    calipersUnlocked: Boolean(obj.calipersUnlocked),
    muted: Boolean(obj.muted),
    bestScore,
  };
}

let cachedSave: SaveData = { ...DEFAULT_SAVE, completedLevels: [] };

export function getCachedSave(): SaveData {
  return cachedSave;
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  try {
    if (storage) {
      const raw = await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
      ]);
      cachedSave = hydrateSave(raw);
      return cachedSave;
    }
  } catch {
    // Fall through to local fallback
  }
  cachedSave = hydrateSave(readLocalFallback(SAVE_KEY));
  return cachedSave;
}

export async function persistSaveData(next: Partial<SaveData>): Promise<SaveData> {
  cachedSave = hydrateSave({ ...cachedSave, ...next });
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(SAVE_KEY, cachedSave);
      return cachedSave;
    } catch {
      // ignore and fall back
    }
  }
  writeLocalFallback(SAVE_KEY, cachedSave);
  return cachedSave;
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (!storage?.onAutoSave) {
    return () => {};
  }
  return storage.onAutoSave(
    () => ({
      [SAVE_KEY]: hydrateSave(getSnapshot()),
    }),
    { intervalMs: 10000 }
  );
}
