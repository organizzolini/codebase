import { useCallback } from "react";

import type { UseMenuClickResult } from "./use-menu-click.types";
import type { KeyboardEvent, MouseEvent } from "react";

// 🧩 Hook

/**
 * Gives the handlers that keep a click from the event beneath, and typing from the menu.
 */
export function useMenuClick(): UseMenuClickResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const stopMenuClick = useCallback((event: MouseEvent): void => {
    event.stopPropagation();
  }, []);

  // A menu reads a letter or a space as a pick among its items.
  const keepMenuKeys = useCallback((event: KeyboardEvent): void => {
    const { defaultPrevented, key, target } = event;
    // Left still leaves the submenu once the box has nothing to move over.
    const leaves =
      key === "ArrowLeft" &&
      !defaultPrevented &&
      target instanceof HTMLInputElement &&
      target.value === "";

    if (!leaves && key !== "Escape" && key !== "Tab") {
      event.stopPropagation();
    }
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { keepMenuKeys, stopMenuClick };
}
