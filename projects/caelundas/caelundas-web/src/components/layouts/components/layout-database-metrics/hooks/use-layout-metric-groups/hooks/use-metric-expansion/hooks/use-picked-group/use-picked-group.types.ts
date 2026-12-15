import type { PickedGroup } from "../../../../../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";
import type { MetricGroup } from "../../../../../../../../../query-bar/components/query-data/components/data-api/events-api.types";

// 🏷️ Types

/**
 * Finds a group of the tree to name for the Group strip.
 */
export interface UsePickedGroupResult {
  /**
   * A tree's group by id, named for the Group strip in a color; none when absent.
   */
  findPickedGroup: (
    groups: readonly MetricGroup[],
    id: string,
    color: string | undefined,
  ) => PickedGroup | undefined;
}
