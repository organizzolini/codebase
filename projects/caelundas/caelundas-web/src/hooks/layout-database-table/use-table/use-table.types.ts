import type { DayRange } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseTableCellsResult } from "../use-table-cells/use-table-cells.types";
import type { UseTableCellTextResult } from "./hooks/use-table-cell-text/use-table-cell-text.types";
import type { UseTableColumnsResult } from "./hooks/use-table-columns/use-table-columns.types";

// 🏷️ Types

/**
 * What table gives.
 */
export interface UseTableResult
  extends
    Pick<
      UseTableCellsResult,
      | "formatCellTime"
      | "getTagCellEntries"
      | "isPositionColumn"
      | "isTimeColumn"
    >,
    Pick<
      UseTableColumnsResult,
      "getColumnWidth" | "getTableWidth" | "resolveColumns"
    >,
    UseTableCellTextResult {
  /**
   * The day the table lists an event under, and whether.
   */
  getDayListing: (
    record: CalendarEventRecord,
    range: DayRange,
  ) => null | { day: string; ongoing: boolean };
}
