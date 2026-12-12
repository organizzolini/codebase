import {
  DAYS_PER_WEEK,
  MILLISECONDS_PER_DAY,
} from "../../../components/layouts/layout-calendar-month/layout-calendar-month.constants";
import { addCalendarDays } from "../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";
import { useCalendarDays } from "../../query-data/use-calendar-days/use-calendar-days";

import type {
  MonthGrid,
  MonthIndex,
} from "../../../components/layouts/layout-calendar-month/layout-calendar-month.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseMonthResult } from "./use-month.types";

// 🧩 Hook

/**
 * Gives the month functions.
 */
export function useMonth(): UseMonthResult {
  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Files each event under the days it runs through, setting apart whole-month and whole-week events.
   */
  function indexMonthEvents(
    events: readonly CalendarEventRecord[],
    grid: MonthGrid,
    timeZone: string,
  ): MonthIndex {
    const drawn = {
      from: grid.weeks[0]?.[0] ?? grid.firstDay,
      through: grid.weeks.at(-1)?.at(-1) ?? grid.lastDay,
    };
    const index: MonthIndex = {
      allMonth: [],
      byDay: new Map(),
      byWeek: new Map(),
    };

    for (const event of events) {
      const days = getEventDays(event, timeZone);

      if (days.from <= grid.firstDay && days.through >= grid.lastDay) {
        index.allMonth.push(event);
      } else {
        fileByWeek(index, event, {
          days: clampDays(days, drawn),
          weeks: grid.weeks,
        });
      }
    }

    return index;
  }

  /**
   * The first and last day an event runs through; an end at midnight does not reach into the day it begins.
   */
  function getEventDays(
    event: CalendarEventRecord,
    timeZone: string,
  ): { from: string; through: string } {
    return {
      from: formatCalendarDate(event.start, timeZone),
      through: formatCalendarDate(
        new Date(Math.max(event.start.getTime(), event.end.getTime() - 1)),
        timeZone,
      ),
    };
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { getMonthGrid, getWeekNumber, indexMonthEvents };
}

// 🔏 Private Functions

/**
 * Lists an event under a key.
 */
function append(
  filed: Map<string, CalendarEventRecord[]>,
  key: string,
  event: CalendarEventRecord,
): void {
  filed.set(key, [...(filed.get(key) ?? []), event]);
}

/**
 * The days within another span, as `YYYY-MM-DD`; a span outside it is none.
 */
function clampDays(
  days: Readonly<{ from: string; through: string }>,
  within: Readonly<{ from: string; through: string }>,
): { from: string; through: string } {
  return {
    from: days.from.localeCompare(within.from) < 0 ? within.from : days.from,
    through:
      days.through.localeCompare(within.through) > 0
        ? within.through
        : days.through,
  };
}

/**
 * Files an event week by week: under the week when it fills it, else under its days.
 */
function fileByWeek(
  index: Pick<MonthIndex, "byDay" | "byWeek">,
  event: CalendarEventRecord,
  span: Readonly<{
    days: Readonly<{ from: string; through: string }>;
    weeks: readonly (readonly string[])[];
  }>,
): void {
  for (const week of span.weeks) {
    const sunday = week[0] ?? "";

    if (span.days.from <= sunday && span.days.through >= (week[6] ?? "")) {
      append(index.byWeek, sunday, event);
    } else {
      fileDays(index.byDay, event, { days: span.days, week });
    }
  }
}

/**
 * Files an event under each day of a week it runs through.
 */
function fileDays(
  byDay: Map<string, CalendarEventRecord[]>,
  event: CalendarEventRecord,
  within: Readonly<{
    days: Readonly<{ from: string; through: string }>;
    week: readonly string[];
  }>,
): void {
  for (const day of within.week) {
    if (day >= within.days.from && day <= within.days.through) {
      append(byDay, day, event);
    }
  }
}

/**
 * The weeks a month draws: from the Sunday on or before its first day to the Saturday on or after its last.
 */
function getMonthGrid(anchor: Date): MonthGrid {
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

/**
 * The ISO number of the week a Sunday begins, the one of its Thursday.
 */
function getWeekNumber(sunday: string): number {
  const thursday = new Date(`${addCalendarDays(sunday, 4)}T12:00:00.000Z`);
  const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1, 12);
  const days = Math.round(
    (thursday.getTime() - yearStart) / MILLISECONDS_PER_DAY,
  );

  return Math.floor(days / DAYS_PER_WEEK) + 1;
}
