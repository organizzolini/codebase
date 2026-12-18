import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { EventQueryPick } from "../../../../event-menu.types";

// 🏷️ Types

/**
 * What timing picks gives.
 */
export interface UseTimingPicksResult {
  /**
   * The timing rules an event can be filtered to: days, start.
   */
  listTimingPicks: (event: Readonly<CalendarEventRecord>) => {
    detail: string;
    icon: string;
    id: string;
    label: string;
    pick: EventQueryPick;
  }[];
}
