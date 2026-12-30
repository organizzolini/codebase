import type { EventSpan } from "../../../../../calendar-frame/events-api.types";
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
 * What a bar, an all-day column, or a cell draws.
 */
export interface UseSpanGroupsResult {
  /**
   * A day's or month's groups, less its bar's; null until that is counted.
   */
  /** Whether any of the spans is still to be counted. */
  isUnread: (wanted: readonly EventSpan[]) => boolean;
  toCellGroups: (
    period: string,
    leftOut: Readonly<EventSpan>,
  ) => EventGroupNode[] | null;
  /**
   * The groups running through a span, in the place they open; null until it is counted.
   */
  toSpanGroups: (
    drawn: Readonly<Pick<SpanGroupsView, "leftOut" | "place" | "span">>,
  ) => EventGroupNode[] | null;
}
