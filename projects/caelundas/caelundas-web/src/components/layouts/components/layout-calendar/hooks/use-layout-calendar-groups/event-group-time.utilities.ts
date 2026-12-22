import {
  OPEN_END,
  OPEN_START,
} from "../../../../../calendar-frame/events-api.constants";
import { WEEKDAY_LABELS } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import {
  DAYS_PER_WEEK,
  DURATION_BUCKETS,
  HOURS_PER_HALF_DAY,
  LOCAL_DAY_FORMATS,
  LOCAL_HOUR_FORMATS,
  MILLISECONDS_PER_DAY,
  TIME_KEY_VALUE_PATTERNS,
  TIME_PERIOD_IDS,
} from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.constants";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";

// 🌎 Public Functions

/**
 * Writes a canonical derived time key as its heading, such as "March 2026" or "3 PM"; other keys as they are.
 */
export function formatTimeKey(key: string): string {
  const owner = ownerOfTimeKey(key);

  if (owner === undefined) {
    return key;
  }

  const period = owner.replace(/^(during|end)_/u, "");
  const raw = key.slice(owner.length + 1);
  const formatters: Readonly<Record<string, (value: string) => string>> = {
    day: formatDayHeading,
    duration: (value) => value,
    hour: formatHourHeading,
    month: formatMonthHeading,
    week: formatWeekHeading,
    weekday: (value) => WEEKDAY_LABELS[Number(value)] ?? key,
    year: (value) => value,
  };

  return formatters[period]?.(raw) ?? key;
}

/**
 * Matches a canonical time period or specific time key against one event; an open edge or length has none.
 */
export function matchTimeEntry(
  event: CalendarEventRecord,
  owner: string,
  normalized: string,
): string[] {
  const readers: Readonly<
    Record<string, (record: CalendarEventRecord) => string[]>
  > = {
    day: readStartDayKey,
    duration: readDurationKey,
    during_day: readCoveredDays,
    during_month: readCoveredMonths,
    during_week: readCoveredWeeks,
    during_year: readCoveredYears,
    end_day: readEndDayKey,
    end_hour: readEndHourKey,
    end_month: readEndMonthKey,
    end_week: readEndWeekKey,
    end_weekday: readEndWeekdayKey,
    end_year: readEndYearKey,
    hour: readStartHourKey,
    month: readStartMonthKey,
    week: readStartWeekKey,
    weekday: readStartWeekdayKey,
    year: readStartYearKey,
  };
  const derived = readers[owner]?.(event) ?? [];

  return owner === normalized
    ? derived
    : derived.includes(normalized)
      ? [normalized]
      : [];
}

/**
 * The canonical time-period id that owns a specific time key with a valid value format, or undefined.
 */
export function ownerOfTimeKey(key: string): string | undefined {
  let best: string | undefined;

  for (const id of TIME_PERIOD_IDS) {
    if (
      key.startsWith(`${id}_`) &&
      (best === undefined || id.length > best.length)
    ) {
      best = id;
    }
  }

  if (best === undefined) {
    return undefined;
  }

  const period = best.replace(/^(during|end)_/u, "");
  const raw = key.slice(best.length + 1);

  return TIME_KEY_VALUE_PATTERNS[period]?.test(raw) === true ? best : undefined;
}

// 🔏 Private Functions

/**
 * Formats a `YYYY_MM_DD` day value as a full US weekday-and-date heading.
 */
function formatDayHeading(raw: string): string {
  return new Date(
    `${raw.replaceAll("_", "-")}T12:00:00.000Z`,
  ).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    weekday: "long",
    year: "numeric",
  });
}

/**
 * Formats a two-digit `00..23` hour value as a twelve-hour clock heading.
 */
function formatHourHeading(raw: string): string {
  const hour = Number(raw);
  const twelve = hour % HOURS_PER_HALF_DAY || HOURS_PER_HALF_DAY;

  return `${String(twelve)} ${hour < HOURS_PER_HALF_DAY ? "AM" : "PM"}`;
}

/**
 * Formats a `YYYY_MM` month value as a month-and-year heading.
 */
function formatMonthHeading(raw: string): string {
  return new Date(
    `${raw.replace("_", "-")}-15T12:00:00.000Z`,
  ).toLocaleDateString("en-US", {
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  });
}

