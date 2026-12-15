import type { EventFilterOption } from "../../../../../../../query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { TagNode } from "../../../../../../../query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";

// 🏷️ Types

/**
 * What the tag tree arranger gives.
 */
export interface UseTagTreeResult {
  /**
   * Arranges the tags of a root as a tree, from their depth-first order and depths.
   */
  buildTagTree: (
    options: readonly EventFilterOption[],
    depths: readonly number[],
  ) => TagNode[];
}
