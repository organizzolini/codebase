import { useMemo } from "react";

import { formatCalendarDate } from "../../../../../../../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";
import { NO_GROUP } from "../../../../calendar-clusters.constants";
import { useRunDay } from "../use-run-day/use-run-day";

import type { CalendarGroupReference } from "../../../../../../../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { ClusterOptions } from "../../../../calendar-clusters.types";
import type { UseRunsResult } from "./use-runs.types";

// 🧩 Hook

/**
 * Holds collectRuns.
 */
export function useRuns(): UseRunsResult {
  // 🪝 Hooks
  const { placeEvent } = useRunDay();

  const { getRunDay } = useRunDay();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Sorts the events into the runs of one group and day. */
    const collectRuns = (
      events: readonly CalendarEventRecord[],
      context: Readonly<{
        groupsOf: ReadonlyMap<CalendarEventRecord, CalendarGroupReference>;
        options: ClusterOptions;
      }>,
    ): {
      kept: CalendarEventRecord[];
      runs: Map<
        string,
        { events: CalendarEventRecord[]; group: CalendarGroupReference }
      >;
    } => {
      const { groupsOf, options } = context;
      const kept: CalendarEventRecord[] = [];
      const runs = new Map<
        string,
        { events: CalendarEventRecord[]; group: CalendarGroupReference }
      >();

      // Ordered once here, so every run is already in order of start. Loops
      // rather than mapping callbacks keep the call stacks shallow.
      for (const event of events.toSorted(
        (left, right) => left.start.getTime() - right.start.getTime(),
      )) {
        // An event with a date that is no time is left as it is, never thrown at.
        const isTime =
          Number.isFinite(event.start.getTime()) &&
          Number.isFinite(event.end.getTime());
        // Read here rather than by a helper, which would add a frame to every stack beneath.
        const startDay = isTime
          ? formatCalendarDate(event.start, options.timeZone)
          : "";
        const endDay = isTime
          ? formatCalendarDate(
              new Date(
                Math.max(event.start.getTime(), event.end.getTime() - 1),
              ),
              options.timeZone,
            )
          : "";

        placeEvent({ kept, runs }, event, {
          day: getRunDay(startDay, endDay, options),
          group: groupsOf.get(event) ?? NO_GROUP,
        });
      }

      return { kept, runs };
    };

    return { collectRuns };
  }, [formatCalendarDate, placeEvent, getRunDay]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
