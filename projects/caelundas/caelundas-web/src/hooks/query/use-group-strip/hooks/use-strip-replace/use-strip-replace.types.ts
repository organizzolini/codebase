import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Applies a group strip's edits to the grouping.
 */
export interface UseStripReplaceResult {
  /**
   * What the list's changes do: a box press edits its levels.
   */
  createGroupHandlers: (
    context: Readonly<{
      fields: readonly EventGroupField[];
      grouping: readonly EventGroupLevel[];
      isDefaultGrouping: boolean;
      items: readonly CascaderNode[];
      onGroupingChange: (grouping: EventGroupLevel[]) => void;
    }>,
  ) => {
    applyValues: (next: string[]) => void;
    isPickedRow: (node: Readonly<CascaderNode>) => boolean;
    /**
     * The values the list ticks for the grouping.
     */
    rowValues: string[];
  };
  /**
   * The grouping after a chip's tags are replaced by those ticked.
   */
  replaceGroupRun: (
    ticked: readonly string[],
    context: Readonly<{
      fields: readonly EventGroupField[];
      grouping: readonly EventGroupLevel[];
      /**
       * The indexes of the chip's levels in the grouping.
       */
      levels: readonly number[];
    }>,
  ) => EventGroupLevel[];
  // TODO: Declare what the hook returns.
}
