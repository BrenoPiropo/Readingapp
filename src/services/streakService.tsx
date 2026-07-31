import AsyncStorage from '@react-native-async-storage/async-storage';

// === INTERFACE ===
export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastReadDate: string | null; // ISO string (YYYY-MM-DD)
  readDates: string[]; // Array de datas ISO (YYYY-MM-DD) em que leu
}

const STREAK_KEY = '@reading_app_streak';

// === FUNÇÃO: OBTER DATA ATUAL NO FORMATO YYYY-MM-DD ===
export const getToday = (): string => {
  return new Date().toISOString().split('T')[0];
};

// === FUNÇÃO: OBTER DATA DE ONTEM NO FORMATO YYYY-MM-DD ===
export const getYesterday = (): string => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
};

// === FUNÇÃO: OBTER OS ÚLTIMOS 7 DIAS ===
export const getLast7Days = (): { date: string; label: string; shortLabel: string }[] => {
  const days = [];
  const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayIndex = d.getDay();

    days.push({
      date: dateStr,
      label: weekDays[dayIndex],
      shortLabel: weekDays[dayIndex],
    });
  }

  return days;
};

// === FUNÇÃO: CARREGAR OFENSIVA ===
export const loadStreak = async (): Promise<StreakData> => {
  try {
    const stored = await AsyncStorage.getItem(STREAK_KEY);
    if (stored) {
      const data: StreakData = JSON.parse(stored);

      // Verifica se a ofensiva quebrou (não leu ontem nem hoje)
      const today = getToday();
      const yesterday = getYesterday();

      if (data.lastReadDate !== today && data.lastReadDate !== yesterday) {
        // Quebrou a ofensiva
        return {
          ...data,
          currentStreak: 0,
        };
      }

      return data;
    }
  } catch (error) {
    console.error('Erro ao carregar ofensiva:', error);
  }

  return {
    currentStreak: 0,
    longestStreak: 0,
    lastReadDate: null,
    readDates: [],
  };
};

// === FUNÇÃO: SALVAR OFENSIVA ===
export const saveStreak = async (data: StreakData): Promise<void> => {
  try {
    await AsyncStorage.setItem(STREAK_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Erro ao salvar ofensiva:', error);
  }
};

// === FUNÇÃO: REGISTRAR LEITURA DO DIA ===
// Retorna { streak: number, isNewRecord: boolean, alreadyReadToday: boolean }
export const registerReading = async (): Promise<{
  streak: number;
  isNewRecord: boolean;
  alreadyReadToday: boolean;
}> => {
  const today = getToday();
  const yesterday = getYesterday();

  const data = await loadStreak();

  // Já leu hoje?
  if (data.lastReadDate === today) {
    return {
      streak: data.currentStreak,
      isNewRecord: false,
      alreadyReadToday: true,
    };
  }

  // Verifica se leu ontem (para manter a ofensiva)
  let newStreak: number;

  if (data.lastReadDate === yesterday) {
    // Leu ontem, continua a ofensiva
    newStreak = data.currentStreak + 1;
  } else {
    // Não leu ontem (ou é a primeira vez), começa do 1
    newStreak = 1;
  }

  const isNewRecord = newStreak > data.longestStreak;

  const updatedData: StreakData = {
    currentStreak: newStreak,
    longestStreak: isNewRecord ? newStreak : data.longestStreak,
    lastReadDate: today,
    readDates: [...data.readDates, today],
  };

  await saveStreak(updatedData);

  return {
    streak: newStreak,
    isNewRecord,
    alreadyReadToday: false,
  };
};

// === FUNÇÃO: VERIFICAR SE LEU HOJE ===
export const hasReadToday = async (): Promise<boolean> => {
  const data = await loadStreak();
  return data.lastReadDate === getToday();
};

// === FUNÇÃO: OBTER DIAS DA SEMANA COM STATUS ===
export const getWeekStreakStatus = async (): Promise<
  { date: string; label: string; read: boolean; isToday: boolean }[]
> => {
  const data = await loadStreak();
  const today = getToday();
  const last7Days = getLast7Days();

  return last7Days.map((day) => ({
    date: day.date,
    label: day.label,
    read: data.readDates.includes(day.date),
    isToday: day.date === today,
  }));
};

// === FUNÇÃO: DIAS ATÉ O PRÓXIMO RECORDE ===
export const daysToNextMilestone = async (): Promise<number> => {
  const data = await loadStreak();
  if (data.longestStreak === 0) return 7; // Primeiro milestone: 7 dias
  const nextMilestone = data.longestStreak + 1;
  return Math.max(nextMilestone - data.currentStreak, 0);
};

// === FUNÇÃO: RESETAR OFENSIVA (DEBUG) ===
export const resetStreak = async (): Promise<void> => {
  await AsyncStorage.removeItem(STREAK_KEY);
};