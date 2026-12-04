import { useMemo } from "react";

import type { CalendarEventRecord } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { MonthIndex } from "../../../../../components/calendar-display/events-calendar/components/calendar-month/calendar-month.types";
import type { UseMonthFilingResult } from "./use-month-filing.types";

// 🧩 Hook

/**
 * Files an event under the days and weeks it runs through.
 */
export function useMonthFiling(): UseMonthFilingResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Lists an event under a key.
     */
    const append = (
      filed: Map<string, CalendarEventRecord[]>,
      key: string,
      event: CalendarEventRecord,
    ): void => {
      filed.set(key, [...(filed.get(key) ?? []), event]);
    };
    const clampDays = (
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
    };
    /**
     * Files an event under each day of a week it runs through.
     */
    const fileDays = (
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
    };
    const fileByWeek = (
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
    };

    return { clampDays, fileByWeek };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
