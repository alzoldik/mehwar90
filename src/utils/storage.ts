import { MehwarState, StorageAdapter } from '../types/mehwar';

const STORAGE_KEY = 'mehwar90_state_v1';

/**
 * Clean offline-first LocalStorage adapter implementing StorageAdapter.
 * Designed so a cloud sync adapter (Firebase / Supabase) can be plugged in later
 * without changing UI components.
 */
function normalizeState(parsed: MehwarState): MehwarState {
  return {
    ...parsed,
    version: 2,
    workTasks: Array.isArray(parsed.workTasks) ? parsed.workTasks : [],
    meetings: Array.isArray(parsed.meetings) ? parsed.meetings : [],
    profile: {
      ...parsed.profile,
      calendarUrl: typeof parsed.profile.calendarUrl === 'string' ? parsed.profile.calendarUrl : '',
      workSchedule: parsed.profile.workSchedule || {
        workStartTime: '09:00',
        workEndTime: '17:00',
        checkInIntervalMinutes: 10,
        autoPromptEnabled: true,
      },
      prayerTimes: {
        ...parsed.profile.prayerTimes,
        autoDynamic: parsed.profile.prayerTimes?.autoDynamic ?? true,
      },
    },
  };
}

export const localStorageAdapter: StorageAdapter = {
  load(): MehwarState | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as MehwarState;
      if (!parsed || typeof parsed !== 'object' || !parsed.profile || !parsed.logs) {
        return null;
      }
      return normalizeState(parsed);
    } catch {
      return null;
    }
  },
  save(state: MehwarState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  },
  clear(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access issues
    }
  },
};

export function exportStateAsJson(state: MehwarState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateTag = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `mehwar90-backup-${dateTag}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImportedState(jsonText: string): MehwarState | null {
  try {
    const parsed = JSON.parse(jsonText) as MehwarState;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.profile ||
      !parsed.logs ||
      !parsed.careerTrack
    ) {
      return null;
    }
    return normalizeState(parsed);
  } catch {
    return null;
  }
}
