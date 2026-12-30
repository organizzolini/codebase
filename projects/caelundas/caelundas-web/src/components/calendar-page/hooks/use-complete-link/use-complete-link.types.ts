import type { ValuedAttribute } from "../../../calendar-frame/events-api.types";
import type { ViewSearch } from "../../../query-bar/hooks/use-calendar-query/hooks/use-calendar-catalog/use-calendar-catalog.types";
import type { CalendarSearch } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { RequiredFilter } from "@codebase/presentation";

// 🏷️ Types

/**
 * The link, and the attributes the database has.
 */
export interface UseCompleteLinkOptions {
  /** The rows, which say what filter is required. */
  attributes: readonly RequiredFilter[];
  search: CalendarSearch;
  /** None while they are unread. */
  valuedAttributes: readonly ValuedAttribute[] | undefined;
}

/**
 * What the database asks of the link.
 */
export interface UseCompleteLinkResult {
  /** What the link is rewritten to; none where it stands. */
  known: undefined | ViewSearch;
}
