import type { EventGroupLevelInput } from "../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { EventGroupField } from "../../../use-group-query/event-groups.types";

// 🏷️ Types

/**
 * What the event group fields yield.
 */
export interface UseEventGroupFieldsResult {
  /**
   * Every tag root as a level of its own, in order.
   */
  getRootGrouping: (
    fields: readonly EventGroupField[],
  ) => readonly EventGroupLevelInput[];
}
