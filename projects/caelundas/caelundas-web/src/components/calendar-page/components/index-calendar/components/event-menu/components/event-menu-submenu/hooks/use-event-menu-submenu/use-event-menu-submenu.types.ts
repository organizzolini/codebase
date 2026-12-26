// 🏷️ Types

import type { EventQueryItem } from "../../../../event-menu.types";
import type { QueryMenuNode } from "@codebase/presentation";
import type { ReactElement } from "react";

/**
 * Helpers for an event menu's attribute and timing rows.
 */
export interface UseEventMenuSubmenuResult {
  /**
   * Renders one timing choice row in the event submenu.
   */
  renderTimingItem: (item: EventQueryItem) => ReactElement;
  /**
   * Lists the unique attribute changes produced by a picker selection.
   */
  toEventAttributeChanges: (
    items: readonly EventQueryItem[],
    next: readonly string[],
  ) => { checked: boolean; id: string }[];
  /**
   * Builds the event's indented rows into the shared menu's tree.
   */
  toEventAttributeTree: (items: readonly EventQueryItem[]) => QueryMenuNode[];
}
