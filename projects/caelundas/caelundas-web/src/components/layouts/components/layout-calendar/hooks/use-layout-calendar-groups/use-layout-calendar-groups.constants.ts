import { formatCalendarDay } from "../../../../../calendar-page/components/index-calendar/hooks/use-event-format/calendar-format.utilities";
import { WEEKDAY_LABELS } from "../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.constants";
import { DERIVED_GROUPS } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.constants";

import type { DerivedPeriodId } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";

// 🔐 Private Constants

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
  week: (key) => `Week of ${formatCalendarDay(key).replace(/^\w+, /u, "")}`,
  weekday: (key) => WEEKDAY_LABELS[Number(key)] ?? key,
  year: (key) => key,
};

// 🔑 Public Constants
/**
 * Each derived field's key format, the end's as the start's.
 */
export const KEY_FORMATS_BY_FIELD = new Map<string, (key: string) => string>(
  DERIVED_GROUPS.map((group) => [group.id, DERIVED_KEY_FORMATS[group.period]]),
);

/** Compares text counting digits as numbers: "Harmonic 2" precedes "Harmonic 10". */
export const NATURAL_COLLATOR = new Intl.Collator("en-US", { numeric: true });

export const PATH_SEPARATOR = " / ";

/**
 * Where events with no value at a level sort: last.
 */
export const NO_GROUP_RANK = "￿";

/**
 * What a sort's direction multiplies a comparison by.
 */
export const SORT_SIGNS = { ASC: 1, DESC: -1 } as const;
