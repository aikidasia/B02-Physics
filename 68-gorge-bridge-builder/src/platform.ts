import type { SaveData } from './types';

const STORAGE_KEY = 'gorge_bridge_builder_v1';
const memoryStore = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  unlockedLevel: 3, // Allow players to explore all 4 gorges or progress in order
  totalFundsEarned: 0,
  levels: {},
  muted: false,
};

function readLocalSafe(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

function writeLocalSafe(key: string, val: string): void {
  memoryStore.set(key, val);
  try {
    window.localStorage.setItem(key, val);
  } catch {
    // Sandboxed iframe — in-memory fallback already updated
  }
}

export async function loadSaveData(): Promise<SaveData> {
  try {
    let raw: string | null = null;
    if (window.pillowfort?.storage?.get) {
      raw = await Promise.race([
        window.pillowfort.storage.get(STORAGE_KEY),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
      ]);
    } else {
      raw = readLocalSafe(STORAGE_KEY);
    }
    if (!raw) return { ...DEFAULT_SAVE, levels: {} };
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      unlockedLevel: typeof parsed.unlockedLevel === 'number' ? parsed.unlockedLevel : DEFAULT_SAVE.unlockedLevel,
      totalFundsEarned: typeof parsed.totalFundsEarned === 'number' ? parsed.totalFundsEarned : 0,
      levels: parsed.levels && typeof parsed.levels === 'object' ? parsed.levels : {},
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { ...DEFAULT_SAVE, levels: {} };
  }
}

export function persistSaveData(data: SaveData): void {
  const serialized = JSON.stringify(data);
  if (window.pillowfort?.storage?.set) {
    void window.pillowfort.storage.set(STORAGE_KEY, serialized).catch(() => {
      writeLocalSafe(STORAGE_KEY, serialized);
    });
  } else {
    writeLocalSafe(STORAGE_KEY, serialized);
  }
}
