import type {
  EventGroupKeyFieldsFragment,
  EventTagFieldsFragment,
  FacetValueFieldsFragment,
} from "../../../../../../../graphql/generated/operations";

// 🏷️ Types

/**
 * An astronomical event; equal start and end mark an instant.
 */
export interface CalendarEventRecord {
  /**
   * The color views paint it in, set by `colorEvents`; none for a view's default.
   */
  color: null | string;
  /**
   * Whole minutes from start to end, 0 for an instant.
   */
  durationMinutes: number;
  end: Date;
  /**
   * The groups an event falls in, one list per grouping level: several for several tags, none for no tag.
   */
  groups: EventGroupKeyFieldsFragment[][];
  id: string;
  name: string;
  note: string;
  start: Date;
  tags: EventTagFieldsFragment[];
  timezone: string;
}

/**
 * A half-open span of time: `start` is included and `end` is not.
 */
export interface DateSpan {
  end: Date;
  start: Date;
}

/**
 * The span the data covers, and its zone.
 */
export interface EventsDataset {
  count: number;
  end: Date;
  start: Date;
  timezone: string;
}

/**
 * A group the API ordered, by id, with its subgroups.
 */
export interface GroupOrder {
  children?: readonly GroupOrder[];
  /** How many distinct events the group holds, when the API counted them. */
  count?: number;
  id: string;
}

/**
 * A tag a menu lists, and whether it is only a folder.
 */
export interface OfferedValue {
  folder: boolean;
  value: FacetValueFieldsFragment;
}

/**
 * A menu flag: Filter, Group, Select or Sort.
 */
export type TagMenuFlag =
  | "isFilterable"
  | "isGroupable"
  | "isSelectable"
  | "isSortable";
