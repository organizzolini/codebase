import type { DateRange } from "./filtering.types";
import type { QuerySqlOperator } from "@codebase/persistence";

// 🔐 Private Constants

// 🔑 Public Constants

/** Fields derived from an event's columns, not attributes. */
export const CALENDAR_FIELDS = {
  date: "date",
  duration: "duration",
  hour: "hour",
  text: "text",
  weekday: "weekday",
} as const;

/** Prefix of an end-edge time field or key. */
export const END_TIME_PREFIX = "end-";

/** Milliseconds in a day, for stepping through local days in UTC. */
export const TIME_MILLISECONDS_PER_DAY = 86_400_000;

/** Days in a week, the span of a week key. */
export const TIME_DAYS_PER_WEEK = 7;

/** The years a decade and a century cover. */
export const YEARS_PER_PERIOD = { century: 100, decade: 10 } as const;

/** The periods that cover days, each key bounding a range of them. */
export const DATE_PERIODS = [
  "century",
  "day",
  "decade",
  "month",
  "week",
  "year",
] as const;

/** Canonical ids of start and end time periods. */
export const TIME_PERIOD_IDS = [
  "day",
  "week",
  "month",
  "year",
  "decade",
  "century",
  "weekday",
  "hour",
  "end-day",
  "end-week",
  "end-month",
  "end-year",
  "end-decade",
  "end-century",
  "end-weekday",
  "end-hour",
] as const;

/** The bounds of the hour of the day. */
export const HOURS = { maximum: 23, minimum: 0 } as const;

/** The bounds of the day of the week, numbered from Sunday. */
export const WEEKDAYS = { maximum: 6, minimum: 0 } as const;

/** A day as a filter writes it, `YYYY-MM-DD`. */
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/u;

/** A value an `is` compares as a number rather than an attribute's key. */
export const NUMBER_PATTERN = /^-?\d+(?:\.\d+)?$/u;

/** The first and last day an open end of a date range reaches. */
export const OPEN_DAYS: DateRange = ["0001-01-01", "9999-12-31"];

/** Each comparison with one number, as SQL and over an attribute's number. */
export const COMPARISONS: Partial<
  Record<
    QuerySqlOperator,
    { sql: string; test: (value: number, operand: number) => boolean }
  >
> = {
  "at-least": { sql: ">=", test: (value, operand) => value >= operand },
  "at-most": { sql: "<=", test: (value, operand) => value <= operand },
  "greater-than": { sql: ">", test: (value, operand) => value > operand },
  "less-than": { sql: "<", test: (value, operand) => value < operand },
};

/** An event's whole minutes; none with an open edge, whose epoch is null. */
export const toMinutesSql = (alias: string): string =>
  `floor((extract(epoch from ${alias}."end") - extract(epoch from ${alias}.start)) / 60)`;

/** An event's duration to compare: its minutes, infinite with an open edge. */
export const toDurationSql = (alias: string): string =>
  `coalesce(${toMinutesSql(alias)}, 'infinity'::double precision)`;

/** The duration of an event `e`. */
export const DURATION_SQL = toDurationSql("e");

/** The hour an event ends in, in its own zone; none for an open end. */
export const END_HOUR_SQL = `extract(hour from timezone(e.timezone, e."end"))`;

/**
 * The events of `alias` touching the days, which the file statistics prune by.
 * The days are checked calendar days, so they are written in.
 */
export const toOverlapSql = (alias: string, [first, last]: DateRange): string =>
  `${alias}.end_local_day >= cast('${first}' as date) and ${alias}.start_local_day <= cast('${last}' as date)`;

/**
 * The `where` keeping links `l` to the starts of the events `window`, over `b`,
 * holds, so other years' files are skipped; nothing without one.
 */
export const toLinkWindowSql = (window?: string): string =>
  window === undefined
    ? ""
    : ` where l.start >= (select min(b.start) from calendar_events b where ${window}) and l.start <= (select max(b.start) from calendar_events b where ${window})`;

/** The attribute links of `links`, each attribute under every one above it. */
export const toAttributeLinksSql = (
  window?: string,
  links = "calendar_event_attributes",
): string =>
  `(select l.calendar_event_id, t.ancestor_id as attribute_id from ${links} l join attribute_trees t on t.descendant_id = l.attribute_id${toLinkWindowSql(window)})`;
