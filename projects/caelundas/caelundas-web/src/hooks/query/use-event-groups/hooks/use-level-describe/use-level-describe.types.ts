import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  GroupParent,
  LevelContext,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";

// 🏷️ Types

/**
 * Describes and scopes the levels a grouping asks for.
 */
export interface UseLevelDescribeResult {
  /**
   * What describes a level's groups: its field.
   */
  describeLevel: (
    previous: EventGroupLevel | undefined,
    current: EventGroupLevel,
    fields: readonly EventGroupField[],
  ) => LevelContext;
  /**
   * What a level over every root's tags reads of a parent.
   */
  scopeLevel: (
    parent: GroupParent,
    context: LevelContext,
  ) => null | { named: LevelContext; within: string | undefined };
  // TODO: Declare what the hook returns.
}
