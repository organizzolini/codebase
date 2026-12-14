import { useCallback } from "react";

import { STICKY_TOLERANCE } from "../../../../../components/layouts/layout-database-table/layout-database-table.constants";

import { useStickyPlan } from "./hooks/use-sticky-plan/use-sticky-plan";
import { useStickyShapes } from "./hooks/use-sticky-shapes/use-sticky-shapes";

import type { StickyRow } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { UseTableStickyResult } from "./use-table-sticky.types";

// 🧩 Hook

/**
 * Plans how each row shows under the sticky group stack, and clips the rows to that plan.
 */
export function useTableSticky(): UseTableStickyResult {
  // 🪝 Hooks
  const { getRowPlan, getStuckPlan } = useStickyShapes();
  const { planStickyRows } = useStickyPlan({ getRowPlan, getStuckPlan });

  // 🏗 Setup
  // Applies the plan to a scroll container's rows: each clipped, pushed, and its divider hidden.
  const clipUnderStickyStack = useCallback(
    (container: HTMLElement | null): void => {
      const elements = [
        ...(container?.querySelectorAll<HTMLElement>("tbody > tr") ?? []),
      ];
      const containerTop = container?.getBoundingClientRect().top ?? 0;
      const rows = elements.map((element): StickyRow => {
        const { bottom, top } = element.getBoundingClientRect();
        const depth =
          element.dataset["depth"] === undefined
            ? undefined
            : Number(element.dataset["depth"]);
        const reach = containerTop + (depth ?? 0) * (bottom - top);

        return {
          bottom,
          depth,
          stuck: depth !== undefined && top <= reach + STICKY_TOLERANCE,
          top,
        };
      });
      const plans = planStickyRows(rows, containerTop);

      for (const [index, element] of elements.entries()) {
        const { clip, line, shift } = plans[index] ?? {
          clip: "",
          line: "",
          shift: "",
        };

        element.style.clipPath = clip;
        element.style.borderBottomColor = line;
        element.style.transform = shift;
      }
    },
    [planStickyRows],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { clipUnderStickyStack, planStickyRows };
}
