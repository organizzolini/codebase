import type { EventGrouping } from "../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * The link's grouping.
 */
export interface UseGroupQueryResult {
  /** Whether the link names no grouping. */
  isDefault: boolean;
  /** The grouping levels the link names, none by default. */
  value: EventGrouping;
}
