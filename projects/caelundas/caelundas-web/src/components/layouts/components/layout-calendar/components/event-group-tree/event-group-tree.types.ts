import type {
  EventGroupKeyFieldsFragment,
  EventGroupLevelInput,
} from "../../../../../../graphql/generated/operations";
import type {
  EventGroupField,
  EventGroupNode,
} from "../../../../../query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * A level's events in one group, and its key.
 */
export interface KeyedBucket {
  events: CalendarEventRecord[];
  key: EventGroupKeyFieldsFragment | null;
}

/**
 * What groups loaded events by their keys: grouping, fields, colors.
 */
export interface KeyedGroupsView {
  /**
   * Colors an event as the loaded ones are; they stay uncolored when absent.
   */
  colorOf: ((event: CalendarEventRecord) => null | string) | undefined;
  /**
   * The groups' colors by tag id; none when colors are off.
   */
  colors: ReadonlyMap<string, string> | undefined;
  /**
   * The tag roots and derived fields the grouping names.
   */
  fields: readonly EventGroupField[];
  /**
   * The levels the groups nest by.
   */
  grouping: readonly EventGroupLevelInput[];
}

/**
 * A group, or the root, whose events a level splits.
 */
export interface KeyedParent {
  children: EventGroupNode[];
  /**
   * What its groups with no color of their own take.
   */
  color?: string | undefined;
  events: readonly CalendarEventRecord[];
  id: string;
  key: null | string;
  label?: string;
  tagPath?: null | string;
}
