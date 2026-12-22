import type { EventGroupNode } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { DayGroupsView } from "../../layout-calendar.types";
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
  time: number;
}

/**
 * What an all-day column draws the loaded groups with.
 */
export interface AllDayColumnView extends Pick<
  DayGroupsView,
  "colorOf" | "colors" | "expanded" | "failed" | "timeZone"
> {
  day: string;
  /** Which of each group's span counts is the column's day. */
  spanIndex: number;
}

/**
 * How much of the all-day row shows: slim, groups, or all.
 */
export type AllDayMode = (typeof ALL_DAY_MODES)[number];
