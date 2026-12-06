import {
  BOX_CLASS_NAME,
  BOX_EMPTY_CLASS_NAME,
  BOX_ON_CLASS_NAME,
} from "./state-box.constants";

import type { BoxState } from "./state-box.types";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * The box's classes: its shape, round for a radio, and its fill, solid unless empty.
 */
export function toBoxClassName(state: BoxState, radio: boolean): string {
  return [
    BOX_CLASS_NAME,
    radio ? "rounded-full" : "rounded-[4px]",
    state === "unchecked" ? BOX_EMPTY_CLASS_NAME : BOX_ON_CLASS_NAME,
  ].join(" ");
}
