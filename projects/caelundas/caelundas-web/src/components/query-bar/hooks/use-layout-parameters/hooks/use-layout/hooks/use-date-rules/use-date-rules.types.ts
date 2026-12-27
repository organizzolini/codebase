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
  /** The rule keeping the events that run on these days. */
  toDateRule: (dates: LinkDays) => QueryFilterRule;
  /** The link showing these days, from their first page. */
  toDatesSearch: (
    previous: Readonly<CalendarSearch>,
    dates: LinkDays,
  ) => CalendarSearch;
  /** The first page at the size held. */
  toFirstPage: (
    pagination: CalendarSearch["pagination"],
  ) => CalendarSearch["pagination"];
}
