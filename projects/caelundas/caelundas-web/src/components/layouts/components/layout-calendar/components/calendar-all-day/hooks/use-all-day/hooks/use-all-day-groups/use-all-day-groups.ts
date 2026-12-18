import { useCallback } from "react";

import { isOpenAt } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-open-query/open-places.utilities";

import type { CalendarEventRecord } from "../../../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { EventGroupNode } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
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
   * Events running through each section day, once each, in start order.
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
   * A day's groups as slim-row pills, and as cards opened from it.
   */
  const partitionGroups = useCallback(
    (
      groups: readonly EventGroupNode[],
      open: ReadonlySet<string>,
      place: string,
    ): {
      closed: EventGroupNode[];
      opened: EventGroupNode[];
    } => {
      const closed: EventGroupNode[] = [];
      const opened: EventGroupNode[] = [];

      // A loop rather than filter callbacks keeps the call stack shallow.
      for (const group of groups) {
        (isOpenAt(open, place, group.id) ? opened : closed).push(group);
      }

      return { closed, opened };
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getAllDayRecords, partitionGroups };
}
