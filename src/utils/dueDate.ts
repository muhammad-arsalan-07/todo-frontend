import { DUE_SOON_DAYS } from '../constants';

export type DueStatus = 'none' | 'overdue' | 'today' | 'soon' | 'later' | 'done';

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MILLISECONDS_PER_DAY = 86_400_000;

interface DateParts {
  year: number;
  month: number;
  day: number;
}

function parseDateParts(dateOnly: string): DateParts | null {
  const match = DATE_ONLY_PATTERN.exec(dateOnly);
  if (!match) {
    return null;
  }
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

function toUTCDate(dateOnly: string): Date | null {
  const parts = parseDateParts(dateOnly);
  if (!parts) {
    return null;
  }
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  return Number.isNaN(date.getTime()) ? null : date;
}

function utcDayNumber(dateOnly: string): number | null {
  const date = toUTCDate(dateOnly);
  return date ? date.getTime() / MILLISECONDS_PER_DAY : null;
}

function daysFrom(todayLocal: string, dueDate: string): number | null {
  const todayNumber = utcDayNumber(toDateOnly(todayLocal));
  const dueNumber = utcDayNumber(toDateOnly(dueDate));
  if (todayNumber === null || dueNumber === null) {
    return null;
  }
  return Math.round(dueNumber - todayNumber);
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function getLocalToday(): string {
  const today = new Date();
  return `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
}

export function toDateOnly(isoString: string): string {
  return isoString.slice(0, 10);
}

export function getDueStatus(
  dueDate: string | null,
  isCompleted: boolean,
  todayLocal: string,
): DueStatus {
  if (!dueDate) {
    return 'none';
  }
  if (isCompleted) {
    return 'done';
  }

  const dayDifference = daysFrom(todayLocal, dueDate);
  if (dayDifference === null) {
    return 'none';
  }
  if (dayDifference < 0) {
    return 'overdue';
  }
  if (dayDifference === 0) {
    return 'today';
  }
  if (dayDifference <= DUE_SOON_DAYS) {
    return 'soon';
  }
  return 'later';
}

export function formatShortDate(dueDate: string, todayLocal: string): string {
  const dateOnly = toDateOnly(dueDate);
  const date = toUTCDate(dateOnly);
  if (!date) {
    return dateOnly;
  }

  const year = parseDateParts(dateOnly)?.year;
  const showYear = year !== undefined && year !== parseDateParts(toDateOnly(todayLocal))?.year;
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    ...(showYear ? { year: 'numeric' } : {}),
  }).format(date);
}

export function formatDueLabel(dueDate: string, todayLocal: string): string {
  const dayDifference = daysFrom(todayLocal, dueDate);
  if (dayDifference === 0) {
    return 'Today';
  }
  if (dayDifference === 1) {
    return 'Tomorrow';
  }
  return formatShortDate(dueDate, todayLocal);
}
