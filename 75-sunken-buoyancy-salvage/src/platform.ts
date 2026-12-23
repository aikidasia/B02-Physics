const memStore = new Map<string, string>();

const HIGH_SCORE_KEY = 'sunken_buoyancy_high_score_v1';

export async function loadHighScore(): Promise<number> {
  try {
    if (window.pillowfort?.storage?.get) {
      const val = await Promise.race([
        window.pillowfort.storage.get(HIGH_SCORE_KEY),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (val != null) {
        const parsed = parseInt(val, 10);
        if (!Number.isNaN(parsed)) return parsed;
      }
    }
  } catch {
    // ignore platform storage errors
  }

  try {
    const raw = window.localStorage?.getItem(HIGH_SCORE_KEY);
    if (raw != null) {
      const parsed = parseInt(raw, 10);
      if (!Number.isNaN(parsed)) return parsed;
    }
  } catch {
    // sandboxed iframe may block localStorage
  }

  const mem = memStore.get(HIGH_SCORE_KEY);
  return mem ? parseInt(mem, 10) || 0 : 0;
}

export function saveHighScore(score: number): void {
  const val = String(Math.max(0, Math.floor(score)));
  memStore.set(HIGH_SCORE_KEY, val);
  try {
    if (window.pillowfort?.storage?.set) {
      void window.pillowfort.storage.set(HIGH_SCORE_KEY, val);
      return;
    }
  } catch {
    // ignore
  }
  try {
    window.localStorage?.setItem(HIGH_SCORE_KEY, val);
  } catch {
    // ignore
  }
}
