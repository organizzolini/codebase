import type { EventGroupLevelInput } from "../../../../../../../../graphql/generated/operations";
import type { EventGroupField } from "../../../../components/event-group-model/event-groups.types";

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
