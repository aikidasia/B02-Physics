import { MedalTier, SaveData } from './types';

const SAVE_KEY = 'vsc_save_v1';
const memoryFallback = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  telemetryData: 0,
  totalScore: 0,
  unlockedStage: 1,
  stageMedals: {},
  purchasedUpgrades: [],
  muted: false,
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Record<string, unknown>;
  const medals: Record<number, MedalTier> = {};
  if (obj.stageMedals && typeof obj.stageMedals === 'object') {
    for (const [k, v] of Object.entries(obj.stageMedals as Record<string, unknown>)) {
      const id = Number(k);
      if (Number.isFinite(id) && (v === 'GOLD' || v === 'SILVER' || v === 'BRONZE' || v === 'NONE')) {
        medals[id] = v;
      }
    }
  }
  return {
    schemaVersion: 1,
    telemetryData: Number.isFinite(obj.telemetryData) ? Math.max(0, Number(obj.telemetryData)) : 0,
    totalScore: Number.isFinite(obj.totalScore) ? Math.max(0, Number(obj.totalScore)) : 0,
    unlockedStage: Number.isFinite(obj.unlockedStage)
      ? Math.max(1, Math.min(6, Math.floor(Number(obj.unlockedStage))))
      : 1,
    stageMedals: medals,
    purchasedUpgrades: Array.isArray(obj.purchasedUpgrades)
      ? obj.purchasedUpgrades.filter((x): x is string => typeof x === 'string')
      : [],
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage?.get) {
    try {
      const raw = await Promise.race([
        storage.get<unknown>(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 800)),
      ]);
      return sanitizeSave(raw);
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }

  try {
    const rawStr = window.localStorage.getItem(SAVE_KEY);
    if (rawStr) return sanitizeSave(JSON.parse(rawStr));
  } catch {
    const mem = memoryFallback.get(SAVE_KEY);
    if (mem) return sanitizeSave(JSON.parse(mem));
  }
  return structuredClone(DEFAULT_SAVE);
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    try {
      await storage.set(SAVE_KEY, data);
      return;
    } catch {
      // fall through
    }
  }
  const serialized = JSON.stringify(data);
  try {
    window.localStorage.setItem(SAVE_KEY, serialized);
  } catch {
    memoryFallback.set(SAVE_KEY, serialized);
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    try {
      return storage.onAutoSave(
        () => ({
          [SAVE_KEY]: getSnapshot(),
          high_score: getSnapshot().totalScore,
        }),
        { intervalMs: 10000 }
      );
    } catch {
      return () => {};
    }
  }
  return () => {};
}
