import { useNavigate } from "@tanstack/react-router";

import { useDisplayLink } from "./hooks/use-display-link/use-display-link";

import type { UseDisplayingResult } from "./use-displaying.types";

// 🧩 Hook

/**
 * Writes the all-day row's state in place, so changing it does not fill the history.
 */
export function useDisplaying(): UseDisplayingResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { toAllDayDisplay } = useDisplayLink();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleAllDayModeChange: (mode) => {
      void navigate({
        replace: true,
        search: (previous) => ({
          ...previous,
          display: toAllDayDisplay(previous.display, mode),
        }),
      });
    },
  };
}
