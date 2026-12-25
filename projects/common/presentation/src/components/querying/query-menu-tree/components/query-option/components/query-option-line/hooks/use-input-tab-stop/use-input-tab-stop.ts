import { useEffect, useRef as useReference } from "react";

import type { UseInputTabStopResult } from "./use-input-tab-stop.types";

// 🧩 Hook

/**
 * Returns the ref of a row's controls, which join the tab order only while tabbable.
 */
export function useInputTabStop(
  /** Whether Tab reaches them, as in the row with the tab stop. */
  isTabbable: boolean,
): UseInputTabStopResult {
  // 🪝 Hooks
  const slot = useReference<HTMLDivElement>(null);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // The tree keeps one tab stop, so only that row's controls join the tab order.
  useEffect(() => {
    for (const control of slot.current?.querySelectorAll<HTMLElement>(
      "button, input",
    ) ?? []) {
      control.tabIndex = isTabbable ? 0 : -1;
    }
  });

  // 🎁 Result
  return slot;
}
