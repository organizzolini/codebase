import {
  BOX_BUTTON_CLASS_NAME,
  BOX_DISABLED_CLASS_NAME,
} from "../../../../../components/controls/query-cascader/components/parent-box/parent-box.constants";

import type { UseQueryMenuBoxResult } from "./use-query-menu-box.types";
import type { KeyboardEvent } from "react";

// 🧩 Hook

/**
 * Gives what a parent row's box says, how it is classed, and how it keeps its keys.
 */
export function useQueryMenuBox(): UseQueryMenuBoxResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { keepKey, toBoxClassName, toBoxDisabled, toBoxLabel };
}

// 🔏 Private Functions

/**
 * Keeps Enter and Space on the box, so the list's handler does not also act.
 */
function keepKey(event: KeyboardEvent): void {
  if (event.key === "Enter" || event.key === " ") {
    event.stopPropagation();
  }
}

/**
 * The button's classes: its focus ring, and its gray when it cannot be pressed.
 */
function toBoxClassName(
  context: Readonly<{ disabled: boolean; radio: boolean }>,
): string {
  return [
    BOX_BUTTON_CLASS_NAME,
    context.radio ? "rounded-full" : "",
    context.disabled ? BOX_DISABLED_CLASS_NAME : "cursor-pointer",
  ].join(" ");
}

/**
 * The attributes of a box that cannot be pressed: disabled and out of the tab order; one that can is in it.
 */
function toBoxDisabled(disabled: boolean): {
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
function toBoxLabel(name: string): string {
  return `Pick ${name}`;
}
