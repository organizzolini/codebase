import { useMemo } from "react";

import {
  CLUSTER_ID_PREFIX,
  CLUSTER_MINIMUM_MILLISECONDS,
  MINUTE_MILLISECONDS,
} from "../../../../calendar-clusters.constants";

import type { CalendarGroupReference } from "../../../../../../../../../components/calendar-display/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseStandInResult } from "./use-stand-in.types";

// 🧩 Hook

/**
 * Holds splitRuns, createStandIn.
 */
export function useStandIn(): UseStandInResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Splits one group's events into regions of time that overlap or abut. */
    const splitRuns = (
      events: readonly CalendarEventRecord[],
      gapMilliseconds: number,
    ): CalendarEventRecord[][] => {
      const runs: CalendarEventRecord[][] = [];
      let current: CalendarEventRecord[] = [];
      let regionEnd = Number.NEGATIVE_INFINITY;

      for (const event of events) {
        const [first] = current;

        // Overlapping the region joins it, as does starting near its first event,
        // so a chain of near starts never stretches a block across the day.
        if (
          first !== undefined &&
          event.start.getTime() > regionEnd &&
          event.start.getTime() - first.start.getTime() > gapMilliseconds
        ) {
          runs.push(current);
          current = [];
          regionEnd = Number.NEGATIVE_INFINITY;
        }

        current.push(event);
        regionEnd = Math.max(regionEnd, event.end.getTime());
      }

      if (current.length > 0) {
        runs.push(current);
      }

      return runs;
    };
    /** Stands one cluster in for its events: one block, counted. */
    const createStandIn = (
      cluster: readonly CalendarEventRecord[],
      group: CalendarGroupReference,
      color: string | undefined,
    ): CalendarEventRecord => {
      const [first] = cluster;

      if (first === undefined) {
        throw new Error("A cluster holds at least one event.");
      }

      const startTime = first.start.getTime();
      let endTime = startTime + CLUSTER_MINIMUM_MILLISECONDS;

      for (const member of cluster) {
        endTime = Math.max(endTime, member.end.getTime());
      }

      return {
        color: color ?? first.color,
        durationMinutes: Math.round(
          (endTime - startTime) / MINUTE_MILLISECONDS,
        ),
        end: new Date(endTime),
        groups: [],
        id: `${CLUSTER_ID_PREFIX}${first.id}`,
        name: `${String(cluster.length)} ${group.label}`,
        note: `${String(cluster.length)} events run together here.`,
        start: first.start,
        tags: [],
        timezone: first.timezone,
      };
    };

    return { createStandIn, splitRuns };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
