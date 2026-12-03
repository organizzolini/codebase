import { formatCalendarDay } from "../../../../../../calendar-display/events-calendar/components/calendar-format/calendar-format.utilities";
import { WEEKDAY_LABELS } from "../../../../../calendar-filters/components/event-filter-model/event-filters.constants";
import { DERIVED_GROUPS } from "../../event-groups.constants";

import type { DerivedPeriodId } from "../../event-groups.types";

// 🔏 Private Constants

const HOURS_PER_HALF_DAY = 12;

/**
 * How each derived field writes its keys for a heading.
 */
const DERIVED_KEY_FORMATS: Readonly<
  Record<DerivedPeriodId, (key: string) => string>
> = {
  day: formatCalendarDay,
  hour: (key) => {
    const hour = Number(key);
    const twelveHour = hour % HOURS_PER_HALF_DAY || HOURS_PER_HALF_DAY;

    return `${String(twelveHour)} ${hour < HOURS_PER_HALF_DAY ? "AM" : "PM"}`;
  },
  month: (key) =>
    new Date(`${key}-15T12:00:00.000Z`).toLocaleDateString("en-US", {
      month: "long",
      timeZone: "UTC",
      year: "numeric",
    }),
  quarter: (key) => {
    const [year = "", quarter = ""] = key.split("-");

    return `${quarter} ${year}`;
  },
  week: (key) => `Week of ${formatCalendarDay(key).replace(/^\w+, /u, "")}`,
  weekday: (key) => WEEKDAY_LABELS[Number(key)] ?? key,
  year: (key) => key,
};

// 🌎 Public Constants

/**
 * Each derived field's key format, the end's as the start's.
 */
export const KEY_FORMATS_BY_FIELD = new Map<string, (key: string) => string>(
  DERIVED_GROUPS.map((group) => [group.id, DERIVED_KEY_FORMATS[group.period]]),
);
