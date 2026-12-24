// 🏷️ Types

import type { EventQueryItem } from "../../../../event-menu.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactElement } from "react";

/**
 * Helpers for an event menu's tag and timing rows.
 */
export interface UseEventMenuSubmenuResult {
  /**
   * Renders one timing choice row in the event submenu.
   */
  renderTimingItem: (item: EventQueryItem) => ReactElement;
  /**
   * Lists the unique tag changes produced by a picker selection.
   */
  toEventTagChanges: (
    items: readonly EventQueryItem[],
    next: readonly string[],
  ) => { checked: boolean; id: string }[];
  /**
   * Nests each value row under its field's, for the picker.
   */
  toEventTagTree: (items: readonly EventQueryItem[]) => CascaderNode[];
}
