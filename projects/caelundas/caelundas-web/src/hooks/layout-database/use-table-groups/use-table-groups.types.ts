import type { TableColumn } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * What table groups gives.
 */
export interface UseTableGroupsResult {
  /**
   * How many distinct values a column has among a group's events.
   */
  countGroupValues: (
    node: EventGroupNode,
    column: TableColumn,
    timeZone: string,
  ) => number;
  /**
   * How many distinct values a group's row says for each column.
   */
  getGroupCounts: (
    node: EventGroupNode,
    columns: readonly TableColumn[],
    timeZone: string,
  ) => number[];
  /**
   * The icon of each grouping level's field, for a derived field.
   */
  getLevelIcons: (levelsKey: string) => (string | undefined)[];
  /**
   * The groups the API listed on the page.
   */
  keepListedGroups: (
    groups: readonly EventGroupNode[],
    listed: null | readonly GroupOrder[] | undefined,
  ) => EventGroupNode[];
  /**
   * The ids of the first path through the groups: the first.
   */
  listFirstPath: (groups: readonly EventGroupNode[]) => string[];
  /**
   * The id of every group of the tree, at every level.
   */
  listGroupIds: (groups: readonly EventGroupNode[]) => string[];
  /**
   * The level of every group of the tree, in the order.
   */
  listGroupLevels: (groups: readonly EventGroupNode[]) => number[];
  /**
   * The table's data by value, so the pages loaded stay.
   */
  toResetKey: (
    data: Readonly<{
      anchor: Date;
      first: string;
      grouping: unknown;
      idsKey: string;
      last: string;
      listed: readonly CalendarEventRecord[];
      sort: unknown;
      timeZone: string;
    }>,
  ) => string;
}
