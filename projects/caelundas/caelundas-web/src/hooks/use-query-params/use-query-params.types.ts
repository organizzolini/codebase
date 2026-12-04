import type { EventFilterQuery } from "../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGrouping } from "../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../components/querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.types";
import type { ViewSelection } from "../../components/querying/query-bar/components/view-strip/view-strip.types";

// 🏷️ Types

/**
 * The URL parameters that say what the calendar queries: the query strips'.
 */
export interface QueryParameters {
  /**
   * The ReUI filter tree; no filter when absent.
   */
  filter?: EventFilterQuery | undefined;
  /**
   * The folded query strips, comma-separated (`select,group`); none folded when absent.
   */
  fold?: string | undefined;
  /**
   * The levels the table and the timeline group events by, outermost
   * first, empty for none; each layout's default when absent.
   */
  group?: EventGrouping | undefined;
  /**
   * The page of the table's top-level rows, counting from 1; the first when absent.
   */
  page?: number | undefined;
  /**
   * How many top-level rows a page holds; 100 when absent.
   */
  "page.size"?: number | undefined;
  /**
   * The columns the table shows, first first: `name`, `start`, `end`, or a tag's id; its default columns when absent.
   */
  "select.columns"?: readonly string[] | undefined;
  /**
   * The metrics the metric layouts measure, first first; each layout's defaults when absent.
   */
  "select.metrics"?: readonly string[] | undefined;
  /**
   * How the timeline orders its groups, the first sort first; by the first group's name when absent.
   */
  sort?: readonly GroupSort[] | undefined;
}

/**
 * What the query strips write to the link.
 */
export interface UseQueryParamsResult {
  handleColumnsChange: (columns: readonly string[] | undefined) => void;
  handleFilterChange: (filter: EventFilterQuery) => void;
  handleFoldChange: (fold: string | undefined) => void;
  handleGroupingChange: (grouping: EventGrouping) => void;
  handleMetricsChange: (metrics: readonly string[] | undefined) => void;
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (size: number) => void;
  handleSortChange: (sort: readonly GroupSort[] | undefined) => void;
  handleViewSelect: (selection: ViewSelection) => void;
}
