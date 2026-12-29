import type { TimelineScale } from "../../../../layout-names.types";
import type { CalendarSearch } from "../../../use-layout-query/calendar-search.types";
import type { LinkDays } from "../../use-layout.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the date rules give.
 */
export interface UseDateRulesResult {
  /** The link's date rule as written, a word unresolved, or nothing. */
  readLinkDays: (
    filter: readonly QueryFilterRule[] | undefined,
  ) => LinkDays | undefined;
  /** The timeline's scale over the link's days. */
  readTimelineScale: (
    filter: readonly QueryFilterRule[] | undefined,
  ) => TimelineScale;
  /** The rule keeping the events that run on these days. */
  toDateRule: (dates: LinkDays) => QueryFilterRule;
  /** The link showing these days. */
  toDatesSearch: (
    previous: Readonly<CalendarSearch>,
    dates: LinkDays,
  ) => CalendarSearch;
}
