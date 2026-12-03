// 🏷️ Types

import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../components/calendar-page/events-calendar/components/calendar-loader/calendar-records.types";
import type { TableRowModel } from "../../components/layouts/table/table.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../components/query-bar/group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../components/query-bar/group-strip/components/event-group-tree/event-group-tree.types";

/**
 * The events and how they are grouped, sorted, and ranged.
 */
export interface UseTableRowsOptions {
  anchor: Date;
  dayCount: number;
  events: readonly CalendarEventRecord[];
  fields: readonly EventGroupField[];
  grouping: readonly EventGroupLevel[];
  /**
   * The order the API gave the groups under the sort; as built when null.
   */
  groupOrder?: null | readonly GroupOrder[] | undefined;
  sort: readonly GroupSort[] | undefined;
  timeZone: string;
}

/**
 * The table's rows and its handlers.
 */
export interface UseTableRowsResult {
  /**
   * The icon of each grouping level's field, for a derived field.
   */
  levelIcons: readonly (string | undefined)[];
  /**
   * Loads another page of a list, by its group's id and how many of it show.
   */
  more: (listId: string, shown: number) => void;
  rows: TableRowModel[];
  /**
   * Opens a closed group and closes an open one, by its id.
   */
  toggle: (id: string) => void;
}
