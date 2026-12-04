import type { EventGroupField } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Offers the columns a strip lets you tick.
 */
export interface UseSelectStripResult {
  /**
   * The nested choices: an event's name and times, then each tag root.
   */
  createColumnItems: (fields: readonly EventGroupField[]) => CascaderNode[];
  /**
   * Whether a row can be ticked as a column.
   */
  isColumnChoice: (node: Readonly<CascaderNode>) => boolean;
  /**
   * The columns after a list click: columns still ticked keep their place.
   */
  toColumnIds: (
    next: readonly string[],
    previous: readonly string[],
  ) => string[] | undefined;
  // TODO: Declare what the hook returns.
}
