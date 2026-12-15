import type { EventGroupField } from "../../../group-strip/components/event-group-model/event-groups.types";
import type { GroupOrder } from "../data-loader/calendar-records.types";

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
   * The tag roots and derived fields a grouping names.
   */
  fields: readonly EventGroupField[];
  /**
   * The API's order of the groups of the whole range; tag order when absent.
   */
  groupOrder?: null | readonly GroupOrder[] | undefined;
}
