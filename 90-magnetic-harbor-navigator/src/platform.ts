import { EmblemTier, SaveData } from './types';

const SAVE_KEY = 'mhn_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 1,
  tokens: 0,
  upgrades: {
    alloyHull: false,
    highTorqueCoil: false,
    auxFuelTank: false,
  },
  bestEmblems: {},
  bestScores: {},
  muted: false,
};

const memoryStore = new Map<string, string>();

function readFallback(key: string): unknown {
  try {
    const raw = window.localStorage?.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // Sandboxed iframe — use in-memory fallback
  }
  const mem = memoryStore.get(key);
  if (mem) {
    try {
      return JSON.parse(mem);
    } catch {
      return null;
    }
  }
  return null;
}

function writeFallback(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  memoryStore.set(key, serialized);
  try {
    window.localStorage?.setItem(key, serialized);
  } catch {
    // Ignore SecurityError in sandboxed iframes
  }
}

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Record<string, unknown>;
  const rawUpgrades = (obj.upgrades && typeof obj.upgrades === 'object'
    ? obj.upgrades
    : {}) as Record<string, unknown>;

  const bestEmblems: Record<number, EmblemTier> = {};
  if (obj.bestEmblems && typeof obj.bestEmblems === 'object') {
    for (const [k, v] of Object.entries(obj.bestEmblems as Record<string, unknown>)) {
      const id = Number(k);
      if (Number.isFinite(id) && (v === 'bronze' || v === 'silver' || v === 'gold' || v === 'none')) {
        bestEmblems[id] = v;
      }
    }
  }

  const bestScores: Record<number, number> = {};
  if (obj.bestScores && typeof obj.bestScores === 'object') {
    for (const [k, v] of Object.entries(obj.bestScores as Record<string, unknown>)) {
      const id = Number(k);
      if (Number.isFinite(id) && typeof v === 'number' && Number.isFinite(v)) {
        bestScores[id] = v;
      }
    }
  }

  return {
    schemaVersion: 1,
    unlockedLevel:
      typeof obj.unlockedLevel === 'number' && Number.isFinite(obj.unlockedLevel)
        ? Math.max(1, Math.min(4, Math.floor(obj.unlockedLevel)))
        : DEFAULT_SAVE.unlockedLevel,
    tokens:
      typeof obj.tokens === 'number' && Number.isFinite(obj.tokens)
        ? Math.max(0, Math.floor(obj.tokens))
        : DEFAULT_SAVE.tokens,
    upgrades: {
      alloyHull: Boolean(rawUpgrades.alloyHull),
      highTorqueCoil: Boolean(rawUpgrades.highTorqueCoil),
      auxFuelTank: Boolean(rawUpgrades.auxFuelTank),
    },
    bestEmblems,
    bestScores,
    muted: Boolean(obj.muted),
  };
}

let cachedSave: SaveData = structuredClone(DEFAULT_SAVE);

export function getSave(): SaveData {
  return cachedSave;
}

export function setSave(next: SaveData): void {
  cachedSave = next;
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    storage.set(SAVE_KEY, cachedSave).catch(() => {
      writeFallback(SAVE_KEY, cachedSave);
    });
  } else {
    writeFallback(SAVE_KEY, cachedSave);
  }
}

export async function hydrateSaveAsync(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage?.get) {
    try {
      const result = await Promise.race([
        storage.get(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      cachedSave = hydrateSave(result ?? readFallback(SAVE_KEY));
      return cachedSave;
    } catch {
      cachedSave = hydrateSave(readFallback(SAVE_KEY));
      return cachedSave;
    }
  }
  cachedSave = hydrateSave(readFallback(SAVE_KEY));
  return cachedSave;
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({ [SAVE_KEY]: getSnapshot() }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}

export function emblemRank(tier: EmblemTier): number {
  switch (tier) {
    case 'gold': return 3;
    case 'silver': return 2;
    case 'bronze': return 1;
    default: return 0;
  }
}
