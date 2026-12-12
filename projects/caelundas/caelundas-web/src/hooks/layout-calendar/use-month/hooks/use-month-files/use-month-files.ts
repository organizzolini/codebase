import { useCallback } from "react";

import { formatCalendarDate } from "../../../../../components/querying/query-bar/components/query-data/components/data-days/calendar-days.utilities";

import type { MonthIndex } from "../../../../../components/layouts/layout-calendar/components/layout-calendar-month/layout-calendar-month.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseMonthFilesResult } from "./use-month-files.types";

// 🧩 Hook

/**
 * Gives month files functions.
 */
export function useMonthFiles(): UseMonthFilesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Lists an event under a key.
   */
  const append = useCallback(
    (
      filed: Map<string, CalendarEventRecord[]>,
      key: string,
      event: CalendarEventRecord,
    ): void => {
      filed.set(key, [...(filed.get(key) ?? []), event]);
    },
    [],
  );

  /**
   * The days within another span, as `YYYY-MM-DD`; a span outside it is none.
   */
  const clampDays = useCallback(
    (
      days: Readonly<{ from: string; through: string }>,
      within: Readonly<{ from: string; through: string }>,
    ): { from: string; through: string } => {
      return {
        from:
          days.from.localeCompare(within.from) < 0 ? within.from : days.from,
        through:
          days.through.localeCompare(within.through) > 0
            ? within.through
            : days.through,
      };
    },
    [],
  );

  /**
   * Files an event under each day of a week it runs through.
   */
  const fileDays = useCallback(
    (
      byDay: Map<string, CalendarEventRecord[]>,
      event: CalendarEventRecord,
      within: Readonly<{
        days: Readonly<{ from: string; through: string }>;
        week: readonly string[];
      }>,
    ): void => {
      for (const day of within.week) {
        if (day >= within.days.from && day <= within.days.through) {
          append(byDay, day, event);
        }
      }
    },
    [append],
  );

  /**
   * Files an event week by week: under the week when it fills it, else under its days.
   */
  const fileByWeek = useCallback(
    (
      index: Pick<MonthIndex, "byDay" | "byWeek">,
      event: CalendarEventRecord,
      span: Readonly<{
        days: Readonly<{ from: string; through: string }>;
        weeks: readonly (readonly string[])[];
      }>,
    ): void => {
      for (const week of span.weeks) {
        const sunday = week[0] ?? "";

        if (span.days.from <= sunday && span.days.through >= (week[6] ?? "")) {
          append(index.byWeek, sunday, event);
        } else {
          fileDays(index.byDay, event, { days: span.days, week });
        }
      }
    },
    [append, fileDays],
  );

  /**
   * The first and last day an event runs through; an end at midnight does not reach into the day it begins.
   */
  const getEventDays = useCallback(
    (
      event: CalendarEventRecord,
      timeZone: string,
    ): { from: string; through: string } => {
      return {
        from: formatCalendarDate(event.start, timeZone),
        through: formatCalendarDate(
          new Date(Math.max(event.start.getTime(), event.end.getTime() - 1)),
          timeZone,
        ),
      };
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { clampDays, fileByWeek, getEventDays };
}