/**
 * Formats a `YYYY_MM_DD` week-start value as a "Week of …" heading.
 */
function formatWeekHeading(raw: string): string {
  return `Week of ${new Date(
    `${raw.replaceAll("_", "-")}T12:00:00.000Z`,
  ).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  })}`;
}

/**
 * Formats an instant as `YYYY-MM-DD` in `timezone`, caching formatters per zone.
 */
function readCachedDay(instant: Date, timezone: string): string {
  const format =
    LOCAL_DAY_FORMATS.get(timezone) ??
    new Intl.DateTimeFormat("en-CA", {
      day: "2-digit",
      month: "2-digit",
      timeZone: timezone,
      year: "numeric",
    });

  LOCAL_DAY_FORMATS.set(timezone, format);

  return format.format(instant);
}

/**
 * Formats an instant's local hour `0..23` in `timezone`, caching formatters per zone.
 */
function readCachedHour(instant: Date, timezone: string): number {
  const format =
    LOCAL_HOUR_FORMATS.get(timezone) ??
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: timezone,
    });

  LOCAL_HOUR_FORMATS.set(timezone, format);

  return Number(format.format(instant));
}

/**
 * Lists every `during_day_*` key an event covers.
 */
function readCoveredDays(event: CalendarEventRecord): string[] {
  const first =
    event.startLocalDay ??
    readCachedDay(event.start ?? OPEN_START, event.timezone);
  const last = readCachedDay(event.end ?? OPEN_END, event.timezone);
  const keys: string[] = [];

  for (
    let current = first;
    first <= last && current <= last;
    current = new Date(
      Date.parse(`${current}T00:00:00Z`) + MILLISECONDS_PER_DAY,
    )
      .toISOString()
      .slice(0, 10)
  ) {
    keys.push(`during_day_${current.replaceAll("-", "_")}`);
  }

  return keys;
}

/**
 * Lists every `during_month_*` key an event covers.
 */
function readCoveredMonths(event: CalendarEventRecord): string[] {
  const first =
    event.startLocalDay ??
    readCachedDay(event.start ?? OPEN_START, event.timezone);
  const last = readCachedDay(event.end ?? OPEN_END, event.timezone);
  const keys: string[] = [];

  for (
    let current = `${first.slice(0, 7)}-01`;
    first <= last && current <= last;
    current = new Date(
      Date.UTC(Number(current.slice(0, 4)), Number(current.slice(5, 7)), 1),
    )
      .toISOString()
      .slice(0, 10)
  ) {
    keys.push(`during_month_${current.slice(0, 4)}_${current.slice(5, 7)}`);
  }

  return keys;
}

/**
 * Lists every `during_week_*` key an event covers.
 */
function readCoveredWeeks(event: CalendarEventRecord): string[] {
  const first =
    event.startLocalDay ??
    readCachedDay(event.start ?? OPEN_START, event.timezone);
  const last = readCachedDay(event.end ?? OPEN_END, event.timezone);
  const startInstant = Date.parse(`${first}T00:00:00Z`);
  const firstSunday = new Date(
    startInstant - new Date(startInstant).getUTCDay() * MILLISECONDS_PER_DAY,
  )
    .toISOString()
    .slice(0, 10);
  const keys: string[] = [];

  for (
    let current = firstSunday;
    first <= last && current <= last;
    current = new Date(
      Date.parse(`${current}T00:00:00Z`) + DAYS_PER_WEEK * MILLISECONDS_PER_DAY,
    )
      .toISOString()
      .slice(0, 10)
  ) {
    keys.push(`during_week_${current.replaceAll("-", "_")}`);
  }

  return keys;
}

/**
 * Lists every `during_year_*` key an event covers.
 */
function readCoveredYears(event: CalendarEventRecord): string[] {
  const first =
    event.startLocalDay ??
    readCachedDay(event.start ?? OPEN_START, event.timezone);
  const last = readCachedDay(event.end ?? OPEN_END, event.timezone);
  const keys: string[] = [];

  for (
    let current = `${first.slice(0, 4)}-01-01`;
    first <= last && current <= last;
    current = new Date(Date.UTC(Number(current.slice(0, 4)) + 1, 0, 1))
      .toISOString()
      .slice(0, 10)
  ) {
    keys.push(`during_year_${current.slice(0, 4)}`);
  }

  return keys;
}

