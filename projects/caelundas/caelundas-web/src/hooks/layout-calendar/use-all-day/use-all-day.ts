import { useCallback } from "react";

import { NEXT_ALL_DAY_MODE } from "../../../components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.constants";
import { useMonth } from "../use-month/use-month";

import type { AllDayMode } from "../../../components/layouts/layout-calendar/components/calendar-all-day/calendar-all-day.types";
import type { CalendarEventGroup } from "../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseAllDayResult } from "./use-all-day.types";
import type { EventCalendarSegment } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the all day functions.
 */
export function useAllDay(): UseAllDayResult {
  // 🪝 Hooks
  const { getWeekNumber } = useMonth();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Names the row's days: `Dec 4` for one day, `W49` for several.
   */
  const formatAllDayLabel = useCallback(
    (days: readonly string[]): string | undefined => {
      const [first] = days;

      if (first === undefined) {
        return undefined;
      }

      if (days.length > 1) {
        return `W${String(getWeekNumber(first))}`;
      }

      const date = new Date(`${first}T12:00:00.000Z`);
      const month = date.toLocaleDateString("en-US", {
        month: "short",
        timeZone: "UTC",
      });

      return `${month} ${String(date.getUTCDate())}`;
    },
    [getWeekNumber],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    formatAllDayLabel,
    getAllDayRecords,
    getFittingCount,
    getNextAllDayMode,
    partitionGroups,
  };
}

// 🔏 Private Functions

/**
 * The events that run through each day of the section, by the day's start, each once and in order of start.
 */
function getAllDayRecords(
  segments: readonly EventCalendarSegment<CalendarEventRecord>[],
): Map<number, CalendarEventRecord[]> {
  const byDay = new Map<number, CalendarEventRecord[]>();

  for (const segment of segments) {
    const record = segment.occurrence.event.data;

    if (record !== undefined) {
      const day = segment.day.getTime();

      byDay.set(day, [...(byDay.get(day) ?? []), record]);
    }
  }

  return byDay;
}

/**
 * How many pills fit the row's width: all, or as many as leave room for "+N".
 */
function getFittingCount(
  widths: readonly number[],
  available: number,
  gaps: Readonly<{ gap: number; moreWidth: number }>,
): number {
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
}

/**
 * The state after this one, wrapping from every event back to the slim row.
 */
function getNextAllDayMode(mode: AllDayMode): AllDayMode {
  return NEXT_ALL_DAY_MODE[mode];
}

/**
 * A day's groups as pills in the slim row, and as cards opened from it.
 */
function partitionGroups(
  groups: readonly CalendarEventGroup[],
  open: ReadonlySet<string>,
): {
  closed: CalendarEventGroup[];
  opened: CalendarEventGroup[];
} {
  const closed: CalendarEventGroup[] = [];
  const opened: CalendarEventGroup[] = [];

  // A loop rather than filter callbacks keeps the call stack shallow.
  for (const group of groups) {
    (open.has(group.id) ? opened : closed).push(group);
  }

  return { closed, opened };
}
