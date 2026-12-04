import { useMemo } from "react";

import { NAME_TINT_PERCENT } from "../../../components/calendar-display/calendar-table/components/table-name-cell/table-name-cell.constants";

import type { UseNameTintResult } from "./use-name-tint.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Tints a name from its color.
 */
export function useNameTint(): UseNameTintResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The tint of a colored event's name. */
    const getNameTint = (
      color: null | string,
      percent: number = NAME_TINT_PERCENT,
    ): CSSProperties | undefined => {
      if (color === null) {
        return undefined;
      }

      return {
        background: `color-mix(in oklab, ${color} ${String(percent)}%, hsl(var(--background)))`,
      };
    };

    return { getNameTint };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
