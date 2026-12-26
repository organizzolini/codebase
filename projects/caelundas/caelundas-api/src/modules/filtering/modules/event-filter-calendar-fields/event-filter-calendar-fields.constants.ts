import { NUMBER_OPERATORS } from "../../event-filter-rule.entities";

// 🔐 Private Constants

// 🔑 Public Constants

/** Prefix of attribute field ids; a path alone names its root. */
export const ATTRIBUTE_FIELD_PREFIX = "attribute:";

/** Ids of fields derived from an event's columns, not attributes. */
export const CALENDAR_FIELD_IDS = {
  date: "date",
  durationMinutes: "duration-minutes",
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
 * The bounds of the hour of the day.
 */
export const HOURS = { maximum: 23, minimum: 0 } as const;

/**
 * The bounds of the day of the week, numbered from Sunday.
 */
export const WEEKDAYS = { maximum: 6, minimum: 0 } as const;
