// 🏷️ Types

import type { EventQueryItem } from "../../../../../components/events/event-menu/event-menu.types";

/**
 * Diffs a tag picker's selection against the rows an event menu shows.
 */
export interface UseEventTagChangesResult {
  /**
   * Lists the unique tag changes produced by a picker selection.
   */
  toEventTagChanges: (
    items: readonly EventQueryItem[],
    next: readonly string[],
  ) => { checked: boolean; id: string }[];
}
