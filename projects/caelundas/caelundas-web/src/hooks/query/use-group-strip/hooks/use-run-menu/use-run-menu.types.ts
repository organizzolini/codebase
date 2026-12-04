import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { FacetMenu } from "../../../../../components/calendar-query/calendar-group-strip/components/facet-chip-menu/facet-chip-menu.types";
import type { UseStripItemsResult } from "../use-strip-items/use-strip-items.types";
import type { UseStripReplaceResult } from "../use-strip-replace/use-strip-replace.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What a chip's menu reads and edits.
 */
export interface RunMenuContext {
  fields: readonly EventGroupField[];
  grouping: readonly EventGroupLevel[];
  isDefaultGrouping: boolean;
  items: readonly CascaderNode[];
  onGroupingChange: (grouping: EventGroupLevel[]) => void;
}

/**
 * What the menu borrows from the caller's own hooks.
 */
export interface RunMenuDependencies {
  replaceGroupRun: UseStripReplaceResult["replaceGroupRun"];
}

/**
 * Builds the menu of a group chip.
 */
export interface UseRunMenuResult {
  /**
   * The menu of a chip over the levels given, with the default grouping ticked when no value is given.
   */
  createRunMenu: (
    indexes: readonly number[],
    value: readonly string[] | undefined,
    context: RunMenuContext,
  ) => FacetMenu;
  /**
   * The values the list ticks for a run's levels.
   */
  toRowValues: UseStripItemsResult["toRowValues"];
}
