import type { LayoutParameters } from "../../../hooks/use-layout-params/use-layout-params.types";
import type { QueryParameters } from "../../../hooks/use-query-params/use-query-params.types";
import type { SkyfieldParameters } from "../../../hooks/use-skyfield-params/use-skyfield-params.types";

/**
 * The calendar's URL search parameters: query strips, layout, and skyfield.
 */
export type CalendarSearch = LayoutParameters &
  QueryParameters &
  SkyfieldParameters;
