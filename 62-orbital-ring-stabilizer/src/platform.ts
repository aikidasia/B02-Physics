const memoryFallback = new Map<string, unknown>();

function readLocalFallback<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw !== null) return JSON.parse(raw) as T;
  } catch {
    // Sandboxed iframe: ignore SecurityError
  }
  return memoryFallback.has(key) ? (memoryFallback.get(key) as T) : fallback;
}

function writeLocalFallback<T>(key: string, value: T): void {
  memoryFallback.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sandboxed iframe: ignore SecurityError
  }
}

export async function loadBestScore(): Promise<number> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const val = await Promise.race([
        storage.get<number>('high_score', 0),
        new Promise<number>((resolve) => setTimeout(() => resolve(0), 600)),
      ]);
      return typeof val === 'number' && Number.isFinite(val) ? val : 0;
    } catch {
      return 0;
    }
  }
  const local = readLocalFallback<number>('orbital_ring_high_score', 0);
  return typeof local === 'number' && Number.isFinite(local) ? local : 0;
}

export async function saveBestScore(score: number): Promise<void> {
  const clean = Math.max(0, Math.floor(score));
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set('high_score', clean);
      return;
    } catch {
      // Fallback below
    }
  }
  writeLocalFallback('orbital_ring_high_score', clean);
}
