import { NAME_TINT_PERCENT } from "../../../components/layouts/layout-database-table/components/table-name-cell/table-name-cell.constants";

import type { UseNameTintResult } from "./use-name-tint.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Gives the name tint functions.
 */
export function useNameTint(): UseNameTintResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getNameTint };
}

// 🔏 Private Functions

/**
 * The tint of a colored event's name, as the calendar's pills draw it; none without a color.
 */
function getNameTint(
  color: null | string,
  percent: number = NAME_TINT_PERCENT,
): CSSProperties | undefined {
  if (color === null) {
    return undefined;
  }

  return {
    background: `color-mix(in oklab, ${color} ${String(percent)}%, hsl(var(--background)))`,
  };
}
