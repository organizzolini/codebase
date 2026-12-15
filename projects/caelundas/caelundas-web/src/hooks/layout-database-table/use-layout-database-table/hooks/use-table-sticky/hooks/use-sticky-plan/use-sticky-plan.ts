import { useCallback } from "react";

import { NO_ROW } from "../../../../../../../components/layouts/layout-database-table/layout-database-table.constants";

import type {
  StickyPlan,
  StickyRow,
} from "../../../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type {
  UseStickyPlanInput,
  UseStickyPlanResult,
} from "./use-sticky-plan.types";

// 🧩 Hook

/**
 * Plans how each row shows under the sticky group stack: where sections end, what is pushed, cut or whole.
 */
export function useStickyPlan(
  input: Readonly<UseStickyPlanInput>,
): UseStickyPlanResult {
  // 🪝 Hooks
  const { getRowPlan, getStuckPlan } = input;

  // 🏗 Setup
  // Where each group's section ends: the top of the next group no deeper than it, or none.
  const getBoundaries = useCallback((rows: readonly StickyRow[]): number[] => {
    const later = [NO_ROW];
    const boundaries = rows.map(() => Infinity);

    for (const [index, row] of [...rows.entries()].toReversed()) {
      if (row.depth === undefined) {
        continue;
      }

      while ((later.at(-1) ?? NO_ROW).depth > row.depth) {
        later.pop();
      }

      boundaries[index] = (later.at(-1) ?? NO_ROW).top;
      later.push({ depth: row.depth, top: row.top });
    }

    return boundaries;
  }, []);

  // How far the next section has pushed a stuck group up, as a share of its height; none when it is not stuck.
  const getPush = useCallback(
    (
      row: StickyRow,
      boundary: number,
      containerTop: number,
    ): number | undefined => {
      const height = row.bottom - row.top;
      const slotBottom = containerTop + ((row.depth ?? 0) + 1) * height;

      return row.stuck
        ? (slotBottom - Math.min(slotBottom, boundary)) / height
        : undefined;
    },
    [],
  );

  // Where a stuck group's visible part ends, or the scroller's top when it is gone.
  const getVisibleBottom = useCallback(
    (
      row: StickyRow,
      pushed: number | undefined,
      containerTop: number,
    ): number => {
      const height = row.bottom - row.top;

      return pushed === undefined || pushed >= 1
        ? containerTop
        : containerTop + ((row.depth ?? 0) + 1 - pushed) * height;
    },
    [],
  );

  // How each row shows under the sticky stack: pushed out, cut away, or whole, covered dividers hidden.
  const planStickyRows = useCallback(
    (rows: readonly StickyRow[], containerTop: number): StickyPlan[] => {
      const boundaries = getBoundaries(rows);
      const pushes = rows.map((row, index) =>
        getPush(row, boundaries[index] ?? Infinity, containerTop),
      );
      const bottoms = rows.map((row, index) =>
        getVisibleBottom(row, pushes[index], containerTop),
      );
      const stackBottom = Math.max(containerTop, ...bottoms);

      return rows.map((row, index) => {
        const pushed = pushes[index];

        return pushed === undefined
          ? getRowPlan(row, stackBottom)
          : getStuckPlan(pushed, (bottoms[index] ?? 0) >= stackBottom);
      });
    },
    [getBoundaries, getPush, getRowPlan, getStuckPlan, getVisibleBottom],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getBoundaries, getPush, getVisibleBottom, planStickyRows };
}
