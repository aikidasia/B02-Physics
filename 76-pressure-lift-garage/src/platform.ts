import { SaveData } from './types';

const SAVE_KEY = 'pressure_lift_garage_v1';
const memoryFallback = new Map<string, string>();

export const DEFAULT_SAVE: SaveData = {
  credits: 60,
  ownedCylinders: ['cyl_20', 'cyl_40'],
  coolingLevel: 0,
  bestScore: 0,
  highestLevel: 1,
};

export async function loadSaveData(): Promise<SaveData> {
  try {
    if (window.pillowfort?.storage) {
      const data = await Promise.race([
        window.pillowfort.storage.get<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
      ]);
      if (data && typeof data === 'object') {
        return normalizeSave(data);
      }
    } else {
      let raw: string | null = null;
      try {
        raw = window.localStorage.getItem(SAVE_KEY);
      } catch {
        raw = memoryFallback.get(SAVE_KEY) ?? null;
      }
      if (raw) {
        return normalizeSave(JSON.parse(raw) as Partial<SaveData>);
      }
    }
  } catch {
    // Fall back cleanly
  }
  return { ...DEFAULT_SAVE, ownedCylinders: [...DEFAULT_SAVE.ownedCylinders] };
}

export async function persistSaveData(save: SaveData): Promise<void> {
  const payload = normalizeSave(save);
  try {
    if (window.pillowfort?.storage) {
      await window.pillowfort.storage.set(SAVE_KEY, payload);
    } else {
      const serialized = JSON.stringify(payload);
      memoryFallback.set(SAVE_KEY, serialized);
      try {
        window.localStorage.setItem(SAVE_KEY, serialized);
      } catch {
        // Sandboxed iframe fallback already stored in memoryFallback
      }
    }
  } catch {
    // Non-fatal persistence failure
  }
}

function normalizeSave(raw: Partial<SaveData>): SaveData {
  const owned = Array.isArray(raw.ownedCylinders) ? raw.ownedCylinders.filter((s) => typeof s === 'string') : [];
  if (!owned.includes('cyl_20')) owned.push('cyl_20');
  if (!owned.includes('cyl_40')) owned.push('cyl_40');
  return {
    credits: typeof raw.credits === 'number' && Number.isFinite(raw.credits) ? Math.max(0, Math.round(raw.credits)) : DEFAULT_SAVE.credits,
    ownedCylinders: owned,
    coolingLevel: typeof raw.coolingLevel === 'number' ? Math.max(0, Math.min(2, Math.round(raw.coolingLevel))) : 0,
    bestScore: typeof raw.bestScore === 'number' ? Math.max(0, Math.round(raw.bestScore)) : 0,
    highestLevel: typeof raw.highestLevel === 'number' ? Math.max(1, Math.min(5, Math.round(raw.highestLevel))) : 1,
  };
}
