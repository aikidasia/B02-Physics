import { SaveData } from './types';

const SAVE_KEY = 'piston_pressure_peak_records_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScoreLocomotive: 0,
  bestScoreGeothermal: 0,
  bestWorkPerFuelLocomotive: 0,
  bestWorkPerFuelGeothermal: 0,
  muted: false,
};

const memStore = new Map<string, unknown>();

function safeLocalGet(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return memStore.get(key) ?? null;
  }
}

function safeLocalSet(key: string, value: unknown): void {
  memStore.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sandboxed iframe — in-memory fallback already populated.
  }
}

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  const r = raw as Record<string, unknown>;
  const num = (v: unknown, fallback: number): number =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback;
  return {
    schemaVersion: DEFAULT_SAVE.schemaVersion,
    bestScoreLocomotive: num(r.bestScoreLocomotive, 0),
    bestScoreGeothermal: num(r.bestScoreGeothermal, 0),
    bestWorkPerFuelLocomotive: num(r.bestWorkPerFuelLocomotive, 0),
    bestWorkPerFuelGeothermal: num(r.bestWorkPerFuelGeothermal, 0),
    muted: typeof r.muted === 'boolean' ? r.muted : false,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage?.get) {
    try {
      const result = await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return sanitizeSave(result);
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  return sanitizeSave(safeLocalGet(SAVE_KEY));
}

export function persistSaveData(data: SaveData): void {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    storage.set(SAVE_KEY, clean).catch(() => {});
  } else {
    safeLocalSet(SAVE_KEY, clean);
  }
}

export function registerAutoSave(provider: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        [SAVE_KEY]: sanitizeSave(provider()),
      }),
      { intervalMs: 10000 }
    );
  }
  return () => {};
}

export function isTouchPrimary(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(pointer: coarse)').matches === true
  );
}
