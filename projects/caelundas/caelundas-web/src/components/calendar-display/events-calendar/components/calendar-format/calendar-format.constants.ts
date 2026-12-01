import type { DurationUnit } from "./calendar-format.types";

export const MINUTES_PER_HOUR = 60;

export const MINUTES_PER_DAY = 1440;

/**
 * Minutes in a 365-day year, the span from which a range names its years.
 */
export const MINUTES_PER_YEAR = 525_600;

/**
 * One formatter per unit, naming counts like "1 day".
 */
export const UNIT_FORMATS: Readonly<Record<DurationUnit, Intl.NumberFormat>> = {
  day: new Intl.NumberFormat("en-US", {
    style: "unit",
    unit: "day",
    unitDisplay: "long",
  }),
  hour: new Intl.NumberFormat("en-US", {
    style: "unit",
    unit: "hour",
    unitDisplay: "long",
  }),
  minute: new Intl.NumberFormat("en-US", {
    style: "unit",
    unit: "minute",
    unitDisplay: "long",
  }),
};