/**
 * Classifies one event into its canonical `duration_*` bucket key.
 */
function readDurationKey(event: CalendarEventRecord): string[] {
  if (event.durationMinutes === null) {
    return [];
  }

  for (const bucket of DURATION_BUCKETS) {
    if (
      event.durationMinutes >= bucket.minimum &&
      event.durationMinutes <= bucket.maximum
    ) {
      return [`duration_${bucket.value}`];
    }
  }

  return [];
}

/**
 * Reads an event's `end_day_*` key.
 */
function readEndDayKey(event: CalendarEventRecord): string[] {
  if (event.end === null) {
    return [];
  }

  return [
    `end_day_${readCachedDay(event.end, event.timezone).replaceAll("-", "_")}`,
  ];
}

/**
 * Reads an event's `end_hour_*` key.
 */
function readEndHourKey(event: CalendarEventRecord): string[] {
  if (event.end === null) {
    return [];
  }

  return [
    `end_hour_${String(readCachedHour(event.end, event.timezone)).padStart(2, "0")}`,
  ];
}

/**
 * Reads an event's `end_month_*` key.
 */
function readEndMonthKey(event: CalendarEventRecord): string[] {
  if (event.end === null) {
    return [];
  }

  return [
    `end_month_${readCachedDay(event.end, event.timezone).slice(0, 7).replace("-", "_")}`,
  ];
}

/**
 * Reads an event's `end_weekday_*` key.
 */
function readEndWeekdayKey(event: CalendarEventRecord): string[] {
  if (event.end === null) {
    return [];
  }

  const day = readCachedDay(event.end, event.timezone);

  return [`end_weekday_${String(new Date(`${day}T00:00:00Z`).getUTCDay())}`];
}

/**
 * Reads an event's `end_week_*` key.
 */
function readEndWeekKey(event: CalendarEventRecord): string[] {
  if (event.end === null) {
    return [];
  }

  const day = readCachedDay(event.end, event.timezone);
  const instant = Date.parse(`${day}T00:00:00Z`);
  const sunday = new Date(
    instant - new Date(instant).getUTCDay() * MILLISECONDS_PER_DAY,
  )
    .toISOString()
    .slice(0, 10);

  return [`end_week_${sunday.replaceAll("-", "_")}`];
}

/**
 * Reads an event's `end_year_*` key.
 */
function readEndYearKey(event: CalendarEventRecord): string[] {
  if (event.end === null) {
    return [];
  }

  return [`end_year_${readCachedDay(event.end, event.timezone).slice(0, 4)}`];
}

/**
 * Reads an event's `day_*` key.
 */
function readStartDayKey(event: CalendarEventRecord): string[] {
  if (event.start === null) {
    return [];
  }

  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`day_${day.replaceAll("-", "_")}`];
}

/**
 * Reads an event's `hour_*` key.
 */
function readStartHourKey(event: CalendarEventRecord): string[] {
  if (event.start === null) {
    return [];
  }

  const hour =
    event.startLocalHour ?? readCachedHour(event.start, event.timezone);

  return [`hour_${String(hour).padStart(2, "0")}`];
}

/**
 * Reads an event's `month_*` key.
 */
function readStartMonthKey(event: CalendarEventRecord): string[] {
  if (event.start === null) {
    return [];
  }

  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`month_${day.slice(0, 7).replace("-", "_")}`];
}

/**
 * Reads an event's `weekday_*` key.
 */
function readStartWeekdayKey(event: CalendarEventRecord): string[] {
  if (event.start === null) {
    return [];
  }

  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`weekday_${String(new Date(`${day}T00:00:00Z`).getUTCDay())}`];
}

/**
 * Reads an event's `week_*` key.
 */
function readStartWeekKey(event: CalendarEventRecord): string[] {
  if (event.start === null) {
    return [];
  }

  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);
  const instant = Date.parse(`${day}T00:00:00Z`);
  const sunday = new Date(
    instant - new Date(instant).getUTCDay() * MILLISECONDS_PER_DAY,
  )
    .toISOString()
    .slice(0, 10);

  return [`week_${sunday.replaceAll("-", "_")}`];
}

/**
 * Reads an event's `year_*` key.
 */
function readStartYearKey(event: CalendarEventRecord): string[] {
  if (event.start === null) {
    return [];
  }

  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`year_${day.slice(0, 4)}`];
}
