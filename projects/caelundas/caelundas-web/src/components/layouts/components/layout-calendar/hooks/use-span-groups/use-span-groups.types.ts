import type { EventGroupNode } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { CalendarPeriodBandProperties } from "../../components/calendar-month-grid/components/calendar-period-band/calendar-period-band";
import type { SpanGroupsView } from "../../layout-calendar.types";

// 🏷️ Types

/**
 * What colors the groups, and the zone their days are read in.
 */
export type SpanGroupsOptions = Pick<
  CalendarPeriodBandProperties,
  "groupColors" | "timeZone"
>;

/**
 * What a bar, or an all-day column, draws.
 */
export interface UseSpanGroupsResult {
  /**
   * The groups running through a span, in the place they open; null until it is counted.
   */
  toSpanGroups: (
    drawn: Readonly<Pick<SpanGroupsView, "leftOut" | "place" | "span">>,
  ) => EventGroupNode[] | null;
}
