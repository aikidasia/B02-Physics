import { SaveData } from './types';

const STORAGE_KEY = 'bumper_bot_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highestUnlocked: 1,
  completedLevels: [],
  bestScore: 0,
  muted: false,
};

const memStore = new Map<string, unknown>();

function readLocalFallback<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // Sandboxed iframe — use in-memory fallback
  }
  return memStore.has(key) ? (memStore.get(key) as T) : fallback;
}

function writeLocalFallback(key: string, value: unknown): void {
  memStore.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore in sandboxed iframe
  }
}

export function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, completedLevels: [] };
  }
  const obj = raw as Partial<SaveData>;
  const completed = Array.isArray(obj.completedLevels)
    ? obj.completedLevels.filter((n): n is number => Number.isFinite(n) && n >= 1 && n <= 5)
    : [];
  return {
    schemaVersion: 1,
    highestUnlocked:
      typeof obj.highestUnlocked === 'number' && Number.isFinite(obj.highestUnlocked)
        ? Math.max(1, Math.min(5, Math.floor(obj.highestUnlocked)))
        : 1,
    completedLevels: Array.from(new Set(completed)),
    bestScore:
      typeof obj.bestScore === 'number' && Number.isFinite(obj.bestScore)
        ? Math.max(0, Math.floor(obj.bestScore))
        : 0,
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const result = await Promise.race([
        storage.get<SaveData>(STORAGE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (result) return sanitizeSave(result);
    } catch {
      // Fallback safely
    }
  }
  return sanitizeSave(readLocalFallback(STORAGE_KEY, DEFAULT_SAVE));
}

export async function saveProgress(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(STORAGE_KEY, clean);
      return;
    } catch {
      // Fallback
    }
  }
  writeLocalFallback(STORAGE_KEY, clean);
}

export function registerAutoSave(getSave: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [STORAGE_KEY]: sanitizeSave(getSave()) }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}

export function hideTouchGamepad(): void {
  window.pillowfort?.gamepad?.setControls(null);
}
