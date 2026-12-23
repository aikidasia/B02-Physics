import { DEFAULT_SAVE, SaveData, WorldId } from './types';

const SAVE_KEY = 'gdo_save_v1';
const memoryFallback = new Map<string, string>();

function readFallback(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const mem = memoryFallback.get(key);
    return mem ? JSON.parse(mem) : null;
  }
}

function writeFallback(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    memoryFallback.set(key, serialized);
  }
}

export function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, completedWorlds: [] };
  }
  const obj = raw as Record<string, unknown>;
  const validWorlds: WorldId[] = ['moon', 'mars', 'earth'];
  const completedWorlds = Array.isArray(obj.completedWorlds)
    ? obj.completedWorlds.filter((w): w is WorldId => validWorlds.includes(w as WorldId))
    : [];

  return {
    schemaVersion: 1,
    credits: typeof obj.credits === 'number' && Number.isFinite(obj.credits) ? Math.max(0, Math.floor(obj.credits)) : 0,
    highScore: typeof obj.highScore === 'number' && Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(obj.highScore)) : 0,
    bestStreak: typeof obj.bestStreak === 'number' && Number.isFinite(obj.bestStreak) ? Math.max(0, Math.floor(obj.bestStreak)) : 0,
    hullLevel: typeof obj.hullLevel === 'number' && Number.isFinite(obj.hullLevel) ? Math.min(4, Math.max(1, Math.floor(obj.hullLevel))) : 1,
    thrusterLevel: typeof obj.thrusterLevel === 'number' && Number.isFinite(obj.thrusterLevel) ? Math.min(4, Math.max(1, Math.floor(obj.thrusterLevel))) : 1,
    completedWorlds,
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage?.get) {
    try {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200));
      const raw = await Promise.race([storage.get<SaveData>(SAVE_KEY, undefined), timeout]);
      if (raw) return sanitizeSave(raw);
    } catch {
      // fall through to local/memory fallback
    }
  }
  return sanitizeSave(readFallback(SAVE_KEY));
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    try {
      await storage.set(SAVE_KEY, clean);
      return;
    } catch {
      // fall through
    }
  }
  writeFallback(SAVE_KEY, clean);
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [SAVE_KEY]: sanitizeSave(getSnapshot()) }),
      { intervalMs: 10000 },
    );
  }
  return () => {};
}

export function triggerHaptic(ms: number): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // ignore unsupported platforms
  }
}
