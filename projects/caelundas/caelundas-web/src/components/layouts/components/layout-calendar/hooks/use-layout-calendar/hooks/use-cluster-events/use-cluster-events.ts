import { useCallback } from "react";

import { formatCalendarDate } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import { useCollectRuns } from "./hooks/use-collect-runs/use-collect-runs";
import { useFindStretches } from "./hooks/use-find-stretches/use-find-stretches";
import { useMergeRuns } from "./hooks/use-merge-runs/use-merge-runs";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  ClusteredEvents,
  ClusterOptions,
} from "../use-layout-calendar-clusters/calendar-clusters.types";
import type { UseClusterEventsResult } from "./use-cluster-events.types";

// 🧩 Hook

/**
 * Gives how each group's events in a day's crowded stretch merge into a counted stand-in.
 */
export function useClusterEvents(): UseClusterEventsResult {
  // 🪝 Hooks
  const { mergeRuns } = useMergeRuns();
  const { collectRuns } = useCollectRuns({
    formatDate: formatCalendarDate,
  });
  const { findStretches } = useFindStretches();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Merges each group's crowded events into counted stand-ins.
   */
  const clusterEvents = useCallback(
    (
      events: readonly CalendarEventRecord[],
      options: ClusterOptions,
    ): ClusteredEvents => {
      const { limit } = options;

      if (limit === undefined) {
        return { events: [...events], groups: new Map(), members: new Map() };
      }

      const { kept, runs } = collectRuns(
        events.toSorted(
          (left, right) => left.start.getTime() - right.start.getTime(),
        ),
        options,
      );
      const stretches: ReadonlySet<CalendarEventRecord>[] = [];

      for (const run of runs.values()) {
        const found = findStretches(run, limit);

        kept.push(...found.quiet);
        stretches.push(...found.stretches);
      }

      const { groups, members, merged } = mergeRuns(stretches, options);

      return {
        events: [...kept, ...merged].toSorted(
          (left, right) => left.start.getTime() - right.start.getTime(),
        ),
        groups,
        members,
      };
    },
    [collectRuns, findStretches, mergeRuns],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { clusterEvents };
}
