import { ChallengeId, SaveData } from './types';

const STORAGE_KEY = 'aerolift_wind_tunnel_v1';
const memoryStore = new Map<string, SaveData>();

function createDefaultSave(): SaveData {
  return { completed: [], bestScores: {} };
}

function normalizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return createDefaultSave();
  const parsed = raw as Partial<SaveData>;
  return {
    completed: Array.isArray(parsed.completed) ? (parsed.completed as ChallengeId[]) : [],
    bestScores:
      parsed.bestScores && typeof parsed.bestScores === 'object' ? { ...parsed.bestScores } : {},
  };
}

export async function loadSaveData(): Promise<SaveData> {
  if (window.pillowfort?.storage) {
    try {
      const result = await Promise.race([
        window.pillowfort.storage.get<SaveData>(STORAGE_KEY, createDefaultSave()),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
      if (result) {
        const normalized = normalizeSave(result);
        memoryStore.set(STORAGE_KEY, normalized);
        return normalized;
      }
      return memoryStore.get(STORAGE_KEY) ?? createDefaultSave();
    } catch {
      return memoryStore.get(STORAGE_KEY) ?? createDefaultSave();
    }
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return memoryStore.get(STORAGE_KEY) ?? createDefaultSave();
    return normalizeSave(JSON.parse(raw));
  } catch {
    return memoryStore.get(STORAGE_KEY) ?? createDefaultSave();
  }
}

export async function recordChallengeResult(
  current: SaveData,
  challengeId: ChallengeId,
  score: number,
  passed: boolean,
): Promise<SaveData> {
  const next: SaveData = {
    completed: [...current.completed],
    bestScores: { ...current.bestScores },
  };
  if (passed && !next.completed.includes(challengeId)) {
    next.completed.push(challengeId);
  }
  const prevBest = next.bestScores[challengeId] ?? 0;
  if (score > prevBest) {
    next.bestScores[challengeId] = Math.round(score);
  }

  memoryStore.set(STORAGE_KEY, next);
  if (window.pillowfort?.storage) {
    try {
      await window.pillowfort.storage.set(STORAGE_KEY, next);
      return next;
    } catch {
      return next;
    }
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Sandboxed iframe fallback already saved in memoryStore
  }
  return next;
}
