import api from './api';
import { civilToday, isCivilDate } from './readingRules';

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastReadDate: string | null;
  readDates: string[];
}

const DAY = 86400000;
const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const getToday = () => civilToday();
export const getYesterday = () => isoDay(Date.parse(getToday()) - DAY);

export function calculateStreak(dates: string[], today = getToday()): StreakData {
  const readDates = [...new Set(dates.filter(date => isCivilDate(date) && date <= today))].sort();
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

export function getWeekStreakStatus(data: StreakData, today = getToday()) {
  const labels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  return Array.from({ length: 7 }, (_, i) => {
    const ms = Date.parse(today) - (6 - i) * DAY;
    const date = isoDay(ms);
    return { date, label: labels[new Date(ms).getUTCDay()], read: data.readDates.includes(date), isToday: date === today };
  });
}

export function streakMilestone(data: StreakData): string {
  const current=data.currentStreak;
  if(current===0)return data.longestStreak>0 ? 'Retome hoje sua sequência. Seu recorde é de '+data.longestStreak+' dias.' : 'Registre sua primeira leitura para começar uma sequência.';
  const previous=calculateStreak(data.readDates.slice(0,-current),data.lastReadDate ?? getToday()).longestStreak;
  if(current>previous)return 'Novo recorde: '+current+' '+(current===1?'dia':'dias')+' de leitura!';
  if(current===previous)return 'Você igualou seu recorde de '+current+' dias. Leia mais um dia para superar.';
  const remaining=previous+1-current;return 'Faltam '+remaining+' '+(remaining===1?'dia':'dias')+' para superar seu recorde de '+previous+' dias.';
}
