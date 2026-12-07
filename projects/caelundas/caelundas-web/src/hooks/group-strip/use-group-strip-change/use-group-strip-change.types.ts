import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * How ticked values change a grouping.
 */
export interface UseGroupStripChangeResult {
  /**
   * What tells one level from another.
   */
  levelKey: (level: EventGroupLevel) => string;
  /**
   * The grouping the ticked values mean.
   */
  toGrouping: (
    value: readonly string[],
    grouping: readonly EventGroupLevel[],
    fields: readonly EventGroupField[],
  ) => EventGroupLevel[];
  /**
   * The grouping a list click means.
   */
  toGroupingChange: (
    next: readonly string[],
    context: Readonly<{
      fields: readonly EventGroupField[];
      grouping: readonly EventGroupLevel[];
    }>,
  ) => EventGroupLevel[];
  /**
   * The levels the ticked values ask for, by key.
   */
  wantLevels: (
    value: readonly string[],
    fields: readonly EventGroupField[],
  ) => Map<string, EventGroupLevel>;
}
