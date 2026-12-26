import type { LevelsGrouping } from "../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * The link's grouping.
 */
export interface UseGroupQueryResult {
  /** Whether the link names no grouping. */
  isDefault: boolean;
  /** The grouping the link names, of no levels without one. */
  value: LevelsGrouping;
}
