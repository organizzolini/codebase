import {
  BOX_CLASS_NAME,
  BOX_DISABLED_CLASS_NAME,
  BOX_ON_CLASS_NAME,
} from "./parent-box.constants";

import type { KeyboardEvent } from "react";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * Keeps Enter and Space on the box, so the list's own handler does not also pick or open the row; the press itself still happens.
 */
export function keepKey(event: KeyboardEvent): void {
  if (event.key === "Enter" || event.key === " ") {
    event.stopPropagation();
  }
}

/**
 * What the box announces: ticked, mixed for a dash, or not.
 */
export function toBoxChecked(
  state: "checked" | "empty" | "mixed",
): "mixed" | boolean {
  return state === "mixed" ? "mixed" : state === "checked";
}

/**
 * The box's classes: its shape, its fill when it shows anything ticked, and its gray when it cannot be pressed.
 */
export function toBoxClassName(
  state: "checked" | "empty" | "mixed",
  context: Readonly<{ disabled: boolean; radio: boolean }>,
): string {
  return [
    BOX_CLASS_NAME,
    context.radio ? "rounded-full" : "rounded-[4px]",
    state === "empty" ? "" : BOX_ON_CLASS_NAME,
    context.disabled ? BOX_DISABLED_CLASS_NAME : "cursor-pointer",
  ].join(" ");
}

/**
 * The attributes of a box that cannot be pressed: disabled and out of the tab order; one that can is in it.
 */
export function toBoxDisabled(disabled: boolean): {
  "aria-disabled": true | undefined;
  tabIndex: number;
} {
  return {
    "aria-disabled": disabled ? true : undefined,
    tabIndex: disabled ? -1 : 0,
  };
}

/**
 * What the box says: it picks its parent.
 */
export function toBoxLabel(name: string): string {
  return `Pick ${name}`;
}
