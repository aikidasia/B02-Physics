import { SaveData } from './types';

const SAVE_KEY = 'attic_toy_workshop_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 1,
  completedLevels: [],
  slopeUnlocked: false,
  muted: false,
};

const memoryStore = new Map<string, string>();

function localFallbackGet(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const mem = memoryStore.get(key);
    return mem ? JSON.parse(mem) : null;
  }
}

function localFallbackSet(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  memoryStore.set(key, serialized);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    // Sandboxed iframe without localStorage access; memoryStore holds state.
  }
}

export function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, completedLevels: [] };
  }
  const obj = raw as Record<string, unknown>;
  const unlocked =
    typeof obj.unlockedLevel === 'number' && Number.isFinite(obj.unlockedLevel)
      ? Math.max(1, Math.min(5, Math.floor(obj.unlockedLevel)))
      : DEFAULT_SAVE.unlockedLevel;
  const completed = Array.isArray(obj.completedLevels)
    ? obj.completedLevels
        .filter((n): n is number => typeof n === 'number' && Number.isFinite(n))
        .map((n) => Math.floor(n))
    : [];
  const slopeUnlocked =
    Boolean(obj.slopeUnlocked) || completed.includes(2) || unlocked >= 3;
  return {
    schemaVersion: 1,
    unlockedLevel: unlocked,
    completedLevels: Array.from(new Set(completed)),
    slopeUnlocked,
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage?.get) {
    try {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 600));
      const raw = await Promise.race([storage.get(SAVE_KEY, null), timeout]);
      if (raw) return sanitizeSave(raw);
    } catch {
      // Fall back below
    }
  }
  return sanitizeSave(localFallbackGet(SAVE_KEY));
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  localFallbackSet(SAVE_KEY, clean);
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    try {
      await storage.set(SAVE_KEY, clean);
    } catch {
      // Non-fatal in local preview
    }
  }
}

export function registerAutoSave(getSave: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    try {
      return storage.onAutoSave(
        () => ({ [SAVE_KEY]: sanitizeSave(getSave()) }),
        { intervalMs: 12000 }
      );
    } catch {
      return () => {};
    }
  }
  return () => {};
}
