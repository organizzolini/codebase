import type { UseEventGroupTreeResult } from "../../../../../timeline/hooks/use-timeline/hooks/use-event-group-tree/use-event-group-tree.types";
import type { UseCalendarDaysResult } from "../../../../../week/components/calendar-all-day/hooks/use-calendar-days/use-calendar-days.types";
import type { UseTableGroupsStateResult } from "../../../../components/table-groups-provider/hooks/use-table-groups-state/use-table-groups-state.types";
import type { UseTableGroupsResult } from "../../../use-table-groups/use-table-groups.types";
import type { UseTableResult } from "../../../use-table/use-table.types";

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
   * The reduceTableGroups of useTableGroupsState.
   */
  reduceTableGroups: UseTableGroupsStateResult["reduceTableGroups"];
  /**
   * The toResetKey of useTableGroups.
   */
  toResetKey: UseTableGroupsResult["toResetKey"];
  /**
   * The toTableRows of useTable.
   */
  toTableRows: UseTableResult["toTableRows"];
}
