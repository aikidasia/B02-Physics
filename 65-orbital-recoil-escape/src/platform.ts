const memoryStore = new Map<string, string>();
const STORAGE_KEY = 'orbital_recoil_escape_v1';

export interface SaveData {
  unlockedLevel: number;
  bestPushes: Record<number, number>;
  muted: boolean;
}

const DEFAULT_SAVE: SaveData = {
  unlockedLevel: 0,
  bestPushes: {},
  muted: false,
};

function readLocalFallback(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Sandboxed iframe — use in-memory store
  }
  return memoryStore.get(key) ?? null;
}

function writeLocalFallback(key: string, value: string): void {
  memoryStore.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Sandboxed iframe — in-memory store already updated
  }
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    let raw: string | null = null;
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.get) {
      raw = await Promise.race([
        pfStorage.get(STORAGE_KEY),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
      ]);
    } else {
      raw = readLocalFallback(STORAGE_KEY);
    }
    if (!raw) return { ...DEFAULT_SAVE, bestPushes: {} };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      unlockedLevel: typeof parsed.unlockedLevel === 'number' ? parsed.unlockedLevel : 0,
      bestPushes: parsed.bestPushes && typeof parsed.bestPushes === 'object' ? parsed.bestPushes : {},
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { ...DEFAULT_SAVE, bestPushes: {} };
  }
}

export function persistSaveData(data: SaveData): void {
  const serialized = JSON.stringify(data);
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage?.set) {
    pfStorage.set(STORAGE_KEY, serialized).catch(() => {
      writeLocalFallback(STORAGE_KEY, serialized);
    });
  } else {
    writeLocalFallback(STORAGE_KEY, serialized);
  }
}

export function isCoarsePointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(pointer: coarse)').matches;
}

export function pulseHaptic(ms: number): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Unsupported
  }
}
