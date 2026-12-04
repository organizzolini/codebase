import { useMemo } from "react";

import { toEventFilterInput } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filter-input.utilities";
import { normalizeEventFilter } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filter-tree.utilities";

import type {
  EventFilterNode,
  EventFilterQuery,
} from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { UseFilterTreeResult } from "./use-filter-tree.types";

// 🧩 Hook

/**
 * Counts, compares and links event filter trees.
 */
export function useFilterTree(): UseFilterTreeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Keeps an empty tree: a link with none opens the default.
     */
    const toLinkedEventFilter = (query: EventFilterQuery): EventFilterQuery => {
      return query;
    };
    /**
     * Whether two filter trees hold the same content in any key order.
     */
    const isSameEventFilter = (
      left: EventFilterQuery | undefined,
      right: EventFilterQuery | undefined,
    ): boolean => {
      return (
        JSON.stringify(left && normalizeEventFilter(left)) ===
        JSON.stringify(right && normalizeEventFilter(right))
      );
    };
    /**
     * Counts the rules in a tree that are finished.
     */
    const countActiveEventFilterRules = (node: EventFilterNode): number => {
      if (node.type === "rule") {
        return toEventFilterInput(node) === null ? 0 : 1;
      }

      let count = 0;

      for (const child of node.rules) {
        count += countActiveEventFilterRules(child);
      }

      return count;
    };

    return {
      countActiveEventFilterRules,
      isSameEventFilter,
      toLinkedEventFilter,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
