import type { UseTableGroupsResult } from "../../../../layout-database-table/use-table-groups/use-table-groups.types";
import type { UseTableResult } from "../../../../layout-database-table/use-table/use-table.types";
import type { UseLayoutGroupsStateResult } from "../../../../layouts/use-layout-groups-state/use-layout-groups-state.types";
import type { UseCalendarRangeResult } from "../../../../query-data/use-calendar-range/use-calendar-range.types";
import type { UseEventGroupsResult } from "../../../../query-data/use-event-groups/use-event-groups.types";

// 🏷️ Types

/**
 * What row builders gives.
 */
export interface UseRowBuildersResult {
  /**
   * The buildEventGroups of useEventGroups.
   */
  buildEventGroups: UseEventGroupsResult["buildEventGroups"];
  /**
   * The getLevelIcons of useTableGroups.
   */
  getLevelIcons: UseTableGroupsResult["getLevelIcons"];
  /**
   * The getRangeDates of useCalendarRange.
   */
  getRangeDates: UseCalendarRangeResult["getRangeDates"];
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
   * The orderEventGroups of useEventGroups.
   */
  orderEventGroups: UseEventGroupsResult["orderEventGroups"];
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
