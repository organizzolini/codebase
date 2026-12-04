import type { EventGrouping } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Tells whether a grouping is the default one.
 */
export interface UseDefaultGroupingResult {
  /**
   * Whether the grouping is the default.
   */
  isDefaultGrouping: (grouping: EventGrouping) => boolean;
  // TODO: Declare what the hook returns.
}
