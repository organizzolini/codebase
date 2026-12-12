import type { EventGroupLevelInput } from "../../../../../../graphql/generated/operations";
import type { EventFilterQuery } from "../../../../components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupField } from "../../../../components/group-strip/components/event-group-model/event-groups.types";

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
    grouping: readonly EventGroupLevelInput[],
    fields: readonly EventGroupField[],
  ) => EventFilterQuery;
}
