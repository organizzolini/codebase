import type { EventGroupNode } from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { ALL_DAY_MODES } from "./calendar-all-day.constants";

// 🏷️ Types

/**
 * One day of the all-day row: its groups.
 */
export interface AllDayColumn {
  day: string;
  groups: EventGroupNode[];
  /**
   * Where its groups open, as `toPlace` names it.
   */
  place: string;
  time: number;
}

/**
 * How much of the all-day row shows: slim, groups, or all.
 */
export type AllDayMode = (typeof ALL_DAY_MODES)[number];
