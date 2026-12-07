import type { EventFilterQuery } from "../../../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  EventGroupField,
  EventGrouping,
} from "../../../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * What group rules gives.
 */
export interface UseGroupRulesResult {
  /**
   * The filter with a rule per Group-picked tag root: updated, dropped.
   */
  applyGroupRules: (
    filter: Readonly<EventFilterQuery>,
    grouping: EventGrouping,
    fields: readonly EventGroupField[],
  ) => EventFilterQuery;
}
