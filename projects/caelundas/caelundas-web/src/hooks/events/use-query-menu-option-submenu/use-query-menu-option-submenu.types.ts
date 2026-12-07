// 🏷️ Types

import type { EventQueryItem } from "../../../components/events/event-query-menu/event-query-menu.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactElement } from "react";

/**
 * Helpers for an event menu's tag tree and timing rows.
 */
export interface UseQueryMenuOptionSubmenuResult {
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
   * Builds the event's indented rows into the shared picker's tree.
   */
  toEventTagTree: (items: readonly EventQueryItem[]) => CascaderNode[];
}
