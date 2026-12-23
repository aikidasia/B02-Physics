import { SaveData } from './types';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  highestRound: 1,
  turboLevel: 0,
  sparks: 0,
  muted: false,
};

const STORAGE_KEY = 'net_force_arena_save_v1';
const memoryFallback = new Map<string, unknown>();

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  const obj = raw as Record<string, unknown>;
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(Number(obj.highScore))) : 0,
    highestRound: Number.isFinite(obj.highestRound) ? Math.max(1, Math.floor(Number(obj.highestRound))) : 1,
    turboLevel: Number.isFinite(obj.turboLevel) ? Math.min(3, Math.max(0, Math.floor(Number(obj.turboLevel)))) : 0,
    sparks: Number.isFinite(obj.sparks) ? Math.max(0, Math.floor(Number(obj.sparks))) : 0,
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 600));
      const raw = await Promise.race([storage.get(STORAGE_KEY, null), timeout]);
      return sanitizeSave(raw);
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  try {
    const str = window.localStorage.getItem(STORAGE_KEY);
    if (str) return sanitizeSave(JSON.parse(str));
  } catch {
    // sandboxed iframe fallback
  }
  return sanitizeSave(memoryFallback.get(STORAGE_KEY));
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  memoryFallback.set(STORAGE_KEY, clean);
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(STORAGE_KEY, clean);
    } catch {
      // ignore IPC errors
    }
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // ignore SecurityError in sandboxed iframes
  }
}

export function registerAutoSave(getData: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [STORAGE_KEY]: sanitizeSave(getData()) }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}

export function vibrateLight(ms = 15): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore unsupported
  }
}

export function isCoarsePointer(): boolean {
  try {
    return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}
