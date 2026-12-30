import { OPEN_EDGE_TIMES } from "../../../../../../../calendar-frame/events-api.constants";
import {
  LOCAL_DAY_FORMATS,
  LOCAL_HOUR_FORMATS,
  MILLISECONDS_PER_DAY,
  PERIODS_BY_SLUG,
  TIME_KEY_VALUE_PATTERNS,
} from "../../../../../../../query-bar/hooks/use-group-query/event-groups.constants";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { AttributeIndex } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { UseEventGroupKeysResult } from "./use-event-group-keys.types";

// 🧩 Hook

/**
 * Computes the keys an event is grouped by: its attributes and derived times.
 */
export function useEventGroupKeys(): UseEventGroupKeysResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { ownerOfTimeKey, readGroupKeys };
}

// 🔏 Private Functions

/** Every attribute key an event carries, and the field of each value. */
function closeEventAttributes(
  event: CalendarEventRecord,
  attributes: AttributeIndex,
): Set<string> {
  const closed = new Set<string>();

  for (const attribute of event.attributes) {
    closed.add(attribute.id);

    const field = attributes.fieldByValue.get(attribute.id);

    if (field !== undefined) {
      closed.add(field);
    }
  }

  return closed;
}

/**
 * The key of an event in a date group; an open edge is in no period.
 */
function matchTimeEntry(event: CalendarEventRecord, period: string): string[] {
  const edge = period.startsWith("end-") ? event.end : event.start;

  if (OPEN_EDGE_TIMES.has(edge.getTime())) {
    return [];
  }

  const readers: Readonly<
    Record<string, (record: CalendarEventRecord) => string[]>
  > = {
    century: readStartCenturyKey,
    day: readStartDayKey,
    decade: readStartDecadeKey,
    "end-century": readEndCenturyKey,
    "end-day": readEndDayKey,
    "end-decade": readEndDecadeKey,
    "end-hour": readEndHourKey,
    "end-month": readEndMonthKey,
    "end-week": readEndWeekKey,
    "end-weekday": readEndWeekdayKey,
    "end-year": readEndYearKey,
    hour: readStartHourKey,
    month: readStartMonthKey,
    week: readStartWeekKey,
    weekday: readStartWeekdayKey,
    year: readStartYearKey,
  };
  return readers[period]?.(event) ?? [];
}

/**
 * The date group that owns a specific time key with a valid value format, or undefined.
 */
