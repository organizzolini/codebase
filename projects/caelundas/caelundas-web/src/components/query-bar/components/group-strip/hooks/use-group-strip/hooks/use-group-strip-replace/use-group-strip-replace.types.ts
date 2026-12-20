import type { EventGroupLevelInput } from "../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { EventGroupField } from "../../../use-group-query/event-groups.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the strip hands its list's handlers.
 */
export interface GroupHandlersContext {
  fields: readonly EventGroupField[];
  grouping: readonly EventGroupLevelInput[];
  isDefaultGrouping: boolean;
  items: readonly CascaderNode[];
  onGroupingChange: (grouping: EventGroupLevelInput[]) => void;
}

/**
 * What the list's changes do.
 */
export interface GroupHandlersResult {
  applyValues: (next: string[]) => void;
  /**
   * The values the list ticks for the grouping.
   */
  rowValues: string[];
}

/**
 * What a facet's replacement is read against.
 */
export interface ReplaceGroupRunContext {
  fields: readonly EventGroupField[];
  grouping: readonly EventGroupLevelInput[];
  /**
   * The indexes of the facet's levels in the grouping.
   */
  levels: readonly number[];
}

/**
 * What the Group menu does when its ticks change.
 */
export interface UseGroupStripReplaceResult {
  /**
   * What the list's changes do: a box press edits its levels.
   */
  createGroupHandlers: (
    context: Readonly<GroupHandlersContext>,
  ) => GroupHandlersResult;
  /**
   * The grouping after a facet's tags are replaced by those ticked.
   */
  replaceGroupRun: (
    ticked: readonly string[],
    context: Readonly<ReplaceGroupRunContext>,
  ) => EventGroupLevelInput[];
}
