import type { EventFilterOption } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * The depth and name stored in a tag option's metadata.
 */
export interface TagOptionData {
  depth: number;
  name: string;
}

/**
 * What a tag option carries beyond its label.
 */
export interface UseTagOptionResult {
  /**
   * Reads the other parents of a tag, as paths from the root.
   */
  readAlsoUnder: (item: EventFilterOption) => readonly string[];
  /**
   * Reads how deep a tag option sits, 0 for one with no depth.
   */
  readDepth: (item: EventFilterOption) => number;
  /**
   * Whether a tag option only opens its tags and is not offered to pick.
   */
  readFolder: (item: EventFilterOption) => boolean;
  /**
   * Reads the name a tag's row shows: its own, or its label.
   */
  readName: (item: EventFilterOption) => string;
}
