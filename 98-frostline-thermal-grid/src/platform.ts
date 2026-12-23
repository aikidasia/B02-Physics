const memoryFallback = new Map<string, string>();

export interface SavedData {
  bestScore: number;
  muted: boolean;
}

const STORAGE_KEY = 'frostline_thermal_grid_save_v1';

export async function loadSavedData(): Promise<SavedData> {
  const defaults: SavedData = { bestScore: 0, muted: false };
  try {
    if (window.pillowfort?.storage?.get) {
      const res = await Promise.race([
        window.pillowfort.storage.get<Partial<SavedData>>(STORAGE_KEY, defaults),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (!res || typeof res !== 'object') return defaults;
      return {
        bestScore: typeof res.bestScore === 'number' && Number.isFinite(res.bestScore) ? res.bestScore : 0,
        muted: Boolean(res.muted),
      };
    }

    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      raw = memoryFallback.get(STORAGE_KEY) ?? null;
    }
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<SavedData>;
    return {
      bestScore: typeof parsed.bestScore === 'number' && Number.isFinite(parsed.bestScore) ? parsed.bestScore : 0,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return defaults;
  }
}

export function saveData(data: SavedData): void {
  try {
    if (window.pillowfort?.storage?.set) {
      window.pillowfort.storage.set(STORAGE_KEY, data).catch(() => {});
      return;
    }
    const raw = JSON.stringify(data);
    try {
      window.localStorage.setItem(STORAGE_KEY, raw);
    } catch {
      memoryFallback.set(STORAGE_KEY, raw);
    }
  } catch {
    // ignore storage errors
  }
}
