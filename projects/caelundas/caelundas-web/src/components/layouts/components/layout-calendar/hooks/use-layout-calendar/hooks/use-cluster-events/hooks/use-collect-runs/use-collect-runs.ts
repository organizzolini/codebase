import { useCallback } from "react";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { ClusterOptions } from "../../../use-layout-calendar-clusters/calendar-clusters.types";
import type {
  Runs,
  UseCollectRunsProperties,
  UseCollectRunsResult,
} from "./use-collect-runs.types";

// 🧩 Hook

/**
 * Gives collect runs functions.
 */
export function useCollectRuns(
  properties: Readonly<UseCollectRunsProperties>,
): UseCollectRunsResult {
  const { formatDate } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The day an event within one layout day falls on, else null.
   */
  const getRunDay = useCallback(
    (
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
    },
    [],
  );

  /**
   * Puts an event in its day's run, or apart.
   */
  const placeEvent = useCallback(
    (
      places: Readonly<{
        kept: CalendarEventRecord[];
        runs: Runs;
      }>,
      event: CalendarEventRecord,
      day: null | string,
    ): void => {
      if (day === null) {
        places.kept.push(event);

        return;
      }

      const run = places.runs.get(day);

      if (run === undefined) {
        places.runs.set(day, [event]);
      } else {
        run.push(event);
      }
    },
    [],
  );

  /**
   * Sorts events into day runs, apart from those left as they are.
   */
  const collectRuns = useCallback(
    (
      events: readonly CalendarEventRecord[],
      options: ClusterOptions,
    ): { kept: CalendarEventRecord[]; runs: Runs } => {
      const kept: CalendarEventRecord[] = [];
      const runs: Runs = new Map();

      // The events come in order of start, so every run is already in order.
      for (const event of events) {
        // An event with a date that is no time is left as it is, never thrown at.
        const isTime =
          Number.isFinite(event.start.getTime()) &&
          Number.isFinite(event.end.getTime());
        // Read here rather than by a helper, which would add a frame to every stack beneath.
        const startDay = isTime
          ? formatDate(event.start, options.timeZone)
          : "";
        const endDay = isTime
          ? formatDate(
              new Date(
                Math.max(event.start.getTime(), event.end.getTime() - 1),
              ),
              options.timeZone,
            )
          : "";

        placeEvent({ kept, runs }, event, getRunDay(startDay, endDay, options));
      }

      return { kept, runs };
    },
    [formatDate, getRunDay, placeEvent],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { collectRuns };
}
