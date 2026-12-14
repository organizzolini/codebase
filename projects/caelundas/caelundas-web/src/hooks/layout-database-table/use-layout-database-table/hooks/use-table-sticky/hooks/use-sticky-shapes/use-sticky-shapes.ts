import { useCallback } from "react";

import { FULL_CLIP } from "../../../../../../../components/layouts/layout-database-table/layout-database-table.constants";

import type {
  StickyPlan,
  StickyRow,
} from "../../../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { UseStickyShapesResult } from "./use-sticky-shapes.types";

// 🧩 Hook

/**
 * Shapes how one row shows under the sticky stack: a stuck group's, and a row's that is not stuck.
 */
export function useStickyShapes(): UseStickyShapesResult {
  // 🪝 Hooks

  // 🏗 Setup
  // How a row that is not stuck shows: whole, partly cut by the stack, or gone.
  const getRowPlan = useCallback(
    (row: StickyRow, stackBottom: number): StickyPlan => {
      const covered = (stackBottom - row.top) / (row.bottom - row.top);

      if (covered >= 1) {
        return { clip: FULL_CLIP, line: "transparent", shift: "" };
      }

      return {
        clip: covered > 0 ? `inset(${String(covered * 100)}% 0 0 0)` : "",
        line: "",
        shift: "",
      };
    },
    [],
  );

  // How a stuck group shows: whole, pushed up and cut as the next section nears, or gone.
  const getStuckPlan = useCallback(
    (pushed: number, lowest: boolean): StickyPlan => {
      if (pushed >= 1) {
        return { clip: FULL_CLIP, line: "transparent", shift: "" };
      }

      return {
        clip: pushed > 0 ? `inset(${String(pushed * 100)}% 0 0 0)` : "",
        line: pushed > 0 || !lowest ? "transparent" : "",
        shift: pushed > 0 ? `translateY(-${String(pushed * 100)}%)` : "",
      };
    },
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getRowPlan, getStuckPlan };
}
