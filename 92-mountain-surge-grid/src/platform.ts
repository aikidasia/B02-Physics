import type { SavedProgress } from './types';

const STORAGE_KEY = 'mountain_surge_grid_progress_v1';
const memoryStore = new Map<string, string>();

const DEFAULT_PROGRESS: SavedProgress = {
  bestScore: 0,
  bestEfficiency: 0,
  shiftsCompleted: 0,
};

function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore.get(key) ?? null;
  }
}

function safeLocalSet(key: string, value: string): void {
  memoryStore.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Sandboxed iframe without localStorage access; memoryStore holds session state.
  }
}

export async function loadProgress(): Promise<SavedProgress> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.get) {
      const raw = await Promise.race([
        pfStorage.get(STORAGE_KEY),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (raw && typeof raw === 'object') {
        const obj = raw as Partial<SavedProgress>;
        return {
          bestScore: Number(obj.bestScore) || 0,
          bestEfficiency: Number(obj.bestEfficiency) || 0,
          shiftsCompleted: Number(obj.shiftsCompleted) || 0,
        };
      }
    }
  } catch {
    // Fall through to local fallback
  }

  const rawLocal = safeLocalGet(STORAGE_KEY);
  if (rawLocal) {
    try {
      const obj = JSON.parse(rawLocal) as Partial<SavedProgress>;
      return {
        bestScore: Number(obj.bestScore) || 0,
        bestEfficiency: Number(obj.bestEfficiency) || 0,
        shiftsCompleted: Number(obj.shiftsCompleted) || 0,
      };
    } catch {
      return { ...DEFAULT_PROGRESS };
    }
  }
  return { ...DEFAULT_PROGRESS };
}

export async function saveProgress(progress: SavedProgress): Promise<void> {
  const serialized = JSON.stringify(progress);
  safeLocalSet(STORAGE_KEY, serialized);
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.set) {
      await pfStorage.set(STORAGE_KEY, progress);
    }
  } catch {
    // Ignore platform storage failures gracefully
  }
}

export function isCoarsePointer(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches;
  } catch {
    return false;
  }
}

export function hapticTap(ms = 12): void {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Not supported on iOS / desktop
  }
}
