import { useCallback } from "react";

import type { CalendarEventGroup } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseAllDayGroupsResult } from "./use-all-day-groups.types";
import type { EventCalendarSegment } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives all day groups functions.
 */
export function useAllDayGroups(): UseAllDayGroupsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The events that run through each day of the section, by the day's start, each once and in order of start.
   */
  const getAllDayRecords = useCallback(
    (
      segments: readonly EventCalendarSegment<CalendarEventRecord>[],
    ): Map<number, CalendarEventRecord[]> => {
      const byDay = new Map<number, CalendarEventRecord[]>();

      for (const segment of segments) {
        const record = segment.occurrence.event.data;

        if (record !== undefined) {
          const day = segment.day.getTime();

          byDay.set(day, [...(byDay.get(day) ?? []), record]);
        }
      }

      return byDay;
    },
    [],
  );

  /**
   * A day's groups as pills in the slim row, and as cards opened from it.
   */
  const partitionGroups = useCallback(
    (
      groups: readonly CalendarEventGroup[],
      open: ReadonlySet<string>,
    ): {
      closed: CalendarEventGroup[];
      opened: CalendarEventGroup[];
    } => {
      const closed: CalendarEventGroup[] = [];
      const opened: CalendarEventGroup[] = [];

      // A loop rather than filter callbacks keeps the call stack shallow.
      for (const group of groups) {
        (open.has(group.id) ? opened : closed).push(group);
      }

      return { closed, opened };
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getAllDayRecords, partitionGroups };
}
