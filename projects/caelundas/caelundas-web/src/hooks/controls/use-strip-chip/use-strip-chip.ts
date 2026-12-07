import { ArrowDown, ArrowUp } from "lucide-react";

import type { UseStripChipResult } from "./use-strip-chip.types";

// 🧩 Hook

/**
 * Names a sorted chip's direction: its arrow, button label and the direction Reverse turns to.
 */
export function useStripChip(
  label: string,
  direction: "asc" | "desc" | undefined,
): UseStripChipResult {
  // 🪝 Hooks

  // 🏗 Setup
  if (direction === undefined) {
    return undefined;
  }

  const name = direction === "asc" ? "ascending" : "descending";

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ariaLabel: `Sorted by ${label}, ${name}`,
    Arrow: direction === "asc" ? ArrowUp : ArrowDown,
    name,
    reverseTo: direction === "asc" ? "desc" : "asc",
  };
}
