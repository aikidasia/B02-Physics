import { SaveData, LevelRecord } from './types';
import { LEVELS } from './levels';

const SAVE_KEY = 'clockwork_harmony_save_v1';
const HIGH_SCORE_KEY = 'high_score';

const memoryStore = new Map<string, unknown>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 1,
  totalScore: 0,
  muted: false,
  records: {},
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Record<string, unknown>;
  const unlockedRaw = Number(obj.unlockedLevel);
  const unlockedLevel = Number.isFinite(unlockedRaw)
    ? Math.max(1, Math.min(LEVELS.length, Math.floor(unlockedRaw)))
    : 1;
  const totalScoreRaw = Number(obj.totalScore);
  const totalScore = Number.isFinite(totalScoreRaw) && totalScoreRaw >= 0 ? Math.floor(totalScoreRaw) : 0;
  const muted = Boolean(obj.muted);

  const records: Record<number, LevelRecord> = {};
  if (obj.records && typeof obj.records === 'object') {
    for (const [k, v] of Object.entries(obj.records as Record<string, unknown>)) {
      const idx = Number(k);
      if (!Number.isFinite(idx) || idx < 1 || idx > LEVELS.length || !v || typeof v !== 'object') continue;
      const rec = v as Record<string, unknown>;
      const stars = Number.isFinite(Number(rec.stars)) ? Math.max(0, Math.min(3, Math.floor(Number(rec.stars)))) : 0;
      const bestErrorMs = Number.isFinite(Number(rec.bestErrorMs)) ? Math.max(0, Number(rec.bestErrorMs)) : 999;
      const bestScore = Number.isFinite(Number(rec.bestScore)) ? Math.max(0, Math.floor(Number(rec.bestScore))) : 0;
      records[idx] = { stars, bestErrorMs, bestScore };
    }
  }

  return {
    schemaVersion: 1,
    unlockedLevel,
    totalScore,
    muted,
    records,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const result = await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return sanitizeSave(result);
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (raw) return sanitizeSave(JSON.parse(raw));
  } catch {
    // Fallback to in-memory map
  }
  return sanitizeSave(memoryStore.get(SAVE_KEY));
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await Promise.all([
        storage.set(SAVE_KEY, clean),
        storage.set(HIGH_SCORE_KEY, clean.totalScore),
      ]);
      return;
    } catch {
      // Fall through silently
    }
  }
  memoryStore.set(SAVE_KEY, clean);
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage errors in sandboxed frames
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (!storage?.onAutoSave) return () => {};
  return storage.onAutoSave(
    () => {
      const snap = sanitizeSave(getSnapshot());
      return {
        [SAVE_KEY]: snap,
        [HIGH_SCORE_KEY]: snap.totalScore,
      };
    },
    { intervalMs: 10000 }
  );
}
