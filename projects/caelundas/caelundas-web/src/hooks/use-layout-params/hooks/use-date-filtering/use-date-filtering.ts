import { useNavigate } from "@tanstack/react-router";

import { mergeLayoutSearch } from "../../use-layout-params.utilities";

import { toDateChange } from "./use-date-filtering.utilities";

import type { UseDateFilteringResult } from "./use-date-filtering.types";

// 🧩 Hook

/**
 * Writes the day the layout shows, the required date filter, pushing a history entry.
 */
export function useDateFiltering(timeZone: string): UseDateFilteringResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleDateChange: (date) => {
      void navigate({
        replace: false,
        search: mergeLayoutSearch(toDateChange(date, timeZone)),
      });
    },
  };
}
