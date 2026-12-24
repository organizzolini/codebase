import type { FilterRule } from "../../../../../../../../../calendar-frame/events-api.types";
import type { EventQueryPick } from "../../../../event-menu.types";

// 🏷️ Types

/**
 * What event query filter rules gives.
 */
export interface UseEventQueryFilterRulesResult {
  /**
   * Whether the filter already holds the pick: the value.
   */
  isPickOn: (
    filter: readonly FilterRule[],
    pick: Readonly<EventQueryPick>,
  ) => boolean;
  /**
   * The filter with a pick added, or removed when on: values.
   */
  togglePick: (
    filter: readonly FilterRule[],
    pick: Readonly<EventQueryPick>,
  ) => FilterRule[];
}
