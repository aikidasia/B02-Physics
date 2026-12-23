import { SaveData } from './types';

const STORAGE_KEY = 'thermal_haven_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 5, // Allow exploring levels freely while tracking stars & progression
  starsByLevel: {},
  muted: false,
};

const memFallback = new Map<string, unknown>();

function cloneDefault(): SaveData {
  return {
    schemaVersion: DEFAULT_SAVE.schemaVersion,
    unlockedLevel: DEFAULT_SAVE.unlockedLevel,
    starsByLevel: { ...DEFAULT_SAVE.starsByLevel },
    muted: DEFAULT_SAVE.muted,
  };
}

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return cloneDefault();
  const obj = raw as Partial<SaveData>;
  const stars: Record<number, number> = {};
  if (obj.starsByLevel && typeof obj.starsByLevel === 'object') {
    for (const [k, v] of Object.entries(obj.starsByLevel)) {
      const id = Number(k);
      if (Number.isFinite(id) && Number.isFinite(v)) {
        stars[id] = Math.max(0, Math.min(3, Math.floor(v as number)));
      }
    }
  }
  return {
    schemaVersion: 1,
    unlockedLevel: Number.isFinite(obj.unlockedLevel)
      ? Math.max(1, Math.min(5, Math.floor(obj.unlockedLevel as number)))
      : DEFAULT_SAVE.unlockedLevel,
    starsByLevel: stars,
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 400));
      const raw = await Promise.race([storage.get(STORAGE_KEY, null), timeout]);
      return hydrateSave(raw);
    } catch {
      return cloneDefault();
    }
  }
  try {
    const rawStr = window.localStorage.getItem(STORAGE_KEY);
    if (rawStr) return hydrateSave(JSON.parse(rawStr));
  } catch {
    if (memFallback.has(STORAGE_KEY)) {
      return hydrateSave(memFallback.get(STORAGE_KEY));
    }
  }
  return cloneDefault();
}

export function saveProgress(data: SaveData): void {
  const clean = hydrateSave(data);
  memFallback.set(STORAGE_KEY, clean);
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(STORAGE_KEY, clean).catch(() => {});
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Sandboxed iframe fallback already stored in memory
  }
}

export function registerAutoSave(getData: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(() => ({ [STORAGE_KEY]: getData() }), { intervalMs: 12000 });
  }
  return () => {};
}
