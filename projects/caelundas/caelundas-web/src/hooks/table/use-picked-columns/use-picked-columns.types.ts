import type { TableColumn } from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { EventGroupField } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * The columns the table shows, and what they come from.
 */
export interface UsePickedColumnsResult {
  /**
   * The columns shown: the group or number column, then the ones picked.
   */
  columns: TableColumn[];
  /**
   * The fields the facets offer to group and pick columns by.
   */
  fields: EventGroupField[];
  /**
   * The style that sets the table as wide as its columns.
   */
  tableStyle: CSSProperties;
  // TODO: Declare what the hook returns.
}
