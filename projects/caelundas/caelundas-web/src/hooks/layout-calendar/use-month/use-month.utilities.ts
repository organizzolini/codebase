import { DAYS_PER_WEEK } from "../../../components/layouts/layout-calendar/components/layout-calendar-month/layout-calendar-month.constants";
import { addCalendarDays } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

import type { MonthGrid } from "../../../components/layouts/layout-calendar/components/layout-calendar-month/layout-calendar-month.types";

// 🌎 Public Functions

/**
 * Sunday-to-Saturday weeks covering the month's first through last day.
 */
export function getMonthGrid(anchor: Date): MonthGrid {
  const year = anchor.getUTCFullYear();
  const month = anchor.getUTCMonth();
  const first = new Date(Date.UTC(year, month, 1));
  const last = new Date(Date.UTC(year, month + 1, 0));
  const firstDay = first.toISOString().slice(0, 10);
  const lastDay = last.toISOString().slice(0, 10);
  const weeks: string[][] = [];
  let sunday = addCalendarDays(firstDay, -first.getUTCDay());

  while (sunday <= lastDay) {
    const week: string[] = [];

    for (let offset = 0; offset < DAYS_PER_WEEK; offset += 1) {
      week.push(addCalendarDays(sunday, offset));
    }

    weeks.push(week);
    sunday = addCalendarDays(sunday, DAYS_PER_WEEK);
  }

  return { firstDay, lastDay, weeks };
}

// 🔏 Private Functions
