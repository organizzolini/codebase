import { useMemo } from "react";

import type { CalendarGroupReference } from "../../../../../../../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { ClusterOptions } from "../../../../calendar-clusters.types";
import type { UseRunDayResult } from "./use-run-day.types";

// 🧩 Hook

/**
 * Holds placeEvent, getRunDay.
 */
export function useRunDay(): UseRunDayResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Puts an event in the run of its group and day. */
    const placeEvent = (
      places: Readonly<{
        kept: CalendarEventRecord[];
        runs: Map<
          string,
          { events: CalendarEventRecord[]; group: CalendarGroupReference }
        >;
      }>,
      event: CalendarEventRecord,
      where: Readonly<{ day: null | string; group: CalendarGroupReference }>,
    ): void => {
      const key = `${where.group.id}|${where.day ?? ""}`;
      const run = places.runs.get(key);

      if (where.day === null) {
        places.kept.push(event);
      } else if (run === undefined) {
        places.runs.set(key, { events: [event], group: where.group });
      } else {
        run.events.push(event);
      }
    };
    /** The day an event inside one day of the view falls on. */
    const getRunDay = (
      startDay: string,
      endDay: string,
      options: ClusterOptions,
    ): null | string => {
      return startDay !== "" &&
        startDay === endDay &&
        startDay >= options.firstDay &&
        startDay <= options.lastDay
        ? startDay
        : null;
    };

    return { getRunDay, placeEvent };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
