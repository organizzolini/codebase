import type { EventQueryPick } from "../../../../event-menu.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🏷️ Types

/**
 * What event query filter rules gives.
 */
export interface UseEventQueryFilterRulesResult {
  /**
   * Whether the filter already holds the pick: the value.
   */
  isPickOn: (
    filter: readonly QueryFilterRule[],
    pick: Readonly<EventQueryPick>,
  ) => boolean;
  /**
   * The filter with a pick added, or removed when on: values.
   */
  togglePick: (
    filter: readonly QueryFilterRule[],
    pick: Readonly<EventQueryPick>,
  ) => QueryFilterRule[];
}
