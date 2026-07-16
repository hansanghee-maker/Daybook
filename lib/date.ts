function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

const WEEKDAY_LABEL = ["일", "월", "화", "수", "목", "금", "토"];

function datePart(isoDate: string): string {
  return isoDate.slice(0, 10);
}

export function formatDisplayDate(isoDate: string): string {
  const [, month, day] = datePart(isoDate).split("-").map(Number);
  return `${month}월 ${day}일`;
}

export function formatFullDate(isoDate: string): string {
  const [year, month, day] = datePart(isoDate).split("-").map(Number);
  const weekday = WEEKDAY_LABEL[new Date(year, month - 1, day).getDay()];
  return `${year}.${pad(month)}.${pad(day)} (${weekday})`;
}

export function formatDotDate(isoDate: string): string {
  const [year, month, day] = datePart(isoDate).split("-").map(Number);
  return `${year}.${pad(month)}.${pad(day)}`;
}

export function formatMonthTitle(year: number, month: number): string {
  return `${year}년 ${month + 1}월`;
}

export interface CalendarCell {
  date: Date | null;
  isoDate: string | null;
}

export function getMonthGrid(year: number, month: number): CalendarCell[] {
  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: CalendarCell[] = [];
  for (let i = 0; i < startWeekday; i++) {
    cells.push({ date: null, isoDate: null });
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    cells.push({ date, isoDate: toISODate(date) });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ date: null, isoDate: null });
  }
  return cells;
}

export const WEEKDAY_LABELS = WEEKDAY_LABEL;

export function isThisMonth(isoDate: string, year: number, month: number): boolean {
  const [y, m] = isoDate.split("-").map(Number);
  return y === year && m === month + 1;
}
