import { useMemo } from "react";

import type { EventFacetValue } from "../../../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { UseRowPickResult } from "./use-row-pick.types";

// 🧩 Hook

/**
 * Picks tag rows and finds the path they share.
 */
export function useRowPick(): UseRowPickResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The row of each tag asked for, in tree order.
     */
    const pickShortestRows = (
      values: readonly EventFacetValue[],
      ids: readonly string[],
    ): EventFacetValue[] => {
      const shortest = new Map<string, EventFacetValue>();
      const rows: EventFacetValue[] = [];

      for (const value of values) {
        const best = shortest.get(value.id);

        if (ids.includes(value.id) && (best?.depth ?? Infinity) > value.depth) {
          shortest.set(value.id, value);
        }
      }

      for (const value of values) {
        if (shortest.get(value.id) === value) {
          rows.push(value);
        }
      }

      return rows;
    };
    /**
     * The names the paths of the rows all begin with.
     */
    const findCommonPath = (rows: readonly EventFacetValue[]): string[] => {
      const [first, ...rest] = rows;
      const common = first === undefined ? [] : first.path.split(" / ");

      for (const row of rest) {
        const names = row.path.split(" / ");
        let shared = 0;

        while (
          shared < common.length &&
          shared < names.length &&
          common[shared] === names[shared]
        ) {
          shared += 1;
        }

        common.length = shared;
      }

      return common;
    };
    /**
     * The rows split into leaves and the names of the parents picked.
     */
    const splitRows = (
      rows: readonly EventFacetValue[],
      leafIds: ReadonlySet<string>,
    ): { leaves: EventFacetValue[]; parents: string[] } => {
      const leaves: EventFacetValue[] = [];
      const parents: string[] = [];

      for (const row of rows) {
        if (leafIds.has(row.id)) {
          leaves.push(row);
          continue;
        }

        let covered = false;

        for (const other of rows) {
          covered ||= other !== row && row.path.startsWith(`${other.path} / `);
        }

        if (!covered) {
          parents.push(row.name);
        }
      }

      return { leaves, parents };
    };

    return { findCommonPath, pickShortestRows, splitRows };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
