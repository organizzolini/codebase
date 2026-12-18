import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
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
