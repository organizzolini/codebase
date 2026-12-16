import type { EventGroupLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { EventGroupField } from "../../../../../../../../hooks/use-group-query/event-groups.types";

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
