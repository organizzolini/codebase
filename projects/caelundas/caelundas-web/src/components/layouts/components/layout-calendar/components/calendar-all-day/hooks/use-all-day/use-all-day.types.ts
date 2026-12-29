import type { EventGroupNode } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { AllDayMode } from "../../calendar-all-day.types";

// 🏷️ Types

/**
 * What all day gives.
 */
export interface UseAllDayResult {
  /**
   * Names the row's days: `Dec 4` or `Dec 13-19`.
   */
  formatAllDayLabel: (days: readonly string[]) => string | undefined;
  /**
   * Names the days' week by its number: `W49`.
   */
  formatAllWeekLabel: (days: readonly string[]) => string | undefined;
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
