import type { SaveData } from './types';

const STORAGE_KEY = 'neon_audio_lab_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedSamples: [],
  highestLevel: 0,
  highScore: 0,
};

const memoryFallback = new Map<string, string>();

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, unlockedSamples: [] };
  }
  const obj = raw as Record<string, unknown>;
  return {
    schemaVersion: 1,
    unlockedSamples: Array.isArray(obj.unlockedSamples)
      ? obj.unlockedSamples.filter((s): s is string => typeof s === 'string')
      : [],
    highestLevel:
      typeof obj.highestLevel === 'number' && Number.isFinite(obj.highestLevel)
        ? Math.max(0, Math.floor(obj.highestLevel))
        : 0,
    highScore:
      typeof obj.highScore === 'number' && Number.isFinite(obj.highScore)
        ? Math.max(0, Math.floor(obj.highScore))
        : 0,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const result = await Promise.race([
        storage.get<SaveData>(STORAGE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 800)),
      ]);
      return sanitizeSave(result);
    } catch {
      return sanitizeSave(null);
    }
  }
  try {
    const str = window.localStorage.getItem(STORAGE_KEY) ?? memoryFallback.get(STORAGE_KEY);
    if (str) return sanitizeSave(JSON.parse(str));
  } catch {
    const str = memoryFallback.get(STORAGE_KEY);
    if (str) return sanitizeSave(JSON.parse(str));
  }
  return sanitizeSave(null);
}

export function saveSaveData(data: SaveData): void {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    void storage.set(STORAGE_KEY, clean).catch(() => {});
    return;
  }
  const serialized = JSON.stringify(clean);
  memoryFallback.set(STORAGE_KEY, serialized);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Sandboxed iframe without localStorage; memory fallback already updated
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [STORAGE_KEY]: sanitizeSave(getSnapshot()) }),
      { intervalMs: 12000 },
    );
  }
  return () => {};
}
