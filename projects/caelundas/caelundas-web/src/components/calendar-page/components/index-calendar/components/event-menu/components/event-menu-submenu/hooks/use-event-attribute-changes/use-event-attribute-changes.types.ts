// 🏷️ Types

import type { EventQueryItem } from "../../../../event-menu.types";

/**
 * Diffs an attribute picker's selection against the rows an event menu shows.
 */
export interface UseEventAttributeChangesResult {
  /**
   * Lists the unique attribute changes produced by a picker selection.
   */
  toEventAttributeChanges: (
    items: readonly EventQueryItem[],
    next: readonly string[],
  ) => { checked: boolean; id: string }[];
}
