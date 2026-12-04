import { useMemo } from "react";

import { formatCalendarDate } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-window/calendar-window.utilities";
import { MINUTE_MILLISECONDS } from "../../calendar-clusters.constants";

import { useRunDay } from "./hooks/use-run-day/use-run-day";
import { useRuns } from "./hooks/use-runs/use-runs";
import { useStandIn } from "./hooks/use-stand-in/use-stand-in";

import type { CalendarGroupReference } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  ClusteredEvents,
  ClusterOptions,
} from "../../calendar-clusters.types";
import type { UseClusterEventsResult } from "./use-cluster-events.types";

// 🧩 Hook

/**
 * Gathers events on a day into clusters and stand-ins.
 */
export function useClusterEvents(): UseClusterEventsResult {
  // 🪝 Hooks
  const { createStandIn, splitRuns } = useStandIn();

  const { collectRuns } = useRuns();

  const { getRunDay, placeEvent } = useRunDay();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Splits each run into clusters, standing one in for each larger cluster.
     */
    const mergeRuns = (
      runs: ReadonlyMap<
        string,
        { events: CalendarEventRecord[]; group: CalendarGroupReference }
      >,
      options: ClusterOptions,
    ): {
      groups: Map<string, CalendarGroupReference>;
      members: Map<string, readonly CalendarEventRecord[]>;
      merged: CalendarEventRecord[];
    } => {
      const groups = new Map<string, CalendarGroupReference>();
      const merged: CalendarEventRecord[] = [];
      const members = new Map<string, readonly CalendarEventRecord[]>();

      for (const run of runs.values()) {
        for (const cluster of splitRuns(
          run.events,
          options.gapMinutes * MINUTE_MILLISECONDS,
        )) {
          if (cluster.length < Math.max(2, options.minimum)) {
            merged.push(...cluster);
            continue;
          }

          const standIn = createStandIn(
            cluster,
            run.group,
            options.colors?.get(run.group.key ?? ""),
          );

          merged.push(standIn);
          groups.set(standIn.id, run.group);
          members.set(standIn.id, cluster);
        }
      }

      return { groups, members, merged };
    };
    /** Merges one group's close events in a day into a counted stand-in. */
    const clusterEvents = (
      events: readonly CalendarEventRecord[],
      options: ClusterOptions,
    ): ClusteredEvents => {
      if (!options.enabled) {
        return { events: [...events], groups: new Map(), members: new Map() };
      }

      // Named here, a frame above the runs, which keeps every stack beneath shallow.
      const groupsOf = new Map<CalendarEventRecord, CalendarGroupReference>();

      for (const event of events) {
        groupsOf.set(event, options.groupOf(event));
      }

      const { kept, runs } = collectRuns(events, { groupsOf, options });
      const { groups, members, merged } = mergeRuns(runs, options);

      return {
        events: [...kept, ...merged].toSorted(
          (left, right) => left.start.getTime() - right.start.getTime(),
        ),
        groups,
        members,
      };
    };

    return { clusterEvents };
  }, [
    formatCalendarDate,
    placeEvent,
    getRunDay,
    collectRuns,
    splitRuns,
    createStandIn,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
