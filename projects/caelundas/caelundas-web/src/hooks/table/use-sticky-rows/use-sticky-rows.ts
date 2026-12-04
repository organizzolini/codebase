import { useMemo } from "react";

import { STICKY_TOLERANCE } from "../../../components/calendar-display/calendar-table/calendar-table.constants";
import { useStickyPlan } from "../use-sticky-plan/use-sticky-plan";

import type { StickyRow } from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { UseStickyRowsResult } from "./use-sticky-rows.types";

// 🧩 Hook

/**
 * Clips the table's rows that pass under the rows stuck above them.
 */
export function useStickyRows(): UseStickyRowsResult {
  // 🪝 Hooks
  const { planStickyRows } = useStickyPlan();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Applies the plan to a scroller's rows: each clipped, pushed, and its divider hidden.
     */
    const clipUnderStickyStack = (container: HTMLElement | null): void => {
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
    };

    return { clipUnderStickyStack };
  }, [planStickyRows]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
