import { useCallback } from "react";

import type { UseMenuClickResult } from "./use-menu-click.types";
import type { MouseEvent } from "react";

// 🧩 Hook

/**
 * Gives the handler that keeps a click in a menu from reaching the event it opened on.
 */
export function useMenuClick(): UseMenuClickResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const stopMenuClick = useCallback((event: MouseEvent): void => {
    event.stopPropagation();
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { stopMenuClick };
}
