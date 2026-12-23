const memoryStore = new Map<string, number>();

const HIGH_SCORE_KEY = 'siren_doppler_radar_highscore_v1';

async function safeGetNumber(key: string, defaultValue: number): Promise<number> {
  if (window.pillowfort?.storage) {
    try {
      const result = await Promise.race([
        window.pillowfort.storage.get<number>(key, defaultValue),
        new Promise<number>((resolve) => setTimeout(() => resolve(defaultValue), 1000)),
      ]);
      const num = typeof result === 'number' ? result : Number(result);
      return Number.isFinite(num) && num > 0 ? num : defaultValue;
    } catch {
      return memoryStore.get(key) ?? defaultValue;
    }
  }
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? Number.parseInt(raw, 10) : defaultValue;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : defaultValue;
  } catch {
    return memoryStore.get(key) ?? defaultValue;
  }
}

async function safeSetNumber(key: string, value: number): Promise<void> {
  const clean = Math.max(0, Math.floor(value));
  memoryStore.set(key, clean);
  if (window.pillowfort?.storage) {
    try {
      await window.pillowfort.storage.set(key, clean);
      return;
    } catch {
      return;
    }
  }
  try {
    window.localStorage.setItem(key, String(clean));
  } catch {
    // Sandbox iframe without localStorage access
  }
}

export async function loadHighScore(): Promise<number> {
  return safeGetNumber(HIGH_SCORE_KEY, 0);
}

export function saveHighScore(score: number): void {
  void safeSetNumber(HIGH_SCORE_KEY, score);
}
