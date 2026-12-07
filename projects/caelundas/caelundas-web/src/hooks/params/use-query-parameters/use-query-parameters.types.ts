import type { UrlSort } from "../../../components/calendar/events-calendar/calendar-search.schemas";
import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  EventGroupLevelInput,
  EventSortLevelInput,
} from "../../../graphql/generated/operations";
import type { UseGroupQueryResult } from "../../query/use-group-query/use-group-query.types";
import type { UseSortQueryResult } from "../../query/use-sort-query/use-sort-query.types";
import type { UseFilteringResult } from "./hooks/use-filtering/use-filtering.types";
import type { UseSelectingResult } from "./hooks/use-selecting/use-selecting.types";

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
  group?: readonly EventGroupLevelInput[] | undefined;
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
  sort?: readonly UrlSort[] | undefined;
}

/**
 * Each operation's state and handlers.
 */
export type UseQueryParametersResult = Pick<
  UseFilteringResult,
  "filter" | "handleFilterChange"
> &
  UseSelectingResult & {
    /** The grouping levels the link names. */
    grouping: UseGroupQueryResult["value"];
    /** Writes a grouping to the link. */
    handleGroupingChange: UseGroupQueryResult["onChange"];
    /** Writes sort levels to the link, none for the default. */
    handleSortChange: UseSortQueryResult["onChange"];
    /** Whether the link names no grouping. */
    isDefaultGrouping: boolean;
    /** The sort levels the link names; none when it names none. */
    sort: readonly EventSortLevelInput[] | undefined;
  };
