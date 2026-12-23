import type { SortLevelInput } from "../../../../../../../../../../graphql/generated/operations";
import type { SkyfieldParameters } from "../../../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-parameters/use-skyfield-parameters.types";
import type { EventGroupLevelInput } from "../../../../../../../../../calendar-frame/events-api.types";
import type { EventFilterQuery } from "../../../../../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { LayoutParameters } from "../../use-layout-parameters.types";

// 🏷️ Types

/**
 * The calendar's URL search parameters: query strips, layout, and skyfield.
 */
export type CalendarSearch = LayoutParameters &
  QueryParameters &
  SkyfieldParameters;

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
   * How many top-level rows a page holds; 100 when absent.
   */
  limit?: number | undefined;
  /**
   * The ids of the groups that are open, each under an open parent; none open when absent.
   */
  open?: readonly string[] | undefined;
  /**
   * The page of the table's top-level rows, counting from 1; the first when absent.
   */
  page?: number | undefined;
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
  sort?: readonly SortLevelInput[] | undefined;
}
