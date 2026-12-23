/** All arithmetic is on `YYYY-MM-DD` strings in UTC, so daylight saving cannot shift a day. */
export const DATE_PRESETS = ["7d", "30d", "90d", "thisWeek", "thisMonth", "lastMonth", "4m", "6m", "thisYear"] as const;

export type DatePreset = (typeof DATE_PRESETS)[number];

export interface DateRange {
  from?: string;
  to?: string;
}

const toIso = (date: Date) => date.toISOString().slice(0, 10);

function utcDate(year: number, monthIndex: number, day: number): string {
  return toIso(new Date(Date.UTC(year, monthIndex, day)));
}

/** The day after the same date `months` earlier, clamped to that month's length. */
function monthsBack(today: string, months: number): string {
  const [year, month, day] = today.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, month - months, 0)).getUTCDate();
  return utcDate(year, month - 1 - months, Math.min(day, lastDay) + 1);
}

function daysBack(today: string, days: number): string {
  const [year, month, day] = today.split("-").map(Number);
  return utcDate(year, month - 1, day - days);
}

/**
 * Turns a quick preset into concrete dates.
 *
 * @param preset - Relative period; weeks start on Monday.
 * @param today - The current date as `YYYY-MM-DD`.
 */
export function resolveDatePreset(preset: DatePreset, today: string): Required<DateRange> {
  const [year, month] = today.split("-").map(Number);
  const daysSinceMonday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;

  const ranges: Record<DatePreset, Required<DateRange>> = {
    "7d": { from: daysBack(today, 6), to: today },
    "30d": { from: daysBack(today, 29), to: today },
    "90d": { from: daysBack(today, 89), to: today },
    thisWeek: { from: daysBack(today, daysSinceMonday), to: today },
    thisMonth: { from: utcDate(year, month - 1, 1), to: today },
    lastMonth: { from: utcDate(year, month - 2, 1), to: utcDate(year, month - 1, 0) },
    "4m": { from: monthsBack(today, 4), to: today },
    "6m": { from: monthsBack(today, 6), to: today },
    thisYear: { from: utcDate(year, 0, 1), to: today },
  };
  return ranges[preset];
}

/** The preset that produces exactly this range today, if any. */
export function findDatePreset({ from, to }: DateRange, today: string): DatePreset | undefined {
  return DATE_PRESETS.find((preset) => {
    const range = resolveDatePreset(preset, today);
    return range.from === from && range.to === to;
  });
}
