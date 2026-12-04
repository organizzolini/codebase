import { useMemo } from "react";

import type { SplitLevel } from "../../../components/calendar-query/branch-split-button/branch-split-button.types";
import type { UseSplitButtonResult } from "./use-split-button.types";
import type { MouseEvent, PointerEvent } from "react";

// 🧩 Hook

/**
 * Labels and presses a branch's split button.
 */
export function useSplitButton(): UseSplitButtonResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * What the button announces: pressed for all, mixed for some, else not.
     */
    const toSplitPressed = (level: SplitLevel): "mixed" | boolean => {
      return level === "some" ? "mixed" : level === "all";
    };
    /**
     * What the button says and its tooltip.
     */
    const toSplitLabel = (
      name: string,
      level: SplitLevel,
      total: number,
    ): string => {
      return `${level === "all" ? "Deselect" : "Select"} all ${String(total)} beneath ${name}`;
    };
    /**
     * Keeps a press to the button alone, and the focus.
     */
    const swallowPress = (event: MouseEvent): void => {
      event.stopPropagation();
      event.preventDefault();
    };
    /**
     * Keeps a press from reaching the row beneath the button.
     */
    const keepPress = (event: MouseEvent | PointerEvent): void => {
      event.stopPropagation();
    };

    return { keepPress, swallowPress, toSplitLabel, toSplitPressed };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
