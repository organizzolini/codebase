import type { EventGroupLevelInput } from "../../../../graphql/generated/operations";
import type { LayoutGroupsValue } from "../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { EventGroupField } from "../../components/group-strip/hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the Group strip reads and writes of a grouping.
 */
export interface UseGroupLevelsResult {
  /**
   * The row above the tag roots, which picks the default.
   */
  createTagParent: (roots: CascaderNode[]) => CascaderNode;
  /**
   * What a facet's menu offers to collapse or expand its levels.
   */
  getCollapseHandlers: (
    groups: LayoutGroupsValue,
    levels: readonly number[],
  ) => {
    onCollapseAll: (() => void) | undefined;
    onExpandAll: (() => void) | undefined;
  };
  /**
   * What the strip says where the first group only colors.
   */
  getGroupHint: (layout: LayoutName) => string | undefined;
  /**
   * Whether a layout has groups of rows to open and close.
   */
  hasGroupRows: (layout: LayoutName) => boolean;
  /**
   * The name a level's facet shows.
   */
  labelGroupLevel: (
    level: EventGroupLevelInput,
    fields: readonly EventGroupField[],
  ) => string;
  /**
   * The values ticked for a grouping.
   */
  toGroupValue: (
    grouping: readonly EventGroupLevelInput[],
    fields: readonly EventGroupField[],
    isDefaultGrouping?: boolean,
  ) => string[];
}
