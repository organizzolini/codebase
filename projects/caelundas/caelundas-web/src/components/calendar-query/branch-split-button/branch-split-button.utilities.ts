import type { SplitLevel } from "./branch-split-button.types";
import type { MouseEvent, PointerEvent } from "react";

// 🌎 Public Functions

/**
 * Keeps a press from reaching the row beneath the button, which would pick or open it.
 */
export function keepPress(event: MouseEvent | PointerEvent): void {
  event.stopPropagation();
}

/**
 * Keeps a press to the button alone, and the focus where it was.
 */
export function swallowPress(event: MouseEvent): void {
  event.stopPropagation();
  event.preventDefault();
}

/**
 * The count chip's text: the leaves picked beneath a parent over all of them, or nothing when none is.
 */
export function toCountText(picked: number, total: number): string | undefined {
  return picked === 0 ? undefined : `${String(picked)}/${String(total)}`;
}

/**
 * What the button says and its tooltip: it selects all beneath the parent, or deselects it when all is.
 */
export function toSplitLabel(
  name: string,
  level: SplitLevel,
  total: number,
): string {
  return `${level === "all" ? "Deselect" : "Select"} all ${String(total)} beneath ${name}`;
}

/**
 * How much of a parent's leaves is picked: none, some or all; a parent with no leaves has none.
 */
export function toSplitLevel(picked: number, total: number): SplitLevel {
  if (picked === 0) {
    return "none";
  }

  return picked >= total ? "all" : "some";
}

/**
 * What the button announces: pressed for all, mixed for some, else not.
 */
export function toSplitPressed(level: SplitLevel): "mixed" | boolean {
  return level === "some" ? "mixed" : level === "all";
}

// 🔏 Private Functions
