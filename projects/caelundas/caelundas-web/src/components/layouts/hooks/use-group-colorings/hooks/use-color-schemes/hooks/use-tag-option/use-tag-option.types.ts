import type { EventFilterOption } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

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
