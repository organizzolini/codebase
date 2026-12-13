import type { UseTableGroupsResult } from "../../../../layout-database-table/use-table-groups/use-table-groups.types";
import type { UseTableResult } from "../../../../layout-database-table/use-table/use-table.types";
import type { UseLayoutGroupsStateResult } from "../../../../layouts/use-layout-groups-state/use-layout-groups-state.types";
import type { UseCalendarDaysResult } from "../../../../query-data/use-calendar-days/use-calendar-days.types";
import type { UseEventColorsResult } from "../../../../query-data/use-event-colors/use-event-colors.types";

// 🏷️ Types

/**
 * What row builders gives.
 */
export interface UseRowBuildersResult {
  /**
   * The colorEvents of useEventColors.
   */
  colorEvents: UseEventColorsResult["colorEvents"];
  /**
   * The getLevelIcons of useTableGroups.
   */
  getLevelIcons: UseTableGroupsResult["getLevelIcons"];
  /**
   * The getRangeDates of useCalendarDays.
   */
  getRangeDates: UseCalendarDaysResult["getRangeDates"];
  /**
   * The reduceLayoutGroups of useLayoutGroupsState.
   */
  reduceLayoutGroups: UseLayoutGroupsStateResult["reduceLayoutGroups"];
  /**
   * The toTableRows of useTable.
   */
  toTableRows: UseTableResult["toTableRows"];
}
