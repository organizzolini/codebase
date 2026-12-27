import type { EventGroupNode } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { ALL_DAY_MODES } from "./calendar-all-day.constants";

// 🏷️ Types

/**
 * One day of the all-day row: its groups.
 */
export interface AllDayColumn {
  day: string;
  /** Its groups; null while its day's are still to be read. */
  groups: EventGroupNode[] | null;
  /**
   * Where its groups open, as `toPlace` names it.
   */
  place: string;
}

/**
 * How much of the all-day row shows: slim, groups, or all.
 */
export type AllDayMode = (typeof ALL_DAY_MODES)[number];

/**
 * What runs through the whole week: its groups, and where they open.
 */
export type AllWeekRow = Pick<AllDayColumn, "groups" | "place">;
