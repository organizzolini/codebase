import { useCallback } from "react";

import {
  OPEN_END,
  OPEN_START,
} from "../../../../../../../calendar-frame/events-api.constants";
import { formatCalendarDate } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import {
  MINUTE_MILLISECONDS,
  NO_GROUP,
} from "../use-layout-calendar-clusters/calendar-clusters.constants";

import { useCollectRuns } from "./hooks/use-collect-runs/use-collect-runs";
import { useMergeRuns } from "./hooks/use-merge-runs/use-merge-runs";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { CalendarGroupReference } from "../../../../../../hooks/use-pill/calendar-groups.types";
import type {
  ClusteredEvents,
  ClusterOptions,
} from "../use-layout-calendar-clusters/calendar-clusters.types";
import type { UseClusterEventsResult } from "./use-cluster-events.types";

// 🧩 Hook

/**
 * Gives how one group's events that start close together in a day merge into a counted stand-in.
 */
export function useClusterEvents(): UseClusterEventsResult {
  // 🪝 Hooks
  const { mergeRuns } = useMergeRuns();
  const { collectRuns } = useCollectRuns({
    formatDate: formatCalendarDate,
  });

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Splits events into regions, each event joining one it overlaps or nears.
   */
  const splitRuns = useCallback(
    (
      events: readonly CalendarEventRecord[],
      gapMilliseconds: number,
    ): CalendarEventRecord[][] => {
      const runs: CalendarEventRecord[][] = [];
      let current: CalendarEventRecord[] = [];
      let regionStart = Number.POSITIVE_INFINITY;
      let regionEnd = Number.NEGATIVE_INFINITY;

      for (const event of events) {
        const start = (event.start ?? OPEN_START).getTime();

        // Overlapping the region joins it, as does starting near its first event,
        // so a chain of near starts never stretches a block across the day.
        if (start > regionEnd && start - regionStart > gapMilliseconds) {
          runs.push(current);
          current = [];
          regionStart = start;
        }

        current.push(event);
        regionStart = Math.min(regionStart, start);
        regionEnd = Math.max(regionEnd, (event.end ?? OPEN_END).getTime());
      }

      if (current.length > 0) {
        runs.push(current);
      }

      return runs;
    },
    [],
  );

  /**
   * Merges events starting close together into counted stand-ins; long events stay.
   */
  const clusterEvents = useCallback(
    (
      events: readonly CalendarEventRecord[],
      options: ClusterOptions,
    ): ClusteredEvents => {
      if (!options.enabled) {
        return { events: [...events], groups: new Map(), members: new Map() };
      }

      // Named here, a frame above the runs, which keeps every stack beneath shallow.
      const groupsOf = new Map<
        CalendarEventRecord,
        readonly CalendarGroupReference[]
      >();

      for (const event of events) {
        const groups = options.groupsOf(event);

        groupsOf.set(event, groups.length === 0 ? [NO_GROUP] : groups);
      }

      const { kept, runs } = collectRuns(
        events.toSorted(
          (left, right) =>
            (left.start ?? OPEN_START).getTime() -
            (right.start ?? OPEN_START).getTime(),
        ),
        { groupsOf, options },
      );
      // Split here too, so no stack beneath goes deeper for it.
      const clusters: {
        cluster: CalendarEventRecord[];
        group: CalendarGroupReference;
      }[] = [];

      for (const run of runs.values()) {
        for (const cluster of splitRuns(
          run.events,
          options.gapMinutes * MINUTE_MILLISECONDS,
        )) {
          clusters.push({ cluster, group: run.group });
        }
      }

      const { groups, members, merged } = mergeRuns(clusters, options);

      return {
        events: [...kept, ...merged].toSorted(
          (left, right) =>
            (left.start ?? OPEN_START).getTime() -
            (right.start ?? OPEN_START).getTime(),
        ),
        groups,
        members,
      };
    },
    [collectRuns, mergeRuns, splitRuns],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { clusterEvents };
}
