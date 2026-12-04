import { useMemo } from "react";

import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGroupNode } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupIdsResult } from "./use-group-ids.types";

// 🧩 Hook

/**
 * Lists the ids, levels and first path of the table's groups, and the key that resets them.
 */
export function useGroupIds(): UseGroupIdsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Every group's id and level, sorted by id.
     */
    const listGroupEntries = (
      groups: readonly EventGroupNode[],
    ): { id: string; level: number }[] => {
      const entries: { id: string; level: number }[] = [];
      const pending = [...groups];

      for (let node = pending.pop(); node !== undefined; node = pending.pop()) {
        entries.push({ id: node.id, level: node.level });
        pending.push(...node.children);
      }

      return entries.toSorted((left, right) =>
        left.id < right.id ? -1 : left.id > right.id ? 1 : 0,
      );
    };
    /**
     * The ids of the first path through the groups: the first group at each level, down its first branch to the first leaf group.
     */
    const listFirstPath = (groups: readonly EventGroupNode[]): string[] => {
      const path: string[] = [];

      for (let node = groups[0]; node !== undefined; node = node.children[0]) {
        path.push(node.id);
      }

      return path;
    };
    /**
     * The id of every group of the tree, at every level, sorted.
     */
    const listGroupIds = (groups: readonly EventGroupNode[]): string[] => {
      return listGroupEntries(groups).map((entry) => entry.id);
    };
    /**
     * The level of every group of the tree, in the order of their sorted ids.
     */
    const listGroupLevels = (groups: readonly EventGroupNode[]): number[] => {
      return listGroupEntries(groups).map((entry) => entry.level);
    };
    /**
     * The table's data by value, so the pages loaded stay when the same data is made anew.
     */
    const toResetKey = (
      data: Readonly<{
        anchor: Date;
        dayCount: number;
        grouping: unknown;
        idsKey: string;
        listed: readonly CalendarEventRecord[];
        sort: unknown;
        timeZone: string;
      }>,
    ): string => {
      return [
        data.anchor.getTime(),
        data.dayCount,
        data.timeZone,
        data.listed.length,
        data.listed[0]?.id,
        data.listed.at(-1)?.id,
        JSON.stringify(data.grouping),
        JSON.stringify(data.sort),
        data.idsKey,
      ].join("|");
    };

    return {
      listFirstPath,
      listGroupIds,
      listGroupLevels,
      toResetKey,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
