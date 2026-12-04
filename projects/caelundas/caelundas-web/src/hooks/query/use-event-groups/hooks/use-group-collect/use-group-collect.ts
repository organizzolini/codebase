import { useMemo } from "react";

import type {
  CalendarEventGroupKey,
  CalendarEventRecord,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  GroupBucket,
  GroupParent,
  RankedGroupNode,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseGroupCollectResult } from "./use-group-collect.types";

// 🧩 Hook

/**
 * Collects the groups of a level and promotes lone children.
 */
export function useGroupCollect(): UseGroupCollectResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Gathers the events of one level into a bucket per key.
     */
    const collectGroups = (
      events: readonly CalendarEventRecord[],
      keyLists: readonly (readonly CalendarEventGroupKey[])[],
    ): GroupBucket[] => {
      const buckets = new Map<string, GroupBucket>();
      const lacking: CalendarEventRecord[] = [];

      for (const [index, event] of events.entries()) {
        const keys = keyLists[index] ?? [];

        // An event with no key at the level goes under its "No …" group.
        if (keys.length === 0) {
          lacking.push(event);
        }

        for (const groupKey of keys) {
          const bucket = buckets.get(groupKey.key) ?? { events: [], groupKey };

          // A tag listed twice for one event, through two of its own tags,
          // still puts the event in the group once.
          if (bucket.events.at(-1) !== event) {
            bucket.events.push(event);
          }

          buckets.set(groupKey.key, bucket);
        }
      }

      return lacking.length === 0
        ? [...buckets.values()]
        : [...buckets.values(), { events: lacking, groupKey: null }];
    };
    /**
     * The keys each event has at a level.
     */
    const listLevelKeys = (
      events: readonly CalendarEventRecord[],
      level: number,
      within: string | undefined,
    ): (readonly CalendarEventGroupKey[])[] => {
      const lists: (readonly CalendarEventGroupKey[])[] = [];

      // Loops rather than filter callbacks keep the call stacks shallow.
      for (const event of events) {
        const keys: CalendarEventGroupKey[] = [];

        for (const key of event.groups[level] ?? []) {
          if (within === undefined || key.path?.startsWith(within) === true) {
            keys.push(key);
          }
        }

        lists.push(keys);
      }

      return lists;
    };
    /**
     * Adds the groups of a split to their parent.
     */
    const promoteGroups = (
      split: readonly RankedGroupNode[],
      parent: GroupParent,
      next: GroupParent[],
    ): void => {
      for (const { node, tagPath } of split) {
        parent.children.push(node);
        next.push({
          children: node.children,
          events: node.events,
          id: node.id,
          key: node.key,
          label: node.label,
          tagPath,
        });
      }
    };

    return { collectGroups, listLevelKeys, promoteGroups };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
