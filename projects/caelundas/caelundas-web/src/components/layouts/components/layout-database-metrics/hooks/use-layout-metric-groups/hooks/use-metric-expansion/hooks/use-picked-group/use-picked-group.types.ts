import type { MetricGroup } from "../../../../../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type { PickedGroup } from "../../../../../../../../../layout-groups-provider/hooks/use-layout-group-expansion/use-layout-group-expansion.types";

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
