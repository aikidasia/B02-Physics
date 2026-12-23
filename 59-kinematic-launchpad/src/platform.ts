import { SaveData } from './types';

const SAVE_KEY = 'kinematic_launchpad_save_v1';
const memoryFallback = new Map<string, unknown>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 0,
  bestScore: 0,
  levelBest: {},
  muted: false,
};

function cloneDefault(): SaveData {
  return {
    schemaVersion: 1,
    unlockedLevel: 0,
    bestScore: 0,
    levelBest: {},
    muted: false,
  };
}

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return cloneDefault();
  const obj = raw as Record<string, unknown>;
  const levelBest: SaveData['levelBest'] = {};
  if (obj.levelBest && typeof obj.levelBest === 'object') {
    for (const [k, v] of Object.entries(obj.levelBest as Record<string, unknown>)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && idx >= 0 && v && typeof v === 'object') {
        const rec = v as Record<string, unknown>;
        levelBest[idx] = {
          score: Number.isFinite(rec.score) ? Number(rec.score) : 0,
          stars: Number.isFinite(rec.stars) ? Number(rec.stars) : 0,
          bestMult: Number.isFinite(rec.bestMult) ? Number(rec.bestMult) : 1,
        };
      }
    }
  }
  return {
    schemaVersion: 1,
    unlockedLevel: Number.isFinite(obj.unlockedLevel) ? Math.max(0, Number(obj.unlockedLevel)) : 0,
    bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Number(obj.bestScore)) : 0,
    levelBest,
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const race = Promise.race([
        storage.get<unknown>(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      const raw = await race;
      return hydrateSave(raw);
    } catch {
      return cloneDefault();
    }
  }
  try {
    const rawStr = window.localStorage.getItem(SAVE_KEY);
    if (rawStr) return hydrateSave(JSON.parse(rawStr));
  } catch {
    // sandboxed iframe without pillowfort.storage
  }
  return hydrateSave(memoryFallback.get(SAVE_KEY));
}

export function persistSaveData(data: SaveData): void {
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(SAVE_KEY, data).catch(() => {});
    return;
  }
  memoryFallback.set(SAVE_KEY, data);
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // ignore
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12000 });
  }
  return () => {};
}
