import type { MetricGroup } from "../../../../../../../components/calendar-display/calendar-metrics/calendar-metrics.types";
import type { PickedGroup } from "../../../../../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";

// 🏷️ Types

/**
 * Finds the group a pick opens.
 */
export interface UsePickedGroupResult {
  /**
   * A tree's group by id.
   */
  toPickedGroup: (
    groups: readonly MetricGroup[],
    id: string,
    color: string | undefined,
  ) => PickedGroup | undefined;
  // TODO: Declare what the hook returns.
}
