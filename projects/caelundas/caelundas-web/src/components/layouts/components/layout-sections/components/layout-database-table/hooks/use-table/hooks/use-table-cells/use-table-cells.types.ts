import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type {
  TableColumn,
  TagCellEntry,
} from "../../../../layout-database-table.types";

// 🏷️ Types

/**
 * A cell's text, and which columns lead or show time.
 */
export interface UseTableCellsResult {
  /**
   * A time as the table writes it, in the data's zone.
   */
  formatCellTime: (date: Date, timeZone: string) => string;
  /**
   * The values an event has of a field, each once.
   */
  getTagCellEntries: (
    record: CalendarEventRecord,
    prefix: string,
  ) => TagCellEntry[];
  /**
   * The names of the values an event has of a field.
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
