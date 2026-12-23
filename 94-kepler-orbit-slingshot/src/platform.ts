import { SaveData } from './types';

const SAVE_KEY = 'kepler_orbit_save_v1';
const memStore = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedMission: 0,
  credits: 0,
  highScore: 0,
  upgrades: {
    efficiency: 0,
    flareShield: 0,
    opticsTank: 0,
  },
  muted: false,
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const r = raw as Record<string, unknown>;
  const u = (r.upgrades && typeof r.upgrades === 'object' ? r.upgrades : {}) as Record<string, unknown>;
  const clampLvl = (v: unknown) => (Number.isFinite(v) ? Math.max(0, Math.min(3, Math.floor(v as number))) : 0);

  return {
    schemaVersion: 1,
    unlockedMission: Number.isFinite(r.unlockedMission)
      ? Math.max(0, Math.min(3, Math.floor(r.unlockedMission as number)))
      : 0,
    credits: Number.isFinite(r.credits) ? Math.max(0, Math.floor(r.credits as number)) : 0,
    highScore: Number.isFinite(r.highScore) ? Math.max(0, Math.floor(r.highScore as number)) : 0,
    upgrades: {
      efficiency: clampLvl(u.efficiency),
      flareShield: clampLvl(u.flareShield),
      opticsTank: clampLvl(u.opticsTank),
    },
    muted: Boolean(r.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 500));
      const raw = await Promise.race([storage.get(SAVE_KEY, null), timeout]);
      return sanitizeSave(raw);
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  try {
    const rawStr = window.localStorage.getItem(SAVE_KEY);
    if (rawStr) return sanitizeSave(JSON.parse(rawStr));
  } catch {
    const fallback = memStore.get(SAVE_KEY);
    if (fallback) return sanitizeSave(JSON.parse(fallback));
  }
  return structuredClone(DEFAULT_SAVE);
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(SAVE_KEY, clean);
      return;
    } catch {
      // ignore IPC failure
    }
  }
  const serialized = JSON.stringify(clean);
  memStore.set(SAVE_KEY, serialized);
  try {
    window.localStorage.setItem(SAVE_KEY, serialized);
  } catch {
    // sandboxed iframe without localStorage
  }
}

export function registerAutoSave(getter: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [SAVE_KEY]: sanitizeSave(getter()) }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
