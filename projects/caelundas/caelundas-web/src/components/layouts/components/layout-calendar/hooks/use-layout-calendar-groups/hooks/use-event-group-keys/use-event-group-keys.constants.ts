import { MILLISECONDS_PER_DAY } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.constants";

import type { DerivedPeriodId } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * How each period but the hour reads a `YYYY-MM-DD` day.
 */
export const DAY_PERIODS: Readonly<
  Record<Exclude<DerivedPeriodId, "hour">, (day: string) => string>
> = {
  century: (day) => `${day.slice(0, 2)}00`,
  day: (day) => day,
  decade: (day) => `${day.slice(0, 3)}0`,
  month: (day) => day.slice(0, 7),
  week: (day) => {
    const instant = Date.parse(`${day}T00:00:00Z`);
    const weekday = new Date(instant).getUTCDay();

    return new Date(instant - weekday * MILLISECONDS_PER_DAY)
      .toISOString()
      .slice(0, 10);
  },
  weekday: (day) => String(new Date(`${day}T00:00:00Z`).getUTCDay()),
  year: (day) => day.slice(0, 4),
};
