import { SaveData } from './types';

const SAVE_KEY = 'desert_rocket_lab_save_v1';
const memoryStore = new Map<string, unknown>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedTrialMax: 0,
  unlockedFrames: ['mk1_aluminum'],
  unlockedThrusters: ['std_500'],
  records: {},
  muted: false,
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const obj = raw as Partial<SaveData>;
  return {
    schemaVersion: 1,
    unlockedTrialMax:
      typeof obj.unlockedTrialMax === 'number' && Number.isFinite(obj.unlockedTrialMax)
        ? Math.max(0, Math.min(5, Math.floor(obj.unlockedTrialMax)))
        : 0,
    unlockedFrames:
      Array.isArray(obj.unlockedFrames) && obj.unlockedFrames.length > 0
        ? Array.from(new Set(['mk1_aluminum', ...obj.unlockedFrames]))
        : ['mk1_aluminum'],
    unlockedThrusters:
      Array.isArray(obj.unlockedThrusters) && obj.unlockedThrusters.length > 0
        ? Array.from(new Set(['std_500', ...obj.unlockedThrusters]))
        : ['std_500'],
    records: obj.records && typeof obj.records === 'object' ? { ...obj.records } : {},
    muted: Boolean(obj.muted),
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      const result = await Promise.race([
        storage.get<SaveData>(SAVE_KEY, undefined),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      return sanitizeSave(result);
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (raw) {
      return sanitizeSave(JSON.parse(raw));
    }
  } catch {
    // Sandboxed iframe fallback
  }
  return sanitizeSave(memoryStore.get(SAVE_KEY));
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const clean = sanitizeSave(data);
  memoryStore.set(SAVE_KEY, clean);
  const storage = window.pillowfort?.storage;
  if (storage) {
    try {
      await storage.set(SAVE_KEY, clean);
      return;
    } catch {
      return;
    }
  }
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota / sandbox errors
  }
}

export function registerAutoSave(getSnapshot: () => SaveData): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        [SAVE_KEY]: sanitizeSave(getSnapshot()),
      }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}

export function clearTouchGamepad(): void {
  try {
    window.pillowfort?.gamepad?.setControls(null);
  } catch {
    // Optional platform bridge
  }
}
