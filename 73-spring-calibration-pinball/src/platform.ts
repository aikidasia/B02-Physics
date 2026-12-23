import { SaveData } from './types';

const STORAGE_KEY = 'spring_calibration_pinball_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  muted: false,
};

const memoryFallback = new Map<string, string>();

function readLocalFallback(): SaveData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? memoryFallback.get(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SaveData;
  } catch {
    const raw = memoryFallback.get(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SaveData) : null;
  }
}

function writeLocalFallback(data: SaveData): void {
  const serialized = JSON.stringify(data);
  memoryFallback.set(STORAGE_KEY, serialized);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Sandboxed iframe without localStorage access; memoryFallback retains value
  }
}

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SAVE };
  const obj = raw as Record<string, unknown>;
  return {
    schemaVersion: 1,
    highScore: typeof obj.highScore === 'number' && Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(obj.highScore)) : 0,
    bestStreak: typeof obj.bestStreak === 'number' && Number.isFinite(obj.bestStreak) ? Math.max(0, Math.floor(obj.bestStreak)) : 0,
    muted: typeof obj.muted === 'boolean' ? obj.muted : false,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const raw = await Promise.race([
        storage.get(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
      ]);
      if (raw) return hydrateSave(raw);
    } catch {
      // Fall back safely
    }
  }
  return hydrateSave(readLocalFallback());
}

export function persistSaveData(data: SaveData): void {
  const clean = hydrateSave(data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    void storage.set(STORAGE_KEY, clean).catch(() => {});
  } else {
    writeLocalFallback(clean);
  }
}

export function registerAutoSave(provider: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(() => ({ [STORAGE_KEY]: hydrateSave(provider()) }), {
      intervalMs: 10000,
    });
  }
  return () => {};
}
