import { useCallback } from "react";

import {
  OPEN_END,
  OPEN_START,
} from "../../../../../../../../../calendar-frame/events-api.constants";
import { CLUSTER_ID_PREFIX } from "../../../../../../../layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.constants";
import {
  CLUSTER_MINIMUM_MILLISECONDS,
  MINUTE_MILLISECONDS,
} from "../../../use-layout-calendar-clusters/calendar-clusters.constants";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { CalendarGroupReference } from "../../../../../../../../hooks/use-pill/calendar-groups.types";
import type { ClusterOptions } from "../../../use-layout-calendar-clusters/calendar-clusters.types";
import type { MergeTally, UseMergeRunsResult } from "./use-merge-runs.types";

// 🧩 Hook

/**
 * Gives merge runs functions.
 */
export function useMergeRuns(): UseMergeRunsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * A block over the events' span, named for their group and count.
   */
  const createStandIn = useCallback(
    (
      cluster: readonly CalendarEventRecord[],
      group: CalendarGroupReference,
      color: string | undefined,
    ): CalendarEventRecord => {
      const [first] = cluster;

      if (first === undefined) {
        throw new Error("A cluster holds at least one event.");
      }

      const start = first.start ?? OPEN_START;
      const startTime = start.getTime();
      let endTime = startTime + CLUSTER_MINIMUM_MILLISECONDS;

      for (const member of cluster) {
        endTime = Math.max(endTime, (member.end ?? OPEN_END).getTime());
      }

      return {
        color: color ?? first.color,
        durationMinutes: Math.round(
          (endTime - startTime) / MINUTE_MILLISECONDS,
        ),
        end: new Date(endTime),
        id: `${CLUSTER_ID_PREFIX}${first.id}`,
        name: `${String(cluster.length)} ${group.label}`,
        note: `${String(cluster.length)} events run together here.`,
        start,
        tags: [],
        timezone: first.timezone,
      };
    },
    [],
  );

  /**
   * Stands in for a cluster, its id kept apart from other groups'.
   */
  const createGroupStandIn = useCallback(
    (
      run: Readonly<{
        cluster: readonly CalendarEventRecord[];
        group: CalendarGroupReference;
      }>,
      tally: Readonly<MergeTally>,
      options: ClusterOptions,
    ): CalendarEventRecord => {
      const { cluster, group } = run;
      const made = createStandIn(
        cluster,
        group,
        options.colors?.get(group.key ?? ""),
      );
      const standIn = tally.members.has(made.id)
        ? { ...made, id: `${made.id}|${group.id}` }
        : made;

      tally.groups.set(standIn.id, group);
      tally.members.set(standIn.id, cluster);

      return standIn;
    },
    [createStandIn],
  );

  /**
   * Stands one in for each cluster; lone events stay once.
   */
  const mergeRuns = useCallback(
    (
      clusters: readonly {
        cluster: CalendarEventRecord[];
        group: CalendarGroupReference;
      }[],
      options: ClusterOptions,
    ): MergeTally & { merged: CalendarEventRecord[] } => {
      const tally: MergeTally = { groups: new Map(), members: new Map() };
      // A set keeps an event in two groups once, in the order it came.
      const merged = new Set<CalendarEventRecord>();
      const taken = new Set<CalendarEventRecord>();

      for (const run of clusters) {
        if (run.cluster.length < Math.max(2, options.minimum)) {
          for (const event of run.cluster) {
            merged.add(event);
          }

          continue;
        }

        merged.add(createGroupStandIn(run, tally, options));

        for (const event of run.cluster) {
          taken.add(event);
        }
      }

      for (const event of taken) {
        merged.delete(event);
      }

      return { ...tally, merged: [...merged] };
    },
    [createGroupStandIn],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { mergeRuns };
}
