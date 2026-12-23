import type { EventGroupLevelInput } from "../../../../../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";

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
