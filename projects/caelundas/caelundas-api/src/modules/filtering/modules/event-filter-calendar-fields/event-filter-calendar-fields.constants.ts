import { NUMBER_OPERATORS } from "../filterable/event-filter-rule.entities";

// 🔐 Private Constants

// 🔑 Public Constants

/** Prefix of tag field ids; a path alone names its root. */
export const TAG_FIELD_PREFIX = "tag:";

/** Ids of fields derived from an event's columns, not tags. */
export const CALENDAR_FIELD_IDS = {
  date: "date",
  duration: "duration",
  durationMinutes: "duration-minutes",
  hour: "hour",
  text: "text",
  weekday: "weekday",
} as const;

/** Prefix of an end-edge time field or key. */
export const END_TIME_PREFIX = "end_";

/** Prefix of a covered-period time field or key. */
export const DURING_TIME_PREFIX = "during_";

/** Legacy hyphenated end-edge prefix accepted alongside `end_`. */
export const LEGACY_END_TIME_PREFIX = "end-";

/** Legacy hyphenated during prefix accepted alongside `during_`. */
export const LEGACY_DURING_TIME_PREFIX = "during-";

/** Milliseconds in a day, for stepping through local days in UTC. */
export const TIME_MILLISECONDS_PER_DAY = 86_400_000;

/** Days in a week, the span of a week key. */
export const TIME_DAYS_PER_WEEK = 7;

/** Canonical ids of start, end, during and duration time periods. */
export const TIME_PERIOD_IDS = [
  "year",
  "month",
  "week",
  "day",
  "weekday",
  "hour",
  "end_year",
  "end_month",
  "end_week",
  "end_day",
  "end_weekday",
  "end_hour",
  "during_year",
  "during_month",
  "during_week",
  "during_day",
  "duration",
] as const;

/** Comparison per numeric operator; neq is equality, then negated. */
export const COMPARISONS: Readonly<
  Record<string, (value: number, operand: number) => boolean>
> = {
  [NUMBER_OPERATORS.EQ]: (value, operand) => value === operand,
  [NUMBER_OPERATORS.GT]: (value, operand) => value > operand,
  [NUMBER_OPERATORS.GTE]: (value, operand) => value >= operand,
  [NUMBER_OPERATORS.LT]: (value, operand) => value < operand,
  [NUMBER_OPERATORS.LTE]: (value, operand) => value <= operand,
  [NUMBER_OPERATORS.NEQ]: (value, operand) => value === operand,
};

/**
 * The duration buckets, each a closed range of whole minutes.
 */
export const DURATION_BUCKETS: readonly {
  maximum: number;
  minimum: number;
  value: string;
}[] = [
  { maximum: 0, minimum: 0, value: "instant" },
  { maximum: 59, minimum: 1, value: "minutes" },
  { maximum: 1439, minimum: 60, value: "hours" },
  { maximum: 10_079, minimum: 1440, value: "days" },
  { maximum: 43_199, minimum: 10_080, value: "weeks" },
  { maximum: Number.MAX_SAFE_INTEGER, minimum: 43_200, value: "months" },
];

/**
 * The bounds of the hour of the day.
 */
export const HOURS = { maximum: 23, minimum: 0 } as const;

/**
 * The bounds of the day of the week, numbered from Sunday.
 */
export const WEEKDAYS = { maximum: 6, minimum: 0 } as const;
