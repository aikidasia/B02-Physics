import { SaveData } from './types';

const STORAGE_KEY = 'medieval_machine_keep_save_v1';
const memoryStore = new Map<string, string>();

const DEFAULT_SAVE: SaveData = {
  unlockedLevel: 1,
  bestScore: 0,
  starsByLevel: {},
  muted: false,
};

function normalizeSave(parsed: Partial<SaveData> | null | undefined): SaveData {
  if (!parsed || typeof parsed !== 'object') {
    return { ...DEFAULT_SAVE, starsByLevel: {} };
  }
  return {
    unlockedLevel: typeof parsed.unlockedLevel === 'number' ? Math.max(1, parsed.unlockedLevel) : 1,
    bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
    starsByLevel:
      parsed.starsByLevel && typeof parsed.starsByLevel === 'object'
        ? { ...parsed.starsByLevel }
        : {},
    muted: Boolean(parsed.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  if (window.pillowfort?.storage?.get) {
    try {
      const result = await Promise.race([
        window.pillowfort.storage.get<Partial<SaveData>>(STORAGE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (result) return normalizeSave(result);
    } catch {
      // Fall through to local fallback
    }
  }

  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = memoryStore.get(STORAGE_KEY) ?? null;
  }
  if (!raw) return { ...DEFAULT_SAVE, starsByLevel: {} };
  try {
    return normalizeSave(JSON.parse(raw) as Partial<SaveData>);
  } catch {
    return { ...DEFAULT_SAVE, starsByLevel: {} };
  }
}

export async function persistSaveData(data: SaveData): Promise<void> {
  if (window.pillowfort?.storage?.set) {
    try {
      await window.pillowfort.storage.set(STORAGE_KEY, data);
      return;
    } catch {
      // Fall through
    }
  }
  const serialized = JSON.stringify(data);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    memoryStore.set(STORAGE_KEY, serialized);
  }
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

export function vibrateLight(ms = 14): void {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Ignore on unsupported devices
  }
}
