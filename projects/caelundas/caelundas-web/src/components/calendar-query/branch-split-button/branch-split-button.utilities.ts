import type { MouseEvent, PointerEvent } from "react";

// 🔏 Private Functions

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
 * What the button says and its tooltip: it selects everything beneath the parent, or deselects it when all is.
 */
export function toSplitLabel(name: string, active: boolean): string {
  return `${active ? "Deselect" : "Select"} everything beneath ${name}`;
}
