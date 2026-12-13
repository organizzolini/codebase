import { useCallback } from "react";

import { DERIVED_GROUP_ICONS } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants";

import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseGroupKeepingResult } from "./use-group-keeping.types";

// 🧩 Hook

/**
 * Keeps the groups the API listed with its counts, names each level's icon, and keys the table's data by value.
 */
export function useGroupKeeping(): UseGroupKeepingResult {
  // 🪝 Hooks

  // 🏗 Setup
  // The icon of each grouping level's field, for a derived field such as a period.
  const getLevelIcons = useCallback(
    (levelsKey: string): (string | undefined)[] => {
      const derived = new Map(Object.entries(DERIVED_GROUP_ICONS));
      const icons: (string | undefined)[] = [];

      for (const field of levelsKey === "" ? [] : levelsKey.split("|")) {
        icons.push(derived.get(field));
      }

      return icons;
    },
    [],
  );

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

  // The table's data by value, so the pages loaded stay when the same data is made anew.
  const toResetKey = useCallback(
    (
      data: Readonly<{
        anchor: Date;
        first: string;
        grouping: unknown;
        idsKey: string;
        last: string;
        listed: readonly CalendarEventRecord[];
        sort: unknown;
        timeZone: string;
      }>,
    ): string =>
      [
        data.anchor.getTime(),
        data.first,
        data.last,
        data.timeZone,
        data.listed.length,
        data.listed[0]?.id,
        data.listed.at(-1)?.id,
        JSON.stringify(data.grouping),
        JSON.stringify(data.sort),
        data.idsKey,
      ].join("|"),
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getLevelIcons, indexListedCounts, keepListedGroups, toResetKey };
}
