import type { EventQueryTag } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";

// 🏷️ Types

/**
 * Nests the zodiac tags beneath their dimensions.
 */
export interface UseTagNestResult {
  /**
   * Nests Element, Modality and Polarity inside Zodiac.
   */
  nestZodiacDimensions: (tags: readonly EventQueryTag[]) => EventQueryTag[];
  // TODO: Declare what the hook returns.
}
