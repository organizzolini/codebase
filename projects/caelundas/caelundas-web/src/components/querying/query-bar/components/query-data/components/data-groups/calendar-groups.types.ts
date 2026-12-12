import type { EventGroupField } from "../../../group-strip/components/event-group-model/event-groups.types";
import type { QuerySortLevel } from "../../../sort-strip/sort-strip.types";

// 🏷️ Types

/**
 * Names a group: its id, its tag's id, and label.
 */
export interface CalendarGroupReference {
  id: string;
  /**
   * The tag's id, or null for the events that have no group.
   */
  key: null | string;
  label: string;
}

/**
 * What a cell's groups are built and ordered by.
 */
export interface CellGroupOrdering {
  /**
   * The sorts that measure a group, such as count; the cell orders them.
   */
  aggregates: readonly QuerySortLevel[];
  /**
   * The tag roots and derived fields a grouping names.
   */
  fields: readonly EventGroupField[];
  /**
   * Whether the API ordered the events, so groups keep their order.
   */
  isSorted: boolean;
  /**
   * Each root's place in order, default ones first.
   */
  roots: ReadonlyMap<string, number> | undefined;
}
