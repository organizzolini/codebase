import type { UseNodeMenuResult } from "./use-node-menu.types";
import type { MouseEvent, SyntheticEvent } from "react";

// 🧩 Hook

/**
 * Gives a row its pick counts, and the press handlers that keep its button from the row beneath.
 */
export function useNodeMenu(): UseNodeMenuResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    countPicked,
    keepPress,
    swallowPress,
    toCountText,
  };
}

// 🔏 Private Functions

/**
 * How many of some tags are in the picks.
 */
function countPicked(
  tags: readonly string[],
  value: readonly string[],
): number {
  return tags.filter((tag) => value.includes(tag)).length;
}

/**
 * Keeps a press or key from reaching the row beneath, which would pick or open it, or the list's own handlers.
 */
function keepPress(event: SyntheticEvent): void {
  event.stopPropagation();
}

/**
 * Keeps a press to the button alone, and the focus where it was.
 */
function swallowPress(event: MouseEvent): void {
  event.stopPropagation();
  event.preventDefault();
}
/**
 * The count pill's text: the tags picked beneath a tag over all of them, or nothing when none is.
 */
function toCountText(picked: number, total: number): string | undefined {
  return picked === 0 ? undefined : `${String(picked)}/${String(total)}`;
}
