import type { CalendarGroupReference } from "../../../../../../../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { ClusterOptions } from "../../../../calendar-clusters.types";

// 🏷️ Types

/**
 * Holds placeEvent, getRunDay.
 */
export interface UseRunDayResult {
  /**
   * The day an event inside one day of the view falls on, else null.
   */
  getRunDay: (
    startDay: string,
    endDay: string,
    options: ClusterOptions,
  ) => null | string;
  /**
   * Puts an event in the run of its group and day, or apart when it has no day.
   */
  placeEvent: (
    places: Readonly<{
      kept: CalendarEventRecord[];
      runs: Map<
        string,
        { events: CalendarEventRecord[]; group: CalendarGroupReference }
      >;
    }>,
    event: CalendarEventRecord,
    where: Readonly<{ day: null | string; group: CalendarGroupReference }>,
  ) => void;
  // TODO: Declare what the hook returns.
}
