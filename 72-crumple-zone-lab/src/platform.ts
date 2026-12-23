import { SaveData } from './types';

const STORAGE_KEY = 'crumple_zone_lab_v1';
const memoryFallback = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  completedLevels: [],
  bestMargins: {},
  muted: false,
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, completedLevels: [], bestMargins: {} };
  }
  const parsed = raw as Partial<SaveData>;
  return {
    completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
    bestMargins:
      parsed.bestMargins && typeof parsed.bestMargins === 'object' ? parsed.bestMargins : {},
    muted: Boolean(parsed.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    if (window.pillowfort?.storage) {
      const loaded = await Promise.race([
        window.pillowfort.storage.get<SaveData>(STORAGE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return sanitizeSave(loaded);
    }

    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      raw = memoryFallback.get(STORAGE_KEY) ?? null;
    }
    if (!raw) return sanitizeSave(null);
    return sanitizeSave(JSON.parse(raw));
  } catch {
    return sanitizeSave(null);
  }
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  const serialized = JSON.stringify(clean);
  memoryFallback.set(STORAGE_KEY, serialized);
  try {
    if (window.pillowfort?.storage) {
      await window.pillowfort.storage.set(STORAGE_KEY, clean);
    } else {
      try {
        window.localStorage.setItem(STORAGE_KEY, serialized);
      } catch {
        // Sandboxed iframe fallback already stored in memoryFallback
      }
    }
  } catch {
    // Non-fatal storage error
  }
}
