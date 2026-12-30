import type { EventGroupNode } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";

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
 * What runs through the whole week: its groups, and where they open.
 */
export type AllWeekRow = Pick<AllDayColumn, "groups" | "place">;
