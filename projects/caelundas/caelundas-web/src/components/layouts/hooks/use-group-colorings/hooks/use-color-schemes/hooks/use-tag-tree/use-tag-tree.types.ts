import type { EventFilterOption } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { TagNode } from "../../../../calendar-color-schemes.types";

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
