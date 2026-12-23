import EventEmitter from 'eventemitter3';
import { SaveData, TelemetrySnapshot, UpgradeLevels } from './types';

export type BurnDirection = 'prograde' | 'retrograde' | 'radialOut' | 'radialIn';

export interface GameEvents {
  'telemetry:update': (snap: TelemetrySnapshot) => void;
  'mission:complete': (payload: {
    missionIndex: number;
    missionTitle: string;
    fuelRemainingPct: number;
    creditsEarned: number;
    scoreEarned: number;
    totalScore: number;
    save: SaveData;
    isFinalMission: boolean;
  }) => void;
  'mission:failed': (payload: { title: string; reason: string }) => void;
  'ui:start': () => void;
  'ui:warp': (warp: number) => void;
  'ui:quickBurn': (dir: BurnDirection) => void;
  'ui:quickBurnPreview': (dir: BurnDirection | null) => void;
  'ui:reset': () => void;
  'ui:nextMission': () => void;
  'ui:replayMission': () => void;
  'ui:buyUpgrade': (key: keyof UpgradeLevels) => void;
  'ui:toggleMute': () => void;
  'ui:pauseToggle': (paused: boolean) => void;
  'save:updated': (save: SaveData) => void;
}

export const gameEvents = new EventEmitter<GameEvents>();
