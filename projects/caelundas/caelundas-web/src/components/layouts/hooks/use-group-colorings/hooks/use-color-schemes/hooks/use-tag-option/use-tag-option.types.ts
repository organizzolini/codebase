import type { EventFilterOption } from "../../../../../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";

// 🏷️ Types

/**
 * What a tag option carries beyond its label.
 */
export interface UseTagOptionResult {
  /**
   * Reads how deep a tag option sits, 0 for one with no depth.
   */
  readDepth: (item: EventFilterOption) => number;
}
