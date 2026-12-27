import type { EventGroupNode } from "../../../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { BandGroupsView } from "../../../../../../layout-calendar.types";
import type { CalendarPeriodBandProperties } from "../../calendar-period-band";

// 🏷️ Types

/**
 * What colors the groups, and the zone their days are read in.
 */
export type BandGroupsOptions = Pick<
  CalendarPeriodBandProperties,
  "groupColors" | "timeZone"
>;

/**
 * What a bar, or an all-day column, draws.
 */
export interface UseBandGroupsResult {
  /**
   * The groups running through a span, in the place they open; null until it is counted.
   */
  toBandGroups: (
    band: Readonly<Pick<BandGroupsView, "leftOut" | "place" | "span">>,
  ) => EventGroupNode[] | null;
}
