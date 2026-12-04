import { useMemo } from "react";

import { useGroupCollect } from "./hooks/use-group-collect/use-group-collect";
import { useGroupDescribe } from "./hooks/use-group-describe/use-group-describe";
import { useGroupNames } from "./hooks/use-group-names/use-group-names";
import { useGroupRanking } from "./hooks/use-group-ranking/use-group-ranking";
import { useEventCompare } from "./hooks/use-group-sorting/hooks/use-event-compare/use-event-compare";
import { useEventSort } from "./hooks/use-group-sorting/hooks/use-event-sort/use-event-sort";
import { useLevelDescribe } from "./hooks/use-level-describe/use-level-describe";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventGroupField,
  EventGrouping,
  EventGroupNode,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  GroupDescription,
  GroupParent,
  LevelContext,
  RankedGroupNode,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseEventGroupsResult } from "./use-event-groups.types";

// 🧩 Hook

/**
 * Builds the tree of event groups and sorts it.
 */
export function useEventGroups(): UseEventGroupsResult {
  // 🪝 Hooks

  const { describeGroup, toGroupNodes } = useGroupDescribe();

  const { collectGroups, listLevelKeys, promoteGroups } = useGroupCollect();

  const { describeLevel, scopeLevel } = useLevelDescribe();

  const { compareNatural, formatDerivedKey } = useGroupNames();

  const compare = useEventCompare();

  const { sortGroupEvents } = useEventSort(compare);

  const { sortEventGroups } = useGroupRanking({
    compareNatural,
    measureGroup: compare.measureGroup,
    sortGroupEvents,
  });

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Splits one parent's events into a level's groups.
     */
    const splitParent = (
      parent: GroupParent,
      level: number,
      context: LevelContext,
    ): RankedGroupNode[] => {
      const scope = scopeLevel(parent, context);

      if (scope === null) {
        return [];
      }

      const buckets = collectGroups(
        parent.events,
        listLevelKeys(parent.events, level, scope.within),
      );

      // A group none of whose events have a tag beneath its own stays whole.
      if (context.scoped === true && buckets[0]?.groupKey === null) {
        return [];
      }

      const descriptions: GroupDescription[] = [];

      // Described here rather than by the node builder, so describing a key
      // adds no frame beneath it. A derived key is formatted here too, beside
      // the description rather than beneath it, for the same reason.
      for (const bucket of buckets) {
        const heading = formatDerivedKey(
          context.field,
          bucket.groupKey?.key ?? "",
        );

        descriptions.push(describeGroup(bucket.groupKey, scope.named, heading));
      }

      return toGroupNodes(parent, { buckets, descriptions }, level);
    };
    /**
     * Groups events into a tree, one level per grouping.
     */
    const buildEventGroups = (
      events: readonly CalendarEventRecord[],
      grouping: EventGrouping,
      fields: readonly EventGroupField[],
    ): EventGroupNode[] => {
      const roots: EventGroupNode[] = [];
      // Built a level at a time rather than by recursion, keeping the stack
      // flat however deep the grouping goes.
      let parents: GroupParent[] = [
        { children: roots, events, id: "", key: null },
      ];

      for (const [level, groupLevel] of grouping.entries()) {
        const context = describeLevel(grouping[level - 1], groupLevel, fields);
        const next: GroupParent[] = [];

        for (const parent of parents) {
          if (context.only === undefined || parent.key === context.only) {
            // Ordered here rather than where the groups are made, which would
            // put the comparison one frame deeper.
            const split = splitParent(parent, level, context).toSorted(
              (left, right) => compareNatural(left.rank, right.rank),
            );

            promoteGroups(split, parent, next);
          } else {
            next.push(parent);
          }
        }

        parents = next;
      }

      return roots;
    };

    return { buildEventGroups, sortEventGroups };
  }, [
    formatDerivedKey,
    compareNatural,
    sortGroupEvents,
    sortEventGroups,
    describeLevel,
    scopeLevel,
    collectGroups,
    listLevelKeys,
    promoteGroups,
    describeGroup,
    toGroupNodes,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
