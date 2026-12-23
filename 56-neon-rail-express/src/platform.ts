import { SaveData } from './types';

const STORAGE_KEY = 'neon_rail_express_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  unlockedShift: 0,
  goldBadges: [],
  muted: false,
};

const memoryFallback = new Map<string, string>();

function readLocalFallback(): unknown {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const raw = memoryFallback.get(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  }
}

function writeLocalFallback(data: SaveData): void {
  const serialized = JSON.stringify(data);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    memoryFallback.set(STORAGE_KEY, serialized);
  }
}

export function normalizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, goldBadges: [] };
  }
  const obj = raw as Record<string, unknown>;
  const goldBadges = Array.isArray(obj.goldBadges)
    ? obj.goldBadges.filter((n): n is number => typeof n === 'number' && Number.isFinite(n))
    : [];
  return {
    schemaVersion: 1,
    highScore:
      typeof obj.highScore === 'number' && Number.isFinite(obj.highScore)
        ? Math.max(0, Math.floor(obj.highScore))
        : 0,
    unlockedShift:
      typeof obj.unlockedShift === 'number' && Number.isFinite(obj.unlockedShift)
        ? Math.max(0, Math.min(4, Math.floor(obj.unlockedShift)))
        : 0,
    goldBadges: Array.from(new Set(goldBadges)),
    muted: Boolean(obj.muted),
  };
}

export async function loadSave(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage?.get) {
    try {
      const result = await Promise.race([
        storage.get(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return normalizeSave(result);
    } catch {
      return { ...DEFAULT_SAVE, goldBadges: [] };
    }
  }
  return normalizeSave(readLocalFallback());
}

export async function persistSave(data: SaveData): Promise<void> {
  const clean = normalizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    try {
      await storage.set(STORAGE_KEY, clean);
      return;
    } catch {
      // Fall through to safe fallback
    }
  }
  writeLocalFallback(clean);
}

export function registerAutoSave(getSave: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        [STORAGE_KEY]: normalizeSave(getSave()),
      }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
