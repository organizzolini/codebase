import { ArrowDown, ArrowUp } from "lucide-react";

import type { SortDirection } from "../../../graphql/generated/operations";
import type { UseStripChipResult } from "./use-strip-chip.types";

// 🧩 Hook

/**
 * Names a sorted chip's direction: its arrow, button label and the direction Reverse turns to.
 */
export function useStripChip(
  label: string,
  direction: SortDirection | undefined,
): UseStripChipResult {
  // 🪝 Hooks

  // 🏗 Setup
  if (direction === undefined) {
    return undefined;
  }

  const name = direction === "ASC" ? "ascending" : "descending";

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    ariaLabel: `Sorted by ${label}, ${name}`,
    Arrow: direction === "ASC" ? ArrowUp : ArrowDown,
    name,
    reverseTo: direction === "ASC" ? "DESC" : "ASC",
  };
}
