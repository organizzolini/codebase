import { useMemo } from "react";

import {
  NO_GROUP_RANK,
  PATH_SEPARATOR,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.constants";

import type { CalendarEventGroupKey } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  GroupBucket,
  GroupDescription,
  GroupParent,
  LevelContext,
  RankedGroupNode,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseGroupDescribeResult } from "./use-group-describe.types";

// 🧩 Hook

/**
 * Describes a group and builds its child nodes.
 */
export function useGroupDescribe(): UseGroupDescribeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Describes a group for one key: a tag's name and path.
     */
    const describeGroup = (
      groupKey: CalendarEventGroupKey | null,
      context: LevelContext,
      heading: string,
    ): GroupDescription => {
      if (groupKey === null) {
        const label = `No ${context.fieldLabel}`;

        return { label, path: [label], rank: NO_GROUP_RANK };
      }

      if (groupKey.path !== null) {
        return {
          label: groupKey.label ?? groupKey.key,
          path: groupKey.path.split(PATH_SEPARATOR).slice(1 + context.skip),
          rank: groupKey.rank ?? groupKey.path,
        };
      }

      return { label: heading, path: [heading], rank: groupKey.key };
    };
    /**
     * The groups one parent's events fall into at a level.
     */
    const toGroupNodes = (
      parent: GroupParent,
      groups: Readonly<{
        buckets: readonly GroupBucket[];
        descriptions: readonly GroupDescription[];
      }>,
      level: number,
    ): RankedGroupNode[] => {
      const ordered: RankedGroupNode[] = [];

      // A loop rather than a mapping callback, which would count as one more
      // frame on every stack beneath it.
      for (const [index, bucket] of groups.buckets.entries()) {
        const description = groups.descriptions[index];
        const key = bucket.groupKey?.key ?? null;

        if (description === undefined) {
          continue;
        }

        ordered.push({
          node: {
            children: [],
            count: bucket.events.length,
            events: bucket.events,
            id: `${parent.id}/${String(level)}:${key ?? ""}`,
            key,
            label: description.label,
            level,
            path: description.path,
            rank: description.rank,
          },
          rank: description.rank,
          tagPath: bucket.groupKey?.path ?? null,
        });
      }

      return ordered;
    };

    return { describeGroup, toGroupNodes };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
