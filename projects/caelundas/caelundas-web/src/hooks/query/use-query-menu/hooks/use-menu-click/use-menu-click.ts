import { useMemo } from "react";

import type { UseMenuClickResult } from "./use-menu-click.types";
import type { MouseEvent } from "react";

// 🧩 Hook

/**
 * Keeps a click in the menu from reaching its event.
 */
export function useMenuClick(): UseMenuClickResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Stops a menu click from reaching its event.
     */
    const stopMenuClick = (event: MouseEvent): void => {
      event.stopPropagation();
    };

    return { stopMenuClick };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
