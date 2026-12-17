/** Time and date helpers. All dates are local ISO strings (YYYY-MM-DD). */

export const MINUTES_IN_DAY = 24 * 60;

export function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function toTimeLabel(time: string): string {
  const minutes = toMinutes(time);
  const hours24 = Math.floor(minutes / 60) % 24;
  const mins = minutes % 60;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(mins).padStart(2, '0')} ${suffix}`;
}

export function toDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function toIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayIso(): string {
  return toIso(new Date());
}

export function formatDate(iso: string, opts?: Intl.DateTimeFormatOptions): string {
  // Callers pass a complete option set; defaults would add a stray day or year.
  return toDate(iso).toLocaleDateString(
    'en-PH',
    opts ?? { month: 'long', day: 'numeric', year: 'numeric' },
  );
}

export function formatShortDate(iso: string): string {
  return toDate(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
}

export function formatWeekday(iso: string): string {
  return toDate(iso).toLocaleDateString('en-PH', { weekday: 'long' });
}

export function isWeekend(iso: string): boolean {
  const day = toDate(iso).getDay();
  return day === 0 || day === 6;
}

export function addDays(iso: string, days: number): string {
  const date = toDate(iso);
  date.setDate(date.getDate() + days);
  return toIso(date);
}

export function addMonths(date: Date, months: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth() + months, 1);
  return next;
}

export function startOfMonthGrid(month: Date): Date {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7; // Monday-first grid
  return new Date(first.getFullYear(), first.getMonth(), first.getDate() - offset);
}

export function startOfWeek(iso: string): string {
  const date = toDate(iso);
  const offset = (date.getDay() + 6) % 7;
  return addDays(iso, -offset);
}

export function daysInMonthGrid(month: Date): string[] {
  const start = startOfMonthGrid(month);
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return toIso(d);
  });
}

export function monthLabel(date: Date): string {
  return date.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
}

export function durationLabel(start: string, end: string): string {
  const diff = Math.max(0, toMinutes(end) - toMinutes(start));
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  if (h && m) return `${h} hr ${m} min`;
  if (h) return `${h} hr`;
  return `${m} min`;
}
