import { isInvertedRange, parseIsoDate, parseOption } from "@/lib/url/search-params";
import { DATE_PRESETS, resolveDatePreset } from "@/utils/date-presets";

export const RANGE_PRESETS = [...DATE_PRESETS, "all"] as const;
export const GRANULARITIES = ["day", "week", "month"] as const;

/** The API defaults `from` to 30 days ago, so "All time" must send an explicit early date. */
const ALL_TIME_START = "2020-01-01";
/** The API rejects longer ranges at daily granularity. */
const MAX_DAILY_RANGE_DAYS = 366;
const MILLISECONDS_PER_DAY = 86_400_000;

export function parseAnalyticsParams(params: URLSearchParams) {
  return {
    range: parseOption(params.get("range"), { allowed: [...RANGE_PRESETS, "custom"], fallback: "30d" }),
    granularity: parseOption(params.get("granularity"), { allowed: GRANULARITIES, fallback: "day" }),
    from: parseIsoDate(params.get("from")),
    to: parseIsoDate(params.get("to")),
  };
}

export type AnalyticsFilters = ReturnType<typeof parseAnalyticsParams>;

interface ResolveOptions {
  today: string;
  timeZone: string;
}

/**
 * Turns the URL filters into the API query.
 *
 * @returns `isReady: false` while a custom range is incomplete or inverted.
 */
export function toAnalyticsQuery(filters: AnalyticsFilters, { today, timeZone }: ResolveOptions) {
  const { range } = filters;
  const { from, to } =
    range === "custom"
      ? filters
      : range === "all"
        ? { from: ALL_TIME_START, to: today }
        : resolveDatePreset(range, today);
  const isReady = Boolean(from && to) && !isInvertedRange(from, to);
  const spanDays = from && to ? (Date.parse(to) - Date.parse(from)) / MILLISECONDS_PER_DAY + 1 : 0;
  const isGranularityAdjusted = filters.granularity === "day" && spanDays > MAX_DAILY_RANGE_DAYS;

  return {
    isReady,
    isGranularityAdjusted,
    params: { from, to, granularity: isGranularityAdjusted ? "week" : filters.granularity, tz: timeZone },
  };
}
