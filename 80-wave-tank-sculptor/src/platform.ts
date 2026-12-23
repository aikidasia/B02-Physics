import { Grade, SaveData } from './types';

const STORAGE_KEY = 'wave_tank_sculptor_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedLevel: 1,
  bestGrades: {},
  bestScores: {},
  muted: false,
};

const memoryFallback = new Map<string, string>();

const GRADE_RANK: Record<Grade, number> = { S: 4, A: 3, B: 2, C: 1 };

function cloneDefault(): SaveData {
  return {
    schemaVersion: 1,
    unlockedLevel: 1,
    bestGrades: {},
    bestScores: {},
    muted: false,
  };
}

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return cloneDefault();
  const obj = raw as Record<string, unknown>;
  const bestGrades: Record<number, Grade> = {};
  if (obj.bestGrades && typeof obj.bestGrades === 'object') {
    for (const [k, v] of Object.entries(obj.bestGrades as Record<string, unknown>)) {
      const id = Number(k);
      if (Number.isFinite(id) && (v === 'S' || v === 'A' || v === 'B' || v === 'C')) {
        bestGrades[id] = v;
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
        ? Math.max(1, Math.floor(obj.unlockedLevel))
        : 1,
    bestGrades,
    bestScores,
    muted: Boolean(obj.muted),
  };
}

class PlatformAdapter {
  private cached: SaveData = cloneDefault();
  private autoSaveUnsub: (() => void) | null = null;

  get save(): SaveData {
    return this.cached;
  }

  async load(): Promise<SaveData> {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage) {
        const raw = await Promise.race([
          pfStorage.get(STORAGE_KEY, null),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 600)),
        ]);
        this.cached = sanitizeSave(raw);
      } else {
        let str: string | null = null;
        try {
          str = window.localStorage.getItem(STORAGE_KEY);
        } catch {
          str = memoryFallback.get(STORAGE_KEY) ?? null;
        }
        this.cached = str ? sanitizeSave(JSON.parse(str)) : cloneDefault();
      }
    } catch {
      this.cached = cloneDefault();
    }
    this.registerAutoSave();
    return this.cached;
  }

  private registerAutoSave(): void {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.onAutoSave && !this.autoSaveUnsub) {
      this.autoSaveUnsub = pfStorage.onAutoSave(
        () => ({ [STORAGE_KEY]: this.cached }),
        { intervalMs: 12000 }
      );
    }
  }

  async persist(): Promise<void> {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage) {
        await pfStorage.set(STORAGE_KEY, this.cached);
      } else {
        const serialized = JSON.stringify(this.cached);
        try {
          window.localStorage.setItem(STORAGE_KEY, serialized);
        } catch {
          memoryFallback.set(STORAGE_KEY, serialized);
        }
      }
    } catch {
      // Ignore storage errors gracefully
    }
  }

  recordLevelWin(levelId: number, grade: Grade, score: number, totalLevels: number): void {
    const prevGrade = this.cached.bestGrades[levelId];
    if (!prevGrade || GRADE_RANK[grade] > GRADE_RANK[prevGrade]) {
      this.cached.bestGrades[levelId] = grade;
    }
    const prevScore = this.cached.bestScores[levelId] ?? 0;
    if (score > prevScore) {
      this.cached.bestScores[levelId] = score;
    }
    if (levelId >= this.cached.unlockedLevel && levelId < totalLevels) {
      this.cached.unlockedLevel = levelId + 1;
    }
    void this.persist();
  }

  setMuted(muted: boolean): void {
    this.cached.muted = muted;
    void this.persist();
  }

  getTotalScore(): number {
    return Object.values(this.cached.bestScores).reduce((sum, s) => sum + s, 0);
  }
}

export const platform = new PlatformAdapter();
