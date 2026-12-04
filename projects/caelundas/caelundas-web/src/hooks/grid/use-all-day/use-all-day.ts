import { useMemo } from "react";

import { NEXT_ALL_DAY_MODE } from "../../../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day.constants";

import type { AllDayMode } from "../../../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-all-day/calendar-all-day.types";
import type { CalendarEventGroup } from "../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseAllDayResult } from "./use-all-day.types";
import type { EventCalendarSegment } from "@codebase/presentation";

// 🧩 Hook

/**
 * Reads and places the all-day row's events, groups and state.
 */
export function useAllDay(): UseAllDayResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const getAllDayRecords = (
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

      for (const [day, records] of byDay) {
        byDay.set(
          day,
          records.toSorted(
            (left, right) => left.start.getTime() - right.start.getTime(),
          ),
        );
      }

      return byDay;
    };
    const getFittingCount = (
      widths: readonly number[],
      available: number,
      gaps: Readonly<{ gap: number; moreWidth: number }>,
    ): number => {
      // A row with no width yet, as before it is laid out, hides nothing.
      if (available <= 0) {
        return widths.length;
      }

      let used = 0;

      for (const [index, width] of widths.entries()) {
        used += width + (index === 0 ? 0 : gaps.gap);
      }

      if (used <= available) {
        return widths.length;
      }

      let count = 0;
      let taken = 0;

      for (const width of widths) {
        const next = taken + width + (count === 0 ? 0 : gaps.gap);

        if (next + gaps.gap + gaps.moreWidth > available) {
          break;
        }

        taken = next;
        count += 1;
      }

      return count;
    };
    const getNextAllDayMode = (mode: AllDayMode): AllDayMode => {
      return NEXT_ALL_DAY_MODE[mode];
    };
    const partitionGroups = (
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
    };

    return {
      getAllDayRecords,
      getFittingCount,
      getNextAllDayMode,
      partitionGroups,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
