import { useCallback } from "react";

import { NO_GROUP } from "../../../../calendar-clusters.constants";

import type { CalendarGroupReference } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ClusterOptions } from "../../../../calendar-clusters.types";
import type {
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
   * The day an event inside one day of the layout falls on, else null.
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
   * Puts an event in the run of its group and day, or apart when it has no day.
   */
  const placeEvent = useCallback(
    (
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
    },
    [],
  );

  /**
   * Sorts the events into the runs of one group and day, apart from those that stay as they are.
   */
  const collectRuns = useCallback(
    (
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
          group: groupsOf.get(event) ?? NO_GROUP,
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
