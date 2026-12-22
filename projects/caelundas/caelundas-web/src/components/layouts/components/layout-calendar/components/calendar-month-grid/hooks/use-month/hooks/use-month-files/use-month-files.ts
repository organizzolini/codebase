import { useCallback } from "react";

import {
  OPEN_END,
  OPEN_START,
} from "../../../../../../../../../calendar-frame/events-api.constants";
import { formatCalendarDate } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { MonthIndex } from "../../../../../layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.types";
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
   * Days within another span as `YYYY-MM-DD`; none if outside.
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
   * Files an event under a week it fills, else under its days.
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
   * An event's first and last day; a midnight end skips the next.
   */
  const getEventDays = useCallback(
    (
      event: CalendarEventRecord,
      timeZone: string,
    ): { from: string; through: string } => {
      const start = event.start ?? OPEN_START;
      const end = event.end ?? OPEN_END;

      return {
        from: formatCalendarDate(start, timeZone),
        through: formatCalendarDate(
          new Date(Math.max(start.getTime(), end.getTime() - 1)),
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
