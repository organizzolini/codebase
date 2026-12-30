import type { ValuedAttribute } from "../../../calendar-frame/events-api.types";
import type { ViewSearch } from "../../../query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog.types";
import type { CalendarSearch } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";

// 🏷️ Types

/**
 * The link, and the attributes the database has.
 */
export interface UseKnownViewOptions {
  search: CalendarSearch;
  /** None while they are unread. */
  valuedAttributes: readonly ValuedAttribute[] | undefined;
}

/**
 * The link's view in what the database has.
 */
export interface UseKnownViewResult {
  /** What the link is rewritten to; none where it stands. */
  known: undefined | ViewSearch;
}
