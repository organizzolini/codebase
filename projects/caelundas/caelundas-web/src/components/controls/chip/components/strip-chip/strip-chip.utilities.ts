import { ArrowDown, ArrowUp } from "lucide-react";

import type { LucideIcon } from "lucide-react";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * Names a sorted chip's direction: its arrow, button label and the direction Reverse turns to.
 */
export function describeDirection(
  label: string,
  direction: "asc" | "desc" | undefined,
):
  | undefined
  | {
      ariaLabel: string;
      Arrow: LucideIcon;
      name: string;
      reverseTo: "asc" | "desc";
    } {
  if (direction === undefined) {
    return undefined;
  }

  const name = direction === "asc" ? "ascending" : "descending";

  return {
    ariaLabel: `Sorted by ${label}, ${name}`,
    Arrow: direction === "asc" ? ArrowUp : ArrowDown,
    name,
    reverseTo: direction === "asc" ? "desc" : "asc",
  };
}
