import { useCallback } from "react";

import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupOrder } from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UsePageGroupsResult } from "./use-page-groups.types";

// 🧩 Hook

/**
 * Drops the groups the API did not list on a page, and recounts the rest.
 */
export function usePageGroups(): UsePageGroupsResult {
  // 🪝 Hooks

  // 🏗 Setup
  // Every group the API listed, at every level, by id, with the count it gave.
  const indexListedCounts = useCallback(
    (listed: readonly GroupOrder[]): Map<string, number | undefined> => {
      const counts = new Map<string, number | undefined>();
      const queue = [...listed];

      // A loop rather than recursion keeps the stack flat however deep it goes.
      for (
        let entry = queue.shift();
        entry !== undefined;
        entry = queue.shift()
      ) {
        counts.set(entry.id, entry.count);
        queue.push(...(entry.children ?? []));
      }

      return counts;
    },
    [],
  );

  // The groups the API listed on the page, each with the API's count; one its list lacks belongs to another page.
  const keepListedGroups = useCallback(
    (
      groups: readonly EventGroupNode[],
      listed: null | readonly GroupOrder[] | undefined,
    ): EventGroupNode[] => {
      if (listed === null || listed === undefined) {
        return [...groups];
      }

      const counts = indexListedCounts(listed);
      const kept: EventGroupNode[] = [];

      for (const node of groups) {
        if (counts.has(node.id)) {
          kept.push(node);
        }
      }

      const pending = [...kept];

      for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
        node.count = counts.get(node.id) ?? node.count;
        pending.push(...node.children);
      }

      return kept;
    },
    [indexListedCounts],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { indexListedCounts, keepListedGroups };
}
