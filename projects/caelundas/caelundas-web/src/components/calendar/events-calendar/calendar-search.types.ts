import type { LayoutParameters } from "../../../hooks/layout/use-layout-parameters/use-layout-parameters.types";
import type { QueryParameters } from "../../../hooks/params/use-query-parameters/use-query-parameters.types";
import type { SkyfieldParameters } from "../../../hooks/params/use-skyfield-parameters/use-skyfield-parameters.types";

// 🏷️ Types

/**
 * The calendar's URL search parameters: query strips, layout, and skyfield.
 */
export type CalendarSearch = LayoutParameters &
  QueryParameters &
  SkyfieldParameters;
