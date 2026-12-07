// 🏷️ Types

import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../../../../../../components/calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { TableRowModel } from "../../../../../../../components/layouts/table/table.types";
import type { EventGroupField } from "../../../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../../../../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";
import type { EventGroupLevelInput } from "../../../../../../../graphql/generated/operations";

/**
 * The events and how they are grouped, sorted, and ranged.
 */
export interface UseTableRowsOptions {
  anchor: Date;
  events: readonly CalendarEventRecord[];
  fields: readonly EventGroupField[];
  /**
   * The place of the first event of the page when the table is not grouped, from 1; the first when absent.
   */
  firstPosition?: number | undefined;
  grouping: readonly EventGroupLevelInput[];
  /**
   * The groups the API put on the page, in their order under the sort; every group, as built, when null.
   */
  groupOrder?: null | readonly GroupOrder[] | undefined;
  /**
   * The last day listed, as `YYYY-MM-DD`; the anchor's whole month when absent.
   */
  lastDay?: string | undefined;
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
