import { useCallback } from "react";

import { NAME_TINT_PERCENT } from "./use-name-tint.constants";

import type { UseNameTintResult } from "./use-name-tint.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Gives a colored event's name tint, as the calendar's pills draw it.
 */
export function useNameTint(): UseNameTintResult {
  // 🪝 Hooks

  // 🏗 Setup
  const getNameTint = useCallback(
    (
      color: null | string,
      percent: number = NAME_TINT_PERCENT,
    ): CSSProperties | undefined => {
      if (color === null) {
        return undefined;
      }

      return {
        background: `color-mix(in oklab, ${color} ${String(percent)}%, hsl(var(--background)))`,
      };
    },
    [],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getNameTint };
}
