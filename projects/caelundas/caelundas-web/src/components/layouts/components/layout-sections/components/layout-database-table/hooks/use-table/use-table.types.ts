import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { DayRange } from "../../layout-database-table.types";
import type { UseTableCellTextResult } from "./hooks/use-table-cell-text/use-table-cell-text.types";
import type { UseTableCellsResult } from "./hooks/use-table-cells/use-table-cells.types";
import type { resolveColumns } from "./use-table.utilities";

// 🏷️ Types

/**
 * What table gives.
 */
export interface UseTableResult
  extends
    Pick<
      UseTableCellsResult,
      | "formatCellTime"
      | "getAttributeCellEntries"
      | "isPositionColumn"
      | "isTimeColumn"
    >,
    UseTableCellTextResult {
  /**
   * The day the table lists an event under, and whether.
   */
  getDayListing: (
    record: CalendarEventRecord,
    range: DayRange,
  ) => null | { day: string; ongoing: boolean };
  /**
   * The columns a link's ids name, or the defaults.
   */
  resolveColumns: typeof resolveColumns;
}
