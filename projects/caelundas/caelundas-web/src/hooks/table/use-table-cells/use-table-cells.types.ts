import type {
  TableColumn,
  TagCellEntry,
} from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";

// 🏷️ Types

/**
 * Writes the text of the table's cells: times, durations and tag entries.
 */
export interface UseTableCellsResult {
  /**
   * A time as the table writes it, in the data's zone.
   */
  formatCellTime: (date: Date, timeZone: string) => string;
  /**
   * How long an event lasts as its largest units, or "Instant" when it lasts no time.
   */
  formatEventDuration: (record: CalendarEventRecord) => string;
  /**
   * What a column's cell shows for an event: its name, a time, or the tags it has beneath the column's tag.
   */
  getCellText: (
    record: CalendarEventRecord,
    column: TableColumn,
    timeZone: string,
  ) => string;
  /**
   * The tags an event has beneath a path, each once, with their ids and paths past it.
   */
  getTagCellEntries: (
    record: CalendarEventRecord,
    prefix: string,
  ) => TagCellEntry[];
  // TODO: Declare what the hook returns.
}
