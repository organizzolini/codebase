import type { TableColumn } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { PageQuery } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { QuerySortLevel } from "../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type {
  EventFilterGroupInput,
  EventGroupLevelInput,
} from "../../../graphql/generated/operations";
import type { GroupLevelsQuery } from "../../query-data/use-group-levels/use-group-levels.types";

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

/**
 * What table query gives.
 */
export interface UseTableQueryResult {
  /**
   * What the table's groups are read by; named by its value, so it has no stable identity.
   */
  query: GroupLevelsQuery;
}
