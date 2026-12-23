const memoryStore = new Map<string, string>();
const STORAGE_KEY = 'zero_g_slapshot_save_v1';

export interface SaveData {
  highScore: number;
  bestSector: number;
  muted: boolean;
}

const DEFAULT_SAVE: SaveData = {
  highScore: 0,
  bestSector: 1,
  muted: false,
};

let cachedSave: SaveData = { ...DEFAULT_SAVE };

function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

function safeLocalSet(key: string, val: string): void {
  memoryStore.set(key, val);
  try {
    window.localStorage.setItem(key, val);
  } catch {
    // Sandboxed iframe fallback uses memoryStore
  }
}

export function getSaveData(): SaveData {
  return { ...cachedSave };
}

export async function hydrateSaveData(): Promise<SaveData> {
  try {
    let raw: string | null = null;
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.getItem) {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 400));
      raw = await Promise.race([Promise.resolve(pfStorage.getItem(STORAGE_KEY)), timeout]);
    } else {
      raw = safeLocalGet(STORAGE_KEY);
    }
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      cachedSave = {
        highScore: typeof parsed.highScore === 'number' ? parsed.highScore : 0,
        bestSector: typeof parsed.bestSector === 'number' ? parsed.bestSector : 1,
        muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
      };
    }
  } catch {
    // Keep defaults
  }
  return { ...cachedSave };
}

export function persistSaveData(patch: Partial<SaveData>): void {
  cachedSave = { ...cachedSave, ...patch };
  const serialized = JSON.stringify(cachedSave);
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.setItem) {
      void Promise.resolve(pfStorage.setItem(STORAGE_KEY, serialized)).catch(() => {});
    } else {
      safeLocalSet(STORAGE_KEY, serialized);
    }
  } catch {
    safeLocalSet(STORAGE_KEY, serialized);
  }
}

export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0
  );
}

export function vibrate(ms: number): void {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Ignore on unsupported browsers
  }
}
