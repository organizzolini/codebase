import type { EventGroupLevelInput } from "../../../../../../../calendar-frame/events-api.types";
import type { EventFilterQuery } from "../../../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { EventGroupField } from "../../event-groups.types";

// 🏷️ Types

/**
 * What group rules gives.
 */
export interface UseGroupRulesResult {
  /**
   * The filter with a rule per Group-picked tag field: updated, dropped.
   */
  applyGroupRules: (
    filter: Readonly<EventFilterQuery>,
    grouping: readonly EventGroupLevelInput[],
    fields: readonly EventGroupField[],
  ) => EventFilterQuery;
}
