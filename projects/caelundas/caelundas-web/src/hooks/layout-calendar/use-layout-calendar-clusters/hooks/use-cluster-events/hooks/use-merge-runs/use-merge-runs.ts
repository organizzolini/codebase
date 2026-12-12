import { useCallback } from "react";

import { CLUSTER_ID_PREFIX } from "../../../../../../events/use-event-label/use-event-label.constants";
import {
  CLUSTER_MINIMUM_MILLISECONDS,
  MINUTE_MILLISECONDS,
} from "../../../../calendar-clusters.constants";

import type { CalendarGroupReference } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { ClusterOptions } from "../../../../calendar-clusters.types";
import type { UseMergeRunsResult } from "./use-merge-runs.types";

// 🧩 Hook

/**
 * Gives merge runs functions.
 */
export function useMergeRuns(): UseMergeRunsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Stands one cluster in for its events: one block from the earliest start to the latest end, named for their group and count.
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
   * Stands one in for every cluster of more than one event, leaving a lone event as it is.
   */
  const mergeRuns = useCallback(
    (
      clusters: readonly {
        cluster: CalendarEventRecord[];
        group: CalendarGroupReference;
      }[],
      options: ClusterOptions,
    ): {
      groups: Map<string, CalendarGroupReference>;
      members: Map<string, readonly CalendarEventRecord[]>;
      merged: CalendarEventRecord[];
    } => {
      const groups = new Map<string, CalendarGroupReference>();
      const merged: CalendarEventRecord[] = [];
      const members = new Map<string, readonly CalendarEventRecord[]>();

      for (const { cluster, group } of clusters) {
        if (cluster.length < Math.max(2, options.minimum)) {
          merged.push(...cluster);
          continue;
        }

        const standIn = createStandIn(
          cluster,
          group,
          options.colors?.get(group.key ?? ""),
        );

        merged.push(standIn);
        groups.set(standIn.id, group);
        members.set(standIn.id, cluster);
      }

      return { groups, members, merged };
    },
    [createStandIn],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { mergeRuns };
}
