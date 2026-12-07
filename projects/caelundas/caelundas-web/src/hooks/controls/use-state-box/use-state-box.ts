import {
  BOX_CLASS_NAME,
  BOX_EMPTY_CLASS_NAME,
  BOX_ON_CLASS_NAME,
} from "../../../components/controls/state-box/state-box.constants";

import type { BoxState } from "../../../components/controls/state-box/state-box.types";
import type { UseStateBoxResult } from "./use-state-box.types";

// 🧩 Hook

/**
 * Gives the box's classes: its shape, round for a radio, and its fill, solid unless empty.
 */
export function useStateBox(
  state: BoxState,
  radio: boolean,
): UseStateBoxResult {
  // 🪝 Hooks

  // 🏗 Setup
  const className = [
    BOX_CLASS_NAME,
    radio ? "rounded-full" : "rounded-[4px]",
    state === "unchecked" ? BOX_EMPTY_CLASS_NAME : BOX_ON_CLASS_NAME,
  ].join(" ");

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { className };
}
