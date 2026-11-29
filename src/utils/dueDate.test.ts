import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatDueLabel, formatShortDate, getDueStatus, getLocalToday, toDateOnly } from './dueDate';

const TODAY = '2026-12-02';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe('toDateOnly', () => {
  it('returns the date part of an ISO response without shifting it', () => {
    expect(toDateOnly('2026-12-05T00:00:00.000Z')).toBe('2026-12-05');
    expect(toDateOnly('2026-12-05')).toBe('2026-12-05');
  });
});

describe('getLocalToday', () => {
  it('uses the browser-local calendar date', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 2, 23, 30));
    expect(getLocalToday()).toBe('2026-12-02');
  });
});

describe('getDueStatus', () => {
  it('reports no date and completed dates', () => {
    expect(getDueStatus(null, false, TODAY)).toBe('none');
    expect(getDueStatus(null, true, TODAY)).toBe('none');
    expect(getDueStatus('2026-11-01', true, TODAY)).toBe('done');
    expect(getDueStatus(TODAY, true, TODAY)).toBe('done');
  });

  it('treats a previous calendar day as overdue and today as not overdue', () => {
    expect(getDueStatus('2026-12-01', false, TODAY)).toBe('overdue');
    expect(getDueStatus(TODAY, false, TODAY)).toBe('today');
  });

  it('treats one, two and three days ahead as soon', () => {
    expect(getDueStatus('2026-12-03', false, TODAY)).toBe('soon');
    expect(getDueStatus('2026-12-04', false, TODAY)).toBe('soon');
    expect(getDueStatus('2026-12-05', false, TODAY)).toBe('soon');
  });

  it('treats four days ahead as later', () => {
    expect(getDueStatus('2026-12-06', false, TODAY)).toBe('later');
  });

  it('handles month and year boundaries', () => {
    expect(getDueStatus('2026-12-31', false, '2027-01-01')).toBe('overdue');
    expect(getDueStatus('2027-01-01', false, '2026-12-31')).toBe('soon');
    expect(getDueStatus('2027-01-02', false, '2026-12-30')).toBe('soon');
    expect(getDueStatus('2027-01-04', false, '2026-12-31')).toBe('later');
  });

  it('handles a leap day', () => {
    expect(getDueStatus('2028-02-28', false, '2028-02-29')).toBe('overdue');
    expect(getDueStatus('2028-02-29', false, '2028-02-28')).toBe('soon');
    expect(getDueStatus('2028-03-01', false, '2028-02-27')).toBe('soon');
    expect(getDueStatus('2028-03-03', false, '2028-02-28')).toBe('later');
  });
});

describe('formatDueLabel', () => {
  it('uses Today, Tomorrow and short dates', () => {
    expect(formatDueLabel(TODAY, TODAY)).toBe('Today');
    expect(formatDueLabel('2026-12-03', TODAY)).toBe('Tomorrow');
    expect(formatDueLabel('2026-12-05', TODAY)).toBe('Dec 5');
    expect(formatDueLabel('2026-11-30', TODAY)).toBe('Nov 30');
  });

  it('includes the year only when it differs from the current year', () => {
    expect(formatDueLabel('2027-01-05', TODAY)).toBe('Jan 5, 2027');
    expect(formatDueLabel('2025-12-05', TODAY)).toBe('Dec 5, 2025');
    expect(formatShortDate('2026-12-05', TODAY)).toBe('Dec 5');
  });

  it('does not depend on the machine time zone', () => {
    const cases = [
      ['2026-12-01', false],
      ['2026-12-02', false],
      ['2026-12-05', false],
      ['2027-01-05', true],
      ['2028-02-29', false],
      [null, false],
    ] as const;

    const snapshot = () =>
      cases.map(([dueDate, isCompleted]) => ({
        status: getDueStatus(dueDate, isCompleted, TODAY),
        label: dueDate ? formatDueLabel(dueDate, TODAY) : '',
        shortDate: dueDate ? formatShortDate(dueDate, TODAY) : '',
      }));

    vi.stubEnv('TZ', 'UTC');
    const utcResults = snapshot();
    vi.stubEnv('TZ', 'America/Los_Angeles');
    const utcMinusEightResults = snapshot();
    vi.stubEnv('TZ', 'Asia/Kolkata');
    const utcPlusFiveResults = snapshot();

    expect(utcMinusEightResults).toEqual(utcResults);
    expect(utcPlusFiveResults).toEqual(utcResults);
  });
});
