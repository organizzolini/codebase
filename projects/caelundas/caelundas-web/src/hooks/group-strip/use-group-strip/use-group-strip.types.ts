import type { TableGroupsValue } from "../../../components/layouts/table/components/table-groups-provider/table-groups-provider.types";
import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { TagItemsMenu } from "../../../components/querying/query-bar/components/group-strip/group-strip.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { LayoutName } from "../../layout/use-layout-parameters/layout-names.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the Group strip reads and writes of a grouping.
 */
export interface UseGroupStripResult {
  /**
   * The nested choices: a Tag row of each root and the derived periods.
   */
  createGroupItems: (
    fields: readonly EventGroupField[],
    menu?: Readonly<TagItemsMenu>,
  ) => CascaderNode[];
  /**
   * The row above the tag roots, which picks the default.
   */
  createTagParent: (roots: CascaderNode[]) => CascaderNode;
  /**
   * What a chip's menu offers to collapse or expand its levels.
   */
  getCollapseHandlers: (
    layout: LayoutName,
    groups: TableGroupsValue,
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
   * The name a level's chip shows.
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
