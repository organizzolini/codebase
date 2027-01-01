import { OPEN_EDGE_LABEL } from "../../../../../calendar-frame/events-api.constants";

import type { DurationUnit } from "./calendar-format.types";

// 🔐 Private Constants

// 🔑 Public Constants

export const MINUTE_MILLISECONDS = 60_000;

export const MINUTES_PER_HOUR = 60;

export const MINUTES_PER_DAY = 1440;

/** Minutes in a 365-day year; a longer range names its years. */
export const MINUTES_PER_YEAR = 525_600;

/** The most months named, since twelve read as a year. */
export const MAXIMUM_MONTHS = 11;

/** The units a duration is spelled in, longest first. */
export const DURATION_UNITS: readonly {
  maximum?: number;
  minutes: number;
  unit: DurationUnit;
}[] = [
  { minutes: MINUTES_PER_YEAR * 100, unit: "century" },
  { minutes: MINUTES_PER_YEAR * 10, unit: "decade" },
  { minutes: MINUTES_PER_YEAR, unit: "year" },
  { maximum: MAXIMUM_MONTHS, minutes: MINUTES_PER_DAY * 30, unit: "month" },
  { minutes: MINUTES_PER_DAY, unit: "day" },
  { minutes: MINUTES_PER_HOUR, unit: "hour" },
  { minutes: 1, unit: "minute" },
];

/** The lengths with a name: an instant's and an open event's. */
export const NAMED_DURATIONS: ReadonlyMap<number, string> = new Map([
  [0, "Instant"],
  [Infinity, OPEN_EDGE_LABEL],
]);

/** Groups a count's thousands, as in "2,678 days". */
export const COUNT_FORMAT = new Intl.NumberFormat("en-US");
