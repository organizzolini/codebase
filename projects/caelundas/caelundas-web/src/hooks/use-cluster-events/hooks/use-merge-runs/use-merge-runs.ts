import { useCallback } from "react";

import {
  CLUSTER_MINIMUM_MILLISECONDS,
  MINUTE_MILLISECONDS,
} from "../../../../components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/calendar-clusters.constants";
import { CLUSTER_ID_PREFIX } from "../../../use-event-label/use-event-label.constants";

import type { ClusterOptions } from "../../../../components/layouts/components/layout-calendar/hooks/use-layout-calendar/hooks/use-layout-calendar-clusters/calendar-clusters.types";
import type { CalendarGroupReference } from "../../../../components/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../components/query-bar/components/query-data/components/data-loader/calendar-records.types";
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
