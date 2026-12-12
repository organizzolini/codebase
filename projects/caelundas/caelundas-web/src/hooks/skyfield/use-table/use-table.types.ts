import type {
  DayRange,
  TableColumn,
  TablePaging,
  TableRowModel,
  TagCellEntry,
} from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { DateRangeValue } from "../../../components/page/calendar-date-picker/calendar-date-picker.types";
import type {
  EventGroupField,
  EventGroupNode,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { CalendarNavigation } from "../../calendar/use-calendar-navigation/use-calendar-navigation.types";

// 🏷️ Types

/**
 * What table gives.
 */
export interface UseTableResult {
  /**
   * What the toolbar calls on the table: the days it lists.
   */
  createTableNavigation: (
    context: Readonly<{
      anchor: Date;
      lastDay?: string | undefined;
      onRangeChange?: ((range: DateRangeValue) => void) | undefined;
      timeZone: string;
    }>,
  ) => CalendarNavigation;
  /**
   * A time as the table writes it, in the data's zone.
   */
  formatCellTime: (date: Date, timeZone: string) => string;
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
  /**
   * A column's width as a CSS length.
   */
  getColumnWidth: (column: TableColumn) => string;
  /**
   * The day the table lists an event under, and whether.
   */
  getDayListing: (
    record: CalendarEventRecord,
    range: DayRange,
  ) => null | { day: string; ongoing: boolean };
  /**
   * The range of days from one day through another, one day.
   */
  getDayRange: (from: string, timeZone: string, lastDay?: string) => DayRange;
  /**
   * The width of the table, the whole of its room.
   */
  getTableWidth: (columns: readonly TableColumn[]) => string;
  /**
   * The tags an event has beneath a path, each once.
   */
  getTagCellEntries: (
    record: CalendarEventRecord,
    prefix: string,
  ) => TagCellEntry[];
  /**
   * Whether a column leads the table and says an event's place.
   */
  isPositionColumn: (column: TableColumn) => boolean;
  /**
   * Whether a column shows a time or a length of time.
   */
  isTimeColumn: (column: TableColumn) => boolean;
  /**
   * The columns a link's ids name, in order; unknown ids.
   */
  resolveColumns: (
    ids: readonly string[] | undefined,
    fields: readonly EventGroupField[],
  ) => TableColumn[];
  /**
   * The open groups with one more opened, or closed again.
   */
  toggleExpanded: (expanded: ReadonlySet<string>, id: string) => Set<string>;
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
