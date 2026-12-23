import { PieceType, SaveData } from './types';

const SAVE_KEY = 'coaster_energy_builder_save_v1';
const memoryFallback = new Map<string, unknown>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 1,
  unlockedPieces: ['hill', 'dip'],
  bestScores: {},
  bestStars: {},
  muted: false,
};

function validPiece(p: unknown): p is PieceType {
  return p === 'hill' || p === 'dip' || p === 'loop' || p === 'double_dip' || p === 'steep_drop';
}

export function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const r = raw as Partial<SaveData>;
  const unlockedPieces = Array.isArray(r.unlockedPieces)
    ? Array.from(new Set<PieceType>(['hill', 'dip', ...r.unlockedPieces.filter(validPiece)]))
    : [...DEFAULT_SAVE.unlockedPieces];

  const bestScores: Record<number, number> = {};
  if (r.bestScores && typeof r.bestScores === 'object') {
    for (const [k, v] of Object.entries(r.bestScores)) {
      const id = Number(k);
      if (Number.isFinite(id) && Number.isFinite(Number(v))) {
        bestScores[id] = Math.max(0, Number(v));
      }
    }
  }

  const bestStars: Record<number, number> = {};
  if (r.bestStars && typeof r.bestStars === 'object') {
    for (const [k, v] of Object.entries(r.bestStars)) {
      const id = Number(k);
      if (Number.isFinite(id) && Number.isFinite(Number(v))) {
        bestStars[id] = Math.min(3, Math.max(0, Math.round(Number(v))));
      }
    }
  }

  return {
    schemaVersion: 1,
    unlockedLevel: Number.isFinite(r.unlockedLevel) ? Math.max(1, Math.min(5, Math.round(r.unlockedLevel!))) : 1,
    unlockedPieces,
    bestScores,
    bestStars,
    muted: Boolean(r.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage?.get) {
    try {
      const result = await Promise.race([
        storage.get<unknown>(SAVE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 800)),
      ]);
      return sanitizeSave(result);
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (raw) return sanitizeSave(JSON.parse(raw));
  } catch {
    if (memoryFallback.has(SAVE_KEY)) {
      return sanitizeSave(memoryFallback.get(SAVE_KEY));
    }
  }
  return structuredClone(DEFAULT_SAVE);
}

export async function saveGameData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  memoryFallback.set(SAVE_KEY, clean);
  const storage = window.pillowfort?.storage;
  if (storage?.set) {
    try {
      await storage.set(SAVE_KEY, clean);
      return;
    } catch {
      // fall through
    }
  }
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
  } catch {
    // sandboxed iframe without localStorage; memoryFallback holds it
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(() => ({ [SAVE_KEY]: sanitizeSave(getSnapshot()) }), {
      intervalMs: 12000,
    });
  }
  return () => {};
}
