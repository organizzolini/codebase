import type { LayoutParameters as LayoutParameters } from "../../../hooks/use-layout-params/use-layout-params.types";
import type { QueryParameters as QueryParameters } from "../../../hooks/use-query-params/use-query-params.types";
import type { SkyfieldParameters as SkyfieldParameters } from "../../../hooks/use-skyfield-params/use-skyfield-params.types";

/**
 * The calendar's URL search parameters: the query strips', the layout's and the skyfield's.
 */
export type CalendarSearch = LayoutParameters &
  QueryParameters &
  SkyfieldParameters;
