const memStore = new Map<string, SavedProgress>();
const STORAGE_KEY = 'gsp_save_v1';

export interface SavedProgress {
  bestScore: number;
  bestSector: number;
  muted: boolean;
}

export async function loadProgress(): Promise<SavedProgress> {
  const fallback: SavedProgress = { bestScore: 0, bestSector: 1, muted: false };
  try {
    let parsed: Partial<SavedProgress> | null = null;
    if (window.pillowfort?.storage) {
      parsed = await Promise.race([
        window.pillowfort.storage.get<Partial<SavedProgress>>(STORAGE_KEY, fallback),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        parsed = raw ? (JSON.parse(raw) as Partial<SavedProgress>) : null;
      } catch {
        parsed = memStore.get(STORAGE_KEY) ?? null;
      }
    }
    if (!parsed) return fallback;
    return {
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestSector: typeof parsed.bestSector === 'number' ? parsed.bestSector : 1,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return fallback;
  }
}

export function saveProgress(data: SavedProgress): void {
  memStore.set(STORAGE_KEY, data);
  if (window.pillowfort?.storage) {
    window.pillowfort.storage.set(STORAGE_KEY, data).catch(() => {});
  } else {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Sandboxed iframe without localStorage access; memory fallback already updated
    }
  }
}
