import type { TableColumn } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { CalendarEventRecord } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseDurationSpanResult } from "../../../../layout-database/use-metric-values/hooks/use-duration-span/use-duration-span.types";
import type { UseTableCellsResult } from "../../../use-table-cells/use-table-cells.types";

// 🏷️ Types

/**
 * What table cell text takes.
 */
export interface UseTableCellTextInput {
  /**
   * A time as the table writes it, in the data's zone.
   */
  formatCellTime: UseTableCellsResult["formatCellTime"];
  /**
   * Writes a number of minutes as units of time.
   */
  formatDurationSpan: UseDurationSpanResult["formatDurationSpan"];
  /**
   * The names of the tags an event has beneath a path.
   */
  getTagCellText: UseTableCellsResult["getTagCellText"];
}

/**
 * What table cell text gives.
 */
export interface UseTableCellTextResult {
  /**
   * How long an event lasts as its largest units, or "Instant".
   */
  formatEventDuration: (record: CalendarEventRecord) => string;
  /**
   * What a column's cell shows for an event: its name.
   */
  getCellText: (
    record: CalendarEventRecord,
    column: TableColumn,
    timeZone: string,
  ) => string;
}
