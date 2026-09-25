import type { ActivityDay } from './api';
export function weekSummary(days: ActivityDay[]) {
  return days.reduce(
    (sum, day) => ({
      words: sum.words + day.words,
      tests: sum.tests + day.tests,
      active: sum.active + Number(day.words + day.tests > 0),
    }),
    { words: 0, tests: 0, active: 0 },
  );
}
export function calendarDate(date: string, locale: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(
    new Date(`${date}T12:00:00Z`),
  );
}
