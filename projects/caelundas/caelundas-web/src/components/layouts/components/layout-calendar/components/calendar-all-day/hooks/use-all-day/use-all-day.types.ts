import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { EventGroupNode } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { AllDayMode } from "../../calendar-all-day.types";
import type { EventCalendarSegment } from "@codebase/presentation";

// 🏷️ Types

/**
 * What all day gives.
 */
export interface UseAllDayResult {
  /**
   * Names the row's days: `Dec 4` for one day, `W49`.
   */
  formatAllDayLabel: (days: readonly string[]) => string | undefined;
  /**
   * The events that run through each day of the section.
   */
  getAllDayRecords: (
    segments: readonly EventCalendarSegment<CalendarEventRecord>[],
  ) => Map<number, CalendarEventRecord[]>;
  /**
   * How many pills fit the row's width: all, or as many.
   */
  getFittingCount: (
    widths: readonly number[],
    available: number,
    gaps: Readonly<{ gap: number; moreWidth: number }>,
  ) => number;
  /**
   * The state after this one, wrapping from every event back.
   */
  getNextAllDayMode: (mode: AllDayMode) => AllDayMode;
  /**
   * A day's groups as pills in the slim row.
   */
  partitionGroups: (
    groups: readonly EventGroupNode[],
    open: ReadonlySet<string>,
    place: string,
  ) => {
    closed: EventGroupNode[];
    opened: EventGroupNode[];
  };
}
