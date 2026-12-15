import { useCallback } from "react";

import { NO_GROUP } from "../../../../components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/calendar-clusters.constants";

import type { ClusterOptions } from "../../../../components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/calendar-clusters.types";
import type { CalendarGroupReference } from "../../../../components/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../components/query-bar/components/query-data/components/data-loader/calendar-records.types";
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
   * Puts an event in each of its groups' runs, or apart.
   */
  const placeEvent = useCallback(
    (
      places: Readonly<{
        kept: CalendarEventRecord[];
        runs: Runs;
      }>,
      event: CalendarEventRecord,
      where: Readonly<{
        day: null | string;
        groups: readonly CalendarGroupReference[];
      }>,
    ): void => {
      if (where.day === null) {
        places.kept.push(event);

        return;
      }

      for (const group of where.groups) {
        const key = `${group.id}|${where.day}`;
        const run = places.runs.get(key);

        if (run === undefined) {
          places.runs.set(key, { events: [event], group });
        } else {
          run.events.push(event);
        }
      }
    },
    [],
  );

  /**
   * Sorts events into group-and-day runs, apart from those left as they are.
   */
  const collectRuns = useCallback(
    (
      events: readonly CalendarEventRecord[],
      context: Readonly<{
        groupsOf: ReadonlyMap<
          CalendarEventRecord,
          readonly CalendarGroupReference[]
        >;
        options: ClusterOptions;
      }>,
    ): { kept: CalendarEventRecord[]; runs: Runs } => {
      const { groupsOf, options } = context;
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

        placeEvent({ kept, runs }, event, {
          day: getRunDay(startDay, endDay, options),
          groups: groupsOf.get(event) ?? [NO_GROUP],
        });
      }

      return { kept, runs };
    },
    [formatDate, getRunDay, placeEvent],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { collectRuns };
}
