import type { EventGroupField } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { EventGroupLevelInput } from "../../../graphql/generated/operations";

// 🏷️ Types

/**
 * How ticked values change a grouping.
 */
export interface UseGroupStripChangeResult {
  /**
   * What tells one level from another.
   */
  levelKey: (level: EventGroupLevelInput) => string;
  /**
   * The grouping the ticked values mean.
   */
  toGrouping: (
    value: readonly string[],
    grouping: readonly EventGroupLevelInput[],
    fields: readonly EventGroupField[],
  ) => EventGroupLevelInput[];
  /**
   * The grouping a list click means.
   */
  toGroupingChange: (
    next: readonly string[],
    context: Readonly<{
      fields: readonly EventGroupField[];
      grouping: readonly EventGroupLevelInput[];
    }>,
  ) => EventGroupLevelInput[];
  /**
   * The levels the ticked values ask for, by key.
   */
  wantLevels: (
    value: readonly string[],
    fields: readonly EventGroupField[],
  ) => Map<string, EventGroupLevelInput>;
}
