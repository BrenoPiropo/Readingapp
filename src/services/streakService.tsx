import api from './api';

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastReadDate: string | null;
  readDates: string[];
}

const DAY = 86400000;
const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const getToday = () => new Date().toISOString().slice(0, 10);
export const getYesterday = () => isoDay(Date.parse(getToday()) - DAY);

export function calculateStreak(dates: string[], today = getToday()): StreakData {
  const readDates = [...new Set(dates.filter(date => /^\d{4}-\d{2}-\d{2}$/.test(date) && date <= today && Number.isFinite(Date.parse(date))))].sort();
  let longestStreak = 0;
  let run = 0;
  let previous = -Infinity;
  for (const date of readDates) {
    const day = Date.parse(date);
    run = day - previous === DAY ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run);
    previous = day;
  }
  const lastReadDate = readDates[readDates.length - 1] ?? null;
  const currentStreak = Date.parse(today) - previous <= DAY ? run : 0;
  return { currentStreak, longestStreak, lastReadDate, readDates };
}

// No locally invented or optimistic reading dates.
export async function loadStreak(): Promise<StreakData> {
  const { data } = await api.get<{ readDates: string[] }>('/sessions/streak');
  return calculateStreak(data.readDates);
}

export function getWeekStreakStatus(data: StreakData) {
  const today = getToday();
  const labels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  return Array.from({ length: 7 }, (_, i) => {
    const ms = Date.parse(today) - (6 - i) * DAY;
    const date = isoDay(ms);
    return { date, label: labels[new Date(ms).getUTCDay()], read: data.readDates.includes(date), isToday: date === today };
  });
}
