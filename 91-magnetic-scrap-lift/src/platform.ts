const memoryStore = new Map<string, unknown>();

function readLocalFallback<T>(key: string, fallback: T): T {
  if (memoryStore.has(key)) {
    return memoryStore.get(key) as T;
  }
  try {
    const raw = window.localStorage.getItem(`msl_${key}`);
    if (raw !== null) {
      const parsed = JSON.parse(raw) as T;
      memoryStore.set(key, parsed);
      return parsed;
    }
  } catch {
    // Sandboxed iframes throw SecurityError on localStorage
  }
  return fallback;
}

function writeLocalFallback(key: string, value: unknown): void {
  memoryStore.set(key, value);
  try {
    window.localStorage.setItem(`msl_${key}`, JSON.stringify(value));
  } catch {
    // Ignore SecurityError in sandboxed preview
  }
}

export async function loadHighScore(): Promise<number> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const val = await Promise.race([
        storage.get('high_score', 0),
        new Promise<number>((resolve) => setTimeout(() => resolve(0), 600)),
      ]);
      const n = Number(val);
      return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
    } catch {
      return 0;
    }
  }
  const fallback = Number(readLocalFallback('high_score', 0));
  return Number.isFinite(fallback) && fallback >= 0 ? Math.floor(fallback) : 0;
}

export async function saveHighScore(score: number): Promise<void> {
  const clean = Math.max(0, Math.floor(score));
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set('high_score', clean);
    } catch {
      // Ignore transient storage errors
    }
    return;
  }
  writeLocalFallback('high_score', clean);
}

export function registerAutoSave(getHighScore: () => number): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        high_score: Math.max(0, Math.floor(getHighScore())),
      }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}

export function isTouchDevice(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  } catch {
    return false;
  }
}

export function triggerHaptic(ms = 14): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Unsupported on iOS/desktop
  }
}
