import type { SortLevelInput } from "../../../../../../graphql/generated/operations";
import type {
  EventGrouping,
  FilterRule,
} from "../../../../../calendar-frame/events-api.types";
import type { SkyfieldParameters } from "../../../../../skyfield/hooks/use-skyfield-parameters/use-skyfield-parameters.types";
import type { LayoutParameters } from "../../use-layout-parameters.types";
import type { QueryFoldableStrip } from "@codebase/presentation";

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
   * The API's filter rules, one of them the days shown; none when absent.
   */
  filter?: readonly FilterRule[] | undefined;
  /**
   * The folded query strips; none folded when absent.
   */
  fold?: readonly QueryFoldableStrip[] | undefined;
  /**
   * The levels the table and the timeline group events by, outermost
   * first, empty for none; each layout's default when absent.
   */
  group?: EventGrouping | undefined;
  /**
   * The ids of the groups that are open, each under an open parent; none open when absent.
   */
  open?: readonly string[] | undefined;
  /**
   * The page of the table's top-level rows, counting from 1; the first when absent.
   */
  page?: number | undefined;
  /**
   * The columns, attributes and metrics shown, first first; each kind's defaults when it names none.
   */
  select?: readonly string[] | undefined;
  /**
   * How many top-level rows a page holds; 100 when absent.
   */
  size?: number | undefined;
  /**
   * How the timeline orders its groups, the first sort first; by the first group's name when absent.
   */
  sort?: readonly SortLevelInput[] | undefined;
}
