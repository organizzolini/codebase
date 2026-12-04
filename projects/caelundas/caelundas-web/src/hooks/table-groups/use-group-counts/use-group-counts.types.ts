import type {
  TableColumn,
  TableRowModel,
} from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Counts what the table's groups hold: distinct values per column, per group and per list.
 */
export interface UseGroupCountsResult {
  /**
   * How many distinct values a column has among a group's events: its own count for the name column, none for the group column.
   */
  countGroupValues: (
    node: EventGroupNode,
    column: TableColumn,
    timeZone: string,
  ) => number;
  /**
   * How many distinct values a group's row says for each column, in the columns' order.
   */
  getGroupCounts: (
    node: EventGroupNode,
    columns: readonly TableColumn[],
    timeZone: string,
  ) => number[];
  /**
   * The most events in one list, the events in all lists, and the rows shown; a list is a leaf group's events.
   */
  toListStats: (
    groups: readonly EventGroupNode[],
    events: readonly CalendarEventRecord[],
    rows: readonly TableRowModel[],
  ) => { longest: number; shown: number; total: number };
  // TODO: Declare what the hook returns.
}
