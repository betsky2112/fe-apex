/**
 * Study Streak, 7-Day Activity Tracker, and Learner XP/Level Engine
 * Uses Asia/Jakarta (UTC+7 / WIB) day boundaries so Indonesian students get accurate daily streaks.
 */

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const INDONESIAN_WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] as const;

export interface DayActivityItem {
  dateKey: string;
  label: string;
  isActive: boolean;
}

export interface StudyStreakResult {
  currentStreak: number;
  longestStreak: number;
  activeToday: boolean;
  totalActiveDays: number;
  last7Days: DayActivityItem[];
}

export interface LearnerLevelResult {
  level: number;
  title: string;
  totalXp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

/**
 * Converts a Date to YYYY-MM-DD in Asia/Jakarta (WIB, UTC+7).
 */
export function toWibDateKey(date: Date): string {
  const wibDate = new Date(date.getTime() + WIB_OFFSET_MS);
  return wibDate.toISOString().slice(0, 10);
}

function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map((n) => parseInt(n, 10));
  const utcMidnight = Date.UTC(y, m - 1, d) + deltaDays * DAY_MS;
  return new Date(utcMidnight).toISOString().slice(0, 10);
}

function getWeekdayLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map((n) => parseInt(n, 10));
  const dayIdx = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return INDONESIAN_WEEKDAYS[dayIdx] || 'Sen';
}

/**
 * Calculates daily study streak from a list of activity timestamps.
 */
export function calculateStudyStreak(
  activityDates: Date[],
  now: Date = new Date()
): StudyStreakResult {
  const activeSet = new Set<string>();
  for (const dt of activityDates) {
    if (!Number.isNaN(dt.getTime())) {
      activeSet.add(toWibDateKey(dt));
    }
  }

  const todayKey = toWibDateKey(now);
  const yesterdayKey = addDaysToDateKey(todayKey, -1);
  const activeToday = activeSet.has(todayKey);

  // Current streak is alive if student studied today OR yesterday
  let currentStreak = 0;
  let cursorKey = activeToday ? todayKey : activeSet.has(yesterdayKey) ? yesterdayKey : '';
  while (cursorKey && activeSet.has(cursorKey)) {
    currentStreak++;
    cursorKey = addDaysToDateKey(cursorKey, -1);
  }

  // Longest streak across all recorded active days
  const sortedKeys = Array.from(activeSet).sort();
  let longestStreak = 0;
  let run = 0;
  let prevKey: string | null = null;

  for (const key of sortedKeys) {
    if (prevKey && addDaysToDateKey(prevKey, 1) === key) {
      run++;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevKey = key;
  }

  // Last 7 days ending today (oldest -> today)
  const last7Days: DayActivityItem[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const key = addDaysToDateKey(todayKey, offset);
    last7Days.push({
      dateKey: key,
      label: getWeekdayLabel(key),
      isActive: activeSet.has(key),
    });
  }

  return {
    currentStreak,
    longestStreak,
    activeToday,
    totalActiveDays: activeSet.size,
    last7Days,
  };
}

const LEVEL_TITLES = [
  'Perintis SNBT',
  'Penjelajah Konsep',
  'Pejuang Adaptif',
  'Analis IRT',
  'Kandidat Klaster 1',
  'Master PTN Impian',
] as const;

export function calculateLearnerLevel(totalXp: number): LearnerLevelResult {
  const safeXp = Math.max(0, Math.floor(totalXp));
  const xpPerLevel = 200;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentLevelXp = safeXp % xpPerLevel;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / xpPerLevel) * 100));
  const titleIndex = Math.min(LEVEL_TITLES.length - 1, level - 1);

  return {
    level,
    title: LEVEL_TITLES[titleIndex],
    totalXp: safeXp,
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPercent,
  };
}
