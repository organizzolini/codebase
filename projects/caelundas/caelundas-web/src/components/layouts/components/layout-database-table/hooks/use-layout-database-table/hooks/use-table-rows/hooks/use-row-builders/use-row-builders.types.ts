import type { UseCalendarDaysResult } from "../../../../../../../../hooks/use-calendar-days/use-calendar-days.types";
import type { UseEventGroupsResult } from "../../../../../../../../hooks/use-event-groups/use-event-groups.types";
import type { UseLayoutGroupsStateResult } from "../../../../../use-layout-groups-state/use-layout-groups-state.types";
import type { UseTableGroupsResult } from "../../../../../use-table-groups/use-table-groups.types";
import type { UseTableResult } from "../../../../../use-table/use-table.types";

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
