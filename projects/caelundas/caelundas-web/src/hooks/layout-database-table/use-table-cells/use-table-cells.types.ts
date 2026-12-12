import type {
  TableColumn,
  TagCellEntry,
} from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * What the table writes in a cell, and which columns lead or show a time.
 */
export interface UseTableCellsResult {
  /**
   * A time as the table writes it, in the data's zone.
   */
  formatCellTime: (date: Date, timeZone: string) => string;
  /**
   * The tags an event has beneath a path, each once, with their ids and paths past it.
   */
  getTagCellEntries: (
    record: CalendarEventRecord,
    prefix: string,
  ) => TagCellEntry[];
  /**
   * The names of the tags an event has at or beneath a path.
   */
  getTagCellText: (record: CalendarEventRecord, prefix: string) => string;
  /**
   * Whether a column leads the table and says an event's place in its list.
   */
  isPositionColumn: (column: TableColumn) => boolean;
  /**
   * Whether a column shows a time or a length of time.
   */
  isTimeColumn: (column: TableColumn) => boolean;
}
