import { useNavigate, useSearch } from "@tanstack/react-router";

import { mergeSearch } from "../../use-query-params.utilities";

import { toSortChange } from "./use-sorting.utilities";

import type { UseSortingResult } from "./use-sorting.types";

// 🧩 Hook

/**
 * Reads the link's sort and writes its changes as a history entry of their own.
 */
export function useSorting(): UseSortingResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const sort = useSearch({
    from: "/",
    select: (search) => search.sort,
    structuralSharing: true,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    handleSortChange: (next) => {
      void navigate({
        replace: false,
        search: mergeSearch(toSortChange(next)),
      });
    },
    sort,
  };
}
