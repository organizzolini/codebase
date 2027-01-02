import type { FacetsGrouping } from "../../../../../calendar-frame/events-api.types";
import type { SkyfieldParameters } from "../../../../../skyfield/hooks/use-skyfield-parameters/use-skyfield-parameters.types";
import type { LayoutParameters } from "../../use-layout-parameters.types";
import type { QueryState } from "@codebase/presentation";

// 🏷️ Types

/**
 * The calendar's URL search parameters: query strips, layout, and skyfield.
 */
export type CalendarSearch = LayoutParameters &
  QueryParameters &
  SkyfieldParameters & {
    /** Whether the notifications dialog is open. */
    notifications?: "open" | undefined;
  };

/**
 * The URL parameters saying what is queried: the shared strips' state.
 */
export interface QueryParameters extends Pick<
  QueryState,
  "filtering" | "pagination" | "selecting" | "sorting"
> {
  /**
   * The facets events group by, outermost first; each layout's default when absent.
   */
  grouping?: FacetsGrouping | undefined;
  /**
   * The ids of the groups that are open, each under an open parent; none open when absent.
   */
  open?: readonly string[] | undefined;
}
