import type { EventGroupNode } from "../../../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { CalendarPeriodBandProperties } from "../../calendar-period-band";

// 🏷️ Types

/**
 * What says which groups a bar draws.
 */
export type BandGroupsOptions = Pick<
  CalendarPeriodBandProperties,
  "groupColors" | "kind" | "leftOut" | "span" | "timeZone"
>;

/**
 * What a bar draws.
 */
export interface UseBandGroupsResult {
  /**
   * The groups the bar draws, or null until its spans are counted.
   */
  groups: EventGroupNode[] | null;
}
