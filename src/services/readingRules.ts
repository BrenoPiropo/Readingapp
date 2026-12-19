const MAX_DB_INT = 2147483647;

export function civilToday(date = new Date()): string {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function isCivilDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function displayCivilDate(value: string): string {
  if (!isCivilDate(value)) return 'Data inválida';
  const [year, month, day] = value.split('-');
  return day + '/' + month + '/' + year;
}

export function parsePage(value: unknown): number | null {
  if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= MAX_DB_INT ? n : null;
}

export function sessionPages(start: number, end: number, total: number): number {
  return Math.max(0, Math.min(total, end) - Math.max(1, start) + 1);
}

export interface ReadingMetrics {
  position: number;
  pagesRead: number;
  uniquePagesRead: number;
  unreadPages: number;
}
