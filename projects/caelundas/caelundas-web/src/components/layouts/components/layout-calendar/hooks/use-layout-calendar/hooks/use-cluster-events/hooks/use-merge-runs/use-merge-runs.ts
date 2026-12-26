import { useCallback } from "react";

import { CLUSTER_ID_PREFIX } from "../../../../../../../layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.constants";
import {
  CLUSTER_MINIMUM_MILLISECONDS,
  MINUTE_MILLISECONDS,
} from "../../../use-layout-calendar-clusters/calendar-clusters.constants";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { CalendarGroupReference } from "../../../../../../../../hooks/use-pill/calendar-groups.types";
import type { ClusterOptions } from "../../../use-layout-calendar-clusters/calendar-clusters.types";
import type {
  GroupCluster,
  MergeTally,
  UseMergeRunsResult,
} from "./use-merge-runs.types";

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
        attributes: [],
        color: color ?? first.color,
        durationMinutes: Math.round(
          (endTime - startTime) / MINUTE_MILLISECONDS,
        ),
        end: new Date(endTime),
        id: `${CLUSTER_ID_PREFIX}${first.id}`,
        name: `${String(cluster.length)} ${group.label}`,
        note: `${String(cluster.length)} events run together here.`,
        start: first.start,
        timezone: first.timezone,
      };
    },
    [],
  );

  /**
   * A stretch's events by group, in order of start.
   */
  const groupStretch = useCallback(
    (
      stretch: ReadonlySet<CalendarEventRecord>,
      groupOf: ClusterOptions["groupOf"],
    ): GroupCluster[] => {
      const clusters = new Map<string, GroupCluster>();

      for (const event of stretch) {
        const group = groupOf(event);
        const found = clusters.get(group.id) ?? { cluster: [], group };

        found.cluster.push(event);
        clusters.set(group.id, found);
      }

      return [...clusters.values()];
    },
    [],
  );

  /**
   * Stands one in for each group of a stretch, never one.
   */
  const mergeRuns = useCallback(
    (
      stretches: readonly ReadonlySet<CalendarEventRecord>[],
      options: ClusterOptions,
    ): MergeTally & { merged: CalendarEventRecord[] } => {
      const tally: MergeTally = { groups: new Map(), members: new Map() };
      const merged: CalendarEventRecord[] = [];

      for (const stretch of stretches) {
        for (const { cluster, group } of groupStretch(
          stretch,
          options.groupOf,
        )) {
          if (cluster.length < 2) {
            merged.push(...cluster);

            continue;
          }

          const standIn = createStandIn(
            cluster,
            group,
            options.colors?.get(group.key ?? ""),
          );

          tally.groups.set(standIn.id, group);
          tally.members.set(standIn.id, cluster);
          merged.push(standIn);
        }
      }

      return { ...tally, merged };
    },
    [createStandIn, groupStretch],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { mergeRuns };
}
