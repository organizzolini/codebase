import type { TableColumn } from "../../../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type {
  EventFilterGroupInput,
  EventGroupLevelInput,
} from "../../../../../../../graphql/generated/operations";
import type { QuerySortLevel } from "../../../sort-strip/sort-strip.types";
import type { PageQuery } from "../data-api/events-api.types";

// 🏷️ Types

/**
 * What the table's groups are read by: the days, filter, grouping, sort, columns, colors and page.
 */
export interface ToTableQueryOptions {
  anchor: Date;
  /**
   * The ids of the columns the link names; the defaults when absent.
   */
  columnIds?: readonly string[] | undefined;
  /**
   * The filter as the API reads it.
   */
  filter?: EventFilterGroupInput | null | undefined;
  grouping: readonly EventGroupLevelInput[];
  /**
   * Whether the events are colored, which asks for every tag.
   */
  hasColors: boolean;
  lastDay?: string | undefined;
  pageQuery?: PageQuery | undefined;
  /**
   * The columns the table shows, counted in each group.
   */
  shown: readonly TableColumn[];
  sort?: readonly QuerySortLevel[] | undefined;
}
