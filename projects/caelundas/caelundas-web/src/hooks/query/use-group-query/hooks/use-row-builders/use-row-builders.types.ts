import type { UseEventGroupTreeResult } from "../../../../group-strip/use-event-group-tree/use-event-group-tree.types";
import type { UseTableGroupsResult } from "../../../../layout-database-table/use-table-groups/use-table-groups.types";
import type { UseTableResult } from "../../../../layout-database-table/use-table/use-table.types";
import type { UseLayoutGroupsStateResult } from "../../../../layouts/use-layout-groups-state/use-layout-groups-state.types";
import type { UseCalendarDaysResult } from "../../../../query-data/use-calendar-days/use-calendar-days.types";

// 🏷️ Types

/**
 * What row builders gives.
 */
export interface UseRowBuildersResult {
  /**
   * The buildEventGroups of useEventGroupTree.
   */
  buildEventGroups: UseEventGroupTreeResult["buildEventGroups"];
  /**
   * The getLevelIcons of useTableGroups.
   */
  getLevelIcons: UseTableGroupsResult["getLevelIcons"];
  /**
   * The getRangeDates of useCalendarDays.
   */
  getRangeDates: UseCalendarDaysResult["getRangeDates"];
  /**
   * The keepListedGroups of useTableGroups.
   */
  keepListedGroups: UseTableGroupsResult["keepListedGroups"];
  /**
   * The listFirstPath of useTableGroups.
   */
  listFirstPath: UseTableGroupsResult["listFirstPath"];
  /**
   * The listGroupIds of useTableGroups.
   */
  listGroupIds: UseTableGroupsResult["listGroupIds"];
  /**
   * The listGroupLevels of useTableGroups.
   */
  listGroupLevels: UseTableGroupsResult["listGroupLevels"];
  /**
   * The orderEventGroups of useEventGroupTree.
   */
  orderEventGroups: UseEventGroupTreeResult["orderEventGroups"];
  /**
   * The reduceLayoutGroups of useLayoutGroupsState.
   */
  reduceLayoutGroups: UseLayoutGroupsStateResult["reduceLayoutGroups"];
  /**
   * The toResetKey of useTableGroups.
   */
  toResetKey: UseTableGroupsResult["toResetKey"];
  /**
   * The toTableRows of useTable.
   */
  toTableRows: UseTableResult["toTableRows"];
}