function ownerOfTimeKey(key: string): string | undefined {
  const [, owner, period = "", value = ""] =
    /^((?:end-)?([a-z]+))-(\d[\d-]*)$/u.exec(key) ?? [];

  return TIME_KEY_VALUE_PATTERNS[period]?.test(value) === true
    ? owner
    : undefined;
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

/** The values of a field that an event carries, in rank order. */
function readChildrenKeys(
  event: CalendarEventRecord,
  parentKey: string,
  attributes: AttributeIndex,
): string[] {
  const node = attributes.nodes.get(parentKey);

  if (node === undefined || node.children.length === 0) {
    return [];
  }

  const eventAttributes = closeEventAttributes(event, attributes);
  const matched: string[] = [];

  for (const child of node.children) {
    if (eventAttributes.has(child)) {
      matched.push(child);
    }
  }

  return matched;
}

/**
 * Reads an event's `end-century-*` key.
 */
function readEndCenturyKey(event: CalendarEventRecord): string[] {
  return [
    `end-century-${readCachedDay(event.end, event.timezone).slice(0, 2)}00`,
  ];
}

/**
 * Reads an event's `end-day-*` key.
 */
function readEndDayKey(event: CalendarEventRecord): string[] {
  return [`end-day-${readCachedDay(event.end, event.timezone)}`];
}

/**
 * Reads an event's `end-decade-*` key.
 */
function readEndDecadeKey(event: CalendarEventRecord): string[] {
  return [
    `end-decade-${readCachedDay(event.end, event.timezone).slice(0, 3)}0`,
  ];
}

/**
 * Reads an event's `end-hour-*` key.
 */
function readEndHourKey(event: CalendarEventRecord): string[] {
  return [
    `end-hour-${String(readCachedHour(event.end, event.timezone)).padStart(2, "0")}`,
  ];
}

/**
 * Reads an event's `end-month-*` key.
 */
function readEndMonthKey(event: CalendarEventRecord): string[] {
  return [`end-month-${readCachedDay(event.end, event.timezone).slice(0, 7)}`];
}

/**
 * Reads an event's `end-weekday-*` key.
 */
function readEndWeekdayKey(event: CalendarEventRecord): string[] {
  const day = readCachedDay(event.end, event.timezone);

  return [`end-weekday-${String(new Date(`${day}T00:00:00Z`).getUTCDay())}`];
}

/**
 * Reads an event's `end-week-*` key.
 */
function readEndWeekKey(event: CalendarEventRecord): string[] {
  const day = readCachedDay(event.end, event.timezone);
  const instant = Date.parse(`${day}T00:00:00Z`);
  const sunday = new Date(
    instant - new Date(instant).getUTCDay() * MILLISECONDS_PER_DAY,
  )
    .toISOString()
    .slice(0, 10);

  return [`end-week-${sunday}`];
}

/**
 * Reads an event's `end-year-*` key.
 */
function readEndYearKey(event: CalendarEventRecord): string[] {
  return [`end-year-${readCachedDay(event.end, event.timezone).slice(0, 4)}`];
}

/** Computes an event's group keys at a single normalized grouping facet. */
function readGroupKeys(
  event: CalendarEventRecord,
  facet: string,
  attributes: AttributeIndex,
): string[] {
  return !attributes.nodes.has(facet) && PERIODS_BY_SLUG.has(facet)
    ? matchTimeEntry(event, facet)
    : readSingleAttributeKey(event, facet, attributes);
}

/** Resolves a single attribute entry: a field's values, else the value itself. */
function readSingleAttributeKey(
  event: CalendarEventRecord,
  entry: string,
  attributes: AttributeIndex,
): string[] {
  const node = attributes.nodes.get(entry);

  if (node !== undefined && node.children.length > 0) {
    return readChildrenKeys(event, entry, attributes);
  }

  return closeEventAttributes(event, attributes).has(entry) ? [entry] : [];
}

/**
 * Reads an event's `century_*` key.
 */
function readStartCenturyKey(event: CalendarEventRecord): string[] {
  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`century-${day.slice(0, 2)}00`];
}

/**
 * Reads an event's `day_*` key.
 */
function readStartDayKey(event: CalendarEventRecord): string[] {
  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`day-${day}`];
}

/**
 * Reads an event's `decade_*` key.
 */
function readStartDecadeKey(event: CalendarEventRecord): string[] {
  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`decade-${day.slice(0, 3)}0`];
}

/**
 * Reads an event's `hour_*` key.
 */
function readStartHourKey(event: CalendarEventRecord): string[] {
  const hour =
    event.startLocalHour ?? readCachedHour(event.start, event.timezone);

  return [`hour-${String(hour).padStart(2, "0")}`];
}

/**
 * Reads an event's `month_*` key.
 */
function readStartMonthKey(event: CalendarEventRecord): string[] {
  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`month-${day.slice(0, 7)}`];
}

/**
 * Reads an event's `weekday_*` key.
 */
function readStartWeekdayKey(event: CalendarEventRecord): string[] {
  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`weekday-${String(new Date(`${day}T00:00:00Z`).getUTCDay())}`];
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

  return [`week-${sunday}`];
}

/**
 * Reads an event's `year_*` key.
 */
function readStartYearKey(event: CalendarEventRecord): string[] {
  const day = event.startLocalDay ?? readCachedDay(event.start, event.timezone);

  return [`year-${day.slice(0, 4)}`];
}
