import type {
  TablePaging,
  TableRowModel,
} from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseTableColumnsResult } from "../use-table-columns/use-table-columns.types";

// 🏷️ Types

/**
 * What table row list takes.
 */
export interface UseTableRowListInput {
  /**
   * Orders two events by when they start.
   */
  compareByStart: (
    left: CalendarEventRecord,
    right: CalendarEventRecord,
  ) => number;
  /**
   * How many events a list shows.
   */
  getListLimit: UseTableColumnsResult["getListLimit"];
}

/**
 * What table row list gives.
 */
export interface UseTableRowListResult {
  /**
   * Adds a list's first events as rows, then a row for more.
   */
  appendEvents: (
    rows: TableRowModel[],
    list: Readonly<{
      depth: number;
      events: readonly CalendarEventRecord[];
      listId: string;
      paging: Readonly<TablePaging>;
      total?: number;
    }>,
  ) => void;
  /**
   * Adds each group as a row, depth first, and what is open.
   */
  appendGroups: (
    rows: TableRowModel[],
    groups: readonly EventGroupNode[],
    view: Readonly<
      TablePaging & { expanded: ReadonlySet<string>; isOrdered?: boolean }
    >,
  ) => void;
  /**
   * The table's rows, depth first: each group, then what is open.
   */
  toTableRows: (
    groups: readonly EventGroupNode[],
    events: readonly CalendarEventRecord[],
    view: Readonly<
      TablePaging & { expanded: ReadonlySet<string>; isOrdered?: boolean }
    >,
  ) => TableRowModel[];
}
