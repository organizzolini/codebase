import { useMemo } from "react";

import { SORT_SIGNS } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.constants";

import type { EventGroupNode } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  GroupSort,
  TagRanks,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type {
  UseGroupRankingProperties,
  UseGroupRankingResult,
} from "./use-group-ranking.types";

// 🧩 Hook

/**
 * Orders sibling groups by their name, span or size.
 */
export function useGroupRanking(
  properties: Readonly<UseGroupRankingProperties>,
): UseGroupRankingResult {
  // 🪝 Hooks
  const { compareNatural, measureGroup, sortGroupEvents } = properties;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Where a group falls when sorted by a tag.
     */
    const rankGroup = (
      node: EventGroupNode,
      prefix: string | undefined,
      ranks: TagRanks | undefined,
    ): number => {
      let lowest = Number.POSITIVE_INFINITY;

      if (prefix === undefined || ranks === undefined) {
        return lowest;
      }

      // Loops rather than callbacks, which would count as frames on every sort.
      for (const event of node.events) {
        for (const eventTag of event.tags) {
          if (eventTag.path.startsWith(prefix)) {
            lowest = Math.min(lowest, ranks.ranks.get(eventTag.id) ?? lowest);
          }
        }
      }

      return lowest;
    };
    /**
     * How two groups order under one sort.
     */
    const compareBy = (
      sort: GroupSort,
      pair: readonly [EventGroupNode, EventGroupNode],
      ranks: TagRanks | undefined,
    ): number => {
      const [left, right] = pair;
      const sign = SORT_SIGNS[sort.direction];

      if (sort.key === "tag") {
        const prefix = ranks?.prefixes.get(sort.tag ?? "");

        return (
          sign *
          (rankGroup(left, prefix, ranks) - rankGroup(right, prefix, ranks))
        );
      }

      if (sort.key === "order") {
        return (
          sign *
          compareNatural(left.rank ?? left.label, right.rank ?? right.label)
        );
      }

      if (sort.key === "name") {
        return sign * compareNatural(left.label, right.label);
      }

      // A metric orders the metric layouts' groups; events have none to measure.
      return (
        sign * (measureGroup(sort.key, left) - measureGroup(sort.key, right))
      );
    };
    /**
     * Orders every level of a group tree by sorts, the first first.
     */
    const sortEventGroups = (
      nodes: EventGroupNode[],
      sorts: readonly GroupSort[] | undefined,
      ranks?: TagRanks,
    ): EventGroupNode[] => {
      if (sorts === undefined || sorts.length === 0) {
        return nodes;
      }

      const compare = (left: EventGroupNode, right: EventGroupNode): number => {
        for (const sort of sorts) {
          const order = compareBy(sort, [left, right], ranks);

          if (order !== 0) {
            return order;
          }
        }

        return 0;
      };
      const sorted = nodes.toSorted(compare);
      // A loop rather than recursion keeps the stack flat however deep it goes.
      const pending = [...sorted];

      for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
        node.children = node.children.toSorted(compare);
        pending.push(...node.children);

        // Only the groups with no subgroup list their events, so only theirs are ordered.
        if (node.children.length === 0) {
          node.events = sortGroupEvents(node.events, sorts, ranks);
        }
      }

      return sorted;
    };

    return { sortEventGroups };
  }, [compareNatural, measureGroup, sortGroupEvents]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
