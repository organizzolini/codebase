import type {
  TablePaging,
  TableRowModel,
} from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Lays the table's events and groups out as the rows it draws.
 */
export interface UseTableModelResult {
  /**
   * The node colors of the top groups among rows, or none when colors are off.
   */
  createRowColors: (
    rows: readonly TableRowModel[],
    tagColors: ReadonlyMap<string, string> | undefined,
  ) => ReadonlyMap<string, string> | undefined;
  /**
   * The table's rows, depth first: each group, then what is open beneath it, a page of each list.
   */
  toTableRows: (
    groups: readonly EventGroupNode[],
    events: readonly CalendarEventRecord[],
    view: Readonly<
      TablePaging & { expanded: ReadonlySet<string>; isOrdered?: boolean }
    >,
  ) => TableRowModel[];
  // TODO: Declare what the hook returns.
}
