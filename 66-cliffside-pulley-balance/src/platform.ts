import { LEVELS, WINCH_TIERS } from './levels';
import { FbdDisplayMode, SaveData } from './types';

const SAVE_KEY = 'cliffside_pulley_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  credits: 0,
  winchTier: 0,
  currentLevelIndex: 0,
  highestUnlockedLevel: 0,
  totalCompleted: 0,
  muted: false,
  fbdMode: 'values',
};

const memFallback = new Map<string, string>();

function readFallback(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const raw = memFallback.get(key);
    return raw ? JSON.parse(raw) : null;
  }
}

function writeFallback(key: string, value: unknown): void {
  const encoded = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, encoded);
  } catch {
    memFallback.set(key, encoded);
  }
}

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  const obj = raw as Record<string, unknown>;
  const maxLvl = LEVELS.length - 1;
  const maxTier = WINCH_TIERS.length - 1;
  const clampInt = (v: unknown, lo: number, hi: number, fallback: number): number => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : fallback;
  };
  const fbdRaw = obj.fbdMode;
  const fbdMode: FbdDisplayMode =
    fbdRaw === 'values' || fbdRaw === 'symbols' || fbdRaw === 'off'
      ? fbdRaw
      : DEFAULT_SAVE.fbdMode;

  return {
    schemaVersion: 1,
    credits: clampInt(obj.credits, 0, 999999, DEFAULT_SAVE.credits),
    winchTier: clampInt(obj.winchTier, 0, maxTier, DEFAULT_SAVE.winchTier),
    currentLevelIndex: clampInt(obj.currentLevelIndex, 0, maxLvl, DEFAULT_SAVE.currentLevelIndex),
    highestUnlockedLevel: clampInt(obj.highestUnlockedLevel, 0, maxLvl, DEFAULT_SAVE.highestUnlockedLevel),
    totalCompleted: clampInt(obj.totalCompleted, 0, 9999, DEFAULT_SAVE.totalCompleted),
    muted: Boolean(obj.muted),
    fbdMode,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const raw = await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (raw) return sanitizeSave(raw);
    } catch {
      // Fallback safely
    }
  }
  return sanitizeSave(readFallback(SAVE_KEY));
}

export function persistSaveData(data: SaveData): void {
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(SAVE_KEY, data).catch(() => {});
  } else {
    writeFallback(SAVE_KEY, data);
  }
}

export function registerAutoSave(provider: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [SAVE_KEY]: provider() }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
