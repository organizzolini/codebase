import type { CalendarSearch } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { CalendarData } from "../../components/index-calendar/calendar-loader.types";

// 🏷️ Types

/**
 * The link, and what its load gave.
 */
export interface UseShownPageOptions {
  /** The loaded page; none until the first lands. */
  data: CalendarData | undefined;
  search: CalendarSearch;
}

/**
 * The page to draw.
 */
export interface UseShownPageResult {
  /** Whether the events are still to land. */
  isLoading: boolean;
  /** The loaded page, else one with the link's controls alone. */
  loaded: CalendarData;
}
