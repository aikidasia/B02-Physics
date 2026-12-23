import { SavedProgress } from './types';

const STORAGE_KEY = 'graph_runner_progress_v1';
const memoryFallback = new Map<string, unknown>();

const DEFAULT_PROGRESS: SavedProgress = {
  unlockedLevel: 1,
  highScore: 0,
  bestAccuracy: {},
  bestRank: {},
};

export async function loadProgress(): Promise<SavedProgress> {
  try {
    const pf = window.pillowfort?.storage;
    if (pf) {
      const data = await Promise.race([
        pf.get<SavedProgress>(STORAGE_KEY, DEFAULT_PROGRESS),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 800)),
      ]);
      if (data && typeof data.unlockedLevel === 'number') {
        return {
          ...DEFAULT_PROGRESS,
          ...data,
          bestAccuracy: { ...(data.bestAccuracy || {}) },
          bestRank: { ...(data.bestRank || {}) },
        };
      }
    }
  } catch {
    // Fall through to safe local fallback
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedProgress;
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
        bestAccuracy: { ...(parsed.bestAccuracy || {}) },
        bestRank: { ...(parsed.bestRank || {}) },
      };
    }
  } catch {
    // Sandboxed iframe — use in-memory fallback
  }

  const mem = memoryFallback.get(STORAGE_KEY) as SavedProgress | undefined;
  return mem ? { ...DEFAULT_PROGRESS, ...mem } : { ...DEFAULT_PROGRESS };
}

export async function saveProgress(progress: SavedProgress): Promise<void> {
  memoryFallback.set(STORAGE_KEY, progress);
  try {
    const pf = window.pillowfort?.storage;
    if (pf) {
      await pf.set(STORAGE_KEY, progress);
      return;
    }
  } catch {
    // Fall through
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Sandboxed iframe — already stored in memoryFallback
  }
}
