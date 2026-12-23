const STORAGE_KEY = 'trebuchet_arc_master_v1';
const memoryStore = new Map<string, string>();

export interface SaveData {
  bestScore: number;
  unlockedLevel: number;
  muted: boolean;
}

const DEFAULT_SAVE: SaveData = {
  bestScore: 0,
  unlockedLevel: 0,
  muted: false,
};

async function readRaw(key: string): Promise<string | null> {
  const pf = window.pillowfort?.storage;
  if (pf?.getItem) {
    try {
      const result = await Promise.race([
        pf.getItem(key),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return result;
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

async function writeRaw(key: string, value: string): Promise<void> {
  memoryStore.set(key, value);
  const pf = window.pillowfort?.storage;
  if (pf?.setItem) {
    try {
      await pf.setItem(key, value);
      return;
    } catch {
      // fall through
    }
  }
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // sandboxed iframe fallback already stored in memoryStore
  }
}

export async function loadSaveData(): Promise<SaveData> {
  const raw = await readRaw(STORAGE_KEY);
  if (!raw) return { ...DEFAULT_SAVE };
  try {
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      unlockedLevel: typeof parsed.unlockedLevel === 'number' ? parsed.unlockedLevel : 0,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export async function persistSaveData(data: SaveData): Promise<void> {
  await writeRaw(STORAGE_KEY, JSON.stringify(data));
}
