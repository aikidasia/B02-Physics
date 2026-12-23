const memoryStore = new Map<string, string>();
const BEST_SCORE_KEY = 'quantum_solar_lab_best_v1';

export async function loadBestScore(): Promise<number> {
  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.get) {
      const val = await Promise.race([
        pfStorage.get(BEST_SCORE_KEY),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      const parsed = Number(val);
      if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
    }
  } catch {
    // Fall through to safe local fallback
  }

  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
    }
  } catch {
    const mem = memoryStore.get(BEST_SCORE_KEY);
    if (mem) {
      const parsed = Number(mem);
      if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
    }
  }
  return 0;
}

export function saveBestScore(score: number): void {
  const clean = Math.max(0, Math.floor(score));
  memoryStore.set(BEST_SCORE_KEY, String(clean));

  try {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.set) {
      void pfStorage.set(BEST_SCORE_KEY, clean);
      return;
    }
  } catch {
    // Fallback below
  }

  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(clean));
  } catch {
    // In-memory store already updated
  }
}
