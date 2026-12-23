import { SaveData } from './types';
import { getDefaultUpgrades } from './levels';

const SAVE_KEY = 'current_crossing_quest_v1';
const memoryFallback = new Map<string, unknown>();

export function getDefaultSave(): SaveData {
  return {
    gold: 0,
    score: 0,
    bestScore: 0,
    highestLevel: 0,
    upgrades: getDefaultUpgrades(),
    muted: false,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const defaults = getDefaultSave();
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      const result = await Promise.race([
        storage.get<Partial<SaveData>>(SAVE_KEY, undefined),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (result && typeof result === 'object') {
        return mergeSave(defaults, result);
      }
      return defaults;
    }
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (raw) {
        return mergeSave(defaults, JSON.parse(raw) as Partial<SaveData>);
      }
    } catch {
      const mem = memoryFallback.get(SAVE_KEY) as Partial<SaveData> | undefined;
      if (mem) return mergeSave(defaults, mem);
    }
  } catch {
    // Non-blocking fallback
  }
  return defaults;
}

export function persistSaveData(data: SaveData): void {
  try {
    const storage = window.pillowfort?.storage;
    if (storage) {
      void storage.set(SAVE_KEY, data).catch(() => {});
      return;
    }
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      memoryFallback.set(SAVE_KEY, data);
    }
  } catch {
    memoryFallback.set(SAVE_KEY, data);
  }
}

function mergeSave(defaults: SaveData, partial: Partial<SaveData>): SaveData {
  return {
    gold: typeof partial.gold === 'number' ? partial.gold : defaults.gold,
    score: typeof partial.score === 'number' ? partial.score : defaults.score,
    bestScore: typeof partial.bestScore === 'number' ? partial.bestScore : defaults.bestScore,
    highestLevel: typeof partial.highestLevel === 'number' ? partial.highestLevel : defaults.highestLevel,
    muted: typeof partial.muted === 'boolean' ? partial.muted : defaults.muted,
    upgrades: {
      boiler: typeof partial.upgrades?.boiler === 'number' ? partial.upgrades.boiler : 0,
      condenser: typeof partial.upgrades?.condenser === 'number' ? partial.upgrades.condenser : 0,
      rudder: typeof partial.upgrades?.rudder === 'number' ? partial.upgrades.rudder : 0,
    },
  };
}
