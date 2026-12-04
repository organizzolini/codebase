import type { CalendarViewName } from "../../../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { UseLevelLabelResult } from "../use-level-label/use-level-label.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What useStripCollapse needs from the hooks beside it.
 */
export interface UseStripCollapseProperties {
  hasGroupRows: UseLevelLabelResult["hasGroupRows"];
}

/**
 * Builds the collapse handlers and tag parent of a strip.
 */
export interface UseStripCollapseResult {
  /**
   * The row above the tag roots: the tags as a whole.
   */
  createTagParent: (roots: CascaderNode[]) => CascaderNode;
  /**
   * What a chip's menu offers a run's levels: collapse or expand.
   */
  getCollapseHandlers: (
    view: CalendarViewName,
    levels: readonly number[],
  ) => {
    onCollapseAll: (() => void) | undefined;
    onExpandAll: (() => void) | undefined;
  };
  // TODO: Declare what the hook returns.
}
