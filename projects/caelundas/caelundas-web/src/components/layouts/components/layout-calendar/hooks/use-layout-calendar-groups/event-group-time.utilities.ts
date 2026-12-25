import { OPEN_EDGE_TIMES } from "../../../../../calendar-frame/events-api.constants";
import {
  HOURS_PER_HALF_DAY,
  LOCAL_DAY_FORMATS,
  LOCAL_HOUR_FORMATS,
  MILLISECONDS_PER_DAY,
  TIME_KEY_VALUE_PATTERNS,
  TIME_PERIOD_IDS,
} from "../../../../../query-bar/hooks/use-group-query/event-groups.constants";
import { WEEKDAY_LABELS } from "../../../../../query-bar/query-string.constants";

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

  const period = owner.replace(/^end_/u, "");
  const raw = key.slice(owner.length + 1);
  const formatters: Readonly<Record<string, (value: string) => string>> = {
    century: (value) => `${value}s`,
    day: formatDayHeading,
    decade: (value) => `${value}s`,
    hour: formatHourHeading,
    month: formatMonthHeading,
    week: formatWeekHeading,
    weekday: (value) => WEEKDAY_LABELS[Number(value)] ?? key,
    year: (value) => value,
  };

  return formatters[period]?.(raw) ?? key;
}

/**
 * Matches a canonical time period or specific time key against one event; an open edge is in no period.
 */
export function matchTimeEntry(
  event: CalendarEventRecord,
  owner: string,
  normalized: string,
): string[] {
  const edge = owner.startsWith("end_") ? event.end : event.start;

  if (OPEN_EDGE_TIMES.has(edge.getTime())) {
    return [];
  }

  const readers: Readonly<
    Record<string, (record: CalendarEventRecord) => string[]>
  > = {
    century: readStartCenturyKey,
    day: readStartDayKey,
    decade: readStartDecadeKey,
    end_century: readEndCenturyKey,
    end_day: readEndDayKey,
    end_decade: readEndDecadeKey,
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

  const period = best.replace(/^end_/u, "");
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
 * Reads an event's `end_century_*` key.
 */
function readEndCenturyKey(event: CalendarEventRecord): string[] {
  return [
    `end_century_${readCachedDay(event.end, event.timezone).slice(0, 2)}00`,
  ];
}

/**
 * Reads an event's `end_day_*` key.
 */
function readEndDayKey(event: CalendarEventRecord): string[] {
  return [
    `end_day_${readCachedDay(event.end, event.timezone).replaceAll("-", "_")}`,
  ];
}

/**
 * Reads an event's `end_decade_*` key.
 */
function readEndDecadeKey(event: CalendarEventRecord): string[] {
  return [
    `end_decade_${readCachedDay(event.end, event.timezone).slice(0, 3)}0`,
  ];
}

/**
 * Reads an event's `end_hour_*` key.
 */
function readEndHourKey(event: CalendarEventRecord): string[] {
  return [
    `end_hour_${String(readCachedHour(event.end, event.timezone)).padStart(2, "0")}`,
  ];
}

/**
 * Reads an event's `end_month_*` key.
 */
function readEndMonthKey(event: CalendarEventRecord): string[] {
  return [
    `end_month_${readCachedDay(event.end, event.timezone).slice(0, 7).replace("-", "_")}`,
  ];
}

/**
 * Reads an event's `end_weekday_*` key.
 */
function readEndWeekdayKey(event: CalendarEventRecord): string[] {
  const day = readCachedDay(event.end, event.timezone);

  return [`end_weekday_${String(new Date(`${day}T00:00:00Z`).getUTCDay())}`];
}

/**
 * Reads an event's `end_week_*` key.
 */
function readEndWeekKey(event: CalendarEventRecord): string[] {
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
  return [`end_year_${readCachedDay(event.end, event.timezone).slice(0, 4)}`];
}

/**
 * Reads an event's `century_*` key.
 */
function readStartCenturyKey(event: CalendarEventRecord): string[] {
  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`century_${day.slice(0, 2)}00`];
}

/**
 * Reads an event's `day_*` key.
 */
function readStartDayKey(event: CalendarEventRecord): string[] {
  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`day_${day.replaceAll("-", "_")}`];
}

/**
 * Reads an event's `decade_*` key.
 */
function readStartDecadeKey(event: CalendarEventRecord): string[] {
  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`decade_${day.slice(0, 3)}0`];
}

/**
 * Reads an event's `hour_*` key.
 */
function readStartHourKey(event: CalendarEventRecord): string[] {
  const hour =
    event.startLocalHour ?? readCachedHour(event.start, event.timezone);

  return [`hour_${String(hour).padStart(2, "0")}`];
}

/**
 * Reads an event's `month_*` key.
 */
function readStartMonthKey(event: CalendarEventRecord): string[] {
  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`month_${day.slice(0, 7).replace("-", "_")}`];
}

/**
 * Reads an event's `weekday_*` key.
 */
function readStartWeekdayKey(event: CalendarEventRecord): string[] {
  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`weekday_${String(new Date(`${day}T00:00:00Z`).getUTCDay())}`];
}

/**
 * Reads an event's `week_*` key.
 */
function readStartWeekKey(event: CalendarEventRecord): string[] {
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
  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`year_${day.slice(0, 4)}`];
}
