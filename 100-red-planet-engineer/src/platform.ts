const memStore = new Map<string, string>();

export interface SavedProgress {
  bestScore: number;
  highestStage: number;
}

const STORAGE_KEY = 'red_planet_engineer_save_v1';

export async function loadProgress(): Promise<SavedProgress> {
  const fallback: SavedProgress = { bestScore: 0, highestStage: 0 };
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      const raw = await Promise.race([
        pfStorage.getItem(STORAGE_KEY),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (raw) return { ...fallback, ...JSON.parse(raw) };
      return fallback;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...fallback, ...JSON.parse(raw) };
  } catch {
    const raw = memStore.get(STORAGE_KEY);
    if (raw) {
      try {
        return { ...fallback, ...JSON.parse(raw) };
      } catch {
        return fallback;
      }
    }
  }
  return fallback;
}

export async function saveProgress(data: SavedProgress): Promise<void> {
  const payload = JSON.stringify(data);
  memStore.set(STORAGE_KEY, payload);
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage) {
      await pfStorage.setItem(STORAGE_KEY, payload);
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, payload);
  } catch {
    // Sandboxed iframe fallback already stored in memStore
  }
}
