import { OPEN_EDGE_TIMES } from "../../../../../../../calendar-frame/events-api.constants";
import {
  LOCAL_DAY_FORMATS,
  LOCAL_HOUR_FORMATS,
  PERIODS_BY_SLUG,
  TIME_KEY_VALUE_PATTERNS,
} from "../../../../../../../query-bar/hooks/use-group-query/event-groups.constants";

import { DAY_PERIODS } from "./use-event-group-keys.constants";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  AttributeIndex,
  DerivedPeriodId,
} from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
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
function matchTimeEntry(
  event: CalendarEventRecord,
  level: string,
  period: DerivedPeriodId,
): string[] {
  const isEnd = level.startsWith("end-");
  const edge = isEnd ? event.end : event.start;

  if (OPEN_EDGE_TIMES.has(edge.getTime())) {
    return [];
  }

  if (period === "hour") {
    const hour =
      (isEnd ? undefined : event.startLocalHour) ??
      readCachedHour(edge, event.timezone);

    return [`${level}-${String(hour).padStart(2, "0")}`];
  }

  const day =
    (isEnd ? undefined : event.startLocalDay) ??
    readCachedDay(edge, event.timezone);

  return [`${level}-${DAY_PERIODS[period](day)}`];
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

/** Computes an event's group keys at a single normalized grouping level. */
function readGroupKeys(
  event: CalendarEventRecord,
  level: string,
  attributes: AttributeIndex,
): string[] {
  const period = attributes.nodes.has(level)
    ? undefined
    : PERIODS_BY_SLUG.get(level);

  return period === undefined
    ? readSingleAttributeKey(event, level, attributes)
    : matchTimeEntry(event, level, period);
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
